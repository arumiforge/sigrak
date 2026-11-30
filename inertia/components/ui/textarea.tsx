import * as React from 'react'
import { controlClass } from '~/components/ui/input'
import { useT } from '~/lib/i18n'
import { formatNumber } from '~/lib/format'
import { cn } from '~/lib/utils'

/**
 * shadcn/studio Pro textarea (`radix`, D-494; studio variants
 * `components/textarea/textarea-NN.tsx`: auto-growing, the character
 * counter, the invalid state) on the SIGRAK tokens (design system,
 * Forms: "Textarea with counter", e.g. the optional AI note).
 *
 * It grows with its text (`field-sizing: content`) between `min-h-24`
 * and `max-h-80`. With `maxLength` it shows "12 dari 500 karakter" under
 * the field, read out politely once the person is near the limit; the
 * browser keeps the limit, a pasted text over it shows how much to cut.
 */
function Textarea({
  className,
  maxLength,
  showCount = maxLength !== undefined,
  value,
  defaultValue,
  onChange,
  'aria-describedby': describedBy,
  ...props
}: React.ComponentProps<'textarea'> & { showCount?: boolean }) {
  const t = useT()
  const [length, setLength] = React.useState(() => String(value ?? defaultValue ?? '').length)
  const counterId = React.useId()
  const current = value !== undefined ? String(value).length : length

  const textarea = (
    <textarea
      data-slot="textarea"
      maxLength={maxLength}
      value={value}
      defaultValue={defaultValue}
      onChange={(event) => {
        setLength(event.target.value.length)
        onChange?.(event)
      }}
      aria-describedby={
        showCount && maxLength
          ? [describedBy, counterId].filter(Boolean).join(' ')
          : describedBy || undefined
      }
      className={cn(
        controlClass,
        'field-sizing-content max-h-80 min-h-24 resize-y py-2.5 leading-relaxed',
        className
      )}
      {...props}
    />
  )

  if (!showCount || !maxLength) return textarea

  const over = current - maxLength
  const near = current >= maxLength * 0.9
  return (
    <div data-slot="textarea-with-count" className="space-y-1">
      {textarea}
      <p
        id={counterId}
        aria-live={near ? 'polite' : 'off'}
        className={cn(
          'text-right text-xs tabular-nums',
          over > 0 ? 'font-semibold text-destructive' : 'text-muted-foreground'
        )}
      >
        {over > 0
          ? t('common.components.characters_over', { count: formatNumber(over) })
          : t('common.components.characters', {
              count: formatNumber(current),
              max: formatNumber(maxLength),
            })}
      </p>
    </div>
  )
}

export { Textarea }
