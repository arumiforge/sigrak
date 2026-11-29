'use client'

import { useCallback, useEffect, useId, useRef, useState, type ReactNode, type RefObject } from 'react'

import { useInView, useReducedMotion } from 'motion/react'

import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'

import { cn } from '@/lib/utils'

const WIDE_WIDTH = 620
const TALL_HEIGHT = 430
const DEFAULT_WIDTH = 336
const DEFAULT_HEIGHT = 232
const NARROW_MAX = 400
const WIDE_MAX = 1000
const COMPACT_PANEL = 232
const WIDE_PANEL = 250
const WIDE_TALL_PANEL = 420
const STACKED_PANEL = 520
const SLOT_SPACE = 10
const SIDE_WIDTH = 290
const PANEL_GAP = 12
const SIDE_CHROME = 118
const ROW_HEIGHT = 33
const MIN_ROWS = 2
const POINTS = 70
const POINT_STEP = 0.16
const SCROLL_SPEED = 1.6
const CHART_END_PADDING = 10
const CHART_VERTICAL_PADDING = 10
const CHART_TOP_PADDING = 4
const COUNTER_RATE = 2
const WOBBLE = 0.06
const STATIC_TIME = 3

const PAGES = [
  { path: '/pricing', views: 420 },
  { path: '/docs/getting-started', views: 318 },
  { path: '/blog/launch-week', views: 226 },
  { path: '/signup', views: 164 },
  { path: '/changelog', views: 92 }
]

const DEVICES = [
  { label: 'Desktop', share: 58, className: 'bg-foreground' },
  { label: 'Mobile', share: 32, className: 'bg-foreground/45' },
  { label: 'Tablet', share: 10, className: 'bg-foreground/20' }
]

const clamp = (min: number, max: number, value: number) => Math.max(min, Math.min(max, value))

const smoothPath = (points: [number, number][]) => {
  let path = `M${points[0][0].toFixed(1)} ${points[0][1].toFixed(1)}`

  for (let index = 0; index < points.length - 1; index++) {
    const before = points[index - 1] ?? points[index]
    const from = points[index]
    const to = points[index + 1]
    const after = points[index + 2] ?? to
    const c1x = from[0] + (to[0] - before[0]) / 6
    const c1y = from[1] + (to[1] - before[1]) / 6
    const c2x = to[0] - (after[0] - from[0]) / 6
    const c2y = to[1] - (after[1] - from[1]) / 6

    path += ` C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${to[0].toFixed(1)} ${to[1].toFixed(1)}`
  }

  return path
}

const wave = (s: number) => 0.5 + 0.24 * Math.sin(1.1 * s) + 0.14 * Math.sin(2.3 * s + 1) + 0.05 * Math.sin(4.1 * s + 2)

const visitorsAt = (t: number) => Math.round(1100 + wave(SCROLL_SPEED * t) * 420).toLocaleString('en-US')

const viewsAt = (t: number) => Math.round(60 + wave(SCROLL_SPEED * t) * 60).toString()

const pageViewsAt = (t: number, index: number) =>
  Math.round(PAGES[index].views * (1 + WOBBLE * Math.sin(t * 1.3 + index * 2)))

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
  const stacked = !wide && tall
  const limit = wide ? (tall ? WIDE_TALL_PANEL : WIDE_PANEL) : tall ? STACKED_PANEL : COMPACT_PANEL

  return {
    wide,
    tall,
    stacked,
    boardWidth: Math.max(0, Math.min(width - 4, wide ? WIDE_MAX : NARROW_MAX)),
    boardHeight: Math.max(0, Math.min(height - SLOT_SPACE, limit))
  }
}

type SlotLayout = ReturnType<typeof useSlotSize>

type RowRefs = RefObject<(HTMLElement | null)[]>

const Panel = ({ className, children }: { className?: string; children: ReactNode }) => (
  <div
    className={cn('bg-card flex min-w-0 flex-col overflow-hidden rounded-2xl border px-4 py-3.5 shadow-sm', className)}
  >
    {children}
  </div>
)

const PageList = ({ rows, bars, counts }: { rows: number; bars: RowRefs; counts: RowRefs }) => (
  <div className='flex flex-col'>
    {PAGES.slice(0, rows).map((page, index) => (
      <div key={page.path} className='flex items-center gap-2.5 border-t py-1.75 text-xs first:border-t-0'>
        <span className='min-w-0 flex-1 truncate'>{page.path}</span>
        <span className='bg-secondary h-1.5 w-17.5 shrink-0 overflow-hidden rounded-full'>
          <span
            ref={element => {
              bars.current[index] = element
            }}
            style={{ width: `${pageViewsAt(STATIC_TIME, index) / 5}%` }}
            className='bg-foreground block h-full rounded-full'
          />
        </span>
        <span
          ref={element => {
            counts.current[index] = element
          }}
          className='w-9 shrink-0 text-right font-semibold tabular-nums'
        >
          {pageViewsAt(STATIC_TIME, index)}
        </span>
      </div>
    ))}
  </div>
)

const TopPages = ({
  rows,
  bars,
  counts,
  className
}: {
  rows: number
  bars: RowRefs
  counts: RowRefs
  className?: string
}) => (
  <Panel className={className}>
    <span className='text-xs font-semibold'>Top pages</span>
    <div className='mt-2'>
      <PageList rows={rows} bars={bars} counts={counts} />
    </div>
  </Panel>
)

const DevicesPanel = ({ rows, bars, counts }: { rows: number; bars: RowRefs; counts: RowRefs }) => (
  <Panel className='flex-1'>
    <span className='text-xs font-semibold'>Top pages</span>
    <div className='mt-2 flex-1'>
      <PageList rows={rows} bars={bars} counts={counts} />
    </div>
    <span className='text-muted-foreground text-[11px]'>Devices</span>
    <div className='my-2 flex h-2.25 gap-0.5 overflow-hidden rounded-full'>
      {DEVICES.map(device => (
        <span
          key={device.label}
          style={{ width: `${device.share}%` }}
          className={cn('block h-full', device.className)}
        />
      ))}
    </div>
    <div className='text-muted-foreground flex gap-3 text-[11px] whitespace-nowrap'>
      {DEVICES.map(device => (
        <span key={device.label}>
          {device.label} {device.share}%
        </span>
      ))}
    </div>
  </Panel>
)

const StatTile = ({
  label,
  value,
  valueRef
}: {
  label: string
  value: string
  valueRef?: RefObject<HTMLElement | null>
}) => (
  <div className='bg-secondary flex min-w-0 flex-col rounded-[10px] px-2.5 py-1.75'>
    <span className='text-muted-foreground truncate text-[10.5px]'>{label}</span>
    <span ref={valueRef} className='text-sm font-bold tabular-nums'>
      {value}
    </span>
  </div>
)

const LivePanel = ({
  running,
  reducedMotion,
  className,
  bars,
  counts
}: {
  running: boolean
  reducedMotion: boolean
  className?: string
  bars: RowRefs
  counts: RowRefs
}) => {
  const chartRef = useRef<HTMLDivElement>(null)
  const lineRef = useRef<SVGPathElement>(null)
  const areaRef = useRef<SVGPathElement>(null)
  const dotRef = useRef<HTMLSpanElement>(null)
  const visitorsRef = useRef<HTMLSpanElement>(null)
  const viewsRef = useRef<HTMLSpanElement>(null)
  const timeRef = useRef(STATIC_TIME)
  const tickRef = useRef(-1)
  const gradientId = useId()
  const { w, h } = useElementSize(chartRef)

  const draw = useCallback(
    (t: number) => {
      if (w <= 0 || h <= 0) return

      const points: [number, number][] = Array.from({ length: POINTS }, (_, index) => [
        (index / (POINTS - 1)) * (w - CHART_END_PADDING),
        CHART_TOP_PADDING +
          (1 - wave(SCROLL_SPEED * t - (POINTS - 1 - index) * POINT_STEP)) * (h - CHART_VERTICAL_PADDING)
      ])

      const [endX, endY] = points[POINTS - 1]
      const line = smoothPath(points)

      lineRef.current?.setAttribute('d', line)
      areaRef.current?.setAttribute('d', `${line} L${endX} ${h} L0 ${h}Z`)
      if (dotRef.current) dotRef.current.style.transform = `translate(${endX}px, ${endY}px)`

      const tick = Math.floor(t * COUNTER_RATE)

      if (tick !== tickRef.current) {
        tickRef.current = tick
        if (visitorsRef.current) visitorsRef.current.textContent = visitorsAt(t)
        if (viewsRef.current) viewsRef.current.textContent = viewsAt(t)
      }

      PAGES.forEach((_, index) => {
        const views = pageViewsAt(t, index)
        const bar = bars.current[index]
        const count = counts.current[index]

        if (bar) bar.style.width = `${views / 5}%`
        if (count && count.textContent !== String(views)) count.textContent = String(views)
      })
    },
    [w, h, bars, counts]
  )

  useEffect(() => {
    draw(timeRef.current)
  }, [draw])

  useEffect(() => {
    if (!running || reducedMotion) return

    let frame = 0
    let last = performance.now()

    const tick = (now: number) => {
      timeRef.current += (now - last) / 1000
      last = now
      draw(timeRef.current)
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)

    return () => cancelAnimationFrame(frame)
  }, [running, reducedMotion, draw])

  return (
    <Panel className={className}>
      <div className='flex shrink-0 items-start justify-between gap-2.5'>
        <div className='min-w-0'>
          <span className='text-muted-foreground block text-xs'>Visitors right now</span>
          <span ref={visitorsRef} className='block text-3xl leading-[1.15] font-bold tracking-tight tabular-nums'>
            {visitorsAt(STATIC_TIME)}
          </span>
        </div>
        <span className='flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-600/14 px-2.25 py-0.5 text-[10.5px] font-bold tracking-wider text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300'>
          <span className='size-1.5 rounded-full bg-emerald-600 motion-safe:animate-pulse dark:bg-emerald-400' />
          LIVE
        </span>
      </div>
      <div ref={chartRef} className='relative mt-2 min-h-12 flex-1'>
        <svg width={w} height={h} className='absolute inset-0 block overflow-visible'>
          <defs>
            <linearGradient id={gradientId} x1='0' y1='0' x2='0' y2='1'>
              <stop offset='0' stopColor='currentColor' stopOpacity={0.16} className='text-foreground' />
              <stop offset='1' stopColor='currentColor' stopOpacity={0} className='text-foreground' />
            </linearGradient>
          </defs>
          <path ref={areaRef} fill={`url(#${gradientId})`} />
          <path ref={lineRef} fill='none' strokeWidth={2} strokeLinejoin='round' className='stroke-foreground' />
        </svg>
        <span ref={dotRef} className='absolute top-0 left-0 size-0'>
          <span className='absolute size-4.5 -translate-1/2 rounded-full bg-emerald-600/25 motion-safe:animate-ping dark:bg-emerald-400/25' />
          <span className='ring-card absolute size-2.5 -translate-1/2 rounded-full bg-emerald-600 ring-2 dark:bg-emerald-400' />
        </span>
      </div>
      <div className='mt-2.5 grid shrink-0 grid-cols-3 gap-2'>
        <StatTile label='Views / min' value={viewsAt(STATIC_TIME)} valueRef={viewsRef} />
        <StatTile label='Bounce' value='34%' />
        <StatTile label='Avg time' value='2m 14s' />
      </div>
    </Panel>
  )
}

const TrafficIllustration = ({ layout, running }: { layout: SlotLayout; running: boolean }) => {
  const reducedMotion = Boolean(useReducedMotion())
  const bars = useRef<(HTMLElement | null)[]>([])
  const counts = useRef<(HTMLElement | null)[]>([])
  const { wide, tall, stacked, boardWidth, boardHeight } = layout

  const sideRows = clamp(MIN_ROWS, tall ? 5 : 4, Math.floor((boardHeight - SIDE_CHROME) / ROW_HEIGHT))

  return (
    <div
      style={{ width: boardWidth, height: boardHeight }}
      className={cn('flex min-w-0', stacked ? 'flex-col' : 'flex-row')}
    >
      <LivePanel
        running={running}
        reducedMotion={reducedMotion}
        bars={bars}
        counts={counts}
        className={cn('min-h-0 min-w-0 flex-1')}
      />
      {wide && (
        <div style={{ width: SIDE_WIDTH, marginLeft: PANEL_GAP }} className='flex shrink-0'>
          <DevicesPanel rows={sideRows} bars={bars} counts={counts} />
        </div>
      )}
      {stacked && (
        <div style={{ marginTop: PANEL_GAP }} className='shrink-0'>
          <TopPages rows={5} bars={bars} counts={counts} />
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
      <TrafficIllustration layout={layout} running={inView && pageVisible} />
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
