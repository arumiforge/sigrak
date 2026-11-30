import * as React from 'react'
import { Icon } from '~/components/icon'
import { Input } from '~/components/ui/input'
import { useT } from '~/lib/i18n'
import { formatPhoneInput } from '~/lib/phone'
import { cn } from '~/lib/utils'

/**
 * Phone and WhatsApp input for Indonesian numbers (studio
 * `ui/phone-input.tsx`, `radix`, D-494, which picks a country with
 * react-phone-number-input; SIGRAK takes Indonesian mobile numbers only,
 * D-502, so the country list is gone). Shown as people write them:
 * `0812-3456-7890`, grouped while typing; a pasted `+62 812…` or
 * `62812…` becomes `0812-…`. The server normalises to `+628…` and
 * refuses landlines and foreign numbers (app/accounts/phone.ts, the same
 * code formats here). Phone keyboard (`inputMode="tel"`) and the
 * browser's `tel-national` autofill.
 */
function PhoneInput({
  value,
  onValueChange,
  className,
  placeholder,
  ...props
}: Omit<React.ComponentProps<'input'>, 'value' | 'onChange' | 'type'> & {
  value: string
  onValueChange: (value: string) => void
}) {
  const t = useT()
  return (
    <div data-slot="phone-input" className={cn('relative', className)}>
      <span className="pointer-events-none absolute inset-y-0 start-0 flex items-center ps-3 text-muted-foreground">
        <Icon name="phone" size={18} />
      </span>
      <Input
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        value={value}
        onChange={(event) => onValueChange(formatPhoneInput(event.target.value))}
        placeholder={placeholder ?? t('common.components.phone_placeholder')}
        className="ps-10 tabular-nums"
        {...props}
      />
    </div>
  )
}

export { PhoneInput }
