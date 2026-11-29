'use client'

import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react'

import { motion, useInView, useReducedMotion } from 'motion/react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'

import { cn } from '@/lib/utils'

const WIDE_WIDTH = 620
const TALL_HEIGHT = 430
const DEFAULT_WIDTH = 336
const DEFAULT_HEIGHT = 232
const NARROW_MAX = 400
const WIDE_MAX = 940
const SLOT_SPACE = 10
const SIDE_WIDTH = 290
const COURIER_CARD_HEIGHT = 64
const BOARD_GAP = 12

const CYCLE = 13
const PREPARING_AT = 1
const DEPARTS_AT = 2.2
const ARRIVES_AT = 9.6
const FADE_SECONDS = 0.25
const FADE_START = CYCLE - 0.8
const RESET_START = CYCLE - 0.55
const FADE_BACK_START = CYCLE - FADE_SECONDS
const PAUSED_TIME = 6
const FULL_ETA = 12
const CORNER_RADIUS = 22

const STEPS = ['Confirmed', 'Preparing', 'On the way', 'Delivered']

const ORDER = [
  { name: 'Margherita pizza', price: '$14' },
  { name: 'Garlic knots', price: '$6' },
  { name: 'Sparkling water', price: '$3' }
]

const TIMELINE = [
  { label: 'Order confirmed', time: '6:42 PM' },
  { label: 'Preparing your order', time: '6:44 PM' },
  { label: 'Picked up by Jordan', time: '6:58 PM' },
  { label: 'Delivered', time: '7:09 PM' }
]

const TIMELINE_CHROME = 186
const TIMELINE_ROW_HEIGHT = 32

const WAYPOINTS = [
  [0.1, 0.7],
  [0.44, 0.7],
  [0.44, 0.34],
  [0.8, 0.34]
]

const HORIZONTAL_ROADS = [
  [0.16, 5],
  [0.34, 7],
  [0.52, 10],
  [0.7, 6],
  [0.88, 5]
]

const VERTICAL_ROADS = [
  [0.1, 6],
  [0.27, 5],
  [0.44, 8],
  [0.6, 10],
  [0.8, 6],
  [0.93, 5]
]

const PARKS = [
  { x1: 0.14, y1: 0.38, x2: 0.26, y2: 0.64 },
  { x1: 0.65, y1: 0.04, x2: 0.76, y2: 0.28 }
]

const WATER_TINT = 'hsl(210 70% 60% / .28)'
const PARK_TINT = 'hsl(145 45% 50% / .22)'

const clamp = (min: number, max: number, value: number) => Math.max(min, Math.min(max, value))

const ease = (x: number) => x * x * (3 - 2 * x)

const boardOpacity = (u: number) => {
  if (u < FADE_START) return 1
  if (u < RESET_START) return 1 - (u - FADE_START) / FADE_SECONDS
  if (u < FADE_BACK_START) return 0

  return (u - FADE_BACK_START) / FADE_SECONDS
}

const buildRoute = (w: number, h: number) => {
  const points = WAYPOINTS.map(([x, y]) => [x * w, y * h])
  const start = points[0]
  const end = points[points.length - 1]

  let d = `M${start[0].toFixed(2)} ${start[1].toFixed(2)}`

  for (let k = 1; k < points.length - 1; k++) {
    const [prev, corner, next] = [points[k - 1], points[k], points[k + 1]]
    const inLength = Math.hypot(corner[0] - prev[0], corner[1] - prev[1])
    const outLength = Math.hypot(next[0] - corner[0], next[1] - corner[1])
    const r = Math.min(CORNER_RADIUS, inLength / 2, outLength / 2)
    const inDir = [Math.sign(corner[0] - prev[0]), Math.sign(corner[1] - prev[1])]
    const outDir = [Math.sign(next[0] - corner[0]), Math.sign(next[1] - corner[1])]

    d += ` L${(corner[0] - inDir[0] * r).toFixed(2)} ${(corner[1] - inDir[1] * r).toFixed(2)}`
    d += ` Q${corner[0].toFixed(2)} ${corner[1].toFixed(2)} ${(corner[0] + outDir[0] * r).toFixed(2)} ${(corner[1] + outDir[1] * r).toFixed(2)}`
  }

  d += ` L${end[0].toFixed(2)} ${end[1].toFixed(2)}`

  return { d, start, end }
}

const usePageVisible = () => {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const onChange = () => setVisible(!document.hidden)

    document.addEventListener('visibilitychange', onChange)

    return () => document.removeEventListener('visibilitychange', onChange)
  }, [])

  return visible
}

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

const useSlotSize = (slotRef: RefObject<HTMLElement | null>) => {
  const { w, h } = useElementSize(slotRef)
  const width = w || DEFAULT_WIDTH
  const height = h || DEFAULT_HEIGHT
  const wide = width >= WIDE_WIDTH
  const tall = height >= TALL_HEIGHT
  const limit = wide ? (tall ? 420 : 260) : tall ? 520 : 236

  return {
    wide,
    tall,
    boardWidth: Math.max(0, Math.min(width - 4, wide ? WIDE_MAX : NARROW_MAX)),
    boardHeight: Math.max(0, Math.min(height - SLOT_SPACE, limit)),
    slotHeight: height
  }
}

type SlotLayout = ReturnType<typeof useSlotSize>

const CourierRow = ({ className }: { className?: string }) => (
  <div className={cn('flex items-center gap-2.5 px-3.5 py-2.5', className)}>
    <span className='flex size-[34px] shrink-0 items-center justify-center rounded-full bg-orange-500 text-xs font-bold text-white'>
      JM
    </span>
    <div className='min-w-0 flex-1 leading-tight'>
      <b className='text-sm font-semibold'>Jordan M.</b>
      <span className='text-muted-foreground block text-[11px]'>★ 4.9 · Bike</span>
    </div>
    <span className='bg-muted flex size-8 shrink-0 items-center justify-center rounded-full'>
      <IconPlaceholder
        lucide='BellIcon'
        tabler='IconBell'
        hugeicons='BellDotIcon'
        phosphor='BellIcon'
        remixicon='RiNotificationLine'
        className='size-3.5'
      />
    </span>
  </div>
)

const OrderTimeline = ({ rows, stage, resetting }: { rows: number; stage: number; resetting: boolean }) => (
  <div className='flex min-h-0 flex-1 flex-col border-t px-3.5 py-1'>
    {TIMELINE.slice(0, rows).map((row, index) => {
      const reached = index <= stage

      return (
        <div key={row.label} className='relative flex max-h-[52px] min-h-[30px] flex-1 items-center gap-2.5 text-xs'>
          {index < rows - 1 && <span className='bg-border absolute top-1/2 left-[3.25px] h-full w-[1.5px]' />}
          <span
            className={cn(
              'relative size-2 shrink-0 rounded-full border-[1.5px] transition-colors',
              resetting && 'duration-0',
              reached ? 'border-transparent bg-green-500' : 'bg-card border-border'
            )}
          />
          <span
            className={cn(
              'flex-1 transition-colors',
              resetting && 'duration-0',
              reached ? 'text-foreground' : 'text-muted-foreground'
            )}
          >
            {row.label}
          </span>
          <span
            className={cn(
              'text-muted-foreground tabular-nums transition-opacity',
              resetting && 'duration-0',
              reached ? 'opacity-100' : 'opacity-0'
            )}
          >
            {row.time}
          </span>
        </div>
      )
    })}
  </div>
)

const OrderPanel = ({
  height,
  timelineRows,
  stage,
  resetting
}: {
  height: number
  timelineRows: number
  stage: number
  resetting: boolean
}) => (
  <div
    style={{ width: SIDE_WIDTH, height }}
    className='bg-card ml-3 flex shrink-0 flex-col overflow-hidden rounded-2xl border shadow-sm'
  >
    <CourierRow />
    {ORDER.map(item => (
      <div key={item.name} className='flex items-center gap-2 border-t px-3.5 py-1.75 text-xs'>
        <span className='flex-1'>{item.name}</span>
        <b className='text-muted-foreground font-medium tabular-nums'>{item.price}</b>
      </div>
    ))}
    {timelineRows >= 2 ? (
      <OrderTimeline rows={timelineRows} stage={stage} resetting={resetting} />
    ) : (
      <div className='flex-1' />
    )}
    <div className='flex items-center gap-2 border-t px-3.5 py-1.75 text-xs'>
      <span className='flex-1 font-semibold'>Total</span>
      <b className='font-bold tabular-nums'>$23.00</b>
    </div>
  </div>
)

const TrackingMap = ({
  running,
  stage,
  resetting,
  onStage,
  onResetting,
  className
}: {
  running: boolean
  stage: number
  resetting: boolean
  onStage: (stage: number) => void
  onResetting: (resetting: boolean) => void
  className?: string
}) => {
  const reducedMotion = Boolean(useReducedMotion())
  const mapRef = useRef<HTMLDivElement>(null)
  const boardRef = useRef<HTMLDivElement>(null)
  const routeRef = useRef<SVGPathElement>(null)
  const trailRef = useRef<SVGPathElement>(null)
  const courierRef = useRef<HTMLDivElement>(null)
  const clock = useRef(0)
  const length = useRef({ d: '', value: 0 })
  const { w, h } = useElementSize(mapRef)
  const [minutes, setMinutes] = useState(FULL_ETA)

  const ready = w > 0 && h > 0
  const route = useMemo(() => buildRoute(w, h), [w, h])

  const draw = useCallback(
    (t: number) => {
      const path = routeRef.current
      const trail = trailRef.current
      const courier = courierRef.current
      const board = boardRef.current

      if (!path || !trail || !courier || !board) return

      const u = t % CYCLE
      const hidden = u >= RESET_START

      board.style.opacity = String(boardOpacity(u))

      if (length.current.d !== route.d) length.current = { d: route.d, value: path.getTotalLength() }

      const progress = hidden ? 0 : clamp(0, 1, (u - DEPARTS_AT) / (ARRIVES_AT - DEPARTS_AT))
      const travelled = progress * 0.6 + ease(progress) * 0.4
      const point = path.getPointAtLength(length.current.value * travelled)

      courier.style.transform = `translate(${point.x}px, ${point.y}px)`
      trail.setAttribute('stroke-dashoffset', String(1 - travelled))

      const next = hidden ? 0 : u >= ARRIVES_AT ? 3 : u >= DEPARTS_AT ? 2 : u >= PREPARING_AT ? 1 : 0

      onStage(next)
      onResetting(hidden)
      setMinutes(next === 3 ? 0 : Math.max(1, Math.ceil((1 - progress) * FULL_ETA)))
    },
    [route.d, onStage, onResetting]
  )

  useEffect(() => {
    if (reducedMotion) clock.current = PAUSED_TIME

    draw(clock.current)

    if (!running || reducedMotion) return

    let frame = 0
    let last = performance.now()

    const tick = (now: number) => {
      clock.current += (now - last) / 1000
      last = now
      draw(clock.current)
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)

    return () => cancelAnimationFrame(frame)
  }, [draw, running, reducedMotion, ready])

  const delivered = stage === 3
  const etaLabel = delivered ? 'Delivered' : stage < 2 ? 'Preparing' : 'Arriving in'
  const etaValue = delivered ? 'On time' : stage < 2 ? `${FULL_ETA} min` : `${minutes} min`

  return (
    <div
      ref={boardRef}
      className={cn('bg-card flex min-w-0 flex-col overflow-hidden rounded-2xl border shadow-sm', className)}
    >
      <div ref={mapRef} className='bg-muted relative min-h-0 flex-1'>
        {ready && (
          <>
            <svg
              viewBox={`0 0 ${w} ${h}`}
              preserveAspectRatio='none'
              className='absolute inset-0 size-full'
              fill='none'
              strokeLinecap='round'
              strokeLinejoin='round'
            >
              <path
                d={`M${0.62 * w} ${1.02 * h} C${0.7 * w} ${0.8 * h}, ${0.9 * w} ${0.72 * h}, ${1.02 * w} ${0.6 * h}`}
                stroke={WATER_TINT}
                strokeWidth={Math.max(18, h * 0.12)}
              />
              {PARKS.map(park => (
                <rect
                  key={park.x1}
                  x={park.x1 * w}
                  y={park.y1 * h}
                  width={(park.x2 - park.x1) * w}
                  height={(park.y2 - park.y1) * h}
                  rx={10}
                  fill={PARK_TINT}
                />
              ))}
              {HORIZONTAL_ROADS.map(([y, width]) => (
                <line key={`h${y}`} x1={0} y1={y * h} x2={w} y2={y * h} strokeWidth={width} className='stroke-card' />
              ))}
              {VERTICAL_ROADS.map(([x, width]) => (
                <line key={`v${x}`} x1={x * w} y1={0} x2={x * w} y2={h} strokeWidth={width} className='stroke-card' />
              ))}
              <line x1={-0.02 * w} y1={0.9 * h} x2={1.02 * w} y2={0.02 * h} strokeWidth={9} className='stroke-card' />
              <path d={route.d} strokeWidth={11} className='stroke-card' />
              <path
                ref={routeRef}
                d={route.d}
                strokeWidth={6}
                className='[stroke:color-mix(in_srgb,var(--foreground)_24%,var(--card))]'
              />
              <path
                ref={trailRef}
                d={route.d}
                strokeWidth={6}
                pathLength={1}
                strokeDasharray='1 2'
                strokeDashoffset={1}
                className='stroke-foreground'
              />
            </svg>
            <span
              style={{ left: route.start[0], top: route.start[1] }}
              className='absolute z-[3] flex size-[26px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-orange-500 text-white shadow-md'
            >
              <IconPlaceholder
                lucide='BoxIcon'
                tabler='IconBox'
                hugeicons='PackageIcon'
                phosphor='BoundingBoxIcon'
                remixicon='RiBox3Line'
                className='size-3.5'
              />
            </span>
            <span
              style={{ left: route.end[0], top: route.end[1] }}
              className='absolute z-[3] flex size-[26px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-green-500 text-white shadow-md'
            >
              <IconPlaceholder
                lucide='UserIcon'
                tabler='IconUser'
                hugeicons='UserIcon'
                phosphor='UserIcon'
                remixicon='RiUserLine'
                className='size-3.5'
              />
            </span>
            <div
              ref={courierRef}
              className='bg-foreground text-background ring-foreground/15 absolute top-0 left-0 z-[4] -mt-3.75 -ml-3.75 flex size-[30px] items-center justify-center rounded-full shadow-lg ring-[5px]'
            >
              <IconPlaceholder
                lucide='TrendingUpIcon'
                tabler='IconTrendingUp'
                hugeicons='TradeUpIcon'
                phosphor='TrendUpIcon'
                remixicon='RiLineChartLine'
                className='size-3.5'
                strokeWidth={2.4}
              />
            </div>
          </>
        )}
        <div className='bg-card absolute top-3 left-3 z-[5] rounded-xl border px-2.5 py-1.5 leading-tight shadow-md'>
          <small className='text-muted-foreground block text-[10.5px]'>{etaLabel}</small>
          <b className='text-base tabular-nums'>{etaValue}</b>
        </div>
        <motion.div
          initial={false}
          animate={{ opacity: delivered ? 1 : 0, scale: delivered ? 1 : 0.8 }}
          transition={{ duration: resetting ? 0 : 0.35 }}
          className='pointer-events-none absolute inset-0 z-[6] flex items-center justify-center'
        >
          <span className='bg-card flex items-center gap-2 rounded-2xl border px-3.5 py-2.5 text-sm font-semibold whitespace-nowrap shadow-lg'>
            <span className='flex size-[22px] items-center justify-center rounded-full bg-green-500 text-white'>
              <IconPlaceholder
                lucide='CheckIcon'
                tabler='IconCheck'
                hugeicons='Tick02Icon'
                phosphor='CheckIcon'
                remixicon='RiCheckLine'
                className='size-3.5'
                strokeWidth={3}
              />
            </span>
            Delivered
          </span>
        </motion.div>
      </div>
      <div className='flex shrink-0 border-t px-3.5 py-3'>
        {STEPS.map((step, index) => {
          const reached = index <= stage

          return (
            <div
              key={step}
              className={cn(
                'flex flex-1 flex-col gap-1.5 text-[10.5px] transition-colors',
                resetting && 'duration-0',
                reached ? 'text-foreground font-semibold' : 'text-muted-foreground'
              )}
            >
              <span className='bg-muted mr-1 block h-1 overflow-hidden rounded-full'>
                <i
                  className={cn(
                    'block h-full origin-left rounded-full bg-green-500 transition-transform duration-500',
                    resetting && 'duration-0',
                    reached ? 'scale-x-100' : 'scale-x-0'
                  )}
                />
              </span>
              {step}
            </div>
          )
        })}
      </div>
    </div>
  )
}

const TrackingIllustration = ({ layout, running }: { layout: SlotLayout; running: boolean }) => {
  const { wide, tall, boardWidth, boardHeight, slotHeight } = layout
  const stacked = !wide && tall
  const [stage, setStage] = useState(0)
  const [resetting, setResetting] = useState(false)

  const timelineRows = Math.min(
    TIMELINE.length,
    Math.floor((slotHeight - TIMELINE_CHROME - SLOT_SPACE) / TIMELINE_ROW_HEIGHT)
  )

  return (
    <div style={{ width: boardWidth, height: boardHeight }} className={cn('flex min-w-0', stacked && 'flex-col')}>
      <TrackingMap
        running={running}
        stage={stage}
        resetting={resetting}
        onStage={setStage}
        onResetting={setResetting}
        className='min-h-0 min-w-0 flex-1'
      />
      {wide && <OrderPanel height={boardHeight} timelineRows={timelineRows} stage={stage} resetting={resetting} />}
      {stacked && (
        <div
          style={{ height: COURIER_CARD_HEIGHT, marginTop: BOARD_GAP }}
          className='bg-card flex shrink-0 items-center overflow-hidden rounded-2xl border shadow-sm'
        >
          <CourierRow className='flex-1' />
        </div>
      )}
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
  const slotRef = useRef<HTMLDivElement>(null)
  const layout = useSlotSize(slotRef)
  const inView = useInView(slotRef)
  const pageVisible = usePageVisible()

  const illustrationSlot = (
    <div
      ref={slotRef}
      aria-hidden='true'
      className='relative flex min-h-0 flex-1 items-center justify-center overflow-hidden'
    >
      <TrackingIllustration layout={layout} running={inView && pageVisible} />
    </div>
  )

  return (
    <Card className={cn('group size-full min-h-0 overflow-hidden', className)}>
      <CardContent className='flex h-full min-h-0 flex-col gap-6'>
        {illustrationPosition === 'top' && illustrationSlot}
        <div className='flex shrink-0 flex-col gap-2'>
          <CardTitle className='text-lg font-semibold'>{title}</CardTitle>
          <CardDescription className='text-sm'>{description}</CardDescription>
        </div>
        {illustrationPosition === 'bottom' && illustrationSlot}
      </CardContent>
    </Card>
  )
}

export default BentoCard
