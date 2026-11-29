'use client'

import { useEffect, useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Separator } from '@/components/ui/separator'

import { cn } from '@/lib/utils'

import type { PaymentInfo } from '@/components/shadcn-studio/blocks/checkout-page-05/checkout-page-05'

type PaymentStepProps = {
  value: PaymentInfo
  onChange: (value: PaymentInfo) => void
  total: number
  onBack: () => void
  onSubmit: (paidVia: string) => void
}

const SAVED_CARDS = [
  {
    id: 'visa',
    label: 'Visa ending in 7658',
    expiry: '10/28',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/dashboard-dialog/image-8.png',
    alt: 'Visa'
  },
  {
    id: 'mastercard',
    label: 'Mastercard ending in 8489',
    expiry: '10/27',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/dashboard-dialog/image-9.png',
    alt: 'Mastercard'
  },
  {
    id: 'paypal',
    label: 'PayPal ending in 8489',
    expiry: '10/26',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/paypal-logo.png',
    alt: 'PayPal'
  },
  {
    id: 'amazon-pay',
    label: 'Amazon Pay ending in 7658',
    expiry: '10/29',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/amazon-pay.png',
    alt: 'Amazon Pay'
  }
]

export const SAVED_CARD_LABELS: Record<string, string> = Object.fromEntries(
  SAVED_CARDS.map(card => [card.id, card.label])
)

const formatCountdown = (totalSeconds: number) => {
  const hours = Math.floor(totalSeconds / 3600)
    .toString()
    .padStart(2, '0')

  const minutes = Math.floor((totalSeconds % 3600) / 60)
    .toString()
    .padStart(2, '0')

  const seconds = Math.floor(totalSeconds % 60)
    .toString()
    .padStart(2, '0')

  return `${hours}:${minutes}:${seconds}`
}

const PaymentStep = ({ value, onChange, total, onBack, onSubmit }: PaymentStepProps) => {
  const [selectedCard, setSelectedCard] = useState<string | null>(SAVED_CARDS[0].id)
  const [agreeToTerms, setAgreeToTerms] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(2 * 60 * 60)

  useEffect(() => {
    const interval = setInterval(() => setSecondsLeft(prev => (prev > 0 ? prev - 1 : 0)), 1000)

    return () => clearInterval(interval)
  }, [])

  const handlePay = () => {
    setIsProcessing(true)
    setTimeout(() => {
      setIsProcessing(false)

      const paidVia = selectedCard
        ? SAVED_CARD_LABELS[selectedCard]
        : value.cardNumber
          ? `Card ending in ${value.cardNumber.slice(-4)}`
          : 'New card'

      onSubmit(paidVia)
    }, 1200)
  }

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-wrap items-center gap-2 rounded-lg bg-amber-600/10 p-3 text-sm font-medium text-amber-600 dark:bg-amber-400/10 dark:text-amber-400'>
        <IconPlaceholder
          lucide='ClockIcon'
          tabler='IconClock'
          hugeicons='Clock01Icon'
          phosphor='ClockIcon'
          remixicon='RiTimeLine'
          className='size-4 shrink-0'
        />
        Complete your payment within <span className='font-mono'>{formatCountdown(secondsLeft)}</span> to secure this
        booking.
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Payment Method</CardTitle>
          <CardDescription className='flex items-center gap-1.5'>
            <IconPlaceholder
              lucide='LockIcon'
              tabler='IconLock'
              hugeicons='LockIcon'
              phosphor='LockIcon'
              remixicon='RiLockLine'
              className='size-3.5'
            />
            Your payment information is encrypted and secure.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <RadioGroup value={selectedCard ?? ''} onValueChange={setSelectedCard} className='gap-3'>
            {SAVED_CARDS.map(card => (
              <div
                key={card.id}
                className='border-input has-data-checked:border-primary/50 relative flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-lg border p-4 outline-none'
              >
                <div className='flex min-w-0 items-center gap-3'>
                  <RadioGroupItem
                    value={card.id}
                    id={`card-${card.id}`}
                    aria-label={`Select ${card.label}`}
                    className='shrink-0'
                  />
                  <img src={card.logo} alt={card.alt} className='h-6 w-10 shrink-0 object-contain object-left' />
                  <div className='min-w-0'>
                    <Label htmlFor={`card-${card.id}`} className='block font-medium after:absolute after:inset-0'>
                      {card.label}
                    </Label>
                    <p className='text-muted-foreground text-xs'>Expiry {card.expiry}</p>
                  </div>
                </div>
                <div className='text-muted-foreground flex shrink-0 items-center gap-1.5 text-xs'>
                  <span>Edit</span>
                  <span>|</span>
                  <span>Delete</span>
                </div>
              </div>
            ))}
          </RadioGroup>
        </CardContent>

        <CardContent>
          <div className='flex items-center gap-4'>
            <Separator className='flex-1' />
            <span className='text-muted-foreground text-xs'>or</span>
            <Separator className='flex-1' />
          </div>
        </CardContent>

        <CardContent className='flex flex-col gap-4'>
          <div className='flex flex-wrap items-center justify-between gap-2'>
            <div>
              <p className='text-sm font-medium'>Add a new payment method</p>
              <p className='text-muted-foreground text-xs'>Deselect the card above to fill this in.</p>
            </div>
            {selectedCard && (
              <Button variant='outline' size='sm' onClick={() => setSelectedCard(null)}>
                Use a new card instead
              </Button>
            )}
          </div>
          <div
            className={cn('grid grid-cols-1 gap-4 sm:grid-cols-2', selectedCard && 'pointer-events-none opacity-50')}
          >
            <div className='flex flex-col gap-2 sm:col-span-2'>
              <Label htmlFor='payment-cardholder-name'>Cardholder Name</Label>
              <Input
                id='payment-cardholder-name'
                placeholder='John Doe'
                disabled={!!selectedCard}
                value={value.cardholderName}
                onChange={event => onChange({ ...value, cardholderName: event.target.value })}
              />
            </div>
            <div className='flex flex-col gap-2 sm:col-span-2'>
              <Label htmlFor='payment-card-number'>Card Number</Label>
              <InputGroup>
                <InputGroupAddon>
                  <IconPlaceholder
                    lucide='CreditCardIcon'
                    tabler='IconCreditCard'
                    hugeicons='CreditCardIcon'
                    phosphor='CreditCardIcon'
                    remixicon='RiBankCardLine'
                    className='size-4'
                  />
                </InputGroupAddon>
                <InputGroupInput
                  id='payment-card-number'
                  inputMode='numeric'
                  placeholder='1234 5678 9012 3456'
                  disabled={!!selectedCard}
                  value={value.cardNumber}
                  onChange={event => onChange({ ...value, cardNumber: event.target.value })}
                />
              </InputGroup>
            </div>
            <div className='flex flex-col gap-2'>
              <Label htmlFor='payment-expiry'>Expiry Date</Label>
              <Input
                id='payment-expiry'
                placeholder='MM/YY'
                disabled={!!selectedCard}
                value={value.expiry}
                onChange={event => onChange({ ...value, expiry: event.target.value })}
              />
            </div>
            <div className='flex flex-col gap-2'>
              <Label htmlFor='payment-cvv'>CVV</Label>
              <Input
                id='payment-cvv'
                type='password'
                inputMode='numeric'
                maxLength={4}
                placeholder='123'
                disabled={!!selectedCard}
                value={value.cvv}
                onChange={event => onChange({ ...value, cvv: event.target.value })}
              />
            </div>
          </div>
        </CardContent>

        <Separator />

        <CardContent className='flex flex-col gap-2'>
          <p className='text-sm font-medium'>Cancellation Policy</p>
          <ul className='text-muted-foreground flex flex-col gap-1.5 text-sm'>
            <li className='flex items-start gap-2'>
              <IconPlaceholder
                lucide='CircleCheckIcon'
                tabler='IconCircleCheck'
                hugeicons='CheckmarkCircle02Icon'
                phosphor='CheckCircleIcon'
                remixicon='RiCheckboxCircleLine'
                className='mt-0.5 size-3.5 shrink-0 text-green-600 dark:text-green-400'
              />
              Free cancellation up to 7 days before departure.
            </li>
            <li className='flex items-start gap-2'>
              <IconPlaceholder
                lucide='CircleCheckIcon'
                tabler='IconCircleCheck'
                hugeicons='CheckmarkCircle02Icon'
                phosphor='CheckCircleIcon'
                remixicon='RiCheckboxCircleLine'
                className='mt-0.5 size-3.5 shrink-0 text-green-600 dark:text-green-400'
              />
              50% refund for cancellations made 3–7 days before departure.
            </li>
            <li className='flex items-start gap-2'>
              <IconPlaceholder
                lucide='CircleCheckIcon'
                tabler='IconCircleCheck'
                hugeicons='CheckmarkCircle02Icon'
                phosphor='CheckCircleIcon'
                remixicon='RiCheckboxCircleLine'
                className='mt-0.5 size-3.5 shrink-0 text-green-600 dark:text-green-400'
              />
              No refund for cancellations within 48 hours of departure.
            </li>
          </ul>
        </CardContent>

        <CardContent className='flex items-start gap-2'>
          <Checkbox
            id='payment-agree-terms'
            checked={agreeToTerms}
            onCheckedChange={checked => setAgreeToTerms(checked === true)}
          />
          <Label htmlFor='payment-agree-terms' className='text-muted-foreground font-normal'>
            I agree to the Terms of Service and Cancellation Policy.
          </Label>
        </CardContent>

        <CardContent className='flex flex-col-reverse gap-3 sm:flex-row sm:justify-between'>
          <Button variant='outline' onClick={onBack} disabled={isProcessing}>
            <IconPlaceholder
              lucide='ArrowLeftIcon'
              tabler='IconArrowLeft'
              hugeicons='ArrowLeft02Icon'
              phosphor='ArrowLeftIcon'
              remixicon='RiArrowLeftLine'
            />
            Back
          </Button>
          <Button onClick={handlePay} disabled={isProcessing}>
            {isProcessing ? 'Processing...' : `Pay $${total.toFixed(2)}`}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

export default PaymentStep
