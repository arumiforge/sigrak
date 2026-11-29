import { format } from 'date-fns'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'

import type { CheckoutBooking } from '@/components/shadcn-studio/blocks/checkout-page-05/checkout-page-05'

type OrderSummaryCardProps = {
  booking: CheckoutBooking
  travelDate: Date | undefined
  travelerCount: number
  baseTotal: number
  discountAmount: number
  total: number
}

const OrderSummaryCard = ({
  booking,
  travelDate,
  travelerCount,
  baseTotal,
  discountAmount,
  total
}: OrderSummaryCardProps) => (
  <Card className='bg-muted/40 gap-4 lg:sticky lg:top-8'>
    <CardContent className='flex items-center gap-4'>
      <img
        src={`${booking.packageImage}?width=160&format=auto`}
        alt={booking.packageImageAlt}
        loading='lazy'
        className='h-16 w-20 shrink-0 rounded-md object-cover'
      />
      <div className='flex flex-col gap-1'>
        <h3 className='leading-tight font-semibold'>{booking.packageTitle}</h3>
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

    <CardContent className='flex flex-col gap-3 text-sm'>
      <div className='flex items-center justify-between gap-4'>
        <span className='text-muted-foreground flex items-center gap-1.5'>
          <IconPlaceholder
            lucide='MapPinIcon'
            tabler='IconMapPin'
            hugeicons='Location01Icon'
            phosphor='MapPinIcon'
            remixicon='RiMapPinLine'
            className='size-3.5'
          />
          Location
        </span>
        <span className='font-medium'>{booking.location}</span>
      </div>
      <div className='flex items-center justify-between gap-4'>
        <span className='text-muted-foreground flex items-center gap-1.5'>
          <IconPlaceholder
            lucide='CalendarIcon'
            tabler='IconCalendar'
            hugeicons='Calendar04Icon'
            phosphor='CalendarBlankIcon'
            remixicon='RiCalendarLine'
            className='size-3.5'
          />
          Date
        </span>
        <span className='font-medium'>{travelDate ? format(travelDate, 'dd MMM yyyy') : 'Not selected'}</span>
      </div>
      <div className='flex items-center justify-between gap-4'>
        <span className='text-muted-foreground flex items-center gap-1.5'>
          <IconPlaceholder
            lucide='ClockIcon'
            tabler='IconClock'
            hugeicons='Clock01Icon'
            phosphor='ClockIcon'
            remixicon='RiTimeLine'
            className='size-3.5'
          />
          Duration
        </span>
        <span className='font-medium'>{booking.duration}</span>
      </div>
      <div className='flex items-center justify-between gap-4'>
        <span className='text-muted-foreground flex items-center gap-1.5'>
          <IconPlaceholder
            lucide='UsersIcon'
            tabler='IconUsers'
            hugeicons='UserMultiple03Icon'
            phosphor='UsersIcon'
            remixicon='RiGroupLine'
            className='size-3.5'
          />
          Travelers
        </span>
        <span className='font-medium'>
          {travelerCount} {travelerCount === 1 ? 'person' : 'people'}
        </span>
      </div>
    </CardContent>

    <Separator />

    <CardContent className='flex flex-col gap-2'>
      <div className='flex items-center justify-between text-sm'>
        <span className='text-muted-foreground'>
          ${booking.pricePerGuest} × {travelerCount}
        </span>
        <span>${baseTotal.toFixed(2)}</span>
      </div>
      {discountAmount > 0 && (
        <div className='flex items-center justify-between text-sm text-green-600 dark:text-green-400'>
          <span>Discount</span>
          <span>-${discountAmount.toFixed(2)}</span>
        </div>
      )}
      <div className='flex items-center justify-between text-lg font-semibold'>
        <span>Total</span>
        <span className='text-primary'>${total.toFixed(2)}</span>
      </div>
    </CardContent>
  </Card>
)

export default OrderSummaryCard
