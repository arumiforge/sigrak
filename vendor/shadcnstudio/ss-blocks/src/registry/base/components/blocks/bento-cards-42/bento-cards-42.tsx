'use client'

import { useEffect, useId, useRef, useState, type PointerEvent, type RefObject } from 'react'

import { useInView, useReducedMotion } from 'motion/react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'

import { cn } from '@/lib/utils'

type Point = [number, number]

interface Kpi {
  label: string
  value: string
  delta: string
  positive: boolean
  trend: number[]
}

const WIDE_WIDTH = 620
const DEFAULT_WIDTH = 336
const TALL_HEIGHT = 430
const NARROW_MAX = 420
const WIDE_MAX = 1000
const KPI_WIDTH = 232
const KPI_GAP = 20
const AXIS_WIDTH = 34
const END_PADDING = 10
const PAD_TOP = 20
const PAD_BOTTOM = 6
const MIN_VALUE = 14
const MAX_VALUE = 92
const MONEY_SCALE = 0.62
const GOAL = 50
const TIP_WIDTH = 112
const TIP_HEIGHT = 64
const TIP_OFFSET = 8
const TOUR_MS = 1600
const SPARK_WIDTH = 64
const SPARK_HEIGHT = 22
const CURRENT_INDEX = 11

const VALUES = [32, 36, 34, 41, 45, 43, 52, 58, 55, 63, 70, 78]
const PREVIOUS = VALUES.map((value, index) => Math.round(value * 0.76 + (index % 3) * 1.4))
const MONTHS = ['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct']
const GRID_LINES = [20, 40]
const LABELS_COMPACT = [0, 2, 4, 6, 8, 11]
const LABELS_MEDIUM = [0, 2, 4, 6, 8, 10, 11]
const LABELS_ALL = MONTHS.map((_, index) => index)

const KPIS: Kpi[] = [
  {
    label: 'MRR',
    value: '$48.4k',
    delta: '12.4%',
    positive: true,
    trend: [30, 34, 33, 40, 44, 42, 50, 56, 54, 62, 70, 78]
  },
  {
    label: 'Churn',
    value: '1.8%',
    delta: '0.4%',
    positive: false,
    trend: [40, 38, 41, 36, 35, 33, 34, 30, 29, 28, 27, 25]
  },
  {
    label: 'ARPU',
    value: '$62',
    delta: '5.1%',
    positive: true,
    trend: [20, 22, 21, 24, 25, 24, 28, 29, 31, 30, 33, 35]
  }
]

const PLANS = [
  { name: 'Pro', value: '$23.2k', share: 48 },
  { name: 'Team', value: '$15.5k', share: 32 },
  { name: 'Basic', value: '$9.7k', share: 20 }
]

const clamp = (min: number, max: number, value: number) => Math.max(min, Math.min(max, value))

const money = (value: number) => `$${(value * MONEY_SCALE).toFixed(1)}k`

const smoothPath = (points: Point[], closeAt?: number) => {
  let path = `M ${points[0][0]},${points[0][1]}`

  for (let index = 0; index < points.length - 1; index++) {
    const before = points[index - 1] ?? points[index]
    const from = points[index]
    const to = points[index + 1]
    const after = points[index + 2] ?? to

    path += ` C ${from[0] + (to[0] - before[0]) / 6},${from[1] + (to[1] - before[1]) / 6} ${to[0] - (after[0] - from[0]) / 6},${to[1] - (after[1] - from[1]) / 6} ${to[0]},${to[1]}`
  }

  if (closeAt === undefined) return path

  return `${path} L ${points[points.length - 1][0]},${closeAt} L ${points[0][0]},${closeAt} Z`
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
  const wide = width >= WIDE_WIDTH

  return {
    wide,
    tall: h >= TALL_HEIGHT,
    boardWidth: Math.max(0, Math.min(width - 4, wide ? WIDE_MAX : NARROW_MAX))
  }
}

type SlotLayout = ReturnType<typeof useSlotSize>

const DeltaChip = ({ children, positive = true }: { children: string; positive?: boolean }) => (
  <span
    className={cn(
      'inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-semibold whitespace-nowrap',
      positive
        ? 'bg-emerald-600/12 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300'
        : 'bg-secondary text-muted-foreground'
    )}
  >
    {positive ? (
      <IconPlaceholder
        lucide='ArrowUpRightIcon'
        tabler='IconArrowUpRight'
        hugeicons='ArrowUpRight01Icon'
        phosphor='ArrowUpRightIcon'
        remixicon='RiArrowRightUpLine'
        className='size-3'
      />
    ) : (
      <IconPlaceholder
        lucide='ArrowDownRightIcon'
        tabler='IconArrowDownRight'
        hugeicons='ArrowDownRight01Icon'
        phosphor='ArrowDownRightIcon'
        remixicon='RiArrowRightDownLongLine'
        className='size-3'
      />
    )}
    {children}
  </span>
)

const Sparkline = ({ values }: { values: number[] }) => {
  const min = Math.min(...values)
  const max = Math.max(...values)

  const points: Point[] = values.map((value, index) => [
    index * (SPARK_WIDTH / (values.length - 1)),
    SPARK_HEIGHT - 3 - ((value - min) / (max - min || 1)) * (SPARK_HEIGHT - 6)
  ])

  return (
    <svg width={SPARK_WIDTH} height={SPARK_HEIGHT} className='shrink-0'>
      <path d={smoothPath(points)} fill='none' strokeWidth={1.5} strokeLinecap='round' className='stroke-foreground' />
    </svg>
  )
}

const Header = () => (
  <div className='flex shrink-0 items-start justify-between gap-2.5'>
    <div className='min-w-0'>
      <div className='text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-1 text-xs'>
        <span className='flex items-center gap-1.5'>
          <IconPlaceholder
            lucide='TrendingUpIcon'
            tabler='IconTrendingUp'
            hugeicons='TradeUpIcon'
            phosphor='TrendUpIcon'
            remixicon='RiLineChartLine'
            className='size-3.5 shrink-0'
          />
          Revenue · last 12 months
        </span>
        <span className='inline-flex items-center gap-1.25 text-[10.5px] font-semibold tracking-wide text-emerald-600 uppercase dark:text-emerald-400'>
          <span className='relative flex size-1.5'>
            <span className='absolute inset-0 rounded-full bg-emerald-600 motion-safe:animate-ping dark:bg-emerald-400' />
            <span className='relative size-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400' />
          </span>
          Live
        </span>
      </div>
      <div className='mt-0.75 text-3xl leading-[1.1] font-semibold tracking-tight tabular-nums'>
        $48,360<span className='text-muted-foreground text-base font-medium tracking-normal'>.20</span>
      </div>
    </div>
    <div className='flex shrink-0 flex-col items-end gap-1'>
      <DeltaChip>12.4%</DeltaChip>
      <span className='text-muted-foreground text-[11px]'>97% of goal</span>
    </div>
  </div>
)

interface ChartProps {
  active: number
  hovering: boolean
  showLegend: boolean
  onHover: (index: number | null) => void
}

const RevenueChart = ({ active, hovering, showLegend, onHover }: ChartProps) => {
  const chartRef = useRef<HTMLDivElement>(null)
  const { w, h } = useElementSize(chartRef)
  const gradientId = useId()
  const ready = w > 0 && h > 0
  const step = (w - AXIS_WIDTH - END_PADDING) / (VALUES.length - 1)
  const x = (index: number) => AXIS_WIDTH + index * step

  const y = (value: number) =>
    PAD_TOP + (h - PAD_TOP - PAD_BOTTOM) * (1 - (value - MIN_VALUE) / (MAX_VALUE - MIN_VALUE))

  const current: Point[] = VALUES.map((value, index) => [x(index), y(value)])
  const previous: Point[] = PREVIOUS.map((value, index) => [x(index), y(value)])
  const goalY = y(GOAL / MONEY_SCALE)
  const activePoint = current[active] ?? [0, 0]
  const labels = step >= 36 ? LABELS_ALL : step >= 26 ? LABELS_MEDIUM : LABELS_COMPACT
  const delta = Math.round(((VALUES[active] - PREVIOUS[active]) / PREVIOUS[active]) * 100)
  const tipAbove = activePoint[1] - TIP_HEIGHT - TIP_OFFSET
  const tipTop = clamp(0, Math.max(0, h - TIP_HEIGHT), tipAbove >= 0 ? tipAbove : activePoint[1] + TIP_OFFSET + 4)
  const glide = hovering ? 'duration-75' : 'duration-700'

  const handleMove = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()

    onHover(clamp(0, VALUES.length - 1, Math.round((event.clientX - rect.left - AXIS_WIDTH) / step)))
  }

  return (
    <>
      <div
        ref={chartRef}
        onPointerMove={handleMove}
        onPointerDown={handleMove}
        onPointerLeave={() => onHover(null)}
        onPointerCancel={() => onHover(null)}
        className='relative min-h-17.5 flex-1 cursor-crosshair touch-pan-y'
      >
        {ready && (
          <>
            <svg width={w} height={h} className='absolute inset-0 overflow-visible'>
              <defs>
                <linearGradient id={gradientId} x1='0' y1='0' x2='0' y2='1'>
                  <stop offset='0' stopColor='currentColor' stopOpacity={0.16} className='text-foreground' />
                  <stop offset='1' stopColor='currentColor' stopOpacity={0} className='text-foreground' />
                </linearGradient>
              </defs>
              {GRID_LINES.map(line => (
                <g key={line}>
                  <line
                    x1={AXIS_WIDTH}
                    x2={w}
                    y1={y(line / MONEY_SCALE)}
                    y2={y(line / MONEY_SCALE)}
                    strokeDasharray='3 5'
                    className='stroke-border'
                  />
                  <text x={0} y={y(line / MONEY_SCALE) + 3.5} fontSize={10} className='fill-muted-foreground'>
                    ${line}k
                  </text>
                </g>
              ))}
              <line
                x1={AXIS_WIDTH}
                x2={w}
                y1={goalY}
                y2={goalY}
                strokeDasharray='2 4'
                className='stroke-emerald-600/55 dark:stroke-emerald-400/55'
              />
              <path
                d={smoothPath(previous)}
                fill='none'
                strokeWidth={1.4}
                strokeDasharray='4 4'
                className='stroke-muted-foreground/55'
              />
              <path d={smoothPath(current, h)} fill={`url(#${gradientId})`} />
              <path
                d={smoothPath(current)}
                fill='none'
                strokeWidth={1.8}
                strokeLinecap='round'
                className='stroke-foreground'
              />
            </svg>
            <span
              style={{ top: goalY }}
              className='bg-card absolute right-0 -translate-y-full pb-0.5 pl-1.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400'
            >
              Goal $50k
            </span>
            <span
              style={{ left: current[CURRENT_INDEX][0], top: current[CURRENT_INDEX][1] }}
              className='absolute -translate-1/2'
            >
              <span className='bg-foreground block size-2.25 rounded-full' />
              <span className='border-foreground absolute -inset-1.25 rounded-full border-[1.5px] opacity-60 motion-safe:animate-ping' />
            </span>
            <span
              style={{ left: activePoint[0] }}
              className={cn(
                'border-foreground/30 absolute top-0 bottom-0 w-0 border-l border-dashed transition-[left] ease-[cubic-bezier(0.4,0,0.2,1)]',
                glide
              )}
            />
            <span
              style={{ left: activePoint[0], top: activePoint[1] }}
              className={cn(
                'bg-card border-foreground absolute z-10 size-2.75 -translate-1/2 rounded-full border-2 transition-[left,top] ease-[cubic-bezier(0.4,0,0.2,1)]',
                glide
              )}
            />
            <div
              style={{
                left: clamp(TIP_WIDTH / 2, Math.max(TIP_WIDTH / 2, w - TIP_WIDTH / 2), activePoint[0]),
                top: tipTop,
                width: TIP_WIDTH,
                height: TIP_HEIGHT
              }}
              className={cn(
                'bg-card pointer-events-none absolute z-20 flex -translate-x-1/2 flex-col justify-center rounded-[10px] border px-2.5 text-xs whitespace-nowrap shadow-lg transition-[left,top] ease-[cubic-bezier(0.4,0,0.2,1)]',
                glide
              )}
            >
              <span className='text-muted-foreground mb-0.5 text-[10.5px]'>
                {MONTHS[active]} {active < 2 ? '2025' : '2026'}
              </span>
              <span className='text-sm font-semibold tracking-tight tabular-nums'>{money(VALUES[active])}</span>
              <span className='text-muted-foreground mt-0.75 flex items-center justify-between gap-2.5 text-[10.5px]'>
                <span>Prev {money(PREVIOUS[active])}</span>
                <span className='font-semibold text-emerald-600 dark:text-emerald-400'>+{delta}%</span>
              </span>
            </div>
          </>
        )}
      </div>
      <div className='text-muted-foreground relative h-3.5 shrink-0 text-[10.5px]'>
        {ready &&
          labels.map(index => (
            <span key={index} style={{ left: x(index) }} className='absolute top-0 -translate-x-1/2'>
              {MONTHS[index]}
            </span>
          ))}
      </div>
      {showLegend && (
        <div className='text-muted-foreground flex shrink-0 items-center gap-3.5 text-[11px]'>
          <span className='flex items-center gap-1.5'>
            <span className='border-foreground block w-3.5 border-t-2' />
            Current
          </span>
          <span className='flex items-center gap-1.5'>
            <span className='border-muted-foreground/70 block w-3.5 border-t-2 border-dashed' />
            Previous
          </span>
        </div>
      )}
    </>
  )
}

const PlanSplit = () => (
  <div className='flex shrink-0 flex-col gap-2.25 border-t pt-3'>
    <div className='text-muted-foreground flex justify-between text-xs'>
      <span>Revenue by plan</span>
      <span>Oct</span>
    </div>
    {PLANS.map(plan => (
      <div key={plan.name} className='grid grid-cols-[54px_1fr_64px] items-center gap-2.5 text-xs'>
        <span>{plan.name}</span>
        <span className='bg-secondary h-1.5 overflow-hidden rounded-full'>
          <span
            style={{ width: `${plan.share * 2}%`, opacity: 1 - (48 - plan.share) / 80 }}
            className='bg-foreground block h-full rounded-full'
          />
        </span>
        <span className='text-right font-semibold tabular-nums'>{plan.value}</span>
      </div>
    ))}
  </div>
)

const KpiColumn = () => (
  <div style={{ width: KPI_WIDTH, marginLeft: KPI_GAP }} className='flex shrink-0 flex-col justify-center gap-2.5'>
    {KPIS.map(kpi => (
      <div key={kpi.label} className='bg-card flex items-center gap-2.5 rounded-xl border px-3.25 py-2.75'>
        <div className='flex min-w-0 flex-col gap-px'>
          <span className='text-muted-foreground text-xs'>{kpi.label}</span>
          <span className='text-lg font-semibold tracking-tight tabular-nums'>{kpi.value}</span>
        </div>
        <div className='ml-auto flex flex-col items-end gap-1.25'>
          <DeltaChip positive={kpi.positive}>{kpi.delta}</DeltaChip>
          <Sparkline values={kpi.trend} />
        </div>
      </div>
    ))}
  </div>
)

const RevenueIllustration = ({ layout, running }: { layout: SlotLayout; running: boolean }) => {
  const reducedMotion = useReducedMotion()
  const [tour, setTour] = useState(CURRENT_INDEX)
  const [hover, setHover] = useState<number | null>(null)

  useEffect(() => {
    if (!running || hover !== null) return

    const timer = window.setInterval(() => setTour(prev => (prev + 1) % VALUES.length), TOUR_MS)

    return () => window.clearInterval(timer)
  }, [running, hover])

  const active = reducedMotion ? CURRENT_INDEX : (hover ?? tour)

  return (
    <div style={{ width: layout.boardWidth }} className='flex h-full min-w-0 self-stretch'>
      <div className='flex min-w-0 flex-1 flex-col gap-2.5 px-0.5'>
        <Header />
        <RevenueChart
          active={active}
          hovering={hover !== null}
          showLegend={layout.wide || layout.tall}
          onHover={reducedMotion ? () => undefined : setHover}
        />
        {layout.tall && <PlanSplit />}
      </div>
      {layout.wide && <KpiColumn />}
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
      className='relative flex min-h-0 flex-1 items-stretch justify-center overflow-hidden'
    >
      <RevenueIllustration layout={layout} running={inView && pageVisible} />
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
