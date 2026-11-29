'use client'

import { useState } from 'react'

import { format } from 'date-fns'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'

import { cn } from '@/lib/utils'

import type { BookingInfo, TravelerInfo } from '@/components/shadcn-studio/blocks/checkout-page-05/checkout-page-05'

const MAX_TRAVELERS = 30

const createEmptyTraveler = (): TravelerInfo => ({
  firstName: '',
  lastName: '',
  phone: '',
  email: '',
  age: '',
  gender: ''
})

type EnterInfoStepProps = {
  bookingInfo: BookingInfo
  onBookingInfoChange: (value: BookingInfo) => void
  promoCode: string
  onPromoCodeChange: (value: string) => void
  onApplyPromo: () => void
  discountPercent: number
  onNext: () => void
}

const EnterInfoStep = ({
  bookingInfo,
  onBookingInfoChange,
  promoCode,
  onPromoCodeChange,
  onApplyPromo,
  discountPercent,
  onNext
}: EnterInfoStepProps) => {
  const [travelDateOpen, setTravelDateOpen] = useState(false)
  const [activeTravelerIndex, setActiveTravelerIndex] = useState(0)

  const activeTraveler = bookingInfo.travelers[activeTravelerIndex] ?? createEmptyTraveler()

  const handleTravelerCountChange = (rawCount: string) => {
    const travelerCount = Math.min(MAX_TRAVELERS, Math.max(1, Number(rawCount) || 1))

    const travelers = Array.from(
      { length: travelerCount },
      (_, index) => bookingInfo.travelers[index] ?? createEmptyTraveler()
    )

    onBookingInfoChange({ ...bookingInfo, travelerCount, travelers })
    setActiveTravelerIndex(prev => Math.min(prev, travelerCount - 1))
  }

  const handleAddTraveler = () => {
    if (bookingInfo.travelerCount >= MAX_TRAVELERS) return

    const travelerCount = bookingInfo.travelerCount + 1
    const travelers = [...bookingInfo.travelers, createEmptyTraveler()]

    onBookingInfoChange({ ...bookingInfo, travelerCount, travelers })
    setActiveTravelerIndex(travelerCount - 1)
  }

  const updateActiveTraveler = (field: keyof TravelerInfo, fieldValue: string) => {
    const travelers = bookingInfo.travelers.map((traveler, index) =>
      index === activeTravelerIndex ? { ...traveler, [field]: fieldValue } : traveler
    )

    onBookingInfoChange({ ...bookingInfo, travelers })
  }

  return (
    <div className='flex flex-col gap-6'>
      <Card>
        <CardHeader>
          <CardTitle>Trip Details</CardTitle>
          <CardDescription>Pick your travel date and how many people are coming.</CardDescription>
        </CardHeader>
        <CardContent className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
          <div className='flex flex-col gap-2'>
            <Label htmlFor='booking-travel-date'>Travel Date</Label>
            <Popover open={travelDateOpen} onOpenChange={setTravelDateOpen}>
              <PopoverTrigger
                render={
                  <Button
                    id='booking-travel-date'
                    variant='outline'
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !bookingInfo.travelDate && 'text-muted-foreground'
                    )}
                  />
                }
              >
                <IconPlaceholder
                  lucide='CalendarIcon'
                  tabler='IconCalendar'
                  hugeicons='Calendar04Icon'
                  phosphor='CalendarBlankIcon'
                  remixicon='RiCalendarLine'
                  className='mr-2 size-4'
                />
                {bookingInfo.travelDate ? format(bookingInfo.travelDate, 'PPP') : <span>Pick a date</span>}
              </PopoverTrigger>
              <PopoverContent className='w-auto p-0' align='start'>
                <Calendar
                  mode='single'
                  selected={bookingInfo.travelDate}
                  onSelect={date => {
                    onBookingInfoChange({ ...bookingInfo, travelDate: date })
                    setTravelDateOpen(false)
                  }}
                  disabled={{ before: new Date() }}
                />
              </PopoverContent>
            </Popover>
          </div>
          <div className='flex flex-col gap-2'>
            <Label htmlFor='booking-traveler-count'>Travelers (max {MAX_TRAVELERS})</Label>
            <Input
              id='booking-traveler-count'
              type='number'
              min={1}
              max={MAX_TRAVELERS}
              value={bookingInfo.travelerCount}
              onChange={event => handleTravelerCountChange(event.target.value)}
            />
          </div>
        </CardContent>
        <CardContent className='flex flex-col gap-2'>
          <Label htmlFor='booking-special-requests'>Special Requests (optional)</Label>
          <Textarea
            id='booking-special-requests'
            placeholder='Dietary needs, accessibility, etc.'
            value={bookingInfo.specialRequests}
            onChange={event => onBookingInfoChange({ ...bookingInfo, specialRequests: event.target.value })}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Traveler Information</CardTitle>
          <CardDescription>Add details for each traveler included in this booking.</CardDescription>
        </CardHeader>
        <CardContent className='flex flex-wrap items-center justify-between gap-3'>
          <Select value={String(activeTravelerIndex)} onValueChange={value => setActiveTravelerIndex(Number(value))}>
            <SelectTrigger className='w-45 min-w-40'>
              <SelectValue>{(value: string) => `Traveler ${Number(value) + 1}`}</SelectValue>
            </SelectTrigger>
            <SelectContent className='p-1'>
              {bookingInfo.travelers.map((_, index) => (
                <SelectItem key={index} value={String(index)}>
                  <span className='flex items-center gap-2'>
                    Traveler {index + 1}
                    {index === 0 && (
                      <Badge variant='secondary' className='h-5'>
                        Primary
                      </Badge>
                    )}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            variant='outline'
            size='sm'
            onClick={handleAddTraveler}
            disabled={bookingInfo.travelerCount >= MAX_TRAVELERS}
          >
            <IconPlaceholder
              lucide='PlusIcon'
              tabler='IconPlus'
              hugeicons='PlusSignIcon'
              phosphor='PlusIcon'
              remixicon='RiAddLine'
            />
            Add Traveler
          </Button>
        </CardContent>

        <CardContent className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
          <div className='flex flex-col gap-2'>
            <Label htmlFor='traveler-first-name'>First Name</Label>
            <Input
              id='traveler-first-name'
              placeholder='John'
              value={activeTraveler.firstName}
              onChange={event => updateActiveTraveler('firstName', event.target.value)}
            />
          </div>
          <div className='flex flex-col gap-2'>
            <Label htmlFor='traveler-last-name'>Last Name</Label>
            <Input
              id='traveler-last-name'
              placeholder='Doe'
              value={activeTraveler.lastName}
              onChange={event => updateActiveTraveler('lastName', event.target.value)}
            />
          </div>
          <div className='flex flex-col gap-2'>
            <Label htmlFor='traveler-phone'>Phone Number</Label>
            <InputGroup>
              <InputGroupAddon>
                <IconPlaceholder
                  lucide='PhoneIcon'
                  tabler='IconPhone'
                  hugeicons='Call02Icon'
                  phosphor='PhoneIcon'
                  remixicon='RiPhoneLine'
                  className='size-4'
                />
              </InputGroupAddon>
              <InputGroupInput
                id='traveler-phone'
                type='tel'
                placeholder='+1 (555) 000-0000'
                value={activeTraveler.phone}
                onChange={event => updateActiveTraveler('phone', event.target.value)}
              />
            </InputGroup>
          </div>
          <div className='flex flex-col gap-2'>
            <Label htmlFor='traveler-email'>Email Address</Label>
            <InputGroup>
              <InputGroupAddon>
                <IconPlaceholder
                  lucide='MailIcon'
                  tabler='IconMail'
                  hugeicons='MailIcon'
                  phosphor='EnvelopeIcon'
                  remixicon='RiMailLine'
                  className='size-4'
                />
              </InputGroupAddon>
              <InputGroupInput
                id='traveler-email'
                type='email'
                placeholder='john@example.com'
                value={activeTraveler.email}
                onChange={event => updateActiveTraveler('email', event.target.value)}
              />
            </InputGroup>
          </div>
          <div className='flex flex-col gap-2'>
            <Label htmlFor='traveler-age'>Age</Label>
            <Input
              id='traveler-age'
              inputMode='numeric'
              placeholder='30'
              value={activeTraveler.age}
              onChange={event => updateActiveTraveler('age', event.target.value)}
            />
          </div>
          <div className='flex flex-col gap-2'>
            <Label htmlFor='traveler-gender'>Gender</Label>
            <Select value={activeTraveler.gender} onValueChange={value => updateActiveTraveler('gender', value ?? '')}>
              <SelectTrigger id='traveler-gender' className='w-full'>
                <SelectValue placeholder='Select gender' />
              </SelectTrigger>
              <SelectContent className='p-1'>
                <SelectItem value='female'>Female</SelectItem>
                <SelectItem value='male'>Male</SelectItem>
                <SelectItem value='other'>Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Discounts &amp; Promo Codes</CardTitle>
          <CardDescription>Platform promo codes and payment discounts are applied at this stage.</CardDescription>
        </CardHeader>
        <CardContent className='flex flex-wrap items-center gap-2'>
          <InputGroup className='min-w-50 flex-1'>
            <InputGroupAddon>
              <IconPlaceholder
                lucide='TagIcon'
                tabler='IconTag'
                hugeicons='Tag01Icon'
                phosphor='TagIcon'
                remixicon='RiPriceTag3Line'
                className='size-4'
              />
            </InputGroupAddon>
            <InputGroupInput
              placeholder='Promo code'
              value={promoCode}
              onChange={event => onPromoCodeChange(event.target.value)}
            />
          </InputGroup>
          <Button variant='outline' onClick={onApplyPromo}>
            Apply
          </Button>
          <Button variant='outline'>
            <IconPlaceholder
              lucide='TicketIcon'
              tabler='IconTicket'
              hugeicons='TicketIcon'
              phosphor='TicketIcon'
              remixicon='RiCoupon3Line'
            />
            Coupons
          </Button>
        </CardContent>
        {discountPercent > 0 && (
          <CardContent>
            <p className='text-sm text-green-600 dark:text-green-400'>Promo applied — {discountPercent}% off</p>
          </CardContent>
        )}
      </Card>

      <div className='flex items-start gap-2 rounded-lg bg-amber-600/10 p-3 text-sm text-amber-600 dark:bg-amber-400/10 dark:text-amber-400'>
        <IconPlaceholder
          lucide='InfoIcon'
          tabler='IconInfoCircle'
          hugeicons='InformationCircleIcon'
          phosphor='InfoIcon'
          remixicon='RiInformationLine'
          className='mt-0.5 size-4 shrink-0'
        />
        <p>
          <span className='font-medium'>Note:</span> Traveler details are used for identification during your trip —
          feel free to edit any field above before continuing.
        </p>
      </div>

      <div className='flex flex-col-reverse gap-3 sm:flex-row sm:justify-between'>
        <Button variant='outline'>
          <IconPlaceholder
            lucide='ArrowLeftIcon'
            tabler='IconArrowLeft'
            hugeicons='ArrowLeft02Icon'
            phosphor='ArrowLeftIcon'
            remixicon='RiArrowLeftLine'
          />
          Go Back
        </Button>
        <Button onClick={onNext}>
          Continue to Payment
          <IconPlaceholder
            lucide='ArrowRightIcon'
            tabler='IconArrowRight'
            hugeicons='ArrowRight02Icon'
            phosphor='ArrowRightIcon'
            remixicon='RiArrowRightLine'
          />
        </Button>
      </div>
    </div>
  )
}

export default EnterInfoStep
