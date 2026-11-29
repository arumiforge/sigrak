'use client'

import { useEffect, useState } from 'react'

import { format } from 'date-fns'

import confetti from 'canvas-confetti'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Rating } from '@/components/ui/rating'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'

import type { BookingInfo, CheckoutBooking } from '@/components/shadcn-studio/blocks/checkout-page-05/checkout-page-05'

type ConfirmationStepProps = {
  booking: CheckoutBooking
  bookingInfo: BookingInfo
  bookingRef: string
  bookedOn: string
  paidVia: string
  total: number
  onRestart: () => void
}

const TRAVEL_INSTRUCTIONS = [
  {
    title: 'Passport & Visa',
    items: [
      'Passport must be valid for at least 6 months from the date of travel.',
      'Check visa requirements for your nationality well before booking.',
      'Keep a scanned copy of your passport and visa accessible during the trip.'
    ]
  },
  {
    title: 'Packing Essentials',
    items: [
      'Pack weather-appropriate clothing and comfortable walking shoes.',
      'Carry a copy of your travel documents and travel insurance.',
      'Bring a reusable water bottle and basic first-aid supplies.'
    ]
  },
  {
    title: 'Health & Safety',
    items: [
      'Consult your physician for recommended vaccinations before travel.',
      'Follow the guidance of your tour coordinator at all times.',
      'Carry any personal medication in its original, labeled packaging.'
    ]
  },
  {
    title: 'Currency & Payments',
    items: [
      'Local currency exchange counters are available at the airport and major hotels.',
      'Credit and debit cards are widely accepted in cities; carry cash for rural areas.'
    ]
  },
  {
    title: 'Local Customs & Etiquette',
    items: [
      'Dress modestly when visiting religious or cultural sites.',
      'Ask permission before photographing local people.'
    ]
  },
  {
    title: 'Connectivity & Emergency Contacts',
    items: [
      'Local SIM cards and portable Wi-Fi devices are available on arrival.',
      'Your trip coordinator shares a 24/7 emergency contact number at check-in.'
    ]
  }
]

const ConfirmationStep = ({
  booking,
  bookingInfo,
  bookingRef,
  bookedOn,
  paidVia,
  total,
  onRestart
}: ConfirmationStepProps) => {
  const primaryTraveler = bookingInfo.travelers[0]
  const [feedbackRating, setFeedbackRating] = useState(0)
  const [feedbackText, setFeedbackText] = useState('')
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false)

  useEffect(() => {
    let cancelled = false
    let frameId: number

    const end = Date.now() + 2500

    const frame = () => {
      if (cancelled) return

      confetti({ particleCount: 3, angle: 60, spread: 55, startVelocity: 55, origin: { x: 0, y: 0.5 } })
      confetti({ particleCount: 3, angle: 120, spread: 55, startVelocity: 55, origin: { x: 1, y: 0.5 } })

      if (Date.now() < end) frameId = requestAnimationFrame(frame)
    }

    frame()

    return () => {
      cancelled = true
      cancelAnimationFrame(frameId)
    }
  }, [])

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex items-center gap-4 rounded-lg border border-green-600/20 bg-green-600/10 p-4 dark:border-green-400/20 dark:bg-green-400/10'>
        <div className='flex size-10 shrink-0 items-center justify-center rounded-full bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400'>
          <IconPlaceholder
            lucide='CircleCheckIcon'
            tabler='IconCircleCheck'
            hugeicons='CheckmarkCircle02Icon'
            phosphor='CheckCircleIcon'
            remixicon='RiCheckboxCircleLine'
            className='size-5'
          />
        </div>
        <div>
          <p className='font-semibold text-green-700 dark:text-green-400'>Booking Confirmed!</p>
          <p className='text-muted-foreground text-sm'>
            Your adventure awaits. A confirmation has been sent to{' '}
            <span className='font-medium'>{primaryTraveler?.email || 'your email'}</span>.
          </p>
        </div>
      </div>

      <div className='grid grid-cols-1 gap-6 lg:grid-cols-3'>
        <div className='flex flex-col gap-6 lg:col-span-2'>
          <Card>
            <CardContent className='flex items-center gap-4'>
              <img
                src={`${booking.packageImage}?width=200&format=auto`}
                alt={booking.packageImageAlt}
                loading='lazy'
                className='h-20 w-28 shrink-0 rounded-md object-cover'
              />
              <div className='flex flex-col gap-1'>
                <h3 className='font-semibold'>{booking.packageTitle}</h3>
                <div className='text-muted-foreground flex items-center gap-1.5 text-sm'>
                  <IconPlaceholder
                    lucide='MapPinIcon'
                    tabler='IconMapPin'
                    hugeicons='Location01Icon'
                    phosphor='MapPinIcon'
                    remixicon='RiMapPinLine'
                    className='size-3.5'
                  />
                  <span>{booking.location}</span>
                </div>
                <Badge
                  variant={booking.isPremium ? 'default' : 'secondary'}
                  className={booking.isPremium ? 'w-fit gap-1 bg-amber-500 text-white' : 'w-fit'}
                >
                  {booking.isPremium && (
                    <IconPlaceholder
                      lucide='SparklesIcon'
                      tabler='IconSparkles'
                      hugeicons='SparklesIcon'
                      phosphor='SparkleIcon'
                      remixicon='RiSparkling2Line'
                      className='size-3'
                    />
                  )}
                  {booking.isPremium ? 'Premium' : 'Regular'}
                </Badge>
              </div>
            </CardContent>
            <Separator />
            <CardContent className='grid grid-cols-2 gap-4 text-sm sm:grid-cols-3'>
              <div className='flex flex-col gap-1'>
                <p className='text-muted-foreground'>Travel Date</p>
                <p className='font-medium'>
                  {bookingInfo.travelDate ? format(bookingInfo.travelDate, 'dd MMM yyyy') : 'To be confirmed'}
                </p>
              </div>
              <div className='flex flex-col gap-1'>
                <p className='text-muted-foreground'>Duration</p>
                <p className='font-medium'>{booking.duration}</p>
              </div>
              <div className='flex flex-col gap-1'>
                <p className='text-muted-foreground'>Travelers</p>
                <p className='font-medium'>{bookingInfo.travelerCount}</p>
              </div>
            </CardContent>
            <Separator />
            <CardContent className='flex flex-col gap-4'>
              <div className='flex items-center justify-between text-sm'>
                <span className='text-muted-foreground'>Amount Paid</span>
                <span className='font-medium'>${total.toFixed(2)}</span>
              </div>
              <div className='flex items-center justify-between text-sm'>
                <span className='text-muted-foreground'>Paid via</span>
                <span className='font-medium'>{paidVia || 'Card'}</span>
              </div>
              <div className='flex items-center gap-2 rounded-md bg-blue-600/10 p-3 text-sm text-blue-600 dark:bg-blue-400/10 dark:text-blue-400'>
                <IconPlaceholder
                  lucide='CircleCheckIcon'
                  tabler='IconCircleCheck'
                  hugeicons='CheckmarkCircle02Icon'
                  phosphor='CheckCircleIcon'
                  remixicon='RiCheckboxCircleLine'
                  className='size-4 shrink-0'
                />
                Free cancellation up to 7 days before departure.
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Important Travel Instructions</CardTitle>
            </CardHeader>
            <CardContent className='flex flex-col gap-4'>
              {TRAVEL_INSTRUCTIONS.map(section => (
                <div key={section.title} className='flex flex-col gap-1.5'>
                  <p className='text-sm font-medium'>{section.title}</p>
                  <ul className='text-muted-foreground flex flex-col gap-1 text-sm'>
                    {section.items.map(item => (
                      <li key={item} className='flex items-start gap-2'>
                        <span className='mt-2 size-1 shrink-0 rounded-full bg-current' />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className='flex flex-col gap-6 md:max-lg:flex-row lg:sticky lg:top-35 lg:col-span-1'>
          <Card className='md:max-lg:flex-1'>
            <CardHeader>
              <CardTitle>Booking Details</CardTitle>
            </CardHeader>
            <CardContent className='flex flex-col gap-3 text-sm'>
              <div className='flex items-center justify-between gap-4'>
                <span className='text-muted-foreground'>Booking ID</span>
                <span className='font-mono font-medium'>{bookingRef}</span>
              </div>
              <div className='flex items-center justify-between gap-4'>
                <span className='text-muted-foreground'>Booked On</span>
                <span className='font-medium'>{bookedOn}</span>
              </div>
            </CardContent>
            <Separator />
            <CardContent className='flex flex-col gap-2'>
              <Button className='w-full'>
                <IconPlaceholder
                  lucide='DownloadIcon'
                  tabler='IconDownload'
                  hugeicons='Download01Icon'
                  phosphor='DownloadSimpleIcon'
                  remixicon='RiDownload2Line'
                />
                Download Receipt
              </Button>
              <Button variant='outline' className='w-full'>
                <IconPlaceholder
                  lucide='CalendarIcon'
                  tabler='IconCalendar'
                  hugeicons='Calendar04Icon'
                  phosphor='CalendarBlankIcon'
                  remixicon='RiCalendarLine'
                />
                Add Trip to Calendar
              </Button>
              <Button variant='outline' className='w-full' onClick={onRestart}>
                Keep Exploring
                <IconPlaceholder
                  lucide='ArrowRightIcon'
                  tabler='IconArrowRight'
                  hugeicons='ArrowRight02Icon'
                  phosphor='ArrowRightIcon'
                  remixicon='RiArrowRightLine'
                />
              </Button>
            </CardContent>
          </Card>

          <Card className='md:max-lg:flex-1'>
            <CardHeader>
              <CardTitle>How was your experience?</CardTitle>
            </CardHeader>
            <CardContent className='flex flex-col gap-3'>
              {feedbackSubmitted ? (
                <p className='text-muted-foreground text-sm'>Thanks for your feedback!</p>
              ) : (
                <>
                  <Rating value={feedbackRating} onValueChange={setFeedbackRating} />
                  <Textarea
                    placeholder='Share your feedback!'
                    value={feedbackText}
                    onChange={event => setFeedbackText(event.target.value)}
                  />
                  <Button onClick={() => setFeedbackSubmitted(true)}>Submit</Button>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default ConfirmationStep
