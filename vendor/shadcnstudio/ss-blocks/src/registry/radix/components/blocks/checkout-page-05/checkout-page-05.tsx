'use client'

import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import {
  Stepper,
  StepperIndicator,
  StepperItem,
  StepperNav,
  StepperSeparator,
  StepperTitle
} from '@/components/ui/stepper'

import ConfirmationStep from '@/components/shadcn-studio/blocks/checkout-page-05/confirmation-step'
import EnterInfoStep from '@/components/shadcn-studio/blocks/checkout-page-05/enter-info-step'
import OrderSummaryCard from '@/components/shadcn-studio/blocks/checkout-page-05/order-summary-card'
import PaymentStep from '@/components/shadcn-studio/blocks/checkout-page-05/payment-step'

export type CheckoutBooking = {
  packageTitle: string
  packageImage: string
  packageImageAlt: string
  location: string
  duration: string
  isPremium?: boolean
  pricePerGuest: number
}

export type TravelerInfo = {
  firstName: string
  lastName: string
  phone: string
  email: string
  age: string
  gender: 'female' | 'male' | 'other' | ''
}

export type BookingInfo = {
  travelDate: Date | undefined
  travelerCount: number
  specialRequests: string
  travelers: TravelerInfo[]
}

export type PaymentInfo = {
  cardholderName: string
  cardNumber: string
  expiry: string
  cvv: string
}

type StepId = 'enter-info' | 'payment' | 'confirmation'

const TIMELINE_STEPS: { id: StepId; title: string }[] = [
  { id: 'enter-info', title: 'Enter Info' },
  { id: 'payment', title: 'Pay' },
  { id: 'confirmation', title: 'Confirmation' }
]

const createEmptyTraveler = (): TravelerInfo => ({
  firstName: '',
  lastName: '',
  phone: '',
  email: '',
  age: '',
  gender: ''
})

const INITIAL_BOOKING_INFO: BookingInfo = {
  travelDate: undefined,
  travelerCount: 2,
  specialRequests: '',
  travelers: [createEmptyTraveler(), createEmptyTraveler()]
}

const INITIAL_PAYMENT_INFO: PaymentInfo = { cardholderName: '', cardNumber: '', expiry: '', cvv: '' }

const CheckoutPage = ({ booking }: { booking: CheckoutBooking }) => {
  const [currentStepId, setCurrentStepId] = useState<StepId>('enter-info')
  const [bookingInfo, setBookingInfo] = useState<BookingInfo>(INITIAL_BOOKING_INFO)
  const [paymentInfo, setPaymentInfo] = useState<PaymentInfo>(INITIAL_PAYMENT_INFO)
  const [promoCode, setPromoCode] = useState('')
  const [discountPercent, setDiscountPercent] = useState(0)
  const [bookingRef, setBookingRef] = useState('')
  const [bookedOn, setBookedOn] = useState('')
  const [paidVia, setPaidVia] = useState('')

  const baseTotal = booking.pricePerGuest * bookingInfo.travelerCount
  const discountAmount = Math.round((baseTotal * discountPercent) / 100)
  const total = baseTotal - discountAmount

  const handleApplyPromo = () => {
    setDiscountPercent(promoCode.trim().toUpperCase() === 'SAVE10' ? 10 : 0)
  }

  const handlePaymentSuccess = (paidViaLabel: string) => {
    setBookingRef(`TRV-${Math.random().toString(36).slice(2, 9).toUpperCase()}`)
    setBookedOn(
      new Date().toLocaleString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit'
      })
    )
    setPaidVia(paidViaLabel)
    setCurrentStepId('confirmation')
  }

  const handleRestart = () => {
    setCurrentStepId('enter-info')
    setBookingInfo(INITIAL_BOOKING_INFO)
    setPaymentInfo(INITIAL_PAYMENT_INFO)
    setPromoCode('')
    setDiscountPercent(0)
    setBookingRef('')
    setBookedOn('')
    setPaidVia('')
  }

  return (
    <section className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        <Stepper
          steps={TIMELINE_STEPS}
          value={currentStepId}
          indicators={{
            completed: (
              <IconPlaceholder
                lucide='CheckIcon'
                tabler='IconCheck'
                hugeicons='Tick02Icon'
                phosphor='CheckIcon'
                remixicon='RiCheckLine'
              />
            )
          }}
        >
          <StepperNav className='mb-10'>
            {TIMELINE_STEPS.map((step, index) => (
              <StepperItem
                key={step.id}
                stepId={step.id}
                completed={currentStepId === 'confirmation'}
                className='relative flex-1'
              >
                <div className='flex flex-col items-center gap-2.5'>
                  <StepperIndicator>{index + 1}</StepperIndicator>
                  <StepperTitle>{step.title}</StepperTitle>
                </div>
                {index < TIMELINE_STEPS.length - 1 && (
                  <StepperSeparator className='absolute inset-x-0 top-2 right-[calc(-50%+18px)] left-[calc(50%+18px)]' />
                )}
              </StepperItem>
            ))}
          </StepperNav>
        </Stepper>

        {currentStepId === 'confirmation' ? (
          <ConfirmationStep
            booking={booking}
            bookingInfo={bookingInfo}
            bookingRef={bookingRef}
            bookedOn={bookedOn}
            paidVia={paidVia}
            total={total}
            onRestart={handleRestart}
          />
        ) : (
          <div className='grid grid-cols-1 gap-6 lg:grid-cols-3'>
            <div className='flex flex-col gap-6 lg:col-span-2'>
              {currentStepId === 'enter-info' && (
                <EnterInfoStep
                  bookingInfo={bookingInfo}
                  onBookingInfoChange={setBookingInfo}
                  promoCode={promoCode}
                  onPromoCodeChange={setPromoCode}
                  onApplyPromo={handleApplyPromo}
                  discountPercent={discountPercent}
                  onNext={() => setCurrentStepId('payment')}
                />
              )}
              {currentStepId === 'payment' && (
                <PaymentStep
                  value={paymentInfo}
                  onChange={setPaymentInfo}
                  total={total}
                  onBack={() => setCurrentStepId('enter-info')}
                  onSubmit={handlePaymentSuccess}
                />
              )}
            </div>
            <div className='lg:col-span-1'>
              <OrderSummaryCard
                booking={booking}
                travelDate={bookingInfo.travelDate}
                travelerCount={bookingInfo.travelerCount}
                baseTotal={baseTotal}
                discountAmount={discountAmount}
                total={total}
              />
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

export default CheckoutPage
