// Type Imports
import type { Flight } from '@/components/shadcn-studio/blocks/checkout-page-06/checkout-page-06'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'

// Util Imports
import { cn } from '@/lib/utils'
import { formatPrice } from '@/components/shadcn-studio/blocks/checkout-page-06/checkout-page-06'

const MIN_PASSENGERS = 1
const MAX_PASSENGERS = 6

type FlightStepProps = {
  flights: Flight[]
  flightId: string
  onFlightChange: (flightId: string) => void
  passengers: number
  onPassengersChange: (passengers: number) => void
}

const FlightStep = ({ flights, flightId, onFlightChange, passengers, onPassengersChange }: FlightStepProps) => {
  return (
    <div className='flex flex-col gap-5'>
      <div>
        <h3 className='font-semibold'>Choose Your Flight</h3>
        <p className='text-muted-foreground text-sm'>Pick a departure and set how many travelers are flying.</p>
      </div>

      <RadioGroup value={flightId} onValueChange={value => onFlightChange(String(value))} className='gap-3'>
        {flights.map(flight => {
          const isSelected = flight.id === flightId

          return (
            <Card
              key={flight.id}
              onClick={() => onFlightChange(flight.id)}
              className={cn(
                'group/flight cursor-pointer gap-0 py-0 transition-colors',
                isSelected
                  ? 'border-primary bg-muted'
                  : 'border-border bg-card hover:border-foreground/30 hover:bg-muted'
              )}
            >
              <CardContent className='flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:gap-4 sm:p-4'>
                <div className='flex min-w-0 flex-1 items-center gap-3'>
                  <RadioGroupItem
                    value={flight.id}
                    aria-label={`Select ${flight.airline} departing ${flight.departTime}`}
                  />
                  <div
                    className={cn(
                      'flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors',
                      isSelected
                        ? 'bg-background text-foreground shadow-xs'
                        : 'bg-muted text-muted-foreground group-hover/flight:bg-background group-hover/flight:text-foreground'
                    )}
                  >
                    <IconPlaceholder
                      lucide='PlaneIcon'
                      tabler='IconPlaneTilt'
                      hugeicons='Airplane01Icon'
                      phosphor='AirplaneTiltIcon'
                      remixicon='RiPlaneLine'
                      className='size-4'
                    />
                  </div>
                  <div className='min-w-0 flex-1'>
                    <div className='flex flex-wrap items-center gap-1.5 sm:gap-2'>
                      <span className='text-sm leading-tight font-medium sm:text-base'>{flight.airline}</span>
                      {flight.tag && (
                        <Badge
                          variant='secondary'
                          className={cn(
                            'px-1.5 py-0.5 text-xs leading-none transition-colors',
                            isSelected
                              ? 'bg-background text-foreground shadow-xs'
                              : 'bg-secondary text-secondary-foreground group-hover/flight:bg-background group-hover/flight:text-foreground'
                          )}
                        >
                          {flight.tag}
                        </Badge>
                      )}
                    </div>
                    <p className='text-muted-foreground mt-0.5 text-xs sm:text-sm'>
                      <span className='text-foreground font-medium'>
                        {flight.departTime} – {flight.arriveTime}
                      </span>{' '}
                      · {flight.duration} · {flight.stops}
                    </p>
                  </div>
                </div>

                <div className='flex shrink-0 items-baseline justify-between border-t border-dashed pt-2.5 sm:block sm:border-t-0 sm:pt-0 sm:text-right'>
                  <p className='text-base leading-tight font-semibold'>{formatPrice(flight.price)}</p>
                  <p className='text-muted-foreground text-xs'>per traveler</p>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </RadioGroup>

      <Card className='gap-0 py-0'>
        <CardContent className='flex flex-row items-center justify-between gap-3 p-3.5 sm:gap-4 sm:p-4'>
          <div className='min-w-0'>
            <p className='text-sm leading-tight font-medium'>Travelers</p>
            <p className='text-muted-foreground text-xs sm:text-sm'>Up to {MAX_PASSENGERS} per booking.</p>
          </div>
          <div className='flex shrink-0 items-center gap-2 sm:gap-3'>
            <Button
              variant='outline'
              size='icon'
              aria-label='Remove traveler'
              disabled={passengers <= MIN_PASSENGERS}
              onClick={() => onPassengersChange(passengers - 1)}
            >
              <IconPlaceholder
                lucide='MinusIcon'
                tabler='IconMinus'
                hugeicons='MinusSignIcon'
                phosphor='MinusIcon'
                remixicon='RiSubtractLine'
                className='size-4'
              />
            </Button>
            <span className='w-6 text-center font-semibold tabular-nums' aria-live='polite'>
              {passengers}
            </span>
            <Button
              variant='outline'
              size='icon'
              aria-label='Add traveler'
              disabled={passengers >= MAX_PASSENGERS}
              onClick={() => onPassengersChange(passengers + 1)}
            >
              <IconPlaceholder
                lucide='PlusIcon'
                tabler='IconPlus'
                hugeicons='PlusSignIcon'
                phosphor='PlusIcon'
                remixicon='RiAddLine'
                className='size-4'
              />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default FlightStep
