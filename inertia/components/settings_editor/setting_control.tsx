import { useId } from 'react'
import { Icon } from '~/components/icon'
import { TimeOfDayInput } from '~/components/patterns/time_of_day_input'
import { Button } from '~/components/ui/button'
import { Checkbox } from '~/components/ui/checkbox'
import { DatePicker } from '~/components/ui/date_picker'
import { Input, InputGroup } from '~/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select'
import { Switch } from '~/components/ui/switch'
import { useT } from '~/lib/i18n'
import { cn } from '~/lib/utils'
import {
  itemControlOf,
  type DraftInput,
  type SettingControl,
  type SettingTypeView,
} from './settings_draft'

/** Ids and ARIA the field's label, help and error give the control. */
export type ControlAria = {
  'id': string
  'aria-invalid': true | undefined
  'aria-describedby': string | undefined
}

/** The choices of an enum: the server's labels, else the plain values. */
function choicesOf(type: SettingTypeView) {
  if (type.options && type.options.length > 0) return type.options
  return (type.values ?? []).map((value) => ({ value, label: String(value) }))
}

/**
 * One plain value's control (`control` of the task contract): number,
 * text, choice, colour, time or date. Only the type is checked, on the
 * page and again on the server (D-557).
 */
function ScalarControl({
  control,
  type,
  value,
  onChange,
  label,
  aria,
}: {
  control: SettingControl
  type: SettingTypeView
  value: string
  onChange: (value: string) => void
  label: string
  aria: ControlAria
}) {
  const t = useT()
  if (control === 'enum') {
    return (
      <Select value={value === '' ? undefined : value} onValueChange={onChange}>
        <SelectTrigger {...aria} className="sm:max-w-sm">
          <SelectValue placeholder={t('settings_editor.control.choose')} />
        </SelectTrigger>
        <SelectContent>
          {choicesOf(type).map((choice) => (
            <SelectItem key={String(choice.value)} value={String(choice.value)}>
              {choice.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    )
  }
  if (control === 'date') {
    return (
      <DatePicker
        {...aria}
        label={label}
        value={value === '' ? null : value}
        onValueChange={(next) => onChange(next ?? '')}
        className="sm:max-w-sm"
      />
    )
  }
  if (control === 'time') {
    // 24-hour text field (D-590): the browser's time input shows AM/PM on some systems.
    const hintId = `${aria.id}-time-hint`
    return (
      <div className="space-y-1">
        <TimeOfDayInput
          {...aria}
          aria-describedby={[hintId, aria['aria-describedby']].filter(Boolean).join(' ')}
          value={value}
          onChange={onChange}
        />
        <p id={hintId} className="text-xs text-muted-foreground">
          {t('settings_editor.control.time_hint')}
        </p>
      </div>
    )
  }
  if (control === 'colour') {
    const valid = /^#[0-9a-fA-F]{6}$/.test(value)
    return (
      <div className="flex items-center gap-2 sm:max-w-sm">
        <input
          type="color"
          aria-label={t('settings_editor.control.colour_picker')}
          value={valid ? value : '#000000'}
          onChange={(event) => onChange(event.target.value.toUpperCase())}
          className="size-11 shrink-0 cursor-pointer rounded-md border border-input bg-card p-1"
        />
        <Input
          {...aria}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          spellCheck={false}
          autoComplete="off"
          className="font-mono"
        />
      </div>
    )
  }
  if (control === 'integer' || control === 'decimal') {
    const input = (
      <Input
        {...aria}
        inputMode={control === 'integer' ? 'numeric' : 'decimal'}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete="off"
        className="tabular-nums"
      />
    )
    return (
      <div className="sm:max-w-48">
        {type.unit ? (
          <InputGroup
            end={
              <span className="pe-3 text-sm" aria-hidden>
                {type.unit}
              </span>
            }
          >
            {input}
          </InputGroup>
        ) : (
          input
        )}
      </div>
    )
  }
  return (
    <Input
      {...aria}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      autoComplete="off"
    />
  )
}

/** A list of choices: one checkbox per choice, the order of the choices kept. */
function ChoiceListControl({
  type,
  value,
  onChange,
  aria,
}: {
  type: SettingTypeView
  value: string[]
  onChange: (value: string[]) => void
  aria: ControlAria
}) {
  const choices = choicesOf(type.of ?? { kind: 'enum' })
  const id = useId()
  return (
    <div
      role="group"
      aria-labelledby={`${aria.id}-label`}
      aria-describedby={aria['aria-describedby']}
      aria-invalid={aria['aria-invalid']}
      id={aria.id}
      className="grid gap-1 sm:grid-cols-2"
    >
      {choices.map((choice, index) => {
        const checked = value.includes(String(choice.value))
        const itemId = `${id}-${index}`
        return (
          <label
            key={String(choice.value)}
            htmlFor={itemId}
            className="flex min-h-11 items-center gap-3 text-sm"
          >
            <Checkbox
              id={itemId}
              checked={checked}
              onCheckedChange={(next) => {
                const picked = new Set(value)
                if (next === true) picked.add(String(choice.value))
                else picked.delete(String(choice.value))
                onChange(choices.map((c) => String(c.value)).filter((v) => picked.has(v)))
              }}
            />
            {choice.label}
          </label>
        )
      })}
    </div>
  )
}

/** A list of plain values: one row per item, "Tambah butir" and a remove button per row. */
function ItemListControl({
  type,
  value,
  onChange,
  label,
  aria,
}: {
  type: SettingTypeView
  value: string[]
  onChange: (value: string[]) => void
  label: string
  aria: ControlAria
}) {
  const t = useT()
  const itemControl = itemControlOf(type)
  const of = type.of ?? { kind: 'text' }
  return (
    <div
      role="group"
      id={aria.id}
      aria-labelledby={`${aria.id}-label`}
      aria-describedby={aria['aria-describedby']}
      className="space-y-2"
    >
      {value.length === 0 && (
        <p className="text-sm text-muted-foreground">{t('settings_editor.control.list_empty')}</p>
      )}
      {value.map((item, index) => {
        const position = index + 1
        return (
          <div key={index} className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <ScalarControl
                control={itemControl}
                type={of}
                value={item}
                label={t('settings_editor.control.item', { index: position })}
                onChange={(next) => onChange(value.map((old, at) => (at === index ? next : old)))}
                aria={{
                  'id': `${aria.id}-item-${index}`,
                  'aria-invalid': aria['aria-invalid'],
                  'aria-describedby': undefined,
                }}
              />
              <span className="sr-only">
                {t('settings_editor.control.item_of', { index: position, label })}
              </span>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={t('settings_editor.control.remove_item', { index: position })}
              onClick={() => onChange(value.filter((_, at) => at !== index))}
            >
              <Icon name="delete" size={18} />
            </Button>
          </div>
        )
      })}
      <Button type="button" variant="outline" size="sm" onClick={() => onChange([...value, ''])}>
        <Icon name="add" size={16} />
        {t('settings_editor.control.add_item')}
      </Button>
    </div>
  )
}

/**
 * The control of a field by its `control`: a switch for yes or no, a
 * choice list, rows for a list, an input for the rest. The value is the
 * person's input; the page turns it into the plain value on send.
 */
export function SettingControlInput({
  control,
  type,
  input,
  onChange,
  label,
  aria,
}: {
  control: SettingControl
  type: SettingTypeView
  input: DraftInput
  onChange: (input: DraftInput) => void
  label: string
  aria: ControlAria
}) {
  const t = useT()
  if (control === 'boolean') {
    const on = input === true
    return (
      <div className="flex min-h-11 items-center gap-3">
        <Switch
          id={aria.id}
          aria-describedby={aria['aria-describedby']}
          aria-labelledby={`${aria.id}-label`}
          checked={on}
          onCheckedChange={(next) => onChange(next)}
        />
        <span className={cn('text-sm font-semibold', !on && 'text-muted-foreground')} aria-hidden>
          {t(`settings_editor.control.${on ? 'on' : 'off'}`)}
        </span>
      </div>
    )
  }
  if (control === 'list') {
    const items = Array.isArray(input) ? input : []
    return itemControlOf(type) === 'enum' ? (
      <ChoiceListControl type={type} value={items} onChange={onChange} aria={aria} />
    ) : (
      <ItemListControl type={type} value={items} onChange={onChange} label={label} aria={aria} />
    )
  }
  return (
    <ScalarControl
      control={control}
      type={type}
      value={typeof input === 'string' ? input : String(input)}
      onChange={onChange}
      label={label}
      aria={aria}
    />
  )
}
