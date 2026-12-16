import { Input } from '~/components/ui/input'
import { tidyTimeOfDay } from '~/lib/time_of_day'
import { cn } from '~/lib/utils'

/**
 * A time of day typed as `07.30` in 24-hour format (D-590): a text field
 * with the numeric keypad, never the browser's time input (AM/PM on
 * some systems). It also takes `07:30` and `0730`, and tidies the text
 * to `07.30` when the person leaves it. The caller shows the hint
 * "Format 24 jam, misalnya 07.30" and the error, and parses the text
 * with `parseTimeOfDay`.
 */
export function TimeOfDayInput({
  value,
  onChange,
  className,
  ...aria
}: {
  'value': string
  'onChange': (value: string) => void
  'className'?: string
  'id'?: string
  'aria-invalid'?: true | undefined
  'aria-describedby'?: string | undefined
  'aria-label'?: string
}) {
  return (
    <Input
      {...aria}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      spellCheck={false}
      maxLength={5}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      onBlur={(event) => {
        const tidy = tidyTimeOfDay(event.target.value)
        if (tidy !== event.target.value) onChange(tidy)
      }}
      className={cn('max-w-32 tabular-nums', className)}
      data-testid="time-of-day-input"
    />
  )
}
