'use client'

// React Imports
import { useState } from 'react'

// Third-party Imports
import { format } from 'date-fns'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import { ScrollArea } from '@/registry/radix/ui/scroll-area'
import { cn } from '@/registry/radix/lib/utils'
import ChooseTimeStep from './choose-time-step'
import DetailsStep from './details-step'

const TOTAL_STEPS = 3

const STEP_TITLES: Record<number, string> = {
  1: 'Select Service',
  2: 'Choose Time',
  3: 'Your Details'
}

const SERVICES = [
  {
    id: 'product-design-engineering',
    title: 'Product Design & Engineering',
    price: '$240',
    duration: '20 min',
    description: 'End-to-end ownership from design to code'
  },
  {
    id: 'framer-site-or-landing-page',
    title: 'Framer Site or Landing Page',
    price: '$120',
    duration: '30 min',
    description: 'Designed and built in Framer, live ready to launch'
  },
  {
    id: 'design-system-setup',
    title: 'Design System Setup',
    price: '$160',
    duration: '15 min',
    description: 'I create design system that can scale'
  }
]

const ServiceStepCard = () => {
  const [step, setStep] = useState(1)
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null)
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined)
  const [selectedTime, setSelectedTime] = useState<string | null>(null)
  const [bookingName, setBookingName] = useState<string | null>(null)

  const selectedService = SERVICES.find(service => service.id === selectedServiceId)

  const canAdvance = step === 1 ? Boolean(selectedServiceId) : step === 2 ? Boolean(selectedDate && selectedTime) : true

  const handleReset = () => {
    setStep(1)
    setSelectedServiceId(null)
    setSelectedDate(undefined)
    setSelectedTime(null)
    setBookingName(null)
  }

  if (bookingName) {
    return (
      <div className='bg-card ring-border relative flex min-h-125 flex-col items-center justify-center space-y-4 rounded-3xl p-6 text-center shadow-sm ring-1'>
        <span className='mb-7 flex size-18 shrink-0 items-center justify-center rounded-full bg-orange-600 text-white dark:bg-orange-400'>
          <IconPlaceholder
            lucide='CheckIcon'
            tabler='IconCheck'
            hugeicons='Tick02Icon'
            phosphor='CheckIcon'
            remixicon='RiCheckLine'
            className='size-8'
            strokeWidth={3}
          />
        </span>

        <div className='mb-8 space-y-3'>
          <h3 className='text-2xl font-medium'>Booking Confirmed</h3>
          <p className='text-foreground text-[15px]'>
            Thank you, {bookingName}. Your {selectedService?.title} is scheduled for{' '}
            {selectedDate && format(selectedDate, 'EEE, MMM d')} at {selectedTime}. We&apos;ve sent a confirmation to
            your email.
          </p>
        </div>

        <Button
          variant='outline'
          className='bg-card hover:bg-background h-12.75 w-39.75 rounded-3xl text-[15px] font-medium'
          onClick={handleReset}
        >
          Book Another
        </Button>
      </div>
    )
  }

  return (
    <div className='bg-card relative overflow-hidden rounded-3xl shadow-sm'>
      <div className='relative bg-linear-to-br from-orange-500 to-red-600 px-6 pt-6 pb-12'>
        <div className='relative z-10 flex items-start justify-between'>
          <div>
            <p className='text-xl font-semibold text-white'>{STEP_TITLES[step]}</p>
            <p className='text-sm text-white/80'>
              Step {step} of {TOTAL_STEPS}
            </p>
          </div>

          <div className='flex items-center gap-1.5'>
            {Array.from({ length: TOTAL_STEPS }, (_, index) => index + 1).map(dotStep => (
              <span
                key={dotStep}
                className={cn(
                  'h-1.5 rounded-full bg-white transition-all',
                  dotStep === step ? 'w-6 opacity-100' : 'w-1.5 opacity-40'
                )}
              />
            ))}
          </div>
        </div>
      </div>

      <div className='bg-card relative z-10 -mt-6 space-y-4 rounded-t-3xl p-6'>
        <Button
          variant='ghost'
          size='sm'
          onClick={() => setStep(current => current - 1)}
          className={cn('hover:bg-card -ml-2.5 gap-1.5 px-2.5', step === 1 && 'invisible')}
        >
          <IconPlaceholder
            lucide='ArrowLeftIcon'
            tabler='IconArrowLeft'
            hugeicons='ArrowLeft02Icon'
            phosphor='ArrowLeftIcon'
            remixicon='RiArrowLeftLine'
            className='size-4'
          />
          Back
        </Button>

        <ScrollArea className='h-83'>
          <div className='pr-3'>
            {step === 1 && (
              <div className='space-y-3'>
                {SERVICES.map(service => {
                  const selected = selectedServiceId === service.id

                  return (
                    <Button
                      key={service.id}
                      variant='outline'
                      onClick={() => setSelectedServiceId(service.id)}
                      className={cn(
                        'bg-card hover:bg-card h-auto w-full items-start justify-start gap-3 rounded-xl p-4 text-left whitespace-normal',
                        selected ? 'border-orange-600 bg-orange-600/5 hover:bg-orange-600/5' : 'border-border'
                      )}
                    >
                      <span
                        className={cn(
                          'mt-2 size-2.5 shrink-0 rounded-full',
                          selected ? 'bg-orange-600 dark:bg-orange-400' : 'bg-muted-foreground'
                        )}
                      />
                      <span className='flex-1 space-y-1'>
                        <span className='flex items-center justify-between gap-2'>
                          <span className='text-base font-semibold'>{service.title}</span>
                          <span
                            className={cn(
                              'text-card-foreground font-semibold',
                              selected && 'text-orange-600 dark:text-orange-400'
                            )}
                          >
                            {service.price}
                          </span>
                        </span>
                        <span className='text-muted-foreground block text-xs'>{service.duration}</span>
                        <span className='text-muted-foreground block text-sm'>{service.description}</span>
                      </span>
                    </Button>
                  )
                })}
              </div>
            )}

            {step === 2 && (
              <ChooseTimeStep
                selectedDate={selectedDate}
                onSelectDate={setSelectedDate}
                selectedTime={selectedTime}
                onSelectTime={setSelectedTime}
              />
            )}

            {step === 3 && (
              <DetailsStep
                service={selectedService}
                date={selectedDate}
                time={selectedTime}
                onSuccess={setBookingName}
              />
            )}
          </div>
        </ScrollArea>

        <div className='flex min-h-21 flex-col justify-center space-y-2'>
          {step < 3 ? (
            <div className='flex justify-center'>
              <Button
                variant='secondary'
                size='icon'
                aria-label='Next step'
                disabled={!canAdvance}
                onClick={() => setStep(current => Math.min(TOTAL_STEPS, current + 1))}
                className={cn(
                  'size-14 rounded-full bg-orange-600 text-white hover:bg-orange-600',
                  !canAdvance && 'bg-primary/20 cursor-not-allowed text-white opacity-100'
                )}
              >
                <IconPlaceholder
                  lucide='ChevronRightIcon'
                  tabler='IconChevronRight'
                  hugeicons='ArrowRight01Icon'
                  phosphor='CaretRightIcon'
                  remixicon='RiArrowRightSLine'
                  className='size-6'
                />
              </Button>
            </div>
          ) : (
            <>
              <Button
                type='submit'
                form='details-form'
                className='h-14 w-full rounded-3xl bg-orange-600 text-base font-medium text-white hover:bg-orange-600'
              >
                Book Appointment
              </Button>
              <p className='text-muted-foreground text-center text-xs'>Your information is secure and private.</p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default ServiceStepCard
