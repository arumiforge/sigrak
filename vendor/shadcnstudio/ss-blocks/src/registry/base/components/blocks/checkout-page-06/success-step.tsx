// Type Imports
import type { Airport, Fare, Flight } from '@/components/shadcn-studio/blocks/checkout-page-06/checkout-page-06'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

// Util Imports
import { formatPrice } from '@/components/shadcn-studio/blocks/checkout-page-06/checkout-page-06'

type SuccessStepProps = {
  origin: Airport
  destination: Airport
  date: string
  flight: Flight
  fare: Fare
  passengers: number
  email: string
  bookingRef: string
  bookedOn: string
  total: number
  onRestart: () => void
}

const SuccessStep = ({
  origin,
  destination,
  date,
  flight,
  fare,
  passengers,
  email,
  bookingRef,
  bookedOn,
  total,
  onRestart
}: SuccessStepProps) => {
  // Vars
  const details = [
    { label: 'Booking Reference', value: bookingRef },
    { label: 'Flight', value: `${flight.airline} · ${date}` },
    { label: 'Departure', value: `${flight.departTime} – ${flight.arriveTime}` },
    { label: 'Fare', value: `${fare.name} · ${passengers} ${passengers === 1 ? 'traveler' : 'travelers'}` },
    { label: 'Booked On', value: bookedOn },
    { label: 'Total Paid', value: formatPrice(total) }
  ]

  return (
    <Card className='gap-0 py-0'>
      <CardContent className='flex flex-col items-center gap-5 p-4 text-center sm:gap-6 sm:p-6'>
        <div className='bg-primary text-primary-foreground flex size-12 items-center justify-center rounded-full sm:size-14'>
          <IconPlaceholder
            lucide='CheckIcon'
            tabler='IconCheck'
            hugeicons='Tick02Icon'
            phosphor='CheckIcon'
            remixicon='RiCheckLine'
            className='size-6 sm:size-7'
          />
        </div>
        <div className='flex flex-col gap-1'>
          <h2 className='text-lg font-semibold sm:text-xl'>Booking Confirmed</h2>
          <p className='text-muted-foreground text-xs sm:text-sm'>
            Your e-tickets are on their way to <span className='text-foreground font-medium'>{email}</span>.
          </p>
        </div>

        <div className='flex items-center gap-3 text-xl font-semibold sm:gap-4 sm:text-2xl'>
          <span>{origin.code}</span>
          <IconPlaceholder
            lucide='ArrowRightIcon'
            tabler='IconArrowRight'
            hugeicons='ArrowRight01Icon'
            phosphor='ArrowRightIcon'
            remixicon='RiArrowRightLine'
            className='text-muted-foreground size-4 sm:size-5'
          />
          <span>{destination.code}</span>
        </div>

        <dl className='bg-muted/40 grid w-full gap-2.5 border p-3.5 text-left text-xs sm:grid-cols-2 sm:gap-3 sm:p-4 sm:text-sm'>
          {details.map(detail => (
            <div key={detail.label}>
              <dt className='text-muted-foreground text-xs'>{detail.label}</dt>
              <dd className='text-xs font-medium sm:text-sm'>{detail.value}</dd>
            </div>
          ))}
        </dl>

        <Button onClick={onRestart} className='w-full sm:w-auto'>
          Book Another Flight
        </Button>
      </CardContent>
    </Card>
  )
}

export default SuccessStep
