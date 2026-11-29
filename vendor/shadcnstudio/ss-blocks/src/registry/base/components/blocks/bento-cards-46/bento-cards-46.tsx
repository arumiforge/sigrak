'use client'

import { memo, useEffect, useRef, useState, type RefObject } from 'react'

import { useInView, useReducedMotion } from 'motion/react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'

import { cn } from '@/lib/utils'

const MAP_WIDTH = 2800
const MAP_HEIGHT = 1900
const GRID_X = 140
const GRID_Y = 120
const ORIGIN_X = 70
const ORIGIN_Y = 60
const STREETS_X = 20
const STREETS_Y = 15
const BLOCK_INSET = 9

const SPEED = 110
const START_OFFSET = 700
const STATIC_POSITION = 1500
const PX_PER_MINUTE = 80
const PX_PER_KM = 600

const DEFAULT_WIDTH = 336
const DEFAULT_HEIGHT = 232
const STOPS_MIN_WIDTH = 600
const STOPS_MIN_HEIGHT = 330
const STATS_MIN_WIDTH = 760
const STATS_MIN_HEIGHT = 520
const STOPS_PANEL_WIDTH = 244

const gridX = (i: number) => ORIGIN_X + i * GRID_X
const gridY = (j: number) => ORIGIN_Y + j * GRID_Y

const RIVER = 'M-50 560 C 500 400, 900 800, 1400 680 S 2200 520, 2850 800'

const PARKS = new Set(['3,2', '4,2', '12,9', '13,9', '12,10', '8,13', '16,4', '16,5'])

const STREET_LABELS = [
  { name: 'MARKET ST', i: 3, j: 1 },
  { name: 'HARBOR RD', i: 9, j: 7 },
  { name: 'ELM AVE', i: 12, j: 4 },
  { name: 'PINE ST', i: 6, j: 10 },
  { name: 'CEDAR LN', i: 3, j: 13 }
]

const WAYPOINTS = [
  [3, 11],
  [3, 8],
  [7, 8],
  [7, 5],
  [11, 5],
  [11, 8],
  [14, 8],
  [14, 12],
  [10, 12],
  [10, 10],
  [6, 10],
  [6, 11],
  [3, 11]
].map(([i, j]) => [gridX(i), gridY(j)])

const SEGMENTS = (() => {
  let from = 0

  return WAYPOINTS.slice(1).map((b, k) => {
    const a = WAYPOINTS[k]
    const length = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1])
    const segment = { a, b, from, length }

    from += length

    return segment
  })
})()

const ROUTE_LENGTH = SEGMENTS.reduce((sum, segment) => sum + segment.length, 0)
const ROUTE_PATH = `M${WAYPOINTS.map(point => point.join(' ')).join(' L')}`

const STOPS = [
  { name: 'Maple & 4th', order: 'Order #4821', index: 3 },
  { name: 'Harbor Café', order: 'Order #4822', index: 5 },
  { name: 'Oak Street 18', order: 'Order #4823', index: 7 },
  { name: 'Linden Market', order: 'Order #4824', index: 10 }
].map(stop => ({
  ...stop,
  at: SEGMENTS.slice(0, stop.index).reduce((sum, segment) => sum + segment.length, 0),
  position: WAYPOINTS[stop.index]
}))

const STATS = [
  { label: 'Delivered', value: '18' },
  { label: 'On time', value: '96%' },
  { label: 'Avg. drop', value: '24 min' }
]

const BLOCKS = (() => {
  let seed = 11

  const random = () => {
    seed = (seed * 16807) % 2147483647

    return seed / 2147483647
  }

  const blocks: { key: string; park: boolean; rects: { x: number; y: number; width: number; height: number }[] }[] = []

  for (let i = 0; i < STREETS_X - 1; i++) {
    for (let j = 0; j < STREETS_Y - 1; j++) {
      const x = gridX(i) + BLOCK_INSET
      const y = gridY(j) + BLOCK_INSET
      const width = GRID_X - BLOCK_INSET * 2
      const height = GRID_Y - BLOCK_INSET * 2
      const key = `${i},${j}`

      if (PARKS.has(key)) {
        blocks.push({ key, park: true, rects: [{ x, y, width, height }] })
        continue
      }

      const heightFactor = random()
      const split = 0.4 + random() * 0.3

      blocks.push({
        key,
        park: false,
        rects: [
          { x, y, width: width * split - 3, height: height * (0.55 + heightFactor * 0.45) },
          {
            x: x + width * split + 3,
            y,
            width: width * (1 - split) - 3,
            height: height * (0.45 + (1 - heightFactor) * 0.55)
          }
        ]
      })
    }
  }

  return blocks
})()

const STREETS = [
  ...Array.from({ length: STREETS_X }, (_, i) => ({
    key: `v${i}`,
    x1: gridX(i),
    y1: 0,
    x2: gridX(i),
    y2: MAP_HEIGHT,
    major: i % 3 === 0
  })),
  ...Array.from({ length: STREETS_Y }, (_, j) => ({
    key: `h${j}`,
    x1: 0,
    y1: gridY(j),
    x2: MAP_WIDTH,
    y2: gridY(j),
    major: j % 3 === 0
  }))
]

const clamp = (min: number, max: number, value: number) => Math.max(min, Math.min(max, value))

const pointAt = (position: number) => {
  const segment = SEGMENTS.find(item => position < item.from + item.length) ?? SEGMENTS[SEGMENTS.length - 1]
  const t = (position - segment.from) / segment.length

  return [segment.a[0] + (segment.b[0] - segment.a[0]) * t, segment.a[1] + (segment.b[1] - segment.a[1]) * t]
}

const frameAt = (position: number) => {
  const nextIndex = STOPS.findIndex(stop => stop.at > position)
  const doneCount = nextIndex === -1 ? STOPS.length : nextIndex
  const distance = nextIndex === -1 ? ROUTE_LENGTH - position : STOPS[nextIndex].at - position

  return {
    point: pointAt(position),
    nextIndex,
    doneCount,
    eta: `${Math.max(1, Math.round(distance / PX_PER_MINUTE))} min`,
    subtitle:
      nextIndex === -1
        ? 'Returning to depot'
        : `Stop ${nextIndex + 1} of ${STOPS.length} · ${(distance / PX_PER_KM).toFixed(1)} km`,
    count: `${doneCount}/${STOPS.length}`,
    times: STOPS.map((stop, index) =>
      index < doneCount ? 'Done' : `${Math.max(1, Math.round((stop.at - position) / PX_PER_MINUTE))} min`
    )
  }
}

const stateOf = (index: number, frame: ReturnType<typeof frameAt>) =>
  index < frame.doneCount ? 'done' : index === frame.nextIndex ? 'next' : 'idle'

const written = new WeakMap<Element, string>()

const setText = (element: HTMLElement | null | undefined, value: string) => {
  if (!element || written.get(element) === value) return

  written.set(element, value)
  element.textContent = value
}

const setState = (element: HTMLElement | null | undefined, value: string) => {
  if (!element || written.get(element) === value) return

  written.set(element, value)
  element.dataset.state = value
}

const useLoopingAnimation = (
  ref: RefObject<HTMLElement | null>,
  keyframes: Keyframe[],
  options: KeyframeAnimationOptions,
  enabled: boolean
) => {
  useEffect(() => {
    const element = ref.current

    if (!element || !enabled) return

    const animation = element.animate(keyframes, { ...options, iterations: Infinity })

    return () => animation.cancel()
  }, [ref, keyframes, options, enabled])
}

const PULSE_KEYFRAMES: Keyframe[] = [
  { transform: 'scale(1)', opacity: 0.35 },
  { transform: 'scale(3.2)', opacity: 0 }
]

const PULSE_OPTIONS: KeyframeAnimationOptions = { duration: 1800, easing: 'ease-out' }
const BLINK_KEYFRAMES: Keyframe[] = [{ opacity: 1 }, { opacity: 0.35, offset: 0.5 }, { opacity: 1 }]
const BLINK_OPTIONS: KeyframeAnimationOptions = { duration: 1400, easing: 'ease-in-out' }

const useElementSize = (ref: RefObject<HTMLElement | null>) => {
  const [size, setSize] = useState({ w: 0, h: 0 })

  useEffect(() => {
    const element = ref.current

    if (!element) return

    const measure = () => {
      const next = { w: element.clientWidth, h: element.clientHeight }

      setSize(prev => (prev.w === next.w && prev.h === next.h ? prev : next))
    }

    const observer = new ResizeObserver(measure)

    observer.observe(element)
    measure()

    return () => observer.disconnect()
  }, [ref])

  return size
}

const CityMap = memo(({ doneRef }: { doneRef: RefObject<SVGPathElement | null> }) => (
  <svg
    width={MAP_WIDTH}
    height={MAP_HEIGHT}
    viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
    className='absolute inset-0 block'
  >
    {BLOCKS.map(block =>
      block.rects.map((rect, index) => (
        <rect
          key={`${block.key}-${index}`}
          x={rect.x}
          y={rect.y}
          width={rect.width}
          height={rect.height}
          rx={block.park ? 14 : 5}
          className={
            block.park
              ? '[fill:color-mix(in_oklab,var(--rm-ok)_17%,transparent)]'
              : '[fill:color-mix(in_oklab,var(--foreground)_5%,transparent)]'
          }
        />
      ))
    )}
    <path
      d={RIVER}
      fill='none'
      strokeWidth={92}
      strokeLinecap='round'
      className='[stroke:color-mix(in_oklab,var(--rm-info)_12%,transparent)]'
    />
    <path
      d={RIVER}
      fill='none'
      strokeWidth={84}
      strokeLinecap='round'
      className='[stroke:color-mix(in_oklab,var(--rm-info)_20%,transparent)]'
    />
    {STREETS.map(street => (
      <line
        key={`casing-${street.key}`}
        x1={street.x1}
        y1={street.y1}
        x2={street.x2}
        y2={street.y2}
        strokeWidth={street.major ? 15 : 9}
        className='stroke-border'
      />
    ))}
    {STREETS.map(street => (
      <line
        key={`road-${street.key}`}
        x1={street.x1}
        y1={street.y1}
        x2={street.x2}
        y2={street.y2}
        strokeWidth={street.major ? 12 : 6}
        className='stroke-card'
      />
    ))}
    {STREET_LABELS.map(label => (
      <text
        key={label.name}
        x={gridX(label.i) + 18}
        y={gridY(label.j) - 9}
        fontSize={11}
        fontWeight={600}
        letterSpacing='0.08em'
        strokeWidth={4}
        className='fill-muted-foreground stroke-card [paint-order:stroke]'
      >
        {label.name}
      </text>
    ))}
    <path
      d={ROUTE_PATH}
      fill='none'
      strokeWidth={6}
      strokeLinecap='round'
      strokeLinejoin='round'
      className='[stroke:color-mix(in_oklab,var(--rm-info)_35%,transparent)]'
    />
    <path
      ref={doneRef}
      d={ROUTE_PATH}
      fill='none'
      strokeWidth={6}
      strokeLinecap='round'
      strokeLinejoin='round'
      strokeDasharray={`${STATIC_POSITION} ${ROUTE_LENGTH}`}
      className='[stroke:var(--rm-info)]'
    />
  </svg>
))

CityMap.displayName = 'CityMap'

const StopsPanel = ({
  registerTime,
  registerRow,
  registerCount,
  frame
}: {
  registerTime: (index: number) => (element: HTMLElement | null) => void
  registerRow: (index: number) => (element: HTMLElement | null) => void
  registerCount: (element: HTMLElement | null) => void
  frame: ReturnType<typeof frameAt>
}) => (
  <div className='bg-card absolute top-3 right-3 z-10 flex w-58 flex-col gap-2.5 rounded-xl border px-3.5 py-3 shadow-md'>
    <div className='text-muted-foreground flex justify-between text-[11px] font-medium tracking-wide uppercase'>
      <span>Stops</span>
      <span ref={registerCount} className='font-mono tabular-nums'>
        {frame.count}
      </span>
    </div>
    <div className='relative flex flex-col gap-3.5'>
      <span className='bg-border absolute top-2 bottom-2 left-2 w-px -translate-x-1/2' />
      {STOPS.map((stop, index) => (
        <div
          key={stop.name}
          ref={registerRow(index)}
          data-state={stateOf(index, frame)}
          className='group/row relative grid grid-cols-[16px_minmax(0,1fr)_auto] items-center gap-2.5'
        >
          <span className='bg-card group-data-[state=next]/row:border-foreground flex size-4 items-center justify-center rounded-full border-2 text-white transition-colors duration-300 group-data-[state=done]/row:border-[var(--rm-info)] group-data-[state=done]/row:bg-[var(--rm-info)]'>
            <IconPlaceholder
              lucide='CheckIcon'
              tabler='IconCheck'
              hugeicons='Tick02Icon'
              phosphor='CheckIcon'
              remixicon='RiCheckLine'
              className='size-2.25 opacity-0 transition-opacity group-data-[state=done]/row:opacity-100'
              strokeWidth={3.5}
            />
          </span>
          <div className='min-w-0'>
            <b className='group-data-[state=done]/row:text-muted-foreground block truncate text-xs leading-4 font-medium'>
              {stop.name}
            </b>
            <span className='text-muted-foreground block truncate text-[10.5px] leading-3.5'>{stop.order}</span>
          </div>
          <span
            ref={registerTime(index)}
            className='text-muted-foreground group-data-[state=next]/row:text-foreground font-mono text-[11px] tabular-nums group-data-[state=next]/row:font-semibold'
          >
            {frame.times[index]}
          </span>
        </div>
      ))}
    </div>
  </div>
)

const RouteIllustration = () => {
  const reducedMotion = Boolean(useReducedMotion())
  const slotRef = useRef<HTMLDivElement>(null)
  const doneRef = useRef<SVGPathElement>(null)
  const mapLayerRef = useRef<HTMLDivElement>(null)
  const markerRef = useRef<HTMLDivElement>(null)
  const pulseRef = useRef<HTMLSpanElement>(null)
  const blinkRef = useRef<HTMLElement>(null)
  const pinRefs = useRef<(HTMLElement | null)[]>([])
  const rowRefs = useRef<(HTMLElement | null)[]>([])
  const timeRefs = useRef<(HTMLElement | null)[]>([])
  const etaRef = useRef<HTMLElement | null>(null)
  const subtitleRef = useRef<HTMLElement | null>(null)
  const countRef = useRef<HTMLElement | null>(null)
  const positionRef = useRef<number | null>(null)

  const running = useInView(slotRef)
  const { w, h } = useElementSize(slotRef)
  const width = w || DEFAULT_WIDTH
  const height = h || DEFAULT_HEIGHT
  const showStops = width >= STOPS_MIN_WIDTH && height >= STOPS_MIN_HEIGHT
  const showStats = width >= STATS_MIN_WIDTH && height >= STATS_MIN_HEIGHT
  const initial = frameAt(STATIC_POSITION)

  useLoopingAnimation(pulseRef, PULSE_KEYFRAMES, PULSE_OPTIONS, !reducedMotion)
  useLoopingAnimation(blinkRef, BLINK_KEYFRAMES, BLINK_OPTIONS, !reducedMotion)

  useEffect(() => {
    const draw = (position: number) => {
      positionRef.current = position
      const frame = frameAt(position)
      const [x, y] = frame.point
      const focusX = showStops ? (width - STOPS_PANEL_WIDTH) / 2 : width / 2
      const focusY = height * 0.42
      const cameraX = clamp(0, Math.max(0, MAP_WIDTH - width), x - focusX)
      const cameraY = clamp(0, Math.max(0, MAP_HEIGHT - height), y - focusY)

      if (markerRef.current) markerRef.current.style.transform = `translate(${x}px, ${y}px)`
      if (mapLayerRef.current) mapLayerRef.current.style.transform = `translate(${-cameraX}px, ${-cameraY}px)`
      doneRef.current?.setAttribute('stroke-dasharray', `${position} ${ROUTE_LENGTH}`)

      STOPS.forEach((_, index) => {
        const state = stateOf(index, frame)

        setState(pinRefs.current[index], state)
        setState(rowRefs.current[index], state)
        setText(timeRefs.current[index], frame.times[index])
      })

      setText(etaRef.current, frame.eta)
      setText(subtitleRef.current, frame.subtitle)
      setText(countRef.current, frame.count)
    }

    if (reducedMotion) {
      draw(STATIC_POSITION)

      return
    }

    if (!running) {
      draw(positionRef.current ?? START_OFFSET)

      return
    }

    const start = performance.now() - (((positionRef.current ?? START_OFFSET) - START_OFFSET) / SPEED) * 1000

    let frame = 0

    const tick = (now: number) => {
      draw((((now - start) / 1000) * SPEED + START_OFFSET) % ROUTE_LENGTH)
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)

    return () => cancelAnimationFrame(frame)
  }, [running, reducedMotion, width, height, showStops])

  return (
    <div
      ref={slotRef}
      className='relative min-h-0 flex-1 [--rm-info:var(--info,oklch(0.62_0.19_255))] [--rm-ok:var(--success,oklch(0.7_0.17_155))] [--rm-violet:oklch(0.6_0.22_293)]'
    >
      <div className='absolute inset-0 overflow-hidden rounded-xl border bg-[color-mix(in_oklab,var(--muted)_55%,var(--background))] text-xs leading-4'>
        <div ref={mapLayerRef} className='absolute top-0 left-0 h-475 w-700 will-change-transform'>
          <CityMap doneRef={doneRef} />
          {STOPS.map((stop, index) => (
            <div
              key={stop.name}
              ref={element => {
                pinRefs.current[index] = element
              }}
              data-state={stateOf(index, initial)}
              style={{ left: stop.position[0], top: stop.position[1] }}
              className='bg-card data-[state=next]:border-foreground absolute -mt-3 -ml-3 flex size-6 items-center justify-center rounded-full border-2 text-[11px] font-bold shadow-md transition-[background-color,color,border-color,transform] duration-300 data-[state=done]:border-[var(--rm-info)] data-[state=done]:bg-[var(--rm-info)] data-[state=done]:text-white data-[state=idle]:border-[color-mix(in_oklab,var(--rm-info)_70%,transparent)] data-[state=next]:scale-115'
            >
              {index + 1}
            </div>
          ))}
          <div
            ref={markerRef}
            style={{ transform: `translate(${initial.point[0]}px, ${initial.point[1]}px)` }}
            className='absolute top-0 left-0 size-0'
          >
            <span
              ref={pulseRef}
              className='bg-foreground absolute -top-2.25 -left-2.25 size-4.5 rounded-full opacity-35'
            />
            <span className='bg-foreground border-card absolute -top-2.25 -left-2.25 size-4.5 rounded-full border-3 shadow-md' />
          </div>
        </div>

        <span className='bg-card text-muted-foreground absolute top-3 left-3 z-10 inline-flex h-5.5 items-center gap-1.5 rounded-full border px-2 text-[11px] whitespace-nowrap shadow-sm'>
          <i ref={blinkRef} className='bg-destructive size-1.75 rounded-full' />
          Live · Divya
        </span>

        {showStops && (
          <StopsPanel
            frame={initial}
            registerCount={element => {
              countRef.current = element
            }}
            registerRow={index => element => {
              rowRefs.current[index] = element
            }}
            registerTime={index => element => {
              timeRefs.current[index] = element
            }}
          />
        )}

        <div
          className={cn(
            'bg-card absolute right-3 bottom-3 left-3 z-10 flex max-w-75 items-center gap-3 rounded-xl border px-3.5 py-2.5 shadow-md',
            !showStats && 'mx-auto'
          )}
        >
          <span className='flex size-8.5 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-[var(--rm-info)] to-[var(--rm-violet)] text-sm font-bold text-white'>
            M
          </span>
          <div className='min-w-0 flex-1'>
            <b className='block truncate text-xs font-semibold'>Divya · Bike</b>
            <span
              ref={subtitleRef}
              className='text-muted-foreground block truncate text-[11px] leading-3.75 tabular-nums'
            >
              {initial.subtitle}
            </span>
          </div>
          <div className='shrink-0 text-right'>
            <b ref={etaRef} className='block text-xl leading-5.5 font-bold tracking-tight tabular-nums'>
              {initial.eta}
            </b>
            <span className='text-muted-foreground text-[10px] tracking-wider uppercase'>ETA</span>
          </div>
        </div>

        {showStats && (
          <div className='bg-card absolute right-3 bottom-3 z-10 grid grid-cols-3 rounded-xl border shadow-md'>
            {STATS.map(stat => (
              <div key={stat.label} className='border-l px-4 py-2.5 first:border-l-0'>
                <small className='text-muted-foreground block text-[10px] leading-3.25 tracking-wider uppercase'>
                  {stat.label}
                </small>
                <b className='block text-base leading-5 font-bold tracking-tight whitespace-nowrap'>{stat.value}</b>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className='to-card pointer-events-none absolute inset-x-0 bottom-0 z-5 h-14 rounded-b-xl bg-linear-to-b from-transparent' />
    </div>
  )
}

export type BentoCardProps = {
  title: string
  description: string
  illustrationPosition?: 'top' | 'bottom'
  className?: string
}

const BentoCard = ({ title, description, illustrationPosition = 'top', className }: BentoCardProps) => {
  const illustration = <RouteIllustration />

  return (
    <Card className={cn('group size-full min-h-0 overflow-hidden', className)}>
      <CardContent className='flex h-full min-h-0 flex-col gap-6'>
        {illustrationPosition === 'top' && illustration}
        <div className='flex shrink-0 flex-col gap-2'>
          <CardTitle className='text-lg font-semibold'>{title}</CardTitle>
          <CardDescription className='text-sm'>{description}</CardDescription>
        </div>
        {illustrationPosition === 'bottom' && illustration}
      </CardContent>
    </Card>
  )
}

export default BentoCard
