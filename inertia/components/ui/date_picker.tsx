import * as React from 'react'
import type { DateRange } from 'react-day-picker'
import { Icon } from '~/components/icon'
import { Button } from '~/components/ui/button'
import { Calendar } from '~/components/ui/calendar'
import { controlClass } from '~/components/ui/input'
import { ResponsivePopover } from '~/components/ui/popover'
import { formatDate, isoToLocalDate, localDateToIso } from '~/lib/dates'
import { useT } from '~/lib/i18n'
import { useIsDesktop } from '~/lib/media'
import { cn } from '~/lib/utils'

/**
 * Date and range pickers (studio `components/date-picker/date-picker-NN.tsx`,
 * `radix`, D-494): a field-like button that shows the date as
 * "25 November 2026" and opens the Indonesian calendar. The calendar is
 * wider than 320 px, so on phones it opens in a bottom sheet (D-503);
 * on laptops in a popover. Values are plain `YYYY-MM-DD` strings, the
 * format the server sends and validates, so no device time zone shifts
 * a day; with `name` a hidden input posts it.
 */

type PickerBase = {
  'id'?: string
  'name'?: string
  'placeholder'?: string
  /** Title of the bottom sheet on phones and the popover's accessible name (the field's label). */
  'label': string
  'disabled'?: boolean
  /** Earliest and latest choosable dates (`YYYY-MM-DD`). */
  'min'?: string
  'max'?: string
  'className'?: string
  'aria-invalid'?: boolean | 'true' | 'false'
  'aria-describedby'?: string
}

function TriggerButton({
  id,
  disabled,
  empty,
  text,
  className,
  ...props
}: {
  'id'?: string
  'disabled'?: boolean
  'empty': boolean
  'text': string
  'className'?: string
  'aria-invalid'?: boolean | 'true' | 'false'
  'aria-describedby'?: string
}) {
  return (
    <button
      type="button"
      id={id}
      disabled={disabled}
      className={cn(
        controlClass,
        'flex h-11 items-center justify-between gap-2 text-start',
        empty && 'text-muted-foreground',
        className
      )}
      {...props}
      data-slot="date-picker-trigger"
    >
      <span className="min-w-0 truncate">{text}</span>
      <Icon name="calendar" size={18} className="text-muted-foreground" />
    </button>
  )
}

function disabledDays(min?: string, max?: string) {
  const before = isoToLocalDate(min)
  const after = isoToLocalDate(max)
  return [...(before ? [{ before }] : []), ...(after ? [{ after }] : [])]
}

function DatePicker({
  value,
  onValueChange,
  label,
  placeholder,
  min,
  max,
  name,
  id,
  disabled,
  className,
  ...aria
}: PickerBase & {
  value: string | null
  onValueChange: (value: string | null) => void
}) {
  const t = useT()
  const [open, setOpen] = React.useState(false)
  const selected = isoToLocalDate(value)

  return (
    <>
      <ResponsivePopover
        open={open}
        onOpenChange={setOpen}
        title={label}
        className="w-auto p-0"
        trigger={
          <TriggerButton
            id={id}
            disabled={disabled}
            empty={!value}
            text={
              value ? formatDate(value) : (placeholder ?? t('common.components.date_placeholder'))
            }
            className={className}
            {...aria}
          />
        }
      >
        <div className="flex flex-col items-center">
          <Calendar
            mode="single"
            selected={selected}
            defaultMonth={selected}
            disabled={disabledDays(min, max)}
            onSelect={(date) => {
              onValueChange(date ? localDateToIso(date) : null)
              setOpen(false)
            }}
          />
          <div className="flex w-full justify-between gap-2 border-t p-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                onValueChange(localDateToIso(new Date()))
                setOpen(false)
              }}
            >
              {t('common.components.today')}
            </Button>
            {value && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  onValueChange(null)
                  setOpen(false)
                }}
              >
                {t('common.components.clear')}
              </Button>
            )}
          </div>
        </div>
      </ResponsivePopover>
      {name && <input type="hidden" name={name} value={value ?? ''} />}
    </>
  )
}

type IsoRange = { from: string | null; until: string | null }

function DateRangePicker({
  value,
  onValueChange,
  label,
  placeholder,
  min,
  max,
  name,
  id,
  disabled,
  months = 2,
  className,
  ...aria
}: PickerBase & {
  value: IsoRange
  onValueChange: (value: IsoRange) => void
  /** Months side by side on laptops (one on phones). */
  months?: number
}) {
  const t = useT()
  const desktop = useIsDesktop()
  const selected: DateRange | undefined = value.from
    ? { from: isoToLocalDate(value.from), to: isoToLocalDate(value.until) }
    : undefined
  const text =
    value.from && value.until
      ? t('common.components.date_range', {
          from: formatDate(value.from),
          until: formatDate(value.until),
        })
      : value.from
        ? formatDate(value.from)
        : (placeholder ?? t('common.components.date_range_placeholder'))

  return (
    <>
      <ResponsivePopover
        title={label}
        className="w-auto p-0"
        trigger={
          <TriggerButton
            id={id}
            disabled={disabled}
            empty={!value.from}
            text={text}
            className={className}
            {...aria}
          />
        }
      >
        <div className="flex flex-col items-center">
          <Calendar
            mode="range"
            selected={selected}
            defaultMonth={selected?.from}
            numberOfMonths={desktop ? months : 1}
            disabled={disabledDays(min, max)}
            onSelect={(range) =>
              onValueChange({
                from: range?.from ? localDateToIso(range.from) : null,
                until: range?.to ? localDateToIso(range.to) : null,
              })
            }
          />
          {value.from && (
            <div className="flex w-full justify-end border-t p-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onValueChange({ from: null, until: null })}
              >
                {t('common.components.clear')}
              </Button>
            </div>
          )}
        </div>
      </ResponsivePopover>
      {name && (
        <>
          <input type="hidden" name={`${name}[from]`} value={value.from ?? ''} />
          <input type="hidden" name={`${name}[until]`} value={value.until ?? ''} />
        </>
      )}
    </>
  )
}

export { DatePicker, DateRangePicker, type IsoRange }
