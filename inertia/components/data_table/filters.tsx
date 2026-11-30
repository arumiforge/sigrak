import { useId } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Icon } from '~/components/icon'
import { Button } from '~/components/ui/button'
import { Checkbox } from '~/components/ui/checkbox'
import { DatePicker } from '~/components/ui/date_picker'
import { Input } from '~/components/ui/input'
import { RadioGroup, RadioGroupItem } from '~/components/ui/radio_group'
import { formatNumber, formatShortDate } from '~/lib/format'
import { useT } from '~/lib/i18n'
import { transition } from '~/lib/motion'
import type { FilterValue, RangeValue } from './table_state'
import type { DataColumn } from './types'

type T = ReturnType<typeof useT>

function optionLabel<Row>(column: DataColumn<Row>, value: string) {
  return column.filter?.options?.find((option) => option.value === value)?.label ?? value
}

/** "Status: Aktif, +2 lagi", the words a chip and its remove button use. */
export function filterSummary<Row>(column: DataColumn<Row>, value: FilterValue, t: T): string {
  if (typeof value === 'boolean') return value ? t('table.filters.yes') : t('table.filters.no')
  if (typeof value === 'string') return `“${value}”`
  if (Array.isArray(value)) {
    const labels = value.map((item) => optionLabel(column, item))
    return labels.length > 1
      ? t('table.filters.more', { first: labels[0], count: labels.length - 1 })
      : (labels[0] ?? '')
  }
  const show = (text?: string) => {
    if (!text) return ''
    if (column.filter?.kind === 'date') return formatShortDate(text)
    const number = Number(text.replace(/\./g, '').replace(',', '.'))
    return Number.isFinite(number) ? formatNumber(number) : text
  }
  const number = column.filter?.kind === 'number'
  if (value.from && value.to)
    return t('table.filters.range', { from: show(value.from), to: show(value.to) })
  if (value.from) {
    return number
      ? t('table.filters.range_min', { min: show(value.from) })
      : t('table.filters.range_from', { from: show(value.from) })
  }
  return number
    ? t('table.filters.range_max', { max: show(value.to) })
    : t('table.filters.range_to', { to: show(value.to) })
}

/** One filter's editor, by kind. `undefined` clears it. */
export function FilterEditor<Row>({
  column,
  value,
  onChange,
}: {
  column: DataColumn<Row>
  value: FilterValue | undefined
  onChange: (value: FilterValue | undefined) => void
}) {
  const t = useT()
  const id = useId()
  const kind = column.filter?.kind
  const options = column.filter?.options ?? []

  if (kind === 'multi') {
    const chosen = Array.isArray(value) ? value : []
    return (
      <fieldset className="space-y-1">
        <legend className="mb-1 text-sm font-semibold">{column.header}</legend>
        {options.map((option, index) => {
          const optionId = `${id}-${index}`
          const checked = chosen.includes(option.value)
          return (
            <div key={option.value} className="flex min-h-9 items-center gap-3">
              <Checkbox
                id={optionId}
                checked={checked}
                onCheckedChange={(next) => {
                  const values = next
                    ? [...chosen, option.value]
                    : chosen.filter((item) => item !== option.value)
                  onChange(values.length > 0 ? values : undefined)
                }}
              />
              <label htmlFor={optionId} className="flex-1 cursor-pointer text-sm">
                {option.label}
              </label>
            </div>
          )
        })}
      </fieldset>
    )
  }

  if (kind === 'select' || kind === 'boolean') {
    const choices =
      kind === 'boolean'
        ? [
            { value: 'true', label: t('table.filters.yes') },
            { value: 'false', label: t('table.filters.no') },
          ]
        : options
    const current =
      kind === 'boolean'
        ? typeof value === 'boolean'
          ? String(value)
          : ''
        : Array.isArray(value)
          ? (value[0] ?? '')
          : ''
    return (
      <fieldset>
        <legend className="mb-2 text-sm font-semibold">{column.header}</legend>
        <RadioGroup
          value={current}
          onValueChange={(next) => {
            if (next === '') onChange(undefined)
            else if (kind === 'boolean') onChange(next === 'true')
            else onChange([next])
          }}
          className="gap-1"
        >
          {[{ value: '', label: t('table.filters.any') }, ...choices].map((choice, index) => (
            <div key={choice.value} className="flex min-h-9 items-center gap-3">
              <RadioGroupItem value={choice.value} id={`${id}-${index}`} />
              <label htmlFor={`${id}-${index}`} className="flex-1 cursor-pointer text-sm">
                {choice.label}
              </label>
            </div>
          ))}
        </RadioGroup>
      </fieldset>
    )
  }

  if (kind === 'text') {
    return (
      <div className="space-y-1.5">
        <label htmlFor={id} className="text-sm font-semibold">
          {column.header}
        </label>
        <Input
          id={id}
          value={typeof value === 'string' ? value : ''}
          placeholder={t('table.filters.contains')}
          maxLength={100}
          onChange={(event) => onChange(event.target.value || undefined)}
        />
      </div>
    )
  }

  const range: RangeValue = value && typeof value === 'object' && !Array.isArray(value) ? value : {}
  const setRange = (next: RangeValue) => {
    const clean = {
      ...(next.from && { from: next.from }),
      ...(next.to && { to: next.to }),
    }
    onChange(clean.from || clean.to ? clean : undefined)
  }

  if (kind === 'date') {
    return (
      <fieldset className="space-y-2">
        <legend className="text-sm font-semibold">{column.header}</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          <div className="space-y-1">
            <span className="text-xs text-muted-foreground" id={`${id}-from`}>
              {t('table.filters.from')}
            </span>
            <DatePicker
              label={`${column.header} – ${t('table.filters.from')}`}
              aria-describedby={`${id}-from`}
              value={range.from ?? null}
              max={range.to}
              onValueChange={(from) => setRange({ ...range, from: from ?? undefined })}
            />
          </div>
          <div className="space-y-1">
            <span className="text-xs text-muted-foreground" id={`${id}-to`}>
              {t('table.filters.to')}
            </span>
            <DatePicker
              label={`${column.header} – ${t('table.filters.to')}`}
              aria-describedby={`${id}-to`}
              value={range.to ?? null}
              min={range.from}
              onValueChange={(to) => setRange({ ...range, to: to ?? undefined })}
            />
          </div>
        </div>
      </fieldset>
    )
  }

  // number
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-semibold">{column.header}</legend>
      <div className="grid grid-cols-2 gap-2">
        <label className="space-y-1 text-xs text-muted-foreground">
          <span>{t('table.filters.min')}</span>
          <Input
            inputMode="decimal"
            value={range.from ?? ''}
            onChange={(event) => setRange({ ...range, from: event.target.value.trim() })}
          />
        </label>
        <label className="space-y-1 text-xs text-muted-foreground">
          <span>{t('table.filters.max')}</span>
          <Input
            inputMode="decimal"
            value={range.to ?? ''}
            onChange={(event) => setRange({ ...range, to: event.target.value.trim() })}
          />
        </label>
      </div>
    </fieldset>
  )
}

/** The active filters as removable chips, with "Hapus semua filter". */
export function FilterChips<Row>({
  columns,
  filters,
  search,
  onRemove,
  onClearSearch,
  onClearAll,
}: {
  columns: DataColumn<Row>[]
  filters: [string, FilterValue][]
  search?: string
  onRemove: (id: string) => void
  onClearSearch: () => void
  onClearAll: () => void
}) {
  const t = useT()
  const byId = new Map(columns.map((column) => [column.id, column]))
  const chips = [
    ...(search ? [{ id: '__search', label: t('table.search.label'), text: `“${search}”` }] : []),
    ...filters.flatMap(([id, value]) => {
      const column = byId.get(id)
      return column ? [{ id, label: column.header, text: filterSummary(column, value, t) }] : []
    }),
  ]
  if (chips.length === 0) return null

  return (
    <div
      className="flex flex-wrap items-center gap-2"
      role="group"
      aria-label={t('table.filters.active')}
    >
      <AnimatePresence initial={false}>
        {chips.map((chip) => (
          <motion.span
            key={chip.id}
            layout
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={transition.move}
            className="inline-flex max-w-full items-center gap-1 rounded-full border bg-accent ps-3 text-sm text-accent-foreground"
          >
            <span className="min-w-0 truncate">
              <span className="font-semibold">{chip.label}:</span> {chip.text}
            </span>
            <button
              type="button"
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-full hover:bg-foreground/10"
              aria-label={t('table.filters.remove', { label: `${chip.label} ${chip.text}` })}
              onClick={() => (chip.id === '__search' ? onClearSearch() : onRemove(chip.id))}
            >
              <Icon name="close" size={16} />
            </button>
          </motion.span>
        ))}
      </AnimatePresence>
      <Button type="button" variant="link" size="sm" className="h-9" onClick={onClearAll}>
        {t('table.filters.clear_all')}
      </Button>
    </div>
  )
}
