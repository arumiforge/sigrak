'use client'

// React Imports
import { useState } from 'react'
import type { ReactNode } from 'react'

// Type Imports
import type { PaymentForm } from '@/components/shadcn-studio/blocks/checkout-page-06/payment-step'
import PaymentStep, {
  isValidCardNumber,
  isValidCvc,
  isValidEmail,
  isValidExpiry
} from '@/components/shadcn-studio/blocks/checkout-page-06/payment-step'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Stepper,
  StepperIndicator,
  StepperItem,
  StepperNav,
  StepperSeparator,
  StepperTitle,
  StepperTrigger
} from '@/components/ui/stepper'

import FareStep from '@/components/shadcn-studio/blocks/checkout-page-06/fare-step'
import FlightStep from '@/components/shadcn-studio/blocks/checkout-page-06/flight-step'
import SuccessStep from '@/components/shadcn-studio/blocks/checkout-page-06/success-step'

export type Flight = {
  id: string
  airline: string
  code: string
  departTime: string
  arriveTime: string
  duration: string
  stops: string
  price: number
  tag?: string
}

export type Fare = {
  id: string
  name: string
  description: string
  perks: string[]
  surcharge: number
  isPopular?: boolean
}

export type ExtraId = 'baggage' | 'seat' | 'meal' | 'insurance'

export type Extra = {
  id: ExtraId
  name: string
  description: string
  price: number
}

export type Airport = {
  code: string
  city: string
}

export type FlightBooking = {
  origin: Airport
  destination: Airport
  date: string
  flights: Flight[]
  fares: Fare[]
  extras: Extra[]
  promo: { code: string; percent: number }
}

export type PaymentMethod = 'card' | 'wallet' | 'bank'

export type BookingTotals = {
  subtotal: number
  discount: number
  total: number
}

export const formatPrice = (amount: number) => `$${amount.toLocaleString('en-US')}`

export const calculateTotals = ({
  flight,
  fare,
  extras,
  passengers,
  discountPercent
}: {
  flight: Flight
  fare: Fare
  extras: Extra[]
  passengers: number
  discountPercent: number
}): BookingTotals => {
  const extrasPerPassenger = extras.reduce((sum, extra) => sum + extra.price, 0)
  const subtotal = (flight.price + fare.surcharge + extrasPerPassenger) * passengers
  const discount = Math.round((subtotal * discountPercent) / 100)

  return { subtotal, discount, total: subtotal - discount }
}

type StepId = 'flight' | 'fare' | 'payment'

const STEPS: { id: StepId; title: string; hint: string; footerIcon: ReactNode }[] = [
  {
    id: 'flight',
    title: 'Flight',
    hint: 'Choose a departure and travelers.',
    footerIcon: (
      <IconPlaceholder
        lucide='PlaneTakeoffIcon'
        tabler='IconPlaneDeparture'
        hugeicons='AirplaneTakeOff01Icon'
        phosphor='AirplaneTakeoffIcon'
        remixicon='RiPlaneLine'
        className='size-3.5 shrink-0 sm:size-4'
      />
    )
  },
  {
    id: 'fare',
    title: 'Fare',
    hint: 'Pick a cabin and travel extras.',
    footerIcon: (
      <IconPlaceholder
        lucide='ArmchairIcon'
        tabler='IconArmchair'
        hugeicons='Armchair'
        phosphor='ArmchairIcon'
        remixicon='RiArmchairLine'
        className='size-3.5 shrink-0 sm:size-4'
      />
    )
  },
  {
    id: 'payment',
    title: 'Pay',
    hint: 'Confirm details and issue tickets.',
    footerIcon: (
      <IconPlaceholder
        lucide='CreditCardIcon'
        tabler='IconCreditCard'
        hugeicons='CreditCardIcon'
        phosphor='CreditCardIcon'
        remixicon='RiBankCardLine'
        className='size-3.5 shrink-0 sm:size-4'
      />
    )
  }
]

const INITIAL_FORM: PaymentForm = {
  fullName: '',
  email: '',
  method: 'card',
  cardNumber: '',
  expiry: '',
  cvc: '',
  agreed: false
}

type Confirmation = { bookingRef: string; bookedOn: string }

const CheckoutPage = ({ booking }: { booking: FlightBooking }) => {
  // Vars
  const defaultFare = booking.fares[0]

  // States
  const [stepId, setStepId] = useState<StepId>('flight')
  const [flightId, setFlightId] = useState(booking.flights[0].id)
  const [passengers, setPassengers] = useState(1)
  const [fareId, setFareId] = useState(defaultFare.id)
  const [extraIds, setExtraIds] = useState<ExtraId[]>([])
  const [form, setForm] = useState<PaymentForm>(INITIAL_FORM)
  const [promoInput, setPromoInput] = useState('')
  const [discountPercent, setDiscountPercent] = useState(0)
  const [promoMessage, setPromoMessage] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null)

  // Vars
  const flight = booking.flights.find(item => item.id === flightId) ?? booking.flights[0]
  const fare = booking.fares.find(item => item.id === fareId) ?? defaultFare
  const selectedExtras = booking.extras.filter(extra => extraIds.includes(extra.id))
  const totals = calculateTotals({ flight, fare, extras: selectedExtras, passengers, discountPercent })

  const stepIndex = STEPS.findIndex(step => step.id === stepId)
  const currentStep = STEPS[stepIndex]
  const isLastStep = stepIndex === STEPS.length - 1

  const isCardValid =
    form.method !== 'card' || (isValidCardNumber(form.cardNumber) && isValidExpiry(form.expiry) && isValidCvc(form.cvc))

  const isPaymentValid = form.fullName.trim() !== '' && isValidEmail(form.email) && form.agreed && isCardValid

  const handleExtraToggle = (extraId: ExtraId, checked: boolean) => {
    setExtraIds(prev => (checked ? [...prev, extraId] : prev.filter(id => id !== extraId)))
  }

  const handleApplyPromo = () => {
    const isValid = promoInput.trim().toUpperCase() === booking.promo.code

    setDiscountPercent(isValid ? booking.promo.percent : 0)
    setPromoMessage(isValid ? `${booking.promo.percent}% discount applied.` : 'This promo code is not valid.')
  }

  const handlePay = () => {
    setIsProcessing(true)
    setTimeout(() => {
      setIsProcessing(false)
      setConfirmation({
        bookingRef: `FLY-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
        bookedOn: new Date().toLocaleString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          hour: 'numeric',
          minute: '2-digit'
        })
      })
    }, 1200)
  }

  const handleRestart = () => {
    setStepId('flight')
    setFlightId(booking.flights[0].id)
    setPassengers(1)
    setFareId(defaultFare.id)
    setExtraIds([])
    setForm(INITIAL_FORM)
    setPromoInput('')
    setDiscountPercent(0)
    setPromoMessage('')
    setConfirmation(null)
  }

  if (confirmation) {
    return (
      <section className='flex min-h-[calc(100vh-4rem)] items-center justify-center py-6 sm:py-12'>
        <div className='w-full max-w-2xl px-3 sm:px-6'>
          <SuccessStep
            origin={booking.origin}
            destination={booking.destination}
            date={booking.date}
            flight={flight}
            fare={fare}
            passengers={passengers}
            email={form.email}
            bookingRef={confirmation.bookingRef}
            bookedOn={confirmation.bookedOn}
            total={totals.total}
            onRestart={handleRestart}
          />
        </div>
      </section>
    )
  }

  return (
    <section className='flex min-h-[calc(100vh-4rem)] items-center justify-center py-6 sm:py-12'>
      <div className='w-full max-w-2xl px-3 sm:px-6'>
        <Card className='bg-muted/40 gap-0 border py-0'>
          <header className='flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3.5 sm:px-5 sm:py-4'>
            <h2 className='font-semibold'>Flight Booking</h2>
            <Badge variant='outline' className='shrink-0 sm:ml-auto'>
              {booking.date}
            </Badge>
            <p className='text-muted-foreground flex w-full flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs sm:text-sm'>
              <span>{booking.origin.code}</span>
              <IconPlaceholder
                lucide='ArrowRightIcon'
                tabler='IconArrowRight'
                hugeicons='ArrowRight01Icon'
                phosphor='ArrowRightIcon'
                remixicon='RiArrowRightLine'
                className='size-3.5 shrink-0'
              />
              <span>{booking.destination.code}</span>
              <span aria-hidden='true'>•</span>
              <span>{fare.name}</span>
              <span aria-hidden='true'>•</span>
              <span>
                {passengers} {passengers === 1 ? 'traveler' : 'travelers'}
              </span>
              <span aria-hidden='true'>•</span>
              <span className='text-foreground font-semibold'>{formatPrice(totals.total)}</span>
            </p>
          </header>

          <div className='px-2.5 pb-2.5 sm:px-3 sm:pb-3'>
            <Card className='bg-card gap-0 border py-0 shadow-xs'>
              <Stepper
                steps={STEPS}
                value={stepId}
                onValueChange={value => setStepId(value as StepId)}
                indicators={{
                  completed: (
                    <IconPlaceholder
                      lucide='CheckIcon'
                      tabler='IconCheck'
                      hugeicons='Tick02Icon'
                      phosphor='CheckIcon'
                      remixicon='RiCheckLine'
                      className='size-3.5'
                    />
                  )
                }}
              >
                <StepperNav className='border-b px-3.5 py-3 sm:px-5 sm:py-4'>
                  {STEPS.map((step, index) => (
                    <StepperItem key={step.id} stepId={step.id} className='gap-1.5 sm:gap-2'>
                      <StepperTrigger className='cursor-pointer gap-1.5 text-left sm:gap-2'>
                        <StepperIndicator className='size-6 text-xs'>{index + 1}</StepperIndicator>
                        <StepperTitle className='text-xs sm:text-sm'>{step.title}</StepperTitle>
                      </StepperTrigger>
                      {index < STEPS.length - 1 && <StepperSeparator />}
                    </StepperItem>
                  ))}
                </StepperNav>
              </Stepper>

              <CardContent className='gap-0 p-3.5 sm:p-5'>
                {stepId === 'flight' && (
                  <FlightStep
                    flights={booking.flights}
                    flightId={flightId}
                    onFlightChange={setFlightId}
                    passengers={passengers}
                    onPassengersChange={setPassengers}
                  />
                )}
                {stepId === 'fare' && (
                  <FareStep
                    fares={booking.fares}
                    fareId={fareId}
                    onFareChange={setFareId}
                    extras={booking.extras}
                    selectedExtraIds={extraIds}
                    onExtraToggle={handleExtraToggle}
                  />
                )}
                {stepId === 'payment' && (
                  <PaymentStep
                    origin={booking.origin}
                    destination={booking.destination}
                    date={booking.date}
                    flight={flight}
                    fare={fare}
                    passengers={passengers}
                    extrasCount={selectedExtras.length}
                    totals={totals}
                    form={form}
                    onFormChange={setForm}
                    promoInput={promoInput}
                    onPromoInputChange={setPromoInput}
                    onApplyPromo={handleApplyPromo}
                    promoMessage={promoMessage}
                    isPromoApplied={discountPercent > 0}
                  />
                )}
              </CardContent>
            </Card>
          </div>

          <footer className='flex flex-col gap-3 px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-3.5'>
            <p className='text-muted-foreground flex items-center gap-2 text-xs sm:text-sm'>
              {currentStep.footerIcon}
              <span>{currentStep.hint}</span>
            </p>
            <div className='flex items-center justify-between gap-2 sm:ml-auto sm:justify-end'>
              {stepIndex > 0 && (
                <Button
                  variant='outline'
                  size='sm'
                  className='sm:size-default'
                  onClick={() => setStepId(STEPS[stepIndex - 1].id)}
                  disabled={isProcessing}
                >
                  <IconPlaceholder
                    lucide='ArrowLeftIcon'
                    tabler='IconArrowLeft'
                    hugeicons='ArrowLeft01Icon'
                    phosphor='ArrowLeftIcon'
                    remixicon='RiArrowLeftLine'
                    className='size-4'
                  />
                  Previous
                </Button>
              )}
              {isLastStep ? (
                <Button
                  size='sm'
                  className='sm:size-default flex-1 sm:flex-initial'
                  onClick={handlePay}
                  disabled={!isPaymentValid || isProcessing}
                >
                  {isProcessing ? 'Processing…' : `Pay ${formatPrice(totals.total)}`}
                </Button>
              ) : (
                <Button
                  size='sm'
                  className='sm:size-default flex-1 sm:flex-initial'
                  onClick={() => setStepId(STEPS[stepIndex + 1].id)}
                >
                  Next Step
                  <IconPlaceholder
                    lucide='ArrowRightIcon'
                    tabler='IconArrowRight'
                    hugeicons='ArrowRight01Icon'
                    phosphor='ArrowRightIcon'
                    remixicon='RiArrowRightLine'
                    className='size-4'
                  />
                </Button>
              )}
            </div>
          </footer>
        </Card>
      </div>
    </section>
  )
}

export default CheckoutPage
