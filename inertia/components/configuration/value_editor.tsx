import { createContext, useContext, useId, useState, type ReactNode } from 'react'
import { usePage } from '@inertiajs/react'
import type { SettingValue } from '~/components/configuration/change_list'
import { Icon } from '~/components/icon'
import { FormField, controlClass } from '~/components/patterns/form_field'
import { TimeOfDayInput } from '~/components/patterns/time_of_day_input'
import { Button } from '~/components/ui/button'
import { Checkbox } from '~/components/ui/checkbox'
import { Switch } from '~/components/ui/switch'
import { formatCurrency, formatNumber } from '~/lib/format'
import { formatDate } from '~/lib/dates'
import { useT } from '~/lib/i18n'
import { parseTimeOfDay, timeOfDayText } from '~/lib/time_of_day'
import { cn } from '~/lib/utils'

/**
 * Value editors and value text for the registry types of
 * app/configuration/types.ts (RS-73 part e, configuration-model §3.1):
 * one control per type, nested for lists, objects and maps. Only the
 * type is checked here, as on the server (D-559): no business range,
 * the change flow refuses a value that does not fit its type.
 */

/**
 * `SettingType` of app/configuration/types.ts as it reaches a page
 * (plain JSON: the controller sends `jsonType(entry.type)`).
 */
export type SettingTypeView =
  | { kind: string; fractional?: boolean }
  | { kind: 'enum'; values: (string | number)[] }
  | { kind: 'ref'; to: 'region' | 'subject' }
  | { kind: 'list' | 'non_empty_list'; of: SettingTypeView }
  | { kind: 'object'; fields: Record<string, SettingTypeView> }
  | {
      kind: 'map'
      key: { kind: 'ref'; to: 'region' | 'subject' } | { kind: 'enum'; values: string[] }
      of: SettingTypeView
    }

const LOCALE = 'id-ID'
const weekdayLong = new Intl.DateTimeFormat(LOCALE, { weekday: 'long', timeZone: 'UTC' })
const monthLong = new Intl.DateTimeFormat(LOCALE, { month: 'long', timeZone: 'UTC' })

/** ISO weekday 1 (Monday) to 7 (Sunday) as "Senin". */
function weekdayName(day: number) {
  // 2026-01-05 is a Monday.
  return weekdayLong.format(new Date(Date.UTC(2026, 0, 4 + day)))
}

function monthName(month: number) {
  return monthLong.format(new Date(Date.UTC(2026, month - 1, 1)))
}

const WEEKDAYS = [1, 2, 3, 4, 5, 6, 7]
const MONTHS = Array.from({ length: 12 }, (_, index) => index + 1)
const DAYS = Array.from({ length: 31 }, (_, index) => index + 1)

/** Number kinds: the smallest whole value the type accepts (§3.1). */
const NUMBER_MIN: Record<string, number> = {
  count: 0,
  positive_count: 1,
  percent: 0,
  score: 0,
  duration_seconds: 1,
  duration_minutes: 1,
  duration_hours: 1,
  duration_days: 1,
  duration_months: 1,
  duration_years: 1,
  size_mb: 1,
  money_idr: 0,
}

/** Kinds with a unit after the number (`configuration.school_settings.unit.<kind>`). */
const UNIT_KINDS = new Set([
  'percent',
  'duration_seconds',
  'duration_minutes',
  'duration_hours',
  'duration_days',
  'duration_months',
  'duration_years',
  'size_mb',
])

const isList = (type: SettingTypeView): type is { kind: 'list'; of: SettingTypeView } =>
  type.kind === 'list' || type.kind === 'non_empty_list'

const isEnum = (type: SettingTypeView): type is { kind: 'enum'; values: string[] } =>
  type.kind === 'enum'

const isObject = (value: SettingValue | undefined): value is { [field: string]: SettingValue } =>
  value !== null && typeof value === 'object' && !Array.isArray(value)

/** "HH:MM" as "07.30". */
function timeText(value: string) {
  return timeOfDayText(value)
}

/** The setting whose choices are being named (`settings.<key>.options.<value>`). */
const SettingKeyContext = createContext<string | null>(null)

/** Wraps an editor so its choices take the setting's own option names. */
export function SettingKeyProvider({
  settingKey,
  children,
}: {
  settingKey: string
  children: ReactNode
}) {
  return <SettingKeyContext.Provider value={settingKey}>{children}</SettingKeyContext.Provider>
}

/**
 * Names of object fields and enum choices: `configuration.school_settings.field.<name>`
 * and the setting's `settings.<key>.options.<value>` when the lang files have one, else
 * the name itself with spaces.
 */
function useNames(settingKey?: string | null) {
  const t = useT()
  const fromContext = useContext(SettingKeyContext)
  const { messages } = usePage().props
  const known = (key: string) => Object.hasOwn(messages, key)
  const owner = settingKey ?? fromContext
  return {
    field(name: string) {
      const key = `configuration.school_settings.field.${name}`
      return known(key) ? t(key) : name.replaceAll('_', ' ')
    },
    option(value: string | number) {
      if (owner) {
        const key = `settings.${owner}.options.${value}`
        if (known(key)) return t(key)
      }
      return String(value)
    },
  }
}

/**
 * A value as text by its type: "30 menit", "Senin, Selasa", "07.30", "15 Juli".
 * `settingKey` names the choices of an enum by the setting's own labels.
 */
export function useFormatSettingValue(settingKey?: string) {
  const t = useT()
  const names = useNames(settingKey)
  function format(value: SettingValue | undefined, type?: SettingTypeView): string {
    if (value === null || value === undefined || value === '') return t('configuration.value.empty')
    if (typeof value === 'boolean') return t(`configuration.value.${value ? 'on' : 'off'}`)
    const kind = type?.kind
    if (typeof value === 'number') {
      if (kind === 'weekday') return weekdayName(value)
      if (kind === 'enum') return names.option(value)
      if (kind === 'money_idr') return formatCurrency(value)
      if (kind && UNIT_KINDS.has(kind)) {
        return t(`configuration.school_settings.unit.${kind}`, { count: formatNumber(value) })
      }
      return formatNumber(value)
    }
    if (typeof value === 'string') {
      if (kind === 'time_of_day') return timeText(value)
      if (kind === 'date') return formatDate(value)
      if (kind === 'enum') return names.option(value)
      if (kind === 'month_day') {
        const [month, day] = value.split('-').map(Number)
        return month && day ? `${day} ${monthName(month)}` : value
      }
      return value
    }
    if (Array.isArray(value)) {
      if (value.length === 0) return t('configuration.value.empty')
      const of = type && isList(type) ? type.of : undefined
      return value.map((item) => format(item, of)).join(', ')
    }
    const parts = Object.entries(value).map(([field, item]) => {
      if (type?.kind === 'object' && 'fields' in type) {
        return `${names.field(field)}: ${format(item, type.fields[field])}`
      }
      if (type?.kind === 'map' && 'of' in type) {
        return `${type.key.kind === 'enum' ? names.option(field) : field}: ${format(item, type.of)}`
      }
      return `${names.field(field)}: ${format(item)}`
    })
    return parts.length ? parts.join('; ') : t('configuration.value.empty')
  }
  return format
}

/** A fresh value for a new list item or map row. */
function blankOf(type: SettingTypeView): SettingValue {
  if (type.kind === 'boolean') return false
  if (type.kind in NUMBER_MIN) return NUMBER_MIN[type.kind]
  if (type.kind === 'weekday') return 1
  if (type.kind === 'time_of_day') return '07:00'
  if (type.kind === 'month_day') return '01-01'
  if (type.kind === 'colour') return '#000000'
  if (isEnum(type)) return type.values[0] ?? ''
  if (isList(type)) return []
  if (type.kind === 'object' && 'fields' in type) {
    return Object.fromEntries(
      Object.entries(type.fields).map(([field, fieldType]) => [field, blankOf(fieldType)])
    )
  }
  if (type.kind === 'map') return {}
  return ''
}

type EditorProps = {
  type: SettingTypeView
  value: SettingValue
  onChange: (value: SettingValue) => void
  label: string
  hint?: string
  /** Hide the label visually (rows of a list or map name it already). */
  srOnlyLabel?: boolean
  /**
   * The id of the caller's error message for this value: the control is
   * marked invalid and described by it. Top level only; nested rows
   * do not repeat it.
   */
  errorId?: string
}

/** The ids that describe a control, or undefined when there are none. */
function describedByOf(...ids: (string | undefined)[]) {
  return ids.filter(Boolean).join(' ') || undefined
}

/** FormField's control props with the caller's error tied to the control. */
function withErrorId<
  P extends { 'aria-invalid': true | undefined; 'aria-describedby': string | undefined },
>(field: P, errorId: string | undefined): P {
  if (!errorId) return field
  return {
    ...field,
    'aria-invalid': true,
    'aria-describedby': describedByOf(field['aria-describedby'], errorId),
  }
}

/**
 * The editor of one value: a switch, number with its unit, time, date,
 * day and month, colour, choice or text; lists, objects and maps nest
 * these. Controlled: the caller keeps the value.
 */
export function ValueEditor(props: EditorProps) {
  const { type } = props
  if (type.kind === 'boolean') return <BooleanEditor {...props} />
  if (isList(type)) {
    if (type.of.kind === 'weekday' || isEnum(type.of)) return <ChoiceListEditor {...props} />
    return <ListEditor {...props} />
  }
  if (type.kind === 'object' && 'fields' in type) return <ObjectEditor {...props} />
  if (type.kind === 'map') return <MapEditor {...props} />
  if (type.kind === 'month_day') return <MonthDayEditor {...props} />
  if (type.kind === 'time_of_day') return <TimeOfDayEditor {...props} />
  return <SimpleEditor {...props} />
}

function BooleanEditor({ value, onChange, label, hint, errorId }: EditorProps) {
  const t = useT()
  const id = useId()
  return (
    <div className="space-y-1.5">
      <div className="flex min-h-11 items-center justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold">
          {label}
        </label>
        <div className="flex items-center gap-2 text-sm">
          <span aria-hidden className="text-muted-foreground">
            {t(`configuration.value.${value === true ? 'on' : 'off'}`)}
          </span>
          <Switch
            id={id}
            checked={value === true}
            onCheckedChange={(checked) => onChange(checked)}
            aria-invalid={errorId ? true : undefined}
            aria-describedby={describedByOf(hint ? `${id}-hint` : undefined, errorId)}
          />
        </div>
      </div>
      {hint && (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  )
}

function SimpleEditor({ type, value, onChange, label, hint, srOnlyLabel, errorId }: EditorProps) {
  const t = useT()
  const names = useNames()
  const kind = type.kind
  const hintText =
    hint ?? (type.kind === 'ref' ? t('configuration.school_settings.subject_hint') : undefined)

  return (
    <FormField label={label} hint={hintText} srOnlyLabel={srOnlyLabel}>
      {(field) => {
        if (isEnum(type) || kind === 'weekday') {
          const options = isEnum(type) ? type.values : WEEKDAYS
          return (
            <select
              {...withErrorId(field, errorId)}
              value={String(value ?? '')}
              onChange={(event) => {
                const picked = options.find((option) => String(option) === event.target.value)
                onChange(picked ?? null)
              }}
              className={cn(controlClass, 'h-11')}
            >
              {options.map((option) => (
                <option key={option} value={String(option)}>
                  {kind === 'weekday' ? weekdayName(Number(option)) : names.option(option)}
                </option>
              ))}
            </select>
          )
        }
        if (kind in NUMBER_MIN) {
          const fractional = 'fractional' in type && type.fractional === true
          return (
            <div className="flex items-center gap-2">
              <input
                {...withErrorId(field, errorId)}
                type="number"
                inputMode={fractional || kind === 'score' ? 'decimal' : 'numeric'}
                min={fractional ? 0.1 : NUMBER_MIN[kind]}
                max={kind === 'percent' || kind === 'score' ? 100 : undefined}
                step={fractional ? 0.1 : kind === 'score' ? 0.01 : 1}
                value={typeof value === 'number' ? value : ''}
                onChange={(event) =>
                  onChange(event.target.value === '' ? null : Number(event.target.value))
                }
                className={cn(controlClass, 'h-11 max-w-40 tabular-nums')}
              />
              {UNIT_KINDS.has(kind) && (
                <span className="text-sm text-muted-foreground">
                  {t(`configuration.school_settings.unit_name.${kind}`)}
                </span>
              )}
            </div>
          )
        }
        const inputType = kind === 'date' ? 'date' : kind === 'colour' ? 'color' : 'text'
        return (
          <input
            {...withErrorId(field, errorId)}
            type={inputType}
            value={typeof value === 'string' ? value : ''}
            onChange={(event) =>
              onChange(
                kind === 'ref' && type.kind === 'ref' && 'to' in type && type.to === 'subject'
                  ? event.target.value.toUpperCase()
                  : event.target.value
              )
            }
            className={cn(
              controlClass,
              'h-11',
              kind === 'date' ? 'max-w-48' : null,
              kind === 'colour' ? 'max-w-24 p-1' : null
            )}
          />
        )
      }}
    </FormField>
  )
}

/**
 * A time of day typed as `07.30` (24-hour, D-590), stored as `HH:MM`.
 * The typed text stays in the field while it is not a time yet; the
 * value then carries that text, so the change flow refuses it if it is
 * sent anyway, and the field says what to fix.
 */
function TimeOfDayEditor({ value, onChange, label, hint, srOnlyLabel, errorId }: EditorProps) {
  const t = useT()
  const stored = typeof value === 'string' ? value : ''
  const [text, setText] = useState(() => timeOfDayText(stored))
  const [base, setBase] = useState(stored)
  // A value changed from outside (reset, reload) replaces the typed text.
  if (base !== stored) {
    setBase(stored)
    if (parseTimeOfDay(text) !== stored) setText(timeOfDayText(stored))
  }
  const invalid = text.trim() !== '' && parseTimeOfDay(text) === null
  const hintText = [hint, t('configuration.value.time_hint')].filter(Boolean).join(' ')
  return (
    <FormField
      label={label}
      hint={hintText}
      error={invalid ? t('configuration.value.time_invalid') : undefined}
      srOnlyLabel={srOnlyLabel}
    >
      {(field) => (
        <TimeOfDayInput
          {...withErrorId(field, errorId)}
          value={text}
          onChange={(next) => {
            setText(next)
            const parsed = parseTimeOfDay(next)
            const nextValue = parsed ?? next
            setBase(nextValue)
            onChange(nextValue)
          }}
        />
      )}
    </FormField>
  )
}

/** `MM-DD` as a day and a month. */
function MonthDayEditor({ value, onChange, label, hint, errorId }: EditorProps) {
  const t = useT()
  const id = useId()
  const [month, day] = typeof value === 'string' ? value.split('-').map(Number) : [1, 1]
  const set = (nextMonth: number, nextDay: number) =>
    onChange(`${String(nextMonth).padStart(2, '0')}-${String(nextDay).padStart(2, '0')}`)
  return (
    <fieldset
      className="space-y-1.5"
      aria-describedby={describedByOf(hint ? `${id}-hint` : undefined, errorId)}
    >
      <legend className="text-sm font-semibold">{label}</legend>
      <div className="flex flex-wrap gap-2">
        <select
          aria-label={t('configuration.school_settings.day')}
          value={day || 1}
          onChange={(event) => set(month || 1, Number(event.target.value))}
          className={cn(controlClass, 'h-11 w-24')}
        >
          {DAYS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <select
          aria-label={t('configuration.school_settings.month')}
          value={month || 1}
          onChange={(event) => set(Number(event.target.value), day || 1)}
          className={cn(controlClass, 'h-11 w-44')}
        >
          {MONTHS.map((option) => (
            <option key={option} value={option}>
              {monthName(option)}
            </option>
          ))}
        </select>
      </div>
      {hint && (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
    </fieldset>
  )
}

/** Weekdays or enum choices as checkboxes, kept in their natural order. */
function ChoiceListEditor({ type, value, onChange, label, hint, errorId }: EditorProps) {
  const names = useNames()
  const id = useId()
  const of = (type as { of: SettingTypeView }).of
  const options: readonly (string | number)[] = isEnum(of) ? of.values : WEEKDAYS
  const picked = Array.isArray(value) ? value : []
  return (
    <fieldset
      className="space-y-1.5"
      aria-describedby={describedByOf(hint ? `${id}-hint` : undefined, errorId)}
    >
      <legend className="text-sm font-semibold">{label}</legend>
      {hint && (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
      <div className="grid gap-x-4 sm:grid-cols-2">
        {options.map((option) => {
          const checked = picked.includes(option)
          return (
            <label
              key={option}
              className="flex min-h-11 cursor-pointer items-center gap-3 text-sm"
              data-testid={`choice-${option}`}
            >
              <Checkbox
                checked={checked}
                onCheckedChange={(next) =>
                  onChange(
                    options.filter((item) =>
                      item === option ? next === true : picked.includes(item)
                    )
                  )
                }
              />
              {of.kind === 'weekday' ? weekdayName(Number(option)) : names.option(option)}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

function ListEditor({ type, value, onChange, label, hint, errorId }: EditorProps) {
  const t = useT()
  const id = useId()
  const of = (type as { of: SettingTypeView }).of
  const items = Array.isArray(value) ? value : []
  const set = (index: number, item: SettingValue) =>
    onChange(items.map((current, at) => (at === index ? item : current)))
  return (
    <fieldset
      className="space-y-2"
      aria-describedby={describedByOf(hint ? `${id}-hint` : undefined, errorId)}
    >
      <legend className="text-sm font-semibold">{label}</legend>
      {hint && (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
      {items.length === 0 && (
        <p className="text-sm text-muted-foreground">
          {t('configuration.school_settings.no_items')}
        </p>
      )}
      <ul className="space-y-2">
        {items.map((item, index) => (
          <li key={index} className="flex items-end gap-2">
            <div className="min-w-0 flex-1">
              <ValueEditor
                type={of}
                value={item}
                onChange={(next) => set(index, next)}
                label={t('configuration.school_settings.item', { number: index + 1 })}
                srOnlyLabel
              />
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={t('configuration.school_settings.remove_item', { number: index + 1 })}
              onClick={() => onChange(items.filter((_, at) => at !== index))}
            >
              <Icon name="delete" size={16} />
            </Button>
          </li>
        ))}
      </ul>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => onChange([...items, blankOf(of)])}
      >
        <Icon name="add" size={16} />
        {t('configuration.school_settings.add_item')}
      </Button>
    </fieldset>
  )
}

function ObjectEditor({ type, value, onChange, label, hint, errorId }: EditorProps) {
  const names = useNames()
  const id = useId()
  const fields = (type as { fields: Record<string, SettingTypeView> }).fields
  const current = isObject(value) ? value : {}
  return (
    <fieldset
      className="space-y-3 rounded-lg border p-3"
      aria-describedby={describedByOf(hint ? `${id}-hint` : undefined, errorId)}
    >
      <legend className="px-1 text-sm font-semibold">{label}</legend>
      {hint && (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
      {Object.entries(fields).map(([field, fieldType]) => (
        <ValueEditor
          key={field}
          type={fieldType}
          value={current[field] ?? blankOf(fieldType)}
          onChange={(next) => onChange({ ...current, [field]: next })}
          label={names.field(field)}
        />
      ))}
    </fieldset>
  )
}

/** Keys from a code list, each with a value of one type; rows can be added and removed. */
function MapEditor({ type, value, onChange, label, hint, errorId }: EditorProps) {
  const t = useT()
  const names = useNames()
  const id = useId()
  const map = type as Extract<SettingTypeView, { kind: 'map' }>
  const entries = Object.entries(isObject(value) ? value : {})
  const rebuild = (next: [string, SettingValue][]) => onChange(Object.fromEntries(next))
  const keyOptions = map.key.kind === 'enum' ? map.key.values : null
  const unusedKey = keyOptions?.find((option) => !entries.some(([key]) => key === option))
  return (
    <fieldset
      className="space-y-2"
      aria-describedby={describedByOf(hint ? `${id}-hint` : undefined, errorId)}
    >
      <legend className="text-sm font-semibold">{label}</legend>
      {hint && (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
      {entries.length === 0 && (
        <p className="text-sm text-muted-foreground">
          {t('configuration.school_settings.no_items')}
        </p>
      )}
      <ul className="space-y-2">
        {entries.map(([key, item], index) => (
          <li key={index} className="flex flex-wrap items-end gap-2 rounded-lg border p-2">
            <FormField
              label={
                map.key.kind === 'ref' && map.key.to === 'subject'
                  ? t('configuration.school_settings.subject_code')
                  : t('configuration.school_settings.key')
              }
              className="w-36"
            >
              {(field) =>
                keyOptions ? (
                  <select
                    {...field}
                    value={key}
                    onChange={(event) =>
                      rebuild(
                        entries.map((entry, at) =>
                          at === index ? [event.target.value, entry[1]] : entry
                        )
                      )
                    }
                    className={cn(controlClass, 'h-11')}
                  >
                    {keyOptions.map((option) => (
                      <option key={option} value={option}>
                        {names.option(option)}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    {...field}
                    type="text"
                    value={key}
                    onChange={(event) =>
                      rebuild(
                        entries.map((entry, at) =>
                          at === index ? [event.target.value.toUpperCase(), entry[1]] : entry
                        )
                      )
                    }
                    className={cn(controlClass, 'h-11')}
                  />
                )
              }
            </FormField>
            <div className="min-w-0 flex-1">
              <ValueEditor
                type={map.of}
                value={item}
                onChange={(next) =>
                  rebuild(entries.map((entry, at) => (at === index ? [entry[0], next] : entry)))
                }
                label={t('configuration.school_settings.map_value')}
              />
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={t('configuration.school_settings.remove_item', { number: index + 1 })}
              onClick={() => rebuild(entries.filter((_, at) => at !== index))}
            >
              <Icon name="delete" size={16} />
            </Button>
          </li>
        ))}
      </ul>
      {(keyOptions === null ? !entries.some(([key]) => key === '') : unusedKey !== undefined) && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => rebuild([...entries, [unusedKey ?? '', blankOf(map.of)]])}
        >
          <Icon name="add" size={16} />
          {t('configuration.school_settings.add_item')}
        </Button>
      )}
    </fieldset>
  )
}
