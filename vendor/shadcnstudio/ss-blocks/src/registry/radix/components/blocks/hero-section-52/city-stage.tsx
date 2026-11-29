// React Imports
import { useEffect, useMemo, useRef, useState } from 'react'
import type { MouseEvent, PointerEvent } from 'react'

// Third-party Imports
import { AnimatePresence, m, useMotionValue } from 'motion/react'

// Util Imports
import { cn } from '@/lib/utils'

// Component Imports
import PhoneLens, { LENS_CAR } from '@/components/shadcn-studio/blocks/hero-section-52/phone-lens'
import type { Status, TripType } from '@/components/shadcn-studio/blocks/hero-section-52/phone-lens'
import {
  FlagGlyph,
  GorideCityPlan,
  GorideRouteLayer,
  VehicleIcon
} from '@/components/shadcn-studio/blocks/hero-section-52/graphics'

// Config Imports
import {
  BOOKING,
  CARS,
  CITY,
  CURRENCY,
  DISPLAY,
  EASE,
  EASE_OUT,
  FARE,
  LENS,
  RIDES,
  createCity,
  createFleet,
  walk
} from '@/components/shadcn-studio/blocks/hero-section-52/data'
import type { CityType, FleetType, NodeType, PointType } from '@/components/shadcn-studio/blocks/hero-section-52/data'

type CityStageProps = {
  reduceMotion: boolean

  // When the entrances begin: after the splash, or at once where there is none, seconds
  start: number
}

const money = new Intl.NumberFormat(CURRENCY.locale, {
  style: 'currency',
  currency: CURRENCY.code,
  minimumFractionDigits: 2
})

type ReadingType = { district: string; etas: number[]; nearby: number; minutes: number; blocks: number }

// The river runs from the bottom middle up to the top right, as fractions of the panel
const riverPath = (width: number, height: number) =>
  `M ${width * 0.36} ${height * 1.04} C ${width * 0.5} ${height * 0.74}, ${width * 0.6} ${height * 0.66}, ${width * 0.74} ${height * 0.5} S ${width * 0.93} ${height * 0.12}, ${width * 1.04} ${height * 0.02}`

const pathFrom = (points: PointType[]) =>
  points.map((point, index) => `${index ? 'L' : 'M'}${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(' ')

const CityStage = ({ reduceMotion, start }: CityStageProps) => {
  // States
  const [city, setCity] = useState<CityType | null>(null)
  const [status, setStatus] = useState<Status>('idle')
  const [ride, setRide] = useState(0)
  const [dropoff, setDropoff] = useState<NodeType | null>(null)
  const [hover, setHover] = useState<string | null>(null)

  const [reading, setReading] = useState<ReadingType>({
    district: CITY.districts[2].name,
    etas: RIDES.map(() => 2),
    nearby: 3,
    minutes: 0,
    blocks: 0
  })

  // Refs
  const stageRef = useRef<HTMLDivElement>(null)
  const phoneRef = useRef<HTMLDivElement>(null)
  const screenRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<HTMLDivElement>(null)
  const routeRef = useRef<SVGPathElement>(null)
  const previewRef = useRef<SVGPathElement>(null)
  const pageRouteRef = useRef<SVGPathElement>(null)
  const pagePreviewRef = useRef<SVGPathElement>(null)
  const pageCarRef = useRef<HTMLDivElement>(null)
  const cursorRef = useRef<HTMLDivElement>(null)
  const carRefs = useRef<(HTMLDivElement | null)[]>([])
  const fleetRef = useRef<FleetType | null>(null)
  const statusRef = useRef<Status>('idle')
  const dropoffRef = useRef<NodeType | null>(null)
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([])

  // Hooks
  const progress = useMotionValue(0)

  // Kept stable per city, so the large map drawings are only rebuilt when the city is
  const river = useMemo(() => (city ? riverPath(city.width, city.height) : ''), [city])

  const parks = useMemo(
    () => (city ? CITY.parks.map(park => city.nearestNode(park.x * city.width, park.y * city.height)) : []),
    [city]
  )

  const plan = useMemo(
    () =>
      city ? (
        <GorideCityPlan
          variant='ink'
          width={city.width}
          height={city.height}
          spacing={city.spacing}
          angle={CITY.angle}
          center={city.center}
          reach={city.reach}
          avenueEvery={CITY.avenueEvery}
          river={river}
          parks={parks}
          roads={CITY.roads}
          className='absolute inset-0'
        />
      ) : null,
    [city, river, parks]
  )

  // Vars
  const dropPoint = city && dropoff ? city.toWorld(dropoff.i, dropoff.j) : null
  const dropName = city && dropPoint ? city.districtAt(dropPoint.x, dropPoint.y) : ''
  const showCar = status === 'coming' || status === 'arrived' || status === 'trip' || status === 'dropped'

  const trip: TripType | null = dropoff
    ? {
        name: dropName,
        fare: FARE.base + reading.blocks * FARE.perBlock,
        minutes: Math.max(1, Math.ceil(reading.blocks * FARE.minutesPerBlock))
      }
    : null

  useEffect(() => {
    statusRef.current = status
  }, [status])

  useEffect(() => {
    dropoffRef.current = dropoff
  }, [dropoff])

  // A new panel size redraws the city and puts the cars back on its streets
  useEffect(() => {
    const stage = stageRef.current

    if (!stage) return

    let size = { width: 0, height: 0 }

    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect

      // A mobile URL bar showing or hiding only nudges the height; a ride in progress carries on through it
      if (width === size.width && Math.abs(height - size.height) < 140 && statusRef.current !== 'idle') return

      size = { width, height }

      const spacing = width >= 1800 ? CITY.spacingLarge : width >= 1024 ? CITY.spacing : CITY.spacingSmall
      const next = createCity(width, height, spacing)

      // A new city means new cars, so anything waiting on the old fleet is dropped with it
      timersRef.current.forEach(clearTimeout)
      timersRef.current = []
      fleetRef.current = createFleet(next)
      setCity(next)
      setStatus('idle')
      setDropoff(null)
    })

    observer.observe(stage)

    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const timers = timersRef.current

    return () => timers.forEach(clearTimeout)
  }, [])

  // One loop drives everything that moves: the cars in the phone, the view, the routes and the readings.
  // It runs while the stage is on screen and the tab is visible, and carries on from where it stopped
  useEffect(() => {
    const stage = stageRef.current

    if (!city || !stage) return

    let frame = 0
    let onScreen = true
    let last = performance.now()
    let lastReading = ''

    // The phone and its screen only move when the layout does, so they are measured then, never inside the frame
    // loop: reading offsets after the previous frame's writes would force a layout on every frame
    const box = { width: 0, height: 0, left: 0, top: 0 }

    const measure = () => {
      const phone = phoneRef.current
      const screen = screenRef.current

      if (!phone || !screen) return

      box.width = screen.offsetWidth
      box.height = screen.offsetHeight
      box.left = phone.offsetLeft + screen.offsetLeft
      box.top = phone.offsetTop + screen.offsetTop
    }

    measure()

    const section = stage.parentElement
    const layoutObserver = new ResizeObserver(measure)
    const styleObserver = new MutationObserver(measure)

    layoutObserver.observe(stage)
    if (phoneRef.current) layoutObserver.observe(phoneRef.current)
    if (screenRef.current) layoutObserver.observe(screenRef.current)

    // The section writes the copy's bottom edge to its style, which moves the phone on small screens
    if (section) styleObserver.observe(section, { attributes: true, attributeFilter: ['style'] })
    window.addEventListener('resize', measure)
    document.fonts?.ready.then(measure)

    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      const fleet = fleetRef.current

      last = now

      if (fleet && box.width) {
        // Under reduced motion nothing drives: a booked ride simply appears where it is going
        if (!reduceMotion) fleet.step(dt)
        else if (fleet.state.assigned >= 0 && !fleet.state.arrived) fleet.finish()

        const pin = { x: box.width / 2, y: box.height * LENS.pinY }
        const assigned = fleet.state.assigned >= 0 ? fleet.position(fleet.cars[fleet.state.assigned]) : null

        const focus = {
          x: box.left + pin.x,
          y: box.top + pin.y
        }

        const toScreen = (point: PointType) => ({
          x: (point.x - focus.x) * LENS.zoom + pin.x,
          y: (point.y - focus.y) * LENS.zoom + pin.y
        })

        if (mapRef.current) {
          mapRef.current.style.transform = `translate(${pin.x - focus.x * LENS.zoom}px, ${pin.y - focus.y * LENS.zoom}px) scale(${LENS.zoom})`
        }

        fleet.cars.forEach((car, index) => {
          const seen = toScreen(fleet.position(car))
          const icon = carRefs.current[index]

          if (icon) icon.style.transform = `translate(${seen.x}px, ${seen.y}px) rotate(${car.heading}rad)`
        })

        // Only your own car is shown on the page; everyone else's is for the app to show
        if (pageCarRef.current && assigned) {
          const car = fleet.cars[fleet.state.assigned]

          pageCarRef.current.style.transform = `translate(${assigned.x}px, ${assigned.y}px) rotate(${car.heading}rad)`
        }

        const route = fleet.route()

        progress.set(fleet.state.total > 0 ? 1 - fleet.state.left / fleet.state.total : 0)

        routeRef.current?.setAttribute('d', route.length > 1 ? pathFrom(route.map(toScreen)) : '')
        pageRouteRef.current?.setAttribute('d', route.length > 1 ? pathFrom(route) : '')

        const node = city.nearestNode(focus.x, focus.y)
        const drop = dropoffRef.current
        const planning = statusRef.current === 'idle' || statusRef.current === 'finding'

        // Before booking, a dotted line shows the trip from the pin to the drop-off
        const preview = drop && planning ? [node, ...walk(node, drop)].map(step => city.toWorld(step.i, step.j)) : []

        previewRef.current?.setAttribute('d', preview.length > 1 ? pathFrom(preview.map(toScreen)) : '')
        pagePreviewRef.current?.setAttribute('d', preview.length > 1 ? pathFrom(preview) : '')

        const next: ReadingType = {
          district: city.districtAt(focus.x, focus.y),
          etas: RIDES.map(item => Math.max(1, Math.ceil(fleet.nearest(node, item.id).blocks * CARS.minutesPerBlock))),
          nearby: fleet.countNear(node, CARS.nearby),
          minutes: Math.max(1, Math.ceil(fleet.state.left * CARS.minutesPerBlock)),
          blocks: drop ? Math.abs(drop.i - node.i) + Math.abs(drop.j - node.j) : 0
        }

        const key = `${next.district}|${next.etas.join(',')}|${next.nearby}|${next.minutes}|${next.blocks}`

        if (key !== lastReading) {
          lastReading = key

          // The trip's length is fixed once booked; only the pickup readings move with the phone before that
          setReading(previous => (planning ? next : { ...next, blocks: previous.blocks }))
        }

        if (fleet.state.arrived && statusRef.current === 'coming') {
          statusRef.current = 'arrived'
          setStatus('arrived')
        }

        if (fleet.state.arrived && statusRef.current === 'trip') {
          statusRef.current = 'dropped'
          setStatus('dropped')
        }
      }

      frame = requestAnimationFrame(loop)
    }

    const sync = () => {
      const run = onScreen && !document.hidden

      if (run && !frame) {
        last = performance.now()
        frame = requestAnimationFrame(loop)
      } else if (!run && frame) {
        cancelAnimationFrame(frame)
        frame = 0
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      sync()
    })

    frame = requestAnimationFrame(loop)
    observer.observe(stage)
    document.addEventListener('visibilitychange', sync)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      layoutObserver.disconnect()
      styleObserver.disconnect()
      window.removeEventListener('resize', measure)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [city, progress, reduceMotion])

  // After pickup the trip starts on its own; after the drop-off, or a pickup with nowhere set, it all resets
  useEffect(() => {
    if (status !== 'arrived' && status !== 'dropped') return

    const timer = setTimeout(
      () => {
        const fleet = fleetRef.current

        if (status === 'arrived' && dropoffRef.current && fleet) {
          fleet.driveTo(dropoffRef.current)
          setStatus('trip')

          return
        }

        fleet?.release()
        setStatus('idle')
        setDropoff(null)
      },
      (status === 'arrived' ? BOOKING.pickup : BOOKING.hold) * 1000
    )

    return () => clearTimeout(timer)
  }, [status])

  const handleBook = () => {
    const fleet = fleetRef.current
    const phone = phoneRef.current
    const screen = screenRef.current

    if (!fleet || !phone || !screen || !city) return

    setStatus('finding')

    const focusX = phone.offsetLeft + screen.offsetLeft + screen.offsetWidth / 2
    const focusY = phone.offsetTop + screen.offsetTop + screen.offsetHeight * LENS.pinY
    const pickup = city.nearestNode(focusX, focusY)

    timersRef.current.push(
      setTimeout(() => {
        // The city may have been rebuilt in the meantime, taking this fleet with it
        if (fleetRef.current !== fleet) return

        fleet.dispatch(pickup, RIDES[ride].id)
        setStatus('coming')
      }, BOOKING.search * 1000)
    )
  }

  const onPhone = (target: EventTarget | null) => target instanceof Element && !!target.closest('[data-gr-phone]')

  // The copy column is for reading: no drop-offs and no tag within a margin around it
  const onCopy = (stage: HTMLElement, clientX: number, clientY: number) => {
    const copy = stage.parentElement?.querySelector('[data-gr-copy]')?.getBoundingClientRect()
    const margin = 32

    return (
      !!copy &&
      clientX > copy.left - margin &&
      clientX < copy.right + margin &&
      clientY > copy.top - margin &&
      clientY < copy.bottom + margin
    )
  }

  // Tapping the paper city sets the drop-off at the nearest crossing
  const handleTap = (event: MouseEvent<HTMLDivElement>) => {
    if (!city || onPhone(event.target) || status !== 'idle') return
    if (onCopy(event.currentTarget, event.clientX, event.clientY)) return

    const box = event.currentTarget.getBoundingClientRect()

    setDropoff(city.nearestNode(event.clientX - box.left, event.clientY - box.top))
  }

  // Over the paper, a small tag follows the pointer and names the place a tap would go to
  const handlePointer = (event: PointerEvent<HTMLDivElement>) => {
    const tag = cursorRef.current

    if (!city || !tag) return

    const free =
      event.pointerType === 'mouse' &&
      !onPhone(event.target) &&
      status === 'idle' &&
      !onCopy(event.currentTarget, event.clientX, event.clientY)

    const box = event.currentTarget.getBoundingClientRect()
    const px = event.clientX - box.left
    const py = event.clientY - box.top

    tag.style.transform = `translate(${px}px, ${py}px)`
    tag.style.opacity = free ? '1' : '0'
    event.currentTarget.style.cursor = free ? 'crosshair' : ''

    const name = free ? city.districtAt(px, py) : null

    if (name !== hover) setHover(name)
  }

  const handleLeave = () => {
    if (cursorRef.current) cursorRef.current.style.opacity = '0'
    setHover(null)
  }

  return (
    <div
      ref={stageRef}
      onClick={handleTap}
      onPointerMove={handlePointer}
      onPointerLeave={handleLeave}
      className='absolute inset-0'
    >
      {city && (
        <>
          {/* The city draws itself outward from the phone, after the screen has come on */}
          <m.div
            key={start}
            aria-hidden
            initial={{ '--gr-reveal': reduceMotion ? '170%' : '0%' }}
            animate={{ '--gr-reveal': '170%' }}
            transition={{ duration: reduceMotion ? 0 : 1.8, delay: reduceMotion ? 0 : start, ease: EASE_OUT }}
            className='pointer-events-none absolute inset-0 [mask-image:radial-gradient(circle_at_var(--gr-origin),#000_calc(var(--gr-reveal)_-_16%),transparent_var(--gr-reveal))] [--gr-origin:50%_74%] md:[--gr-origin:76%_50%]'
          >
            <div className='absolute inset-0 [mask-image:linear-gradient(to_bottom,transparent_20%,#000_46%)] md:[mask-image:linear-gradient(100deg,rgba(0,0,0,0.12)_18%,rgba(0,0,0,0.35)_34%,#000_56%)]'>
              {plan}

              {CITY.districts.map(item => (
                <span
                  key={item.name}
                  style={{ left: `${item.x * 100}%`, top: `${item.y * 100}%` }}
                  className={cn(
                    'absolute -translate-x-1/2 -translate-y-1/2 text-[length:clamp(24px,3.3vw,56px)] font-semibold tracking-[-0.04em] whitespace-nowrap text-[color-mix(in_srgb,var(--foreground)_8%,transparent)] transition-colors duration-400',
                    DISPLAY,
                    EASE,
                    item.name === reading.district && 'text-[color-mix(in_srgb,var(--primary)_60%,transparent)]',
                    item.name === hover &&
                      item.name !== reading.district &&
                      'text-[color-mix(in_srgb,var(--foreground)_18%,transparent)]'
                  )}
                >
                  {item.name}
                </span>
              ))}

              <GorideRouteLayer
                previewRef={pagePreviewRef}
                routeRef={pageRouteRef}
                className='absolute inset-0 size-full overflow-visible'
              />
            </div>
          </m.div>

          {/* The drop-off flag, with the trip's fare and time */}
          <AnimatePresence>
            {dropPoint && trip && (
              <m.div
                key={`${dropoff?.i}:${dropoff?.j}`}
                initial={{ opacity: 0, transform: 'translateY(-16px) scale(0.8)' }}
                animate={{ opacity: 1, transform: 'translateY(0px) scale(1)' }}
                exit={{ opacity: 0, transform: 'translateY(0px) scale(0.8)' }}
                transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                style={{ left: dropPoint.x, top: dropPoint.y }}
                className='pointer-events-none absolute z-10'
              >
                <span className='bg-card text-foreground absolute bottom-[18px] left-0 flex -translate-x-1/2 items-center gap-2 rounded-full py-1.5 pr-3.5 pl-1.5 text-[12.5px] font-semibold whitespace-nowrap shadow-[0_0_0_1px_var(--border),0_14px_28px_-16px_rgba(60,45,20,0.5)]'>
                  <span className='bg-foreground grid size-6 place-items-center rounded-full text-white'>
                    <FlagGlyph className='size-3' />
                  </span>
                  {trip.name}
                  <span className='text-muted-foreground font-medium'>
                    {money.format(trip.fare * RIDES[ride].price)} · {trip.minutes} min
                  </span>
                </span>
                <span className='bg-foreground absolute bottom-0 left-0 h-[18px] w-[2px] -translate-x-1/2' />
                <span className='bg-foreground absolute top-0 left-0 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full' />
              </m.div>
            )}
          </AnimatePresence>

          {/* Your car, the only one the page shows, once it is on its way */}
          <div
            ref={pageCarRef}
            aria-hidden
            className={cn(
              'pointer-events-none absolute top-0 left-0 z-10 transition-opacity duration-300 will-change-transform',
              showCar ? 'opacity-100' : 'opacity-0'
            )}
          >
            <VehicleIcon kind={RIDES[ride].id} length={26} className={LENS_CAR} />
          </div>

          <div
            ref={cursorRef}
            aria-hidden
            className={cn(
              'pointer-events-none absolute top-0 left-0 z-10 opacity-0 transition-opacity duration-200',
              status !== 'idle' && 'invisible'
            )}
          >
            <span className='absolute top-0 left-0 size-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px] border-[color-mix(in_srgb,var(--foreground)_45%,transparent)] bg-[color-mix(in_srgb,var(--primary)_16%,transparent)]' />
            <span className='bg-foreground absolute top-4 left-4 rounded-full px-3 py-1.5 text-[12px] font-semibold whitespace-nowrap text-white'>
              Go to {hover}
            </span>
          </div>

          {/* The phone stays where it is; the drop-in runs on an inner wrapper so it never moves the view */}
          <div
            ref={phoneRef}
            data-gr-phone
            className='absolute top-[calc(var(--gr-copy-bottom,600px)_+_40px)] left-[calc(50%_-_var(--gr-phone)/2)] z-20 rounded-[calc(var(--gr-phone)*0.165)] md:top-[calc(50%_+_var(--gr-nav)/2_-_var(--gr-phone)*1.03)] md:right-10 md:left-auto lg:right-[calc((100%_-_min(100%_-_152px,var(--gr-max)))/2_-_10px)]'
          >
            <span
              aria-hidden
              className='pointer-events-none absolute inset-[8%_-55%] bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--primary)_26%,transparent),transparent)] blur-[12px]'
            />
            <m.div
              initial={reduceMotion ? false : { opacity: 0, transform: 'translateY(-70px) rotate(-5deg)' }}
              animate={{ opacity: 1, transform: 'translateY(0px) rotate(0deg)' }}
              transition={{ type: 'spring', stiffness: 120, damping: 16, delay: 0.15 }}
              className='relative'
            >
              <PhoneLens
                city={city}
                river={river}
                parks={parks}
                screenRef={screenRef}
                mapRef={mapRef}
                routeRef={routeRef}
                previewRef={previewRef}
                carRefs={carRefs}
                district={reading.district}
                etas={reading.etas}
                nearby={reading.nearby}
                minutes={reading.minutes}
                trip={trip}
                progress={progress}
                status={status}
                ride={ride}
                onRide={setRide}
                onBook={handleBook}
              />
            </m.div>
          </div>
        </>
      )}
    </div>
  )
}

export default CityStage
