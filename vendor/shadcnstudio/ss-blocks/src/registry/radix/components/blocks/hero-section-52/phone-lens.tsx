'use client'

// React Imports
import { useMemo, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent, RefObject } from 'react'

// Third-party Imports
import { AnimatePresence, animate, m, useMotionValue, useTransform } from 'motion/react'
import type { MotionValue } from 'motion/react'

// Util Imports
import { cn } from '@/lib/utils'

// Component Imports
import {
  BatteryGlyph,
  BikeGlyph,
  CarFrontGlyph,
  CarGlyph,
  CheckGlyph,
  ChevronRightGlyph,
  ChatGlyph,
  FlagGlyph,
  GorideAppleIcon,
  GorideCityPlan,
  GorideLogoMark,
  GorideRouteLayer,
  LoaderGlyph,
  MapPinGlyph,
  NavigationGlyph,
  PhoneGlyph,
  ShareGlyph,
  ShieldGlyph,
  SignalGlyph,
  StarGlyph,
  VehicleIcon,
  WifiGlyph
} from '@/components/shadcn-studio/blocks/hero-section-52/graphics'

// Config Imports
import {
  BOOKING,
  CARS,
  CITY,
  CURRENCY,
  DRIVER,
  EASE_OUT,
  FOCUS,
  LENS,
  PAYMENT,
  RIDES
} from '@/components/shadcn-studio/blocks/hero-section-52/data'
import type { CityType } from '@/components/shadcn-studio/blocks/hero-section-52/data'

export type Status = 'idle' | 'finding' | 'coming' | 'arrived' | 'trip' | 'dropped'

export type TripType = { name: string; fare: number; minutes: number }

type PhoneLensProps = {
  city: CityType
  river: string
  parks: { i: number; j: number }[]

  // Moved every frame by the stage, so the view through the screen tracks the page underneath
  screenRef: RefObject<HTMLDivElement | null>
  mapRef: RefObject<HTMLDivElement | null>
  routeRef: RefObject<SVGPathElement | null>
  previewRef: RefObject<SVGPathElement | null>
  carRefs: RefObject<(HTMLDivElement | null)[]>

  // Live readings for the street under the pin: the wait for each ride type, in RIDES order
  district: string
  etas: number[]
  nearby: number

  // Minutes until the booked car reaches its target
  minutes: number
  trip: TripType | null

  // How far along the current leg the booked ride is, 0–1, for the trip bars
  progress: MotionValue<number>
  status: Status
  ride: number
  onRide: (index: number) => void
  onBook: () => void
}

export const LENS_CAR = '[filter:drop-shadow(0_2px_3px_rgba(20,22,27,0.3))]'

const money = new Intl.NumberFormat(CURRENCY.locale, {
  style: 'currency',
  currency: CURRENCY.code,
  minimumFractionDigits: 2
})

const sheet = {
  initial: { opacity: 0, transform: 'translateY(10px)' },
  animate: { opacity: 1, transform: 'translateY(0px)' },
  exit: { opacity: 0, transform: 'translateY(-8px)' },
  transition: { duration: 0.3, ease: EASE_OUT }
}

type RideGlyphProps = { id: string; className?: string }

const RideGlyph = ({ id, className }: RideGlyphProps) => {
  if (id === 'xl') return <CarGlyph className={className} />

  if (id === 'bike') return <BikeGlyph className={className} />

  return <CarFrontGlyph className={className} />
}

type ActionGlyphProps = { id: string; className?: string }

const ActionGlyph = ({ id, className }: ActionGlyphProps) => {
  if (id === 'chat') return <ChatGlyph className={className} />

  if (id === 'share') return <ShareGlyph className={className} />

  if (id === 'safety') return <ShieldGlyph className={cn(className, 'text-[#D9483B]')} />

  return <PhoneGlyph className={className} />
}

const ACTIONS = [
  { id: 'call', label: 'Call' },
  { id: 'chat', label: 'Chat' },
  { id: 'share', label: 'Share' },
  { id: 'safety', label: 'Safety' }
]

type TripBarProps = { progress: MotionValue<number>; kind: string; flag?: boolean }

const TripBar = ({ progress, kind, flag }: TripBarProps) => {
  const width = useTransform(progress, value => `${Math.min(Math.max(value, 0), 1) * 100}%`)

  return (
    <span aria-hidden className='relative mt-3 flex items-center'>
      <span className='bg-primary size-2 shrink-0 rounded-full' />
      <span className='bg-foreground/10 relative mx-1 h-1 flex-1 rounded-full'>
        <m.span style={{ width }} className='bg-primary absolute inset-y-0 left-0 rounded-full' />
        <m.span style={{ left: width }} className='absolute top-1/2'>
          <VehicleIcon kind={kind} length={18} className='block max-w-none' />
        </m.span>
      </span>
      {flag ? <FlagGlyph className='size-3 shrink-0' /> : <MapPinGlyph className='size-3 shrink-0' />}
    </span>
  )
}

const RateDriver = ({ name }: { name: string }) => {
  const [rating, setRating] = useState(0)

  return (
    <div className='mt-auto flex w-full items-center justify-between rounded-[11px] bg-(--gr-panel) px-3 py-2'>
      <span className='text-[11px] font-semibold'>{rating ? 'Thanks!' : `Rate ${name}`}</span>
      <span className='flex gap-0.5'>
        {Array.from({ length: 5 }, (_, index) => (
          <button
            key={index}
            type='button'
            aria-label={`${index + 1} star${index ? 's' : ''}`}
            onClick={() => setRating(index + 1)}
            className={cn('cursor-pointer rounded-[4px] p-0.5', FOCUS)}
          >
            <StarGlyph
              className={cn(
                'size-4 transition-colors',
                index < rating ? 'fill-primary text-primary' : 'text-foreground/25'
              )}
            />
          </button>
        ))}
      </span>
    </div>
  )
}

// The sheet takes clicks without starting a drag of the whole phone
const holdStill = (event: PointerEvent) => event.stopPropagation()

type HoldProps = { label: string; kind: string; busy: boolean; onBook: () => void }

// Press and hold to book: the button fills with yellow from the left while a car drives along the fill's edge
const HoldToBook = ({ label, kind, busy, onBook }: HoldProps) => {
  const runRef = useRef<{ stop: () => void } | null>(null)

  const fill = useMotionValue(0)
  const width = useTransform(fill, value => `${value * 100}%`)
  const reveal = useTransform(fill, value => `inset(0 ${100 - value * 100}% 0 0)`)
  const shown = useTransform(fill, [0, 0.06], [0, 1])

  const handleStart = (event: PointerEvent<HTMLButtonElement>) => {
    if (busy || event.button !== 0) return

    runRef.current?.stop()
    runRef.current = animate(fill, 1, {
      duration: BOOKING.press * (1 - fill.get()),
      ease: 'linear',
      onComplete: () => {
        onBook()
        fill.set(0)
      }
    })
  }

  const handleStop = () => {
    if (fill.get() >= 1) return

    runRef.current?.stop()
    runRef.current = animate(fill, 0, { duration: 0.25, ease: EASE_OUT })
  }

  const handleKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (busy || (event.key !== 'Enter' && event.key !== ' ')) return

    event.preventDefault()
    onBook()
  }

  return (
    <button
      type='button'
      disabled={busy}
      onPointerDown={handleStart}
      onPointerUp={handleStop}
      onPointerLeave={handleStop}
      onPointerCancel={handleStop}
      onKeyDown={handleKey}
      aria-label={busy ? label : `${label}. Press and hold, or press Enter`}
      className={cn(
        'bg-foreground relative mt-3 flex h-10 w-full cursor-pointer touch-none items-center justify-center overflow-hidden rounded-[11px] text-[13px] font-semibold select-none disabled:cursor-progress',
        FOCUS
      )}
    >
      <m.span aria-hidden style={{ scaleX: fill }} className='bg-primary absolute inset-0 origin-left' />
      <span className='relative flex items-center gap-2 text-white'>
        {busy && <LoaderGlyph className='size-4 animate-spin' />}
        {label}
      </span>
      <m.span
        aria-hidden
        style={{ clipPath: reveal }}
        className='text-foreground absolute inset-0 flex items-center justify-center gap-2'
      >
        {busy && <LoaderGlyph className='size-4 animate-spin' />}
        {label}
      </m.span>
      <m.span aria-hidden style={{ left: width, opacity: shown }} className='absolute top-1/2'>
        <VehicleIcon kind={kind} length={22} />
      </m.span>
    </button>
  )
}

const PayMark = () => (
  <span className='bg-foreground flex h-5 shrink-0 items-center gap-px rounded-[5px] px-1.5 text-[9px] font-semibold text-white'>
    <GorideAppleIcon className='size-2.5' />
    Pay
  </span>
)

const PhoneLens = ({
  city,
  river,
  parks,
  screenRef,
  mapRef,
  routeRef,
  previewRef,
  carRefs,
  district,
  etas,
  nearby,
  minutes,
  trip,
  progress,
  status,
  ride,
  onRide,
  onBook
}: PhoneLensProps) => {
  // The app's map only changes with the city, so it is not redrawn on every reading
  const plan = useMemo(
    () => (
      <GorideCityPlan
        variant='app'
        width={city.width}
        height={city.height}
        spacing={city.spacing}
        angle={CITY.angle}
        center={city.center}
        reach={city.reach}
        avenueEvery={CITY.avenueEvery}
        river={river}
        parks={parks}
        labels={CITY.districts.map(item => ({ name: item.name, x: item.x * city.width, y: item.y * city.height }))}
      />
    ),
    [city, river, parks]
  )

  const planning = status === 'idle' || status === 'finding'
  const riding = status === 'trip' || status === 'dropped'
  const firstName = DRIVER.name.split(' ')[0]

  const fareFor = (index: number) => (trip ? money.format(trip.fare * RIDES[index].price) : null)

  const eta = etas[ride] ?? 1
  const pinChip = planning ? `${eta} min` : status === 'arrived' ? 'Here' : `${minutes} min`

  return (
    <div className='relative w-(--gr-phone) rounded-[calc(var(--gr-phone)*0.165)] p-[calc(var(--gr-phone)*0.026)] shadow-[0_60px_90px_-45px_rgba(60,45,20,0.5),0_22px_40px_-26px_rgba(60,45,20,0.45)] [background:linear-gradient(150deg,#d8c9b1_0%,#8a7b67_22%,#3b352e_52%,#a8977c_100%)]'>
      <div className='rounded-[calc(var(--gr-phone)*0.142)] bg-[#0d0e10] p-[calc(var(--gr-phone)*0.022)]'>
        <div
          ref={screenRef}
          data-gr-screen
          className='text-foreground [container-type:inline-size] relative isolate aspect-[0.46] overflow-hidden rounded-[calc(var(--gr-phone)*0.12)] bg-(--gr-map-block)'
        >
          <div className='absolute inset-0'>
            <div ref={mapRef} className='absolute top-0 left-0 origin-top-left will-change-transform'>
              {plan}
            </div>

            <GorideRouteLayer
              previewRef={previewRef}
              routeRef={routeRef}
              scale='lens'
              className='absolute inset-0 size-full overflow-visible'
            />

            {Array.from({ length: CARS.count }, (_, index) => (
              <div
                key={index}
                ref={el => {
                  carRefs.current[index] = el
                }}
                className='absolute top-0 left-0 will-change-transform'
              >
                <VehicleIcon kind={RIDES[index % RIDES.length].id} length={24} className={LENS_CAR} />
              </div>
            ))}

            {!riding && (
              <div className='absolute left-1/2' style={{ top: `${LENS.pinY * 100}%` }}>
                <span className='absolute top-0 left-0 h-[6px] w-[16px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(20,22,27,0.35),transparent)]' />
                <div className='absolute bottom-0 left-0 flex -translate-x-1/2 flex-col items-center'>
                  <span className='bg-foreground mb-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap text-white'>
                    {pinChip}
                  </span>
                  <span className='border-foreground bg-primary grid size-[18px] place-items-center rounded-full border-[2.5px]'>
                    <span className='bg-foreground size-[5px] rounded-full' />
                  </span>
                  <span className='bg-foreground h-[10px] w-[2px] rounded-full' />
                </div>
              </div>
            )}
          </div>

          <span
            aria-hidden
            className='pointer-events-none absolute inset-x-0 top-0 z-10 h-[150px] [background:linear-gradient(to_bottom,var(--card)_34%,color-mix(in_srgb,var(--card)_70%,transparent)_70%,transparent)]'
          />

          <div className='text-foreground pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between px-5 pt-[11px] text-[11px] font-semibold'>
            <span>9:41</span>
            <span className='flex items-center gap-1'>
              <SignalGlyph className='size-3' />
              <WifiGlyph className='size-3' />
              <BatteryGlyph className='size-3.5' />
            </span>
          </div>
          <span className='absolute top-[8px] left-1/2 z-10 h-[20px] w-[72px] -translate-x-1/2 rounded-full bg-black' />

          <div className='absolute inset-x-3 top-[38px] z-10'>
            <div className='flex items-center justify-between px-1'>
              <span className='flex items-center gap-1.5 text-[13px] font-bold tracking-[-0.02em]'>
                <GorideLogoMark className='size-[18px]' />
                GoRide
              </span>
              <span className='border-primary text-foreground grid size-6 place-items-center rounded-full border-[1.5px] bg-(--gr-soft) text-[9px] font-bold'>
                You
              </span>
            </div>
            <div className='bg-card mt-2 rounded-[12px] px-3 py-2 shadow-[0_0_0_1px_var(--border),0_10px_20px_-14px_rgba(20,22,27,0.5)]'>
              <span className='flex items-center gap-2'>
                <MapPinGlyph className='size-3.5 shrink-0' />
                <span className='min-w-0'>
                  <span className='text-muted-foreground block text-[9.5px] leading-tight'>Pickup</span>
                  <AnimatePresence mode='popLayout' initial={false}>
                    <m.span
                      key={district}
                      initial={{ opacity: 0, transform: 'translateY(6px)' }}
                      animate={{ opacity: 1, transform: 'translateY(0px)' }}
                      exit={{ opacity: 0, transform: 'translateY(-6px)' }}
                      transition={{ duration: 0.25, ease: EASE_OUT }}
                      className='block truncate text-[12.5px] leading-tight font-semibold'
                    >
                      {district}
                    </m.span>
                  </AnimatePresence>
                </span>
              </span>
              <span className='border-border mt-1.5 flex items-center gap-2 border-t pt-1.5'>
                <FlagGlyph className='size-3.5 shrink-0' />
                <span className={cn('truncate text-[11.5px]', trip ? 'font-semibold' : 'text-muted-foreground')}>
                  {trip ? trip.name : 'Tap the city to add a drop-off'}
                </span>
              </span>
            </div>
          </div>

          <div
            onPointerDown={holdStill}
            className='bg-card absolute inset-x-0 bottom-0 z-10 flex min-h-[33%] flex-col rounded-t-[22px] px-3.5 pt-2 pb-3 shadow-[0_-12px_24px_-18px_rgba(20,22,27,0.45)]'
          >
            <span className='bg-foreground/15 mx-auto mb-2 block h-1 w-8 shrink-0 rounded-full' />

            <AnimatePresence mode='wait' initial={false}>
              {planning && (
                <m.div key='plan' {...sheet} className='flex min-h-0 flex-1 flex-col'>
                  <div className='flex items-baseline justify-between gap-2'>
                    <p className='truncate text-[13px] leading-tight font-semibold'>
                      {trip ? `Ride to ${trip.name}` : 'Choose a ride'}
                    </p>
                    <span className='text-muted-foreground shrink-0 text-[10.5px]'>
                      {trip ? `${trip.minutes} min trip` : nearby > 0 ? `${nearby} nearby` : `nearest ${eta} min`}
                    </span>
                  </div>
                  <div role='radiogroup' aria-label='Ride type' className='mt-2 grid grid-cols-3 gap-1.5'>
                    {RIDES.map((item, index) => (
                      <button
                        key={item.id}
                        type='button'
                        role='radio'
                        aria-checked={index === ride}
                        disabled={status === 'finding'}
                        onClick={() => onRide(index)}
                        className={cn(
                          'flex cursor-pointer flex-col items-center rounded-[12px] border py-1.5 transition-colors duration-200',
                          FOCUS,
                          index === ride
                            ? 'border-foreground bg-primary/10'
                            : 'border-border [&:hover]:border-foreground/30'
                        )}
                      >
                        <RideGlyph id={item.id} className='size-4' />
                        <span className='mt-0.5 text-[11px] font-semibold'>{item.label}</span>
                        <span className='text-muted-foreground text-[10px]'>
                          {fareFor(index) ? `${fareFor(index)} · ${etas[index] ?? 1}m` : `${etas[index] ?? 1} min`}
                        </span>
                      </button>
                    ))}
                  </div>
                  <div className='border-border mt-2 flex items-center gap-2 border-t pt-2 text-[11px]'>
                    <PayMark />
                    <span className='text-muted-foreground min-w-0 flex-1 truncate'>{PAYMENT.note}</span>
                    <ChevronRightGlyph className='text-muted-foreground size-3.5' />
                  </div>
                  <HoldToBook
                    label={status === 'finding' ? 'Finding your driver' : `Hold to book ${RIDES[ride].label}`}
                    kind={RIDES[ride].id}
                    busy={status === 'finding'}
                    onBook={onBook}
                  />
                </m.div>
              )}

              {(status === 'coming' || status === 'arrived') && (
                <m.div key='driver' {...sheet} className='flex min-h-0 flex-1 flex-col'>
                  <div className='flex items-center gap-2.5'>
                    <span className='border-primary text-foreground grid size-9 shrink-0 place-items-center rounded-full border-[1.5px] bg-(--gr-soft) text-[11px] font-bold'>
                      {DRIVER.initials}
                    </span>
                    <span className='min-w-0 flex-1'>
                      <span className='block truncate text-[12.5px] font-semibold'>{DRIVER.name}</span>
                      <span className='text-muted-foreground flex items-center gap-1 text-[10px] whitespace-nowrap'>
                        <StarGlyph className='fill-primary text-primary size-3' />
                        {DRIVER.rating} · {DRIVER.trips}
                      </span>
                    </span>
                    <span className='text-right leading-tight'>
                      <span className='block rounded-[5px] border border-[color-mix(in_srgb,var(--foreground)_18%,transparent)] bg-(--gr-panel) px-1.5 py-0.5 text-[9.5px] font-bold tracking-[0.04em]'>
                        {DRIVER.plate}
                      </span>
                      <span className='text-muted-foreground mt-0.5 block text-[9.5px]'>{RIDES[ride].vehicle}</span>
                    </span>
                  </div>

                  <div className='mt-2.5 flex items-end justify-between'>
                    <p className='text-[17px] leading-none font-semibold tracking-[-0.02em]'>
                      {status === 'arrived' ? 'Your ride is here' : `Arriving in ${minutes} min`}
                    </p>
                    <span className='text-foreground rounded-[7px] bg-(--gr-soft) px-2 py-1 text-[10px] font-semibold'>
                      PIN <b className='tracking-[0.12em]'>{DRIVER.pin}</b>
                    </span>
                  </div>

                  <TripBar progress={progress} kind={RIDES[ride].id} />

                  <div className='mt-auto grid grid-cols-4 gap-1.5'>
                    {ACTIONS.map(action => (
                      <span
                        key={action.id}
                        className='text-foreground flex flex-col items-center gap-0.5 rounded-[10px] bg-(--gr-panel) py-1.5'
                      >
                        <ActionGlyph id={action.id} className='size-3.5' />
                        <span className='text-[9.5px] font-medium'>{action.label}</span>
                      </span>
                    ))}
                  </div>
                </m.div>
              )}

              {status === 'trip' && (
                <m.div key='trip' {...sheet} className='flex min-h-0 flex-1 flex-col'>
                  <span className='text-muted-foreground flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.06em] uppercase'>
                    <NavigationGlyph className='text-foreground size-3' />
                    On your trip
                  </span>
                  <p className='mt-1.5 text-[17px] leading-none font-semibold tracking-[-0.02em]'>
                    {minutes} min to {trip?.name}
                  </p>

                  <TripBar progress={progress} kind={RIDES[ride].id} flag />
                  <div className='text-muted-foreground mt-1 flex justify-between text-[9.5px]'>
                    <span>{district}</span>
                    <span>{trip?.name}</span>
                  </div>

                  <div className='border-border mt-2 flex items-center gap-2 border-t pt-2 text-[11px]'>
                    <PayMark />
                    <span className='min-w-0 flex-1 truncate font-semibold'>{fareFor(ride)}</span>
                    <span className='text-muted-foreground'>
                      {firstName} · {RIDES[ride].vehicle}
                    </span>
                  </div>

                  <div className='mt-auto grid grid-cols-2 gap-1.5'>
                    {ACTIONS.slice(2).map(action => (
                      <span
                        key={action.id}
                        className='text-foreground flex items-center justify-center gap-1.5 rounded-[10px] bg-(--gr-panel) py-2'
                      >
                        <ActionGlyph id={action.id} className='size-3.5' />
                        <span className='text-[10.5px] font-semibold'>
                          {action.id === 'share' ? 'Share trip' : 'Safety'}
                        </span>
                      </span>
                    ))}
                  </div>
                </m.div>
              )}

              {status === 'dropped' && (
                <m.div key='dropped' {...sheet} className='flex min-h-0 flex-1 flex-col items-center text-center'>
                  <m.span
                    initial={{ transform: 'scale(0.5)' }}
                    animate={{ transform: 'scale(1)' }}
                    transition={{ type: 'spring', stiffness: 420, damping: 16 }}
                    className='bg-primary grid size-9 place-items-center rounded-full'
                  >
                    <CheckGlyph className='size-4.5' strokeWidth={3} />
                  </m.span>
                  <p className='mt-2 text-[16px] leading-tight font-semibold tracking-[-0.02em]'>
                    Welcome to {trip?.name}
                  </p>
                  <p className='text-muted-foreground mt-0.5 text-[10.5px]'>
                    Paid {fareFor(ride)} with {PAYMENT.method} · thanks for riding
                  </p>
                  <RateDriver name={firstName} />
                </m.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PhoneLens
