// React Imports
import { useState } from 'react'
import type { ReactNode } from 'react'

// Type Imports
import type {
  Airport,
  BookingTotals,
  Fare,
  Flight,
  PaymentMethod
} from '@/components/shadcn-studio/blocks/checkout-page-06/checkout-page-06'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'

// Util Imports
import { cn } from '@/lib/utils'
import { formatPrice } from '@/components/shadcn-studio/blocks/checkout-page-06/checkout-page-06'

export type PaymentForm = {
  fullName: string
  email: string
  method: PaymentMethod
  cardNumber: string
  expiry: string
  cvc: string
  agreed: boolean
}

type MethodOption = { id: PaymentMethod; label: string; hint: string; icon: ReactNode }

export const PAYMENT_METHODS: MethodOption[] = [
  {
    id: 'card',
    label: 'Credit / Debit Card',
    hint: 'Instant and secure payment',
    icon: (
      <IconPlaceholder
        lucide='CreditCardIcon'
        tabler='IconCreditCard'
        hugeicons='CreditCardIcon'
        phosphor='CreditCardIcon'
        remixicon='RiBankCardLine'
        className='size-4'
      />
    )
  },
  {
    id: 'wallet',
    label: 'Digital Wallet',
    hint: 'Apple Pay, Google Pay, or PayPal',
    icon: (
      <IconPlaceholder
        lucide='WalletIcon'
        tabler='IconWallet'
        hugeicons='WalletIcon'
        phosphor='WalletIcon'
        remixicon='RiWalletLine'
        className='size-4'
      />
    )
  },
  {
    id: 'bank',
    label: 'Bank Transfer',
    hint: 'Direct debit or instant wire',
    icon: (
      <IconPlaceholder
        lucide='LandmarkIcon'
        tabler='IconBuildingBank'
        hugeicons='PiggyBankIcon'
        phosphor='BankIcon'
        remixicon='RiBankLine'
        className='size-4'
      />
    )
  }
]

const digitsOnly = (value: string) => value.replace(/\D/g, '')

export const formatCardNumber = (value: string) =>
  digitsOnly(value)
    .slice(0, 16)
    .replace(/(.{4})(?=.)/g, '$1 ')

export const formatExpiry = (value: string) => {
  const digits = digitsOnly(value).slice(0, 4)

  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits
}

export const isValidCardNumber = (value: string) => digitsOnly(value).length === 16

export const isValidExpiry = (value: string) => {
  if (!/^\d{2}\/\d{2}$/.test(value)) return false

  const [month, year] = value.split('/').map(Number)
  const now = new Date()

  if (month < 1 || month > 12) return false

  return year > now.getFullYear() % 100 || (year === now.getFullYear() % 100 && month >= now.getMonth() + 1)
}

export const isValidCvc = (value: string) => /^\d{3,4}$/.test(value)

export const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)

type TouchedField = 'email' | 'cardNumber' | 'expiry' | 'cvc'

const FieldError = ({ message }: { message: string }) =>
  message ? <p className='text-destructive text-xs'>{message}</p> : null

type PaymentStepProps = {
  origin: Airport
  destination: Airport
  date: string
  flight: Flight
  fare: Fare
  passengers: number
  extrasCount: number
  totals: BookingTotals
  form: PaymentForm
  onFormChange: (form: PaymentForm) => void
  promoInput: string
  onPromoInputChange: (value: string) => void
  onApplyPromo: () => void
  promoMessage: string
  isPromoApplied: boolean
}

const PaymentStep = ({
  origin,
  destination,
  date,
  flight,
  fare,
  passengers,
  extrasCount,
  totals,
  form,
  onFormChange,
  promoInput,
  onPromoInputChange,
  onApplyPromo,
  promoMessage,
  isPromoApplied
}: PaymentStepProps) => {
  // States
  const [touched, setTouched] = useState<Partial<Record<TouchedField, boolean>>>({})

  // Vars
  const method = PAYMENT_METHODS.find(option => option.id === form.method) ?? PAYMENT_METHODS[0]

  const errors: Record<TouchedField, string> = {
    email: isValidEmail(form.email) ? '' : 'Enter a valid email address.',
    cardNumber: isValidCardNumber(form.cardNumber) ? '' : 'Enter a valid card number.',
    expiry: isValidExpiry(form.expiry) ? '' : 'Enter a valid, unexpired date (MM/YY).',
    cvc: isValidCvc(form.cvc) ? '' : 'Enter a 3 or 4 digit code.'
  }

  const getError = (field: TouchedField) => (touched[field] ? errors[field] : '')

  const markTouched = (field: TouchedField) => setTouched(prev => ({ ...prev, [field]: true }))

  return (
    <div className='flex flex-col gap-4'>
      <div>
        <h3 className='font-semibold'>Passenger & Payment</h3>
        <p className='text-muted-foreground text-sm'>Confirm traveler details before issuing your tickets.</p>
      </div>

      <Card className='gap-0 border py-0'>
        <CardContent className='gap-0 p-3 sm:p-3.5'>
          <div className='flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between'>
            <div className='flex min-w-0 items-center gap-2.5'>
              <div className='bg-muted text-muted-foreground flex size-8 shrink-0 items-center justify-center rounded-lg border sm:size-9'>
                <IconPlaceholder
                  lucide='PlaneTakeoffIcon'
                  tabler='IconPlaneDeparture'
                  hugeicons='AirplaneTakeOff01Icon'
                  phosphor='AirplaneTakeoffIcon'
                  remixicon='RiPlaneLine'
                  className='size-4'
                />
              </div>
              <div className='min-w-0'>
                <p className='flex items-center gap-1.5 text-xs font-medium sm:text-sm'>
                  {origin.city}
                  <IconPlaceholder
                    lucide='ArrowRightIcon'
                    tabler='IconArrowRight'
                    hugeicons='ArrowRight01Icon'
                    phosphor='ArrowRightIcon'
                    remixicon='RiArrowRightLine'
                    className='text-muted-foreground size-3 shrink-0'
                  />
                  {destination.city}
                </p>
                <p className='text-muted-foreground truncate text-xs'>
                  {flight.airline} · {date} · {flight.departTime}
                </p>
              </div>
            </div>
            <div className='text-muted-foreground flex items-center justify-between gap-2 border-t border-dashed pt-2 text-xs sm:justify-end sm:border-t-0 sm:pt-0'>
              <span>Paying via</span>
              <Badge variant='outline' className='gap-1 px-2 py-0.5 text-xs'>
                {method.icon}
                <span>{method.label}</span>
              </Badge>
            </div>
          </div>

          <div className='mt-2.5 grid grid-cols-3 gap-2 border-t border-dashed pt-2.5 text-xs'>
            <div>
              <p className='text-muted-foreground'>Travelers</p>
              <p className='text-sm font-semibold'>{passengers}</p>
              <p className='text-muted-foreground truncate'>{fare.name}</p>
            </div>
            <div>
              <p className='text-muted-foreground'>Extras</p>
              <p className='text-sm font-semibold'>{extrasCount === 0 ? 'None' : extrasCount}</p>
              <p className='text-muted-foreground truncate'>Per traveler</p>
            </div>
            <div>
              <p className='text-muted-foreground'>Due Today</p>
              <p className='text-sm font-semibold'>{formatPrice(totals.total)}</p>
              <p className='text-muted-foreground truncate'>
                {totals.discount > 0 ? `Saved ${formatPrice(totals.discount)}` : 'Taxes incl.'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className='grid gap-3 sm:grid-cols-2'>
        <div className='flex flex-col gap-1.5'>
          <Label htmlFor='checkout-06-name' className='text-xs leading-5 sm:text-sm'>
            Full Name <span className='text-destructive'>*</span>
          </Label>
          <Input
            id='checkout-06-name'
            placeholder='As shown on passport'
            value={form.fullName}
            onChange={event => onFormChange({ ...form, fullName: event.target.value })}
            className='h-9'
          />
        </div>
        <div className='flex flex-col gap-1.5'>
          <Label htmlFor='checkout-06-email' className='text-xs leading-5 sm:text-sm'>
            Email <span className='text-destructive'>*</span>
          </Label>
          <Input
            id='checkout-06-email'
            type='email'
            placeholder='you@example.com'
            value={form.email}
            onChange={event => onFormChange({ ...form, email: event.target.value })}
            onBlur={() => markTouched('email')}
            aria-invalid={Boolean(getError('email'))}
            autoComplete='email'
            className='h-9'
          />
          <FieldError message={getError('email')} />
        </div>
      </div>

      <div className='flex flex-col gap-2'>
        <Label className='text-xs leading-5 sm:text-sm'>Select Payment Method</Label>
        <RadioGroup
          value={form.method}
          onValueChange={value => onFormChange({ ...form, method: String(value) as PaymentMethod })}
          className='gap-2'
        >
          {PAYMENT_METHODS.map(option => {
            const isSelected = form.method === option.id

            return (
              <Card
                key={option.id}
                onClick={() => onFormChange({ ...form, method: option.id })}
                className={cn(
                  'group/pay cursor-pointer gap-0 py-0 transition-colors',
                  isSelected
                    ? 'border-primary bg-muted'
                    : 'border-border bg-card hover:border-foreground/30 hover:bg-muted'
                )}
              >
                <CardContent className='flex flex-row items-center gap-3 p-3'>
                  <RadioGroupItem value={option.id} aria-label={`Pay with ${option.label}`} />
                  <div
                    className={cn(
                      'flex size-8 shrink-0 items-center justify-center rounded-lg transition-colors',
                      isSelected
                        ? 'bg-background text-foreground shadow-xs'
                        : 'bg-muted text-muted-foreground group-hover/pay:bg-background group-hover/pay:text-foreground'
                    )}
                  >
                    {option.icon}
                  </div>
                  <div className='min-w-0 flex-1'>
                    <p className='text-xs leading-tight font-medium sm:text-sm'>{option.label}</p>
                    <p className='text-muted-foreground mt-0.5 line-clamp-1 text-xs'>{option.hint}</p>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </RadioGroup>
      </div>

      {form.method === 'card' && (
        <div className='grid gap-3 sm:grid-cols-2'>
          <div className='flex flex-col gap-1.5 sm:col-span-2'>
            <Label htmlFor='checkout-06-card' className='text-xs leading-5 sm:text-sm'>
              Card Number
            </Label>
            <Input
              id='checkout-06-card'
              inputMode='numeric'
              autoComplete='cc-number'
              placeholder='1234 5678 9012 3456'
              value={form.cardNumber}
              onChange={event => onFormChange({ ...form, cardNumber: formatCardNumber(event.target.value) })}
              onBlur={() => markTouched('cardNumber')}
              aria-invalid={Boolean(getError('cardNumber'))}
              maxLength={19}
              className='h-9'
            />
            <FieldError message={getError('cardNumber')} />
          </div>
          <div className='flex flex-col gap-1.5'>
            <Label htmlFor='checkout-06-expiry' className='text-xs leading-5 sm:text-sm'>
              Expiry
            </Label>
            <Input
              id='checkout-06-expiry'
              autoComplete='cc-exp'
              placeholder='MM/YY'
              value={form.expiry}
              onChange={event => onFormChange({ ...form, expiry: formatExpiry(event.target.value) })}
              onBlur={() => markTouched('expiry')}
              aria-invalid={Boolean(getError('expiry'))}
              inputMode='numeric'
              maxLength={5}
              className='h-9'
            />
            <FieldError message={getError('expiry')} />
          </div>
          <div className='flex flex-col gap-1.5'>
            <Label htmlFor='checkout-06-cvc' className='text-xs leading-5 sm:text-sm'>
              CVC
            </Label>
            <Input
              id='checkout-06-cvc'
              inputMode='numeric'
              autoComplete='cc-csc'
              placeholder='123'
              value={form.cvc}
              onChange={event => onFormChange({ ...form, cvc: digitsOnly(event.target.value).slice(0, 4) })}
              onBlur={() => markTouched('cvc')}
              aria-invalid={Boolean(getError('cvc'))}
              maxLength={4}
              className='h-9'
            />
            <FieldError message={getError('cvc')} />
          </div>
        </div>
      )}

      <div className='flex flex-col gap-1.5'>
        <Label htmlFor='checkout-06-promo' className='text-xs leading-5 sm:text-sm'>
          Promo Code
        </Label>
        <div className='flex gap-2'>
          <div className='relative flex-1'>
            <IconPlaceholder
              lucide='TagIcon'
              tabler='IconTag'
              hugeicons='Tag01Icon'
              phosphor='TagIcon'
              remixicon='RiPriceTag3Line'
              className='text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2'
            />
            <Input
              id='checkout-06-promo'
              className='h-9 pl-9 text-xs sm:text-sm'
              placeholder='Enter code'
              value={promoInput}
              onChange={event => onPromoInputChange(event.target.value)}
            />
          </div>
          <Button variant='outline' size='sm' onClick={onApplyPromo} disabled={!promoInput.trim()} className='h-9 px-3'>
            Apply
          </Button>
        </div>
        {promoMessage && (
          <p className={cn('text-xs', isPromoApplied ? 'text-primary' : 'text-destructive')}>{promoMessage}</p>
        )}
      </div>

      <div className='flex items-start gap-2.5 pt-0.5'>
        <Checkbox
          id='checkout-06-terms'
          checked={form.agreed}
          onCheckedChange={checked => onFormChange({ ...form, agreed: checked === true })}
          className='mt-0.5'
        />
        <div className='flex flex-col gap-0.5'>
          <Label htmlFor='checkout-06-terms' className='text-xs leading-5 font-medium sm:text-sm'>
            I agree to the fare rules and cancellation policy.
          </Label>
          <p className='text-muted-foreground text-xs'>Tickets are issued to the email above after payment.</p>
        </div>
      </div>
    </div>
  )
}

export default PaymentStep
