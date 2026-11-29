'use client'

import { useMemo, useState } from 'react'

import type { ColumnDef, PaginationState, RowSelectionState, SortingState } from '@tanstack/react-table'
import { getCoreRowModel, getPaginationRowModel, getSortedRowModel, useReactTable } from '@tanstack/react-table'
import { toast } from 'sonner'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/utils'
import { usePagination } from '@/hooks/use-pagination'

export type SeatSection = 'recliner' | 'premium' | 'normal'
export type Format = '2D' | '3D' | 'IMAX'
export type Genre = 'Action' | 'Thriller' | 'Comedy' | 'Horror' | 'Animation' | 'Drama'
export type PaymentMethod = 'Card' | 'UPI' | 'Wallet'

export type Movie = {
  id: string
  title: string
  genre: Genre
  rating: number
  formats: Format[]
  language: string
  ageRating: string
}

export type Booking = {
  customer: string
  seats: number
  amount: number
  paymentMethod: PaymentMethod
}

export type SectionInventory = {
  cap: number
  sold: number
  price: number
}

export type Showtime = {
  id: string
  movieId: string
  screen: number
  startMinute: number
  runtimeMinutes: number
  format: Format
  sections: Record<SeatSection, SectionInventory>
  bookings: Booking[]
}

// "Now" is fixed so the finished/upcoming split and every derived status stay reproducible, same
// convention as the TODAY constant used elsewhere in this block family.
const NOW_MINUTE = 16 * 60

const SECTIONS: SeatSection[] = ['recliner', 'premium', 'normal']

const SECTION_LABELS: Record<SeatSection, string> = {
  recliner: 'Recliner',
  premium: 'Premium',
  normal: 'Normal'
}

// Seats-per-row for the detail pane's seat grid — each section renders as a fixed-column CSS
// grid (not a wrapped flex strip), so every row fills the full panel width edge to edge with zero
// leftover space, and these counts are chosen to evenly divide each section's fixed capacity
// (16/40/80) so no row is ever partial. Recliner's count equals its full capacity so it renders
// as a single row (it's a small front section in a real theater, not multiple rows deep).
const SEATS_PER_ROW: Record<SeatSection, number> = {
  recliner: 16,
  premium: 20,
  normal: 20
}

// Extra cross-aisles *within* a section, not just between sections — Normal is the deepest
// section (4 rows), so it gets 1 additional walking strip splitting it into two row groups, the
// way a real theater adds a mid-aisle toward the back where there are more rows to clear.
const SECTION_ROW_AISLES: Record<SeatSection, number> = {
  recliner: 0,
  premium: 0,
  normal: 1
}

// Splits `count` row indices into `groups` as-even-as-possible chunks, e.g. splitRows(4, 3) →
// [[0,1],[2],[3]] — the extra row lands in the earliest group(s) rather than the last.
const splitRows = (count: number, groups: number) => {
  const base = Math.floor(count / groups)
  const remainder = count % groups
  const result: number[][] = []
  let start = 0

  for (let group = 0; group < groups; group++) {
    const size = base + (group < remainder ? 1 : 0)

    result.push(Array.from({ length: size }, (_, index) => start + index))
    start += size
  }

  return result
}

// One color scheme for every section, not three — the tier (Recliner/Premium/Normal) is already
// shown by the section label and price, so seat color is free to do one job well: indicate
// status — a sold seat is a flat, solid muted chip; an available seat is the same soft green
// "label" tint the seat Popover's own Available badge uses, with a bolder 2px border.
const SEAT_STATUS_CLASSES = {
  sold: 'bg-primary/50',
  available:
    'bg-emerald-600/15 text-emerald-600 border-[1.5px] border-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-400 dark:border-emerald-400'
}

const formatClock = (minute: number) => {
  const wrapped = ((minute % 1440) + 1440) % 1440
  const hour24 = Math.floor(wrapped / 60)
  const mins = wrapped % 60
  const period = hour24 >= 12 ? 'PM' : 'AM'
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12

  return `${hour12}:${String(mins).padStart(2, '0')} ${period}`
}

const formatDuration = (minutes: number) => {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60

  return `${hours}h ${mins}m`
}

// Converts between the 24h "HH:MM" string a native <input type="time"> needs and the
// minutes-since-midnight the rest of this block works in.
const minutesToTimeInput = (minute: number) => {
  const wrapped = ((minute % 1440) + 1440) % 1440
  const hours = Math.floor(wrapped / 60)
  const mins = wrapped % 60

  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`
}

const timeInputToMinutes = (value: string) => {
  const [hours, mins] = value.split(':').map(Number)

  return (hours || 0) * 60 + (mins || 0)
}

const totalCap = (showtime: Showtime) => SECTIONS.reduce((sum, key) => sum + showtime.sections[key].cap, 0)
const totalSold = (showtime: Showtime) => SECTIONS.reduce((sum, key) => sum + showtime.sections[key].sold, 0)
const occupancyOf = (showtime: Showtime) => totalSold(showtime) / totalCap(showtime)

const revenueOf = (showtime: Showtime) =>
  SECTIONS.reduce((sum, key) => sum + showtime.sections[key].sold * showtime.sections[key].price, 0)

const isFinished = (showtime: Showtime) => showtime.startMinute + showtime.runtimeMinutes <= NOW_MINUTE

type ShowStatus = 'hot' | 'filling' | 'almost-full' | 'sold-out' | 'finished' | 'cancelled'

// Status is always derived from the real seat counts (never a stored flag) — the same "genuine
// engine over raw data" discipline the rest of this block family holds to.
const statusOf = (showtime: Showtime, cancelled: boolean): ShowStatus => {
  if (cancelled) return 'cancelled'
  if (isFinished(showtime)) return 'finished'
  const occupancy = occupancyOf(showtime)

  if (occupancy >= 0.98) return 'sold-out'
  if (occupancy >= 0.85) return 'almost-full'
  if (occupancy >= 0.6) return 'hot'

  return 'filling'
}

const STATUS_LABELS: Record<ShowStatus, string> = {
  hot: 'Hot',
  filling: 'Filling',
  'almost-full': 'Almost full',
  'sold-out': 'Sold out',
  finished: 'Finished',
  cancelled: 'Cancelled'
}

// Finished/Cancelled are the only statuses with a fixed color — they're no longer "live" signals.
// Hot/Filling/Almost-full/Sold-out instead derive their badge color from the row's actual
// occupancy percentage (see `occupancyBadgeToneClass` below) using the exact same thresholds as
// the occupancy bars, so the two never disagree about whether a packed house (good) or an empty
// one (bad) is being shown — a sold-out, 100%-full row reads as green on both, never red on one
// and green on the other.
const STATUS_BADGE_CLASSES: Partial<Record<ShowStatus, string>> = {
  finished: 'border-transparent bg-muted-foreground/10 text-muted-foreground',
  cancelled: 'border-transparent bg-muted-foreground/10 text-muted-foreground line-through'
}

const occupancyBadgeToneClass = (percent: number) => {
  if (percent >= 75)
    return 'border-transparent bg-emerald-600/15 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-400'
  if (percent >= 40) return 'border-transparent bg-amber-600/15 text-amber-600 dark:bg-amber-400/15 dark:text-amber-400'

  return 'border-transparent bg-destructive/15 text-destructive'
}

const statusBadgeClassFor = (status: ShowStatus, occupancyPct: number) =>
  STATUS_BADGE_CLASSES[status] ?? occupancyBadgeToneClass(occupancyPct)

// Mirrors the urgency order shown in the status filter dropdown, so sorting the column groups
// shows by how much attention they need rather than alphabetically.
const STATUS_SORT_RANK: Record<ShowStatus, number> = {
  'sold-out': 0,
  'almost-full': 1,
  hot: 2,
  filling: 3,
  finished: 4,
  cancelled: 5
}

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value)

// A deterministic seeded PRNG (mulberry32) — same seed always produces the same sequence, so a
// showtime's seat chip layout stays stable across re-renders/sorts without storing a per-seat
// array in the mock data (only aggregate sold/cap counts are stored).
const mulberry32 = (seed: number) => {
  let state = seed

  return () => {
    state |= 0
    state = (state + 0x6d2b79f5) | 0

    let t = Math.imul(state ^ (state >>> 15), 1 | state)

    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t

    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const hashSeed = (value: string) => {
  let hash = 0

  for (let index = 0; index < value.length; index++) {
    hash = (hash << 5) - hash + value.charCodeAt(index)
    hash |= 0
  }

  return Math.abs(hash)
}

// Fisher-Yates shuffle seeded by showtime+section, then the first `sold` shuffled seats are
// marked sold — gives a believable scattered-not-uniform seat map every render, not a stored
// per-seat literal.
const seatPattern = (showtimeId: string, section: SeatSection, cap: number, sold: number): boolean[] => {
  const rand = mulberry32(hashSeed(`${showtimeId}-${section}`))
  const indices = Array.from({ length: cap }, (_, index) => index)

  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))

    ;[indices[i], indices[j]] = [indices[j], indices[i]]
  }

  const soldSet = new Set(indices.slice(0, sold))

  return Array.from({ length: cap }, (_, index) => soldSet.has(index))
}

const bookingForSeat = (showtime: Showtime, section: SeatSection, seatIndex: number, pattern: boolean[]) => {
  if (!pattern[seatIndex]) return null

  const soldOrder = pattern.reduce<number[]>((accumulator, sold, index) => {
    if (sold) accumulator.push(index)

    return accumulator
  }, [])

  const position = soldOrder.indexOf(seatIndex)

  if (showtime.bookings.length === 0) {
    return { customer: 'Guest', amount: showtime.sections[section].price, paymentMethod: 'Card' as PaymentMethod }
  }

  const booking = showtime.bookings[position % showtime.bookings.length]

  return {
    customer: booking.customer,
    amount: Math.round(booking.amount / booking.seats),
    paymentMethod: booking.paymentMethod
  }
}

const FORMAT_ITEMS = [
  { label: '2D', value: '2D' },
  { label: '3D', value: '3D' },
  { label: 'IMAX', value: 'IMAX' }
]

const STATUS_ITEMS = (['hot', 'filling', 'almost-full', 'sold-out', 'finished'] as ShowStatus[]).map(status => ({
  label: STATUS_LABELS[status],
  value: status
}))

const DENSITY_ITEMS = [
  { label: 'Compact', value: 'compact' },
  { label: 'Comfortable', value: 'comfortable' }
]

const PAGE_SIZE_ITEMS = [
  { label: '7', value: '7' },
  { label: '10', value: '10' },
  { label: '20', value: '20' },
  { label: '50', value: '50' }
]

// A simple, clearly-scoped elasticity model: every 1% surge on remaining seats trades roughly
// 0.6pts of occupancy for higher per-seat revenue — illustrative, not a real pricing model, and
// only ever applied to the selected showtime's not-yet-sold seats, never committed until Apply.
const ELASTICITY = 0.6

const projectedForShowtime = (showtime: Showtime, pricePct: number) => {
  const cap = totalCap(showtime)
  const sold = totalSold(showtime)
  const revenue = revenueOf(showtime)
  const currentOccupancy = sold / cap
  const projectedOccupancy = Math.max(0, Math.min(1, currentOccupancy - (pricePct / 100) * ELASTICITY))
  const projectedSold = Math.round(projectedOccupancy * cap)
  const avgPricePerSeat = sold > 0 ? revenue / sold : SECTIONS.reduce((s, k) => s + showtime.sections[k].price, 0) / 3
  const projectedRevenue = projectedSold * avgPricePerSeat * (1 + pricePct / 100)

  return { projectedOccupancy, projectedSold, projectedRevenue }
}

const escapeHtml = (value: string | number) =>
  String(value).replace(
    /[&<>"']/g,
    char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!
  )

const buildPrintHtml = (title: string, rows: (string | number)[][]) => {
  const [header, ...body] = rows

  return `<!doctype html><html><head><title>${escapeHtml(title)}</title><style>
    body{font-family:ui-sans-serif,system-ui,sans-serif;padding:24px;color:#111}
    table{border-collapse:collapse;width:100%;font-size:12px}
    th,td{border:1px solid #ddd;padding:6px 8px;text-align:left}
    th{background:#f5f5f5}
  </style></head><body><h2>${escapeHtml(title)}</h2><table><thead><tr>${header
    .map(cell => `<th>${escapeHtml(cell)}</th>`)
    .join('')}</tr></thead><tbody>${body
    .map(row => `<tr>${row.map(cell => `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`)
    .join('')}</tbody></table></body></html>`
}

const printHtml = (html: string) => {
  const printWindow = window.open('', '_blank')

  if (!printWindow) return
  printWindow.document.write(html)
  printWindow.document.close()
  printWindow.focus()
  printWindow.print()
}

// Traffic-light thresholds — occupancy reads as a business-health signal (low turnout is bad,
// a packed house is good), independent of the row's Hot/Filling/etc. status label.
const occupancyToneClass = (percent: number) => {
  if (percent >= 75) return 'bg-emerald-500 dark:bg-emerald-400'
  if (percent >= 40) return 'bg-amber-500 dark:bg-amber-400'

  return 'bg-destructive'
}

// A 5-bar signal-strength style meter instead of a ring or a plain fill bar — each bar is a step
// of 20% occupancy, growing taller left to right, filled up to the row's actual occupancy.
const OccupancyBars = ({ percent }: { percent: number }) => {
  const heights = [5, 9, 13, 17, 21]
  const active = Math.min(5, Math.round(percent / 20))
  const tone = occupancyToneClass(percent)

  return (
    <div className='flex shrink-0 items-end gap-[3px]' aria-hidden='true'>
      {heights.map((height, index) => (
        <span
          key={index}
          className={cn('w-[5px] rounded-full', index < active ? tone : 'bg-muted')}
          style={{ height: `${height}px` }}
        />
      ))}
    </div>
  )
}

const sparklinePoints = (values: number[], width: number, height: number) => {
  const max = Math.max(...values, 1)
  const stepX = values.length > 1 ? width / (values.length - 1) : width

  return values.map((value, index) => [index * stepX, height - (value / max) * (height - 4) - 2] as const)
}

const smoothPath = (points: readonly (readonly [number, number])[]) => {
  if (points.length === 0) return ''
  if (points.length === 1) return `M ${points[0][0]},${points[0][1]}`

  let path = `M ${points[0][0]},${points[0][1]}`

  for (let index = 0; index < points.length - 1; index++) {
    const [x0, y0] = points[index]
    const [x1, y1] = points[index + 1]
    const midX = (x0 + x1) / 2

    path += ` C ${midX},${y0} ${midX},${y1} ${x1},${y1}`
  }

  return path
}

// A smoothed curvy line/area sparkline for the header stat segments — fills the empty space to
// the right of each value with a real trend built from the showtimes' own hour-bucketed data.
const MiniSparkline = ({ values, toneClass }: { values: number[]; toneClass: string }) => {
  const width = 140
  const height = 28
  const points = sparklinePoints(values, width, height)
  const line = smoothPath(points)
  const area = `${line} L ${width},${height} L 0,${height} Z`

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className={cn('h-8 w-24 shrink-0', toneClass)} preserveAspectRatio='none'>
      <path d={area} fill='currentColor' className='opacity-10' />
      <path d={line} fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' />
      {points.length > 0 && (
        <circle cx={points[points.length - 1][0]} cy={points[points.length - 1][1]} r='2' fill='currentColor' />
      )}
    </svg>
  )
}

// A vertical bar-chart rhythm — each bucket is its own discrete column instead of a continuous
// curve, so the box-office card reads differently at a glance from the seats-sold card next to it.
const MiniBarChart = ({ values, toneClass }: { values: number[]; toneClass: string }) => {
  const max = Math.max(...values, 1)

  return (
    <div className={cn('flex h-8 w-24 shrink-0 items-end gap-[3px]', toneClass)} aria-hidden='true'>
      {values.map((value, index) => (
        <span
          key={index}
          className='min-h-[3px] flex-1 rounded-[2px] bg-current opacity-80'
          style={{ height: `${Math.max(8, (value / max) * 100)}%` }}
        />
      ))}
    </div>
  )
}

// A radial progress ring — occupancy is already a percentage, so a gauge against 100% reads more
// naturally than a trend line over time, the third distinct chart pattern among the header cards.
const MiniRadialGauge = ({ percent, toneClass }: { percent: number; toneClass: string }) => {
  const size = 32
  const strokeWidth = 4
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference * (1 - Math.min(100, Math.max(0, percent)) / 100)

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className={cn('h-8 w-8 shrink-0 -rotate-90', toneClass)}>
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill='none'
        stroke='currentColor'
        strokeWidth={strokeWidth}
        className='opacity-15'
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill='none'
        stroke='currentColor'
        strokeWidth={strokeWidth}
        strokeLinecap='round'
        strokeDasharray={circumference}
        strokeDashoffset={offset}
      />
    </svg>
  )
}

// A dot-matrix trend — each bucket is a stacked column of dots instead of a solid bar or a
// continuous curve, the fourth distinct rhythm so no two of the four header cards share a pattern.
const MiniDotTrend = ({ values, toneClass }: { values: number[]; toneClass: string }) => {
  const max = Math.max(...values, 1)
  const rows = 4

  return (
    <div className={cn('flex h-8 w-24 shrink-0 items-end gap-[3px]', toneClass)} aria-hidden='true'>
      {values.map((value, index) => {
        const active = Math.max(1, Math.round((value / max) * rows))

        return (
          <div key={index} className='flex flex-1 flex-col-reverse gap-[2px]'>
            {Array.from({ length: rows }, (_, rowIndex) => (
              <span
                key={rowIndex}
                className={cn('h-[4px] w-full rounded-[1px] bg-current', rowIndex >= active && 'opacity-15')}
              />
            ))}
          </div>
        )
      })}
    </div>
  )
}

type CinemaBookingConsoleProps = {
  movies: Movie[]
  showtimes: Showtime[]
}

// The showtime the detail pane opens on by default — the busiest *not-yet-sold-out* upcoming
// show. A 100%-full show is already a dead end (nothing left to sell), so it's excluded in favor
// of the next-busiest one still worth looking at, e.g. an "Almost full" show at 93%.
const pickDefaultShowtime = (showtimes: Showtime[]) => {
  const upcoming = showtimes.filter(showtime => showtime.startMinute > NOW_MINUTE)
  const pool = upcoming.length > 0 ? upcoming : showtimes
  const notSoldOut = pool.filter(showtime => occupancyOf(showtime) < 0.98)
  const ranked = (notSoldOut.length > 0 ? notSoldOut : pool).slice().sort((a, b) => occupancyOf(b) - occupancyOf(a))

  return ranked[0]
}

const TIME_PICKER_HOURS = Array.from({ length: 12 }, (_, index) => index + 1)
const TIME_PICKER_MINUTES = Array.from({ length: 12 }, (_, index) => index * 5)

// A shadcn-styled stand-in for the native <input type="time">'s browser-drawn widget — same
// Popover-trigger-button shape the date pickers elsewhere in this block family use, swapping the
// Calendar for hour/minute/period Selects since start time has no date dimension here.
const ShowtimeTimePicker = ({ value, onChange }: { value: string; onChange: (value: string) => void }) => {
  const [open, setOpen] = useState(false)
  const minute = timeInputToMinutes(value)
  const hour24 = Math.floor(minute / 60)
  const mins = minute % 60
  const period = hour24 >= 12 ? 'PM' : 'AM'
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12
  const roundedMinute = Math.round(mins / 5) * 5

  const commit = (nextHour12: number, nextMinute: number, nextPeriod: 'AM' | 'PM') => {
    const nextHour24 = (nextHour12 % 12) + (nextPeriod === 'PM' ? 12 : 0)

    onChange(minutesToTimeInput(nextHour24 * 60 + nextMinute))
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button type='button' variant='outline' className='w-full justify-start gap-2 font-normal'>
            <IconPlaceholder
              lucide='ClockIcon'
              tabler='IconClock'
              hugeicons='Clock01Icon'
              phosphor='ClockIcon'
              remixicon='RiTimeLine'
              className='size-4'
            />
            {formatClock(minute)}
          </Button>
        }
      />
      <PopoverContent align='start' className='w-auto p-2'>
        <div className='flex items-center gap-1.5'>
          <Select value={String(hour12)} onValueChange={value => commit(Number(value), roundedMinute, period)}>
            <SelectTrigger className='w-[4.5rem]'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {TIME_PICKER_HOURS.map(hour => (
                  <SelectItem key={hour} value={String(hour)}>
                    {hour}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          <Select value={String(roundedMinute)} onValueChange={value => commit(hour12, Number(value), period)}>
            <SelectTrigger className='w-[4.5rem]'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {TIME_PICKER_MINUTES.map(minuteOption => (
                  <SelectItem key={minuteOption} value={String(minuteOption)}>
                    {String(minuteOption).padStart(2, '0')}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          <Select value={period} onValueChange={value => commit(hour12, roundedMinute, value as 'AM' | 'PM')}>
            <SelectTrigger className='w-[4.5rem]'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value='AM'>AM</SelectItem>
                <SelectItem value='PM'>PM</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      </PopoverContent>
    </Popover>
  )
}

const CinemaBookingConsole = ({ movies, showtimes: initialShowtimes }: CinemaBookingConsoleProps) => {
  const [showtimes, setShowtimes] = useState<Showtime[]>(initialShowtimes)
  const [cancelledIds, setCancelledIds] = useState<Set<string>>(new Set())

  const [selectedId, setSelectedId] = useState<string | null>(() => pickDefaultShowtime(initialShowtimes)?.id ?? null)

  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})

  // No default sort — the mock data's own order already surfaces a mix of every status on page
  // one; sorting by time by default would push every finished (earlier) show to the front.
  const [sorting, setSorting] = useState<SortingState>([])
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 7 })
  const [density, setDensity] = useState<'compact' | 'comfortable'>('compact')
  const [showFinished, setShowFinished] = useState(true)
  const [showTrends, setShowTrends] = useState(true)
  const [highlightAlmost, setHighlightAlmost] = useState(false)
  const [showRowMeta, setShowRowMeta] = useState(true)
  const [search, setSearch] = useState('')

  const [formatFilter, setFormatFilter] = useState<'all' | Format>('all')
  const [screenFilter, setScreenFilter] = useState<'all' | number>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | ShowStatus>('all')
  const [cardFilter, setCardFilter] = useState<'active' | 'almost' | null>(null)
  const [simulatorOpen, setSimulatorOpen] = useState(false)
  const [pricePct, setPricePct] = useState(0)

  // Add/edit showtime form — edits here only ever touch schedule/pricing fields, never
  // `sections[*].sold` or `bookings`, which stay exclusively driven by the seat map/simulator.
  const [formOpen, setFormOpen] = useState(false)
  const [formMode, setFormMode] = useState<'add' | 'edit'>('add')
  const [formShowtimeId, setFormShowtimeId] = useState<string | null>(null)
  const [formMovieId, setFormMovieId] = useState('')
  const [formScreen, setFormScreen] = useState(1)
  const [formFormat, setFormFormat] = useState<Format>('2D')
  const [formTime, setFormTime] = useState('18:00')
  const [formRuntime, setFormRuntime] = useState(110)
  const [formRecliner, setFormRecliner] = useState(25)
  const [formPremium, setFormPremium] = useState(18)
  const [formNormal, setFormNormal] = useState(12)

  const movieById = useMemo(() => new Map(movies.map(movie => [movie.id, movie])), [movies])

  const filteredShowtimes = useMemo(
    () =>
      showtimes.filter(showtime => {
        const cancelled = cancelledIds.has(showtime.id)
        const status = statusOf(showtime, cancelled)
        const movie = movieById.get(showtime.movieId)

        if (cancelled) return false
        if (!showFinished && status === 'finished') return false
        if (search.trim() && !movie?.title.toLowerCase().includes(search.trim().toLowerCase())) return false
        if (formatFilter !== 'all' && showtime.format !== formatFilter) return false
        if (screenFilter !== 'all' && showtime.screen !== screenFilter) return false
        if (statusFilter !== 'all' && status !== statusFilter) return false
        if (cardFilter === 'active' && status === 'finished') return false
        if (cardFilter === 'almost' && status !== 'almost-full') return false

        return true
      }),
    [showtimes, cancelledIds, showFinished, search, formatFilter, screenFilter, statusFilter, cardFilter, movieById]
  )

  const data = useMemo(() => filteredShowtimes, [filteredShowtimes])

  const activeShowtimes = showtimes.filter(showtime => !cancelledIds.has(showtime.id))
  const seatsSoldToday = activeShowtimes.reduce((sum, showtime) => sum + totalSold(showtime), 0)
  const boxOfficeToday = activeShowtimes.reduce((sum, showtime) => sum + revenueOf(showtime), 0)

  const avgOccupancy = activeShowtimes.length
    ? Math.round(
        (activeShowtimes.reduce((sum, showtime) => sum + occupancyOf(showtime), 0) / activeShowtimes.length) * 100
      )
    : 0

  const almostSoldOutShows = activeShowtimes.filter(showtime => statusOf(showtime, false) === 'almost-full')

  // Real hour-bucket series derived from the showtimes themselves (grouped by each show's actual
  // start time across the 9am-midnight window), not synthetic — these feed the small sparkline on
  // each header stat segment.
  const BUCKET_COUNT = 6
  const bucketWidth = (1440 - 540) / BUCKET_COUNT

  const bucketsOf = (predicate: (showtime: Showtime) => number) =>
    Array.from({ length: BUCKET_COUNT }, (_, index) => {
      const start = 540 + index * bucketWidth
      const end = start + bucketWidth

      return activeShowtimes
        .filter(showtime => showtime.startMinute >= start && showtime.startMinute < end)
        .reduce((sum, showtime) => sum + predicate(showtime), 0)
    })

  const soldByBucket = bucketsOf(totalSold)
  const revenueByBucket = bucketsOf(revenueOf)

  const almostByBucket = bucketsOf(showtime => (statusOf(showtime, false) === 'almost-full' ? 1 : 0))

  const columns = useMemo<ColumnDef<Showtime>[]>(
    () => [
      { id: 'title', accessorFn: row => movieById.get(row.movieId)?.title ?? row.movieId },
      { id: 'time', accessorKey: 'startMinute' },
      { id: 'occupancy', accessorFn: row => occupancyOf(row) },
      { id: 'revenue', accessorFn: row => revenueOf(row) },
      { id: 'status', accessorFn: row => STATUS_SORT_RANK[statusOf(row, cancelledIds.has(row.id))] }
    ],
    [movieById, cancelledIds]
  )

  const table = useReactTable({
    data,
    columns,
    state: { rowSelection, sorting, pagination },
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    getRowId: row => row.id,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel()
  })

  const { pages, showLeftEllipsis, showRightEllipsis } = usePagination({
    currentPage: table.getState().pagination.pageIndex + 1,
    totalPages: Math.max(1, table.getPageCount()),
    paginationItemsToDisplay: 5
  })

  const pageIndex = table.getState().pagination.pageIndex
  const pageSize = table.getState().pagination.pageSize
  const rangeStart = filteredShowtimes.length === 0 ? 0 : pageIndex * pageSize + 1
  const rangeEnd = Math.min((pageIndex + 1) * pageSize, filteredShowtimes.length)
  const pageRows = table.getRowModel().rows

  const selectedRows = table.getSelectedRowModel().rows
  const selectedCount = selectedRows.length

  const selectedShowtime = selectedId ? showtimes.find(showtime => showtime.id === selectedId) : undefined
  const selectedMovie = selectedShowtime ? movieById.get(selectedShowtime.movieId) : undefined

  // Row letters run A, B, C… once across the *whole* auditorium, not restarting at A for every
  // section — Recliner's last row hands off its letter straight into Premium's first row.
  const sectionRowOffsets = (() => {
    const offsets = {} as Record<SeatSection, number>
    let runningOffset = 0

    for (const sectionKey of SECTIONS) {
      offsets[sectionKey] = runningOffset
      runningOffset += selectedShowtime ? selectedShowtime.sections[sectionKey].cap / SEATS_PER_ROW[sectionKey] : 0
    }

    return offsets
  })()

  const markSoldOut = (ids: Set<string>) => {
    setShowtimes(previous =>
      previous.map(showtime =>
        ids.has(showtime.id)
          ? {
              ...showtime,
              sections: Object.fromEntries(
                SECTIONS.map(key => [key, { ...showtime.sections[key], sold: showtime.sections[key].cap }])
              ) as Record<SeatSection, SectionInventory>
            }
          : showtime
      )
    )
  }

  const cancelShow = (ids: Set<string>) => {
    setCancelledIds(previous => new Set([...previous, ...ids]))
    if (selectedId && ids.has(selectedId)) setSelectedId(null)
  }

  const openAddForm = () => {
    const defaultMovie = movies[0]

    setFormMode('add')
    setFormShowtimeId(null)
    setFormMovieId(defaultMovie?.id ?? '')
    setFormScreen(1)
    setFormFormat(defaultMovie?.formats[0] ?? '2D')
    setFormTime('18:00')
    setFormRuntime(110)
    setFormRecliner(25)
    setFormPremium(18)
    setFormNormal(12)
    setFormOpen(true)
  }

  const openEditForm = (showtime: Showtime) => {
    setFormMode('edit')
    setFormShowtimeId(showtime.id)
    setFormMovieId(showtime.movieId)
    setFormScreen(showtime.screen)
    setFormFormat(showtime.format)
    setFormTime(minutesToTimeInput(showtime.startMinute))
    setFormRuntime(showtime.runtimeMinutes)
    setFormRecliner(showtime.sections.recliner.price)
    setFormPremium(showtime.sections.premium.price)
    setFormNormal(showtime.sections.normal.price)
    setFormOpen(true)
  }

  const submitForm = () => {
    const startMinute = timeInputToMinutes(formTime)

    if (formMode === 'add') {
      const newShowtime: Showtime = {
        id: `sh-new-${Date.now()}`,
        movieId: formMovieId,
        screen: formScreen,
        startMinute,
        runtimeMinutes: formRuntime,
        format: formFormat,
        sections: {
          recliner: { cap: 16, sold: 0, price: formRecliner },
          premium: { cap: 40, sold: 0, price: formPremium },
          normal: { cap: 80, sold: 0, price: formNormal }
        },
        bookings: []
      }

      setShowtimes(previous => [newShowtime, ...previous])
      toast.success(`${movieById.get(formMovieId)?.title ?? 'Showtime'} added`)
    } else if (formShowtimeId) {
      setShowtimes(previous =>
        previous.map(showtime =>
          showtime.id === formShowtimeId
            ? {
                ...showtime,
                movieId: formMovieId,
                screen: formScreen,
                startMinute,
                runtimeMinutes: formRuntime,
                format: formFormat,
                sections: {
                  recliner: { ...showtime.sections.recliner, price: formRecliner },
                  premium: { ...showtime.sections.premium, price: formPremium },
                  normal: { ...showtime.sections.normal, price: formNormal }
                }
              }
            : showtime
        )
      )
      toast.success('Showtime updated')
    }

    setFormOpen(false)
  }

  const buildExportTable = (list: Showtime[]): (string | number)[][] => [
    ['Movie', 'Time', 'Screen', 'Format', 'Occupancy', 'Revenue', 'Status'],
    ...list.map(showtime => [
      movieById.get(showtime.movieId)?.title ?? showtime.movieId,
      formatClock(showtime.startMinute),
      showtime.screen,
      showtime.format,
      `${Math.round(occupancyOf(showtime) * 100)}%`,
      formatCurrency(revenueOf(showtime)),
      STATUS_LABELS[statusOf(showtime, cancelledIds.has(showtime.id))]
    ])
  ]

  const downloadBlob = (content: string, filename: string, type: string) => {
    const blob = new Blob([content], { type })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = filename
    link.click()
    URL.revokeObjectURL(url)
  }

  const exportRows = (list: Showtime[], filename: string) => {
    const rows = buildExportTable(list)
    const csv = rows.map(fields => fields.join(',')).join('\n')

    downloadBlob(csv, filename, 'text/csv')
  }

  const exportExcel = (list: Showtime[], filename: string) => {
    const [header, ...body] = buildExportTable(list)

    const html = `<table><thead><tr>${header
      .map(cell => `<th>${escapeHtml(cell)}</th>`)
      .join('')}</tr></thead><tbody>${body
      .map(row => `<tr>${row.map(cell => `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`)
      .join('')}</tbody></table>`

    downloadBlob(html, filename, 'application/vnd.ms-excel')
  }

  const exportJson = (list: Showtime[], filename: string) => {
    const payload = list.map(showtime => ({
      movie: movieById.get(showtime.movieId)?.title ?? showtime.movieId,
      time: formatClock(showtime.startMinute),
      screen: showtime.screen,
      format: showtime.format,
      occupancyPercent: Math.round(occupancyOf(showtime) * 100),
      revenue: revenueOf(showtime),
      status: STATUS_LABELS[statusOf(showtime, cancelledIds.has(showtime.id))]
    }))

    downloadBlob(JSON.stringify(payload, null, 2), filename, 'application/json')
  }

  const sortButton = (id: string, label: string) => {
    const column = table.getColumn(id)

    return (
      <button
        type='button'
        onClick={() => column?.toggleSorting(column.getIsSorted() === 'asc')}
        className='hover:text-foreground flex items-center gap-1'
      >
        {label}
        {column?.getIsSorted() === 'asc' && (
          <IconPlaceholder
            lucide='ArrowUpIcon'
            tabler='IconArrowUp'
            hugeicons='ArrowUp01Icon'
            phosphor='ArrowUpIcon'
            remixicon='RiArrowUpLine'
            className='size-3'
          />
        )}
        {column?.getIsSorted() === 'desc' && (
          <IconPlaceholder
            lucide='ArrowDownIcon'
            tabler='IconArrowDown'
            hugeicons='ArrowDown01Icon'
            phosphor='ArrowDownIcon'
            remixicon='RiArrowDownLine'
            className='size-3'
          />
        )}
      </button>
    )
  }

  // `minmax(0, …)` on the Movie column is required, not decorative — without it the track's
  // floor is the title's min-content width and it never actually shrinks/truncates, which is
  // what was leaving the fixed-width columns to its right with unused padding.
  const rowGridCols = 'grid-cols-[28px_minmax(0,2.6fr)_84px_104px_90px_108px_32px]'

  return (
    <div className='flex flex-col gap-4 p-4 md:p-6'>
      <div className='flex flex-wrap items-start justify-between gap-2'>
        <div>
          <h2 className='text-lg font-semibold'>Cinema Booking Console</h2>
          <p className='text-muted-foreground text-sm'>
            {movies.length} films · {activeShowtimes.length} shows today · {avgOccupancy}% avg occupancy
          </p>
        </div>
        <Button className='gap-1.5' onClick={openAddForm}>
          <IconPlaceholder
            lucide='PlusIcon'
            tabler='IconPlus'
            hugeicons='PlusSignIcon'
            phosphor='PlusIcon'
            remixicon='RiAddLine'
            className='size-3.5'
          />
          Add showtime
        </Button>
      </div>

      {/* A ticket-stub strip instead of 4 separate bordered stat cards — this block family already
          leans on that card pattern everywhere, so the header here reads as a torn ticket instead. */}
      <div className='grid snap-x snap-mandatory grid-cols-1 divide-dashed rounded-xl border sm:divide-x md:grid-cols-2 xl:grid-cols-4'>
        <button
          type='button'
          onClick={() => setCardFilter(previous => (previous === 'active' ? null : 'active'))}
          className={cn(
            'hover:bg-accent/40 flex w-full min-w-[260px] shrink-0 snap-start items-center gap-2.5 px-4 py-3 text-left transition-colors sm:w-[320px] md:w-auto',
            cardFilter === 'active' && 'bg-primary/10'
          )}
        >
          <IconPlaceholder
            lucide='TicketIcon'
            tabler='IconTicket'
            hugeicons='TicketIcon'
            phosphor='TicketIcon'
            remixicon='RiTicketLine'
            className='text-primary size-5 shrink-0'
          />
          <div className='min-w-0'>
            <p className='truncate text-lg font-semibold'>{seatsSoldToday.toLocaleString()}</p>
            <p className='text-muted-foreground truncate text-xs'>Seats sold today</p>
          </div>
          {showTrends && <MiniSparkline values={soldByBucket} toneClass='text-primary ml-auto' />}
        </button>
        <div className='flex w-[85%] min-w-[260px] shrink-0 snap-start items-center gap-2.5 px-4 py-3 sm:w-[320px] md:w-auto'>
          <IconPlaceholder
            lucide='DollarSignIcon'
            tabler='IconCurrencyDollar'
            hugeicons='DollarCircleIcon'
            phosphor='CurrencyDollarIcon'
            remixicon='RiMoneyDollarCircleLine'
            className='text-primary size-5 shrink-0'
          />
          <div className='min-w-0'>
            <p className='truncate text-lg font-semibold'>{formatCurrency(boxOfficeToday)}</p>
            <p className='text-muted-foreground truncate text-xs'>Box office today</p>
          </div>
          {showTrends && (
            <MiniBarChart values={revenueByBucket} toneClass='text-emerald-600 dark:text-emerald-400 ml-auto' />
          )}
        </div>
        <div className='flex w-[85%] min-w-[260px] shrink-0 snap-start items-center gap-2.5 px-4 py-3 sm:w-[320px] md:w-auto'>
          <IconPlaceholder
            lucide='UsersIcon'
            tabler='IconUsers'
            hugeicons='UserMultiple03Icon'
            phosphor='UsersIcon'
            remixicon='RiGroupLine'
            className='text-primary size-5 shrink-0'
          />
          <div className='min-w-0'>
            <p className='truncate text-lg font-semibold'>{avgOccupancy}%</p>
            <p className='text-muted-foreground truncate text-xs'>Avg occupancy</p>
          </div>
          {showTrends && <MiniRadialGauge percent={avgOccupancy} toneClass='text-sky-600 dark:text-sky-400 ml-auto' />}
        </div>
        <button
          type='button'
          onClick={() => setCardFilter(previous => (previous === 'almost' ? null : 'almost'))}
          className={cn(
            'hover:bg-accent/40 flex w-[85%] min-w-[260px] shrink-0 snap-start items-center gap-2.5 px-4 py-3 text-left transition-colors sm:w-[320px] md:w-auto',
            cardFilter === 'almost' && 'bg-primary/10'
          )}
        >
          <IconPlaceholder
            lucide='TrendingUpIcon'
            tabler='IconTrendingUp'
            hugeicons='ArrowUp01Icon'
            phosphor='TrendUpIcon'
            remixicon='RiLineChartLine'
            className='text-primary size-5 shrink-0'
          />
          <div className='min-w-0'>
            <p className='truncate text-lg font-semibold'>{almostSoldOutShows.length}</p>
            <p className='text-muted-foreground truncate text-xs'>Almost sold out</p>
          </div>
          {showTrends && (
            <MiniDotTrend values={almostByBucket} toneClass='text-amber-600 dark:text-amber-400 ml-auto' />
          )}
        </button>
      </div>

      <div className='flex flex-wrap items-center gap-2'>
        <div className='relative'>
          <IconPlaceholder
            lucide='SearchIcon'
            tabler='IconSearch'
            hugeicons='SearchIcon'
            phosphor='MagnifyingGlassIcon'
            remixicon='RiSearchLine'
            className='text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2'
          />
          <Input
            value={search}
            onChange={event => setSearch(event.target.value)}
            placeholder='Search movies…'
            className='w-44 pl-8'
          />
        </div>

        <Select
          items={[{ label: 'All formats', value: 'all' }, ...FORMAT_ITEMS]}
          value={formatFilter}
          onValueChange={value => setFormatFilter((value ?? 'all') as 'all' | Format)}
        >
          <SelectTrigger className='w-32'>
            <SelectValue placeholder='Format' />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false}>
            <SelectGroup>
              <SelectItem value='all'>All formats</SelectItem>
              {FORMAT_ITEMS.map(item => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>

        <Select
          items={[
            { label: 'All screens', value: 'all' },
            ...[1, 2, 3, 4, 5].map(screen => ({ label: `Screen ${screen}`, value: String(screen) }))
          ]}
          value={screenFilter === 'all' ? 'all' : String(screenFilter)}
          onValueChange={value => setScreenFilter(!value || value === 'all' ? 'all' : Number(value))}
        >
          <SelectTrigger className='w-36'>
            <SelectValue placeholder='Screen' />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false}>
            <SelectGroup>
              <SelectItem value='all'>All screens</SelectItem>
              {[1, 2, 3, 4, 5].map(screen => (
                <SelectItem key={screen} value={String(screen)}>
                  Screen {screen}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>

        <Select
          items={[{ label: 'All statuses', value: 'all' }, ...STATUS_ITEMS]}
          value={statusFilter}
          onValueChange={value => setStatusFilter((value ?? 'all') as 'all' | ShowStatus)}
        >
          <SelectTrigger className='w-40'>
            <SelectValue placeholder='Status' />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false}>
            <SelectGroup>
              <SelectItem value='all'>All statuses</SelectItem>
              {STATUS_ITEMS.map(item => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>

        <div className='flex items-center gap-2 sm:ml-auto'>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button variant='outline' className='gap-1.5'>
                  <IconPlaceholder
                    lucide='SlidersHorizontalIcon'
                    tabler='IconAdjustmentsHorizontal'
                    hugeicons='FilterHorizontalIcon'
                    phosphor='SlidersHorizontalIcon'
                    remixicon='RiEqualizerLine'
                    className='size-3.5'
                  />
                  Customize
                </Button>
              }
            />
            <DropdownMenuContent align='end' className='w-64'>
              <p className='text-muted-foreground px-2 pt-1.5 pb-1 text-xs font-medium'>Appearance</p>
              <div className='flex items-center justify-between gap-2 px-2 py-1.5'>
                <span className='text-sm'>Row height</span>
                <Select
                  items={DENSITY_ITEMS}
                  value={density}
                  onValueChange={(value: string | null) =>
                    setDensity((value ?? 'compact') as 'compact' | 'comfortable')
                  }
                >
                  <SelectTrigger className='h-7 w-36' onClick={event => event.stopPropagation()}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent alignItemWithTrigger={false}>
                    <SelectGroup>
                      {DENSITY_ITEMS.map(item => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
              <div className='flex items-center justify-between gap-2 px-2 py-1.5'>
                <span className='text-sm'>Show finished shows</span>
                <Switch
                  checked={showFinished}
                  onCheckedChange={setShowFinished}
                  onClick={event => event.stopPropagation()}
                />
              </div>
              <div className='flex items-center justify-between gap-2 px-2 py-1.5'>
                <span className='text-sm'>Show header trend charts</span>
                <Switch
                  checked={showTrends}
                  onCheckedChange={setShowTrends}
                  onClick={event => event.stopPropagation()}
                />
              </div>
              <div className='flex items-center justify-between gap-2 px-2 py-1.5'>
                <span className='text-sm'>Show screen &amp; format details</span>
                <Switch
                  checked={showRowMeta}
                  onCheckedChange={setShowRowMeta}
                  onClick={event => event.stopPropagation()}
                />
              </div>
              <p className='text-muted-foreground px-2 pt-2 pb-1 text-xs font-medium'>Attention</p>
              <div className='flex items-center justify-between gap-2 px-2 py-1.5'>
                <span className='text-sm'>Highlight almost sold-out rows</span>
                <Switch
                  checked={highlightAlmost}
                  onCheckedChange={setHighlightAlmost}
                  onClick={event => event.stopPropagation()}
                />
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => {
                  setDensity('compact')
                  setShowFinished(true)
                  setShowTrends(true)
                  setShowRowMeta(true)
                  setHighlightAlmost(false)
                }}
              >
                <IconPlaceholder
                  lucide='RotateCcwIcon'
                  tabler='IconRotateClockwise2'
                  hugeicons='RefreshIcon'
                  phosphor='ArrowCounterClockwiseIcon'
                  remixicon='RiRefreshLine'
                  className='size-4'
                />
                Reset appearance
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button variant='outline' className='gap-1.5'>
                  <IconPlaceholder
                    lucide='DownloadIcon'
                    tabler='IconDownload'
                    hugeicons='Download01Icon'
                    phosphor='DownloadSimpleIcon'
                    remixicon='RiDownload2Line'
                    className='size-3.5'
                  />
                  Export
                </Button>
              }
            />
            <DropdownMenuContent align='end' className='w-44'>
              <DropdownMenuItem onClick={() => exportRows(filteredShowtimes, 'showtimes.csv')}>
                Export CSV
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => exportExcel(filteredShowtimes, 'showtimes.xls')}>
                Export Excel
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => exportJson(filteredShowtimes, 'showtimes.json')}>
                Export JSON
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => printHtml(buildPrintHtml('Cinema Booking Console', buildExportTable(filteredShowtimes)))}
              >
                Export PDF / Print
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {selectedCount > 0 && (
        <div className='flex flex-wrap items-center justify-between gap-2 rounded-lg border px-4 py-2 text-sm'>
          <span className='font-medium'>
            {selectedCount} show{selectedCount === 1 ? '' : 's'} selected
          </span>
          <span className='flex items-center gap-2'>
            <Button
              size='sm'
              variant='outline'
              onClick={() =>
                exportRows(
                  selectedRows.map(row => row.original),
                  'selected-showtimes.csv'
                )
              }
            >
              Export selected
            </Button>
            <Button
              size='sm'
              variant='outline'
              onClick={() => {
                markSoldOut(new Set(selectedRows.map(row => row.original.id)))
                toast.success(`Marked ${selectedCount} shows sold out`)
                setRowSelection({})
              }}
            >
              Mark sold out
            </Button>
            <Button
              size='sm'
              variant='outline'
              onClick={() => {
                cancelShow(new Set(selectedRows.map(row => row.original.id)))
                toast.success(`Cancelled ${selectedCount} shows`)
                setRowSelection({})
              }}
            >
              Cancel selected
            </Button>
            <Button size='sm' variant='ghost' onClick={() => setRowSelection({})}>
              Clear selection
            </Button>
          </span>
        </div>
      )}

      {/* `minmax(0, …)` on both tracks (not just `1.4fr`/`1fr`) is required — without it each
          track's floor is its content's min-content width, so switching the selected showtime
          (which changes the detail pane's content) could shift both columns' widths instead of
          only the detail pane's own content reflowing inside a fixed-ratio column. */}
      <div className='grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]'>
        <div className='flex min-w-0 flex-col gap-2'>
          {/* `rowGridCols` is a fixed-width column template (checkbox/time/occupancy/revenue/status
              all have pixel widths), so below that content width it would otherwise crush the
              flexible movie-title column to zero instead of reflowing — the same problem a plain
              <table> would have, so it gets the same fix: scroll the row list horizontally rather
              than let columns disappear. */}
          <div className='overflow-x-auto'>
            <div className='flex min-w-[640px] flex-col gap-2'>
              <div
                className={cn(
                  'text-muted-foreground bg-muted/30 grid items-center gap-3 rounded-lg border px-4 py-2 text-xs font-medium',
                  rowGridCols
                )}
              >
                <Checkbox
                  checked={table.getIsAllRowsSelected()}
                  indeterminate={table.getIsSomeRowsSelected()}
                  onCheckedChange={value => table.toggleAllRowsSelected(!!value)}
                  aria-label='Select all showtimes on this page'
                />
                {sortButton('title', 'Movie')}
                {sortButton('time', 'Time')}
                {sortButton('occupancy', 'Occupancy')}
                {sortButton('revenue', 'Revenue')}
                {sortButton('status', 'Status')}
                <span />
              </div>

              {pageRows.length === 0 ? (
                <p className='text-muted-foreground rounded-lg border py-10 text-center text-sm'>
                  No showtimes match your filters.
                </p>
              ) : (
                pageRows.map(row => {
                  const showtime = row.original
                  const movie = movieById.get(showtime.movieId)
                  const status = statusOf(showtime, false)
                  const occupancyPct = Math.round(occupancyOf(showtime) * 100)
                  const isSelected = showtime.id === selectedId

                  return (
                    <div
                      key={row.id}
                      onClick={() => setSelectedId(showtime.id)}
                      className={cn(
                        'grid cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors',
                        rowGridCols,
                        isSelected ? 'bg-muted border-border' : 'hover:bg-muted/50',
                        density === 'comfortable' && 'p-4',
                        highlightAlmost &&
                          !isSelected &&
                          (status === 'almost-full' || status === 'sold-out') &&
                          'border-amber-500/40 bg-amber-500/5'
                      )}
                    >
                      <Checkbox
                        checked={row.getIsSelected()}
                        onCheckedChange={value => row.toggleSelected(!!value)}
                        aria-label={`Select showtime ${showtime.id}`}
                        onClick={event => event.stopPropagation()}
                      />
                      <div className='min-w-0'>
                        <p className='truncate text-sm font-medium'>{movie?.title ?? showtime.movieId}</p>
                        {showRowMeta && (
                          <p className='truncate text-xs'>
                            Scr {showtime.screen} · {showtime.format} · {movie?.ageRating} · ★{movie?.rating}
                          </p>
                        )}
                      </div>
                      <span className='text-sm tabular-nums'>{formatClock(showtime.startMinute)}</span>
                      <div className='flex items-center gap-2'>
                        <OccupancyBars percent={occupancyPct} />
                        <span className='text-xs tabular-nums'>{occupancyPct}%</span>
                      </div>
                      <span className='text-sm font-medium tabular-nums'>{formatCurrency(revenueOf(showtime))}</span>
                      <Badge
                        variant='outline'
                        className={cn('w-fit justify-center font-medium', statusBadgeClassFor(status, occupancyPct))}
                      >
                        {STATUS_LABELS[status]}
                      </Badge>
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          render={
                            <Button
                              variant='ghost'
                              size='icon-sm'
                              className='text-muted-foreground hover:text-foreground'
                              aria-label={`Actions for ${movie?.title ?? showtime.id}`}
                              onClick={event => event.stopPropagation()}
                            />
                          }
                        >
                          <IconPlaceholder
                            lucide='EllipsisVerticalIcon'
                            tabler='IconDotsVertical'
                            hugeicons='EllipsisVertical'
                            phosphor='DotsThreeVerticalIcon'
                            remixicon='RiMore2Line'
                            className='size-4'
                          />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align='end' className='w-52' onClick={event => event.stopPropagation()}>
                          <DropdownMenuItem onClick={() => setSelectedId(showtime.id)}>
                            <IconPlaceholder
                              lucide='EyeIcon'
                              tabler='IconEye'
                              hugeicons='ViewIcon'
                              phosphor='EyeIcon'
                              remixicon='RiEyeLine'
                              className='size-4'
                            />
                            <span>View details</span>
                          </DropdownMenuItem>
                          {status !== 'finished' && (
                            <DropdownMenuItem onClick={() => openEditForm(showtime)}>
                              <IconPlaceholder
                                lucide='PencilIcon'
                                tabler='IconPencil'
                                hugeicons='PencilEdit02Icon'
                                phosphor='PencilIcon'
                                remixicon='RiPencilLine'
                                className='size-4'
                              />
                              <span>Edit show</span>
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem
                            onClick={() => {
                              navigator.clipboard.writeText(showtime.id)
                              toast.success('Booking reference copied')
                            }}
                          >
                            <IconPlaceholder
                              lucide='CopyIcon'
                              tabler='IconCopy'
                              hugeicons='CopyIcon'
                              phosphor='CopyIcon'
                              remixicon='RiFileCopyLine'
                              className='size-4'
                            />
                            <span>Copy booking reference</span>
                          </DropdownMenuItem>
                          {status !== 'finished' && status !== 'sold-out' && (
                            <DropdownMenuItem
                              onClick={() => {
                                setSelectedId(showtime.id)
                                setSimulatorOpen(true)
                              }}
                            >
                              <IconPlaceholder
                                lucide='DollarSignIcon'
                                tabler='IconCurrencyDollar'
                                hugeicons='DollarCircleIcon'
                                phosphor='CurrencyDollarIcon'
                                remixicon='RiMoneyDollarCircleLine'
                                className='size-4'
                              />
                              <span>Adjust pricing</span>
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuSeparator />
                          {status !== 'finished' && status !== 'sold-out' && (
                            <DropdownMenuItem
                              onClick={() => {
                                markSoldOut(new Set([showtime.id]))
                                toast.success(`${movie?.title ?? showtime.id} marked sold out`)
                              }}
                            >
                              <IconPlaceholder
                                lucide='BanIcon'
                                tabler='IconBan'
                                hugeicons='Cancel01Icon'
                                phosphor='ProhibitIcon'
                                remixicon='RiProhibitedLine'
                                className='size-4'
                              />
                              <span>Mark sold out</span>
                            </DropdownMenuItem>
                          )}
                          {status !== 'finished' && (
                            <DropdownMenuItem
                              variant='destructive'
                              onClick={() => {
                                cancelShow(new Set([showtime.id]))
                                toast.info(`${movie?.title ?? showtime.id} cancelled`)
                              }}
                            >
                              <IconPlaceholder
                                lucide='CircleXIcon'
                                tabler='IconCircleX'
                                hugeicons='Cancel01Icon'
                                phosphor='XCircleIcon'
                                remixicon='RiCloseCircleLine'
                                className='size-4'
                              />
                              <span>Cancel show</span>
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  )
                })
              )}
            </div>
          </div>

          <div className='flex items-center justify-between gap-3 border-t px-1 pt-3 max-sm:flex-col'>
            <div className='flex items-center gap-2'>
              <span className='text-muted-foreground text-sm whitespace-nowrap'>Rows per page</span>
              <Select
                items={PAGE_SIZE_ITEMS}
                value={String(table.getState().pagination.pageSize)}
                onValueChange={(value: string | null) => value && table.setPageSize(Number(value))}
              >
                <SelectTrigger className='w-18'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false} className='min-w-18'>
                  <SelectGroup>
                    {PAGE_SIZE_ITEMS.map(item => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <div className='flex items-center gap-4 sm:gap-6'>
              <p className='text-muted-foreground text-sm whitespace-nowrap'>
                {rangeStart}-{rangeEnd} of {filteredShowtimes.length}
              </p>
              <div className='flex items-center gap-1.5'>
                <Button
                  variant='ghost'
                  size='icon-sm'
                  onClick={() => table.previousPage()}
                  disabled={!table.getCanPreviousPage()}
                  aria-label='Go to previous page'
                >
                  <IconPlaceholder
                    lucide='ChevronLeftIcon'
                    tabler='IconChevronLeft'
                    hugeicons='ArrowLeft01Icon'
                    phosphor='CaretLeftIcon'
                    remixicon='RiArrowLeftSLine'
                  />
                </Button>
                {showLeftEllipsis && <span className='text-muted-foreground px-1 text-sm'>...</span>}
                {pages.map(page => {
                  const isActive = page === table.getState().pagination.pageIndex + 1

                  return (
                    <Button
                      key={page}
                      size='icon-sm'
                      variant={isActive ? 'secondary' : 'ghost'}
                      onClick={() => table.setPageIndex(page - 1)}
                      aria-current={isActive ? 'page' : undefined}
                    >
                      {page}
                    </Button>
                  )
                })}
                {showRightEllipsis && <span className='text-muted-foreground px-1 text-sm'>...</span>}
                <Button
                  variant='ghost'
                  size='icon-sm'
                  onClick={() => table.nextPage()}
                  disabled={!table.getCanNextPage()}
                  aria-label='Go to next page'
                >
                  <IconPlaceholder
                    lucide='ChevronRightIcon'
                    tabler='IconChevronRight'
                    hugeicons='ArrowRight01Icon'
                    phosphor='CaretRightIcon'
                    remixicon='RiArrowRightSLine'
                  />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* The detail pane — a literal geometric seat map of the auditorium, not a proxy bar or
            percentage. This is the structural novelty: half the block reads as a datatable, half
            reads as a cinema. No outer border/background of its own — content sits directly in
            the column so a height mismatch with the master list never reads as a half-empty box.
            That same stretch (the grid row's default `align-items: stretch`) is what gives
            `xl:sticky` room to work: this column's box is already as tall as the master list, so
            the sticky content can travel within it and pin at `xl:top-4` as the list scrolls,
            releasing once the list's bottom comes into view. */}
        <div className='min-w-0 xl:sticky xl:top-4'>
          {!selectedShowtime || !selectedMovie ? (
            <p className='text-muted-foreground rounded-lg border py-10 text-center text-sm'>
              Select a showtime to see its seat map.
            </p>
          ) : (
            <div className='flex flex-col gap-4'>
              <div>
                <p className='text-sm font-semibold'>{selectedMovie.title}</p>
                <div className='text-muted-foreground mt-1 flex flex-wrap items-center gap-1.5 text-xs'>
                  <span>{formatClock(selectedShowtime.startMinute)}</span>
                  <span>·</span>
                  <span>Screen {selectedShowtime.screen}</span>
                  <span>·</span>
                  <span>{formatDuration(selectedShowtime.runtimeMinutes)}</span>
                  <Badge variant='outline' className='h-4 px-1 text-[10px]'>
                    {selectedShowtime.format}
                  </Badge>
                  <Badge variant='outline' className='h-4 px-1 text-[10px]'>
                    {selectedMovie.ageRating}
                  </Badge>
                  <span className='flex items-center gap-0.5'>
                    <IconPlaceholder
                      lucide='StarIcon'
                      tabler='IconStar'
                      hugeicons='StarIcon'
                      phosphor='StarIcon'
                      remixicon='RiStarFill'
                      className='size-3'
                    />
                    {selectedMovie.rating}
                  </span>
                </div>
              </div>

              {/* A clipped trapezoid "screen" instead of a rounded pill — wide at the top edge,
                  narrowing toward the seats, with a soft glow underneath for a bit of depth. */}
              <div className='relative flex flex-col items-center pt-1 pb-2'>
                <div
                  className='h-2.5 w-4/5 bg-gradient-to-b from-slate-400 to-slate-600 shadow-[0_6px_14px_-4px_rgba(0,0,0,0.45)] dark:from-slate-500 dark:to-slate-800'
                  style={{ clipPath: 'polygon(0% 0%, 100% 0%, 88% 100%, 12% 100%)' }}
                />
                <div className='bg-primary/25 -mt-1 h-4 w-3/5 rounded-full blur-lg' />
                <span className='text-muted-foreground mt-1.5 text-[9px] font-semibold tracking-[0.35em]'>SCREEN</span>
              </div>

              {/* Real floor plan, not a solid card of seats: a side aisle flanks each wall, a center
                  aisle splits every row into a left/right block, and a cross-aisle strip separates
                  each section — all rendered as actual open (seatless) floor space, not a border
                  line, so the layout reads as somewhere a person could actually walk to their row.
                  Below `md` the seat grid's flexible columns (`minmax(0, 1fr)`) would otherwise keep
                  shrinking seats down to illegible dots on a narrow phone, so it gets a guaranteed
                  min-width and scrolls horizontally there instead — same fix as the master list,
                  scoped to under `md` only so `md:` and up keep the original flexible layout. */}
              <div className='max-md:overflow-x-auto'>
                <div className='flex items-stretch gap-2 max-md:min-w-[640px]'>
                  <span className='border-muted-foreground/30 w-3 shrink-0 border-r border-dashed' aria-hidden='true' />
                  <div className='flex min-w-0 flex-1 flex-col'>
                    {SECTIONS.map((section, sectionIndex) => {
                      const inventory = selectedShowtime.sections[section]
                      const pattern = seatPattern(selectedShowtime.id, section, inventory.cap, inventory.sold)
                      const seatsPerRow = SEATS_PER_ROW[section]
                      const half = seatsPerRow / 2
                      const rowCount = inventory.cap / seatsPerRow
                      const rowGroups = splitRows(rowCount, SECTION_ROW_AISLES[section] + 1)
                      const rowOffset = sectionRowOffsets[section]

                      const seatButton = (seatIndex: number) => {
                        const sold = pattern[seatIndex]
                        const booking = bookingForSeat(selectedShowtime, section, seatIndex, pattern)
                        const rowLabel = String.fromCharCode(65 + rowOffset + Math.floor(seatIndex / seatsPerRow))

                        // The row's own seat number (1…seatsPerRow), the same for every seat in that
                        // row regardless of sold/available — a real row-wise seat count, not a
                        // running tally of only the open ones.
                        const seatNumber = (seatIndex % seatsPerRow) + 1

                        return (
                          <Popover key={seatIndex}>
                            <PopoverTrigger
                              render={
                                <button
                                  type='button'
                                  aria-label={`Seat ${rowLabel}${seatNumber} in ${SECTION_LABELS[section]}, ${sold ? 'sold' : 'available'}`}
                                  className={cn(
                                    'aspect-square w-full rounded-sm transition-transform hover:scale-110',
                                    'flex items-center justify-center leading-none font-semibold',
                                    section === 'normal'
                                      ? 'text-[9px]'
                                      : section === 'recliner'
                                        ? 'text-[11px]'
                                        : 'text-[10px]',
                                    sold ? cn(SEAT_STATUS_CLASSES.sold, 'text-white') : SEAT_STATUS_CLASSES.available
                                  )}
                                >
                                  {seatNumber}
                                </button>
                              }
                            />
                            <PopoverContent className='w-56 p-3'>
                              <div className='mb-2 flex items-center justify-between gap-2'>
                                <p className='text-sm font-semibold'>
                                  {SECTION_LABELS[section]} · {rowLabel}
                                  {seatNumber}
                                </p>
                                <Badge
                                  variant='outline'
                                  className={cn(
                                    'h-5 px-1.5 text-[10px] font-medium',
                                    sold
                                      ? 'bg-muted-foreground/10 text-muted-foreground border-transparent'
                                      : 'border-transparent bg-emerald-600/15 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-400'
                                  )}
                                >
                                  {sold ? 'Sold' : 'Available'}
                                </Badge>
                              </div>
                              {booking ? (
                                <div className='flex flex-col gap-1'>
                                  <p className='text-sm font-medium'>{booking.customer}</p>
                                  <p className='text-muted-foreground text-xs'>
                                    {formatCurrency(booking.amount)} · {booking.paymentMethod}
                                  </p>
                                  <p className='text-muted-foreground font-mono text-[11px]'>
                                    Ref: TKT-{selectedShowtime.id}-{seatIndex + 1}
                                  </p>
                                </div>
                              ) : (
                                <div className='flex flex-col gap-1'>
                                  <p className='text-sm font-medium'>{formatCurrency(inventory.price)} / seat</p>
                                  <p className='text-muted-foreground text-xs'>Open for walk-up or online booking</p>
                                </div>
                              )}
                            </PopoverContent>
                          </Popover>
                        )
                      }

                      return (
                        <div key={section}>
                          {sectionIndex > 0 && (
                            <div className='my-2.5 flex items-center gap-2' aria-hidden='true'>
                              <span className='border-muted-foreground/30 h-px flex-1 border-t border-dashed' />
                              <span className='text-muted-foreground/50 text-[8px] font-semibold tracking-[0.25em] uppercase'>
                                Aisle
                              </span>
                              <span className='border-muted-foreground/30 h-px flex-1 border-t border-dashed' />
                            </div>
                          )}
                          <div className='mb-1.5 flex items-center justify-between'>
                            <span className='text-muted-foreground text-[10px] font-semibold tracking-wide uppercase'>
                              {SECTION_LABELS[section]}
                            </span>
                            <span className='text-muted-foreground text-[10px] tabular-nums'>
                              {inventory.sold}/{inventory.cap} · {formatCurrency(inventory.price)}/seat
                            </span>
                          </div>
                          <div className='flex flex-col gap-1'>
                            {rowGroups.map((group, groupIndex) => (
                              <div key={groupIndex} className='contents'>
                                {groupIndex > 0 && (
                                  <span
                                    className='border-muted-foreground/30 my-2 h-0 border-t border-dashed'
                                    aria-hidden='true'
                                  />
                                )}
                                {group.map(rowIndex => (
                                  <div key={rowIndex} className='flex items-center gap-2'>
                                    <div
                                      className='grid flex-1 gap-1'
                                      style={{ gridTemplateColumns: `repeat(${half}, minmax(0, 1fr))` }}
                                    >
                                      {Array.from({ length: half }, (_, column) =>
                                        seatButton(rowIndex * seatsPerRow + column)
                                      )}
                                    </div>
                                    <span className='border-muted-foreground/30 h-5 w-3 shrink-0 border-x border-dashed' />
                                    <div
                                      className='grid flex-1 gap-1'
                                      style={{ gridTemplateColumns: `repeat(${half}, minmax(0, 1fr))` }}
                                    >
                                      {Array.from({ length: half }, (_, column) =>
                                        seatButton(rowIndex * seatsPerRow + half + column)
                                      )}
                                    </div>
                                    {/* Row letter on the right — the same letter used in each seat's
                                      "A1"-style label/aria-label — so rows are distinguishable at a
                                      glance without hovering every seat. */}
                                    <span className='text-muted-foreground w-4 shrink-0 text-center text-[10px] font-semibold'>
                                      {String.fromCharCode(65 + rowOffset + rowIndex)}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            ))}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                  <span className='border-muted-foreground/30 w-3 shrink-0 border-l border-dashed' aria-hidden='true' />
                </div>
              </div>

              <div className='text-muted-foreground flex items-center gap-3 text-[11px]'>
                <span className='flex items-center gap-1'>
                  <span className={cn('size-2.5 rounded-sm', SEAT_STATUS_CLASSES.sold)} /> Sold
                </span>
                <span className='flex items-center gap-1'>
                  <span className={cn('size-2.5 rounded-sm', SEAT_STATUS_CLASSES.available)} /> Available
                </span>
              </div>

              <div className='grid grid-cols-3 gap-2 rounded-md border p-3 text-center text-sm sm:grid-cols-5'>
                <div>
                  <p className='font-semibold'>{Math.round(occupancyOf(selectedShowtime) * 100)}%</p>
                  <p className='text-muted-foreground text-[10px]'>Full</p>
                </div>
                <div>
                  <p className='font-semibold tabular-nums'>{formatCurrency(revenueOf(selectedShowtime))}</p>
                  <p className='text-muted-foreground text-[10px]'>Box office</p>
                </div>
                <div>
                  <p className='font-semibold tabular-nums'>
                    {formatCurrency(
                      totalSold(selectedShowtime) > 0 ? revenueOf(selectedShowtime) / totalSold(selectedShowtime) : 0
                    )}
                  </p>
                  <p className='text-muted-foreground text-[10px]'>Avg ticket</p>
                </div>
                <div>
                  <p className='font-semibold tabular-nums'>
                    {totalCap(selectedShowtime) - totalSold(selectedShowtime)}
                  </p>
                  <p className='text-muted-foreground text-[10px]'>Seats left</p>
                </div>
                <div>
                  <p className='font-semibold tabular-nums'>{totalCap(selectedShowtime)}</p>
                  <p className='text-muted-foreground text-[10px]'>Capacity</p>
                </div>
              </div>

              <div className='flex flex-wrap items-stretch gap-2'>
                <Popover>
                  <PopoverTrigger
                    render={
                      <Button variant='outline' size='sm' className='min-w-[45%] flex-1 gap-1.5'>
                        <IconPlaceholder
                          lucide='ReceiptIcon'
                          tabler='IconReceipt'
                          hugeicons='ReceiptTextIcon'
                          phosphor='ReceiptIcon'
                          remixicon='RiReceiptLine'
                          className='size-3.5'
                        />
                        Recent bookings
                      </Button>
                    }
                  />
                  <PopoverContent className='w-72 p-3'>
                    <p className='text-muted-foreground mb-1.5 text-xs font-medium tracking-wide uppercase'>
                      Recent bookings
                    </p>
                    <div className='divide-y'>
                      {selectedShowtime.bookings.map((booking, index) => (
                        <div key={index} className='flex items-center justify-between py-1.5 text-sm'>
                          <span className='truncate'>
                            {booking.customer} · {booking.seats} seat{booking.seats === 1 ? '' : 's'}
                          </span>
                          <span className='text-muted-foreground flex shrink-0 items-center gap-1 tabular-nums'>
                            {formatCurrency(booking.amount)}
                            <IconPlaceholder
                              lucide='CreditCardIcon'
                              tabler='IconCreditCard'
                              hugeicons='CreditCardIcon'
                              phosphor='CreditCardIcon'
                              remixicon='RiBankCardLine'
                              className='size-3'
                            />
                          </span>
                        </div>
                      ))}
                    </div>
                  </PopoverContent>
                </Popover>
                {statusOf(selectedShowtime, false) !== 'finished' &&
                  statusOf(selectedShowtime, false) !== 'sold-out' && (
                    <Button
                      variant='outline'
                      size='sm'
                      className='min-w-[45%] flex-1 gap-1.5'
                      onClick={() => setSimulatorOpen(previous => !previous)}
                    >
                      <IconPlaceholder
                        lucide='DollarSignIcon'
                        tabler='IconCurrencyDollar'
                        hugeicons='DollarCircleIcon'
                        phosphor='CurrencyDollarIcon'
                        remixicon='RiMoneyDollarCircleLine'
                        className='size-3.5'
                      />
                      Adjust pricing
                    </Button>
                  )}
                {statusOf(selectedShowtime, false) !== 'finished' &&
                  statusOf(selectedShowtime, false) !== 'sold-out' && (
                    <Button
                      size='sm'
                      variant='outline'
                      className='min-w-[45%] flex-1'
                      onClick={() => {
                        markSoldOut(new Set([selectedShowtime.id]))
                        toast.success(`${selectedMovie.title} marked sold out`)
                      }}
                    >
                      Mark sold out
                    </Button>
                  )}
                {statusOf(selectedShowtime, false) !== 'finished' && (
                  <Button
                    size='sm'
                    variant='outline'
                    className='min-w-[45%] flex-1'
                    onClick={() => {
                      cancelShow(new Set([selectedShowtime.id]))
                      toast.info(`${selectedMovie.title} cancelled`)
                    }}
                  >
                    Cancel show
                  </Button>
                )}
              </div>

              {simulatorOpen && (
                <div className='flex flex-col gap-3 rounded-lg border p-3'>
                  <div className='flex items-center justify-between'>
                    <p className='text-sm font-medium'>Dynamic Pricing Simulator</p>
                    <div className='flex items-center gap-2'>
                      <Button
                        variant='outline'
                        size='sm'
                        onClick={() => {
                          setPricePct(0)
                          setSimulatorOpen(false)
                        }}
                      >
                        Discard
                      </Button>
                      <Button
                        size='sm'
                        onClick={() => {
                          toast.success(`Scenario noted: ${pricePct > 0 ? '+' : ''}${pricePct}% surge modeled`)
                          setSimulatorOpen(false)
                          setPricePct(0)
                        }}
                        disabled={pricePct === 0}
                      >
                        Apply
                      </Button>
                    </div>
                  </div>
                  <div className='flex items-center gap-3'>
                    <span className='text-muted-foreground text-xs whitespace-nowrap'>Surge price</span>
                    <Slider
                      value={[pricePct]}
                      onValueChange={nextValue => setPricePct(Array.isArray(nextValue) ? nextValue[0] : nextValue)}
                      min={-20}
                      max={30}
                      step={5}
                      className='max-w-40'
                    />
                    <span className='w-12 text-sm font-medium tabular-nums'>
                      {pricePct > 0 ? '+' : ''}
                      {pricePct}%
                    </span>
                  </div>
                  {(() => {
                    const projected = projectedForShowtime(selectedShowtime, pricePct)

                    return (
                      <div className='rounded-md border p-2.5 text-sm'>
                        <p>
                          Box office: {formatCurrency(revenueOf(selectedShowtime))} →{' '}
                          <span className='font-semibold'>{formatCurrency(projected.projectedRevenue)}</span>
                        </p>
                        <p className='text-muted-foreground'>
                          Occupancy: {Math.round(occupancyOf(selectedShowtime) * 100)}% →{' '}
                          {Math.round(projected.projectedOccupancy * 100)}%
                        </p>
                      </div>
                    )
                  })()}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className='sm:max-w-md'>
          <DialogHeader>
            <DialogTitle>{formMode === 'add' ? 'Add showtime' : 'Edit showtime'}</DialogTitle>
          </DialogHeader>
          <div className='flex flex-col gap-4'>
            <div className='flex flex-col gap-1.5'>
              <Label htmlFor='form-movie'>Movie</Label>
              <Select
                items={movies.map(movie => ({ label: movie.title, value: movie.id }))}
                value={formMovieId}
                onValueChange={value => {
                  if (!value) return
                  setFormMovieId(value)

                  const movie = movieById.get(value)

                  if (movie && !movie.formats.includes(formFormat)) setFormFormat(movie.formats[0])
                }}
              >
                <SelectTrigger id='form-movie' className='w-full'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  <SelectGroup>
                    {movies.map(movie => (
                      <SelectItem key={movie.id} value={movie.id}>
                        {movie.title}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <div className='grid grid-cols-2 gap-3'>
              <div className='flex flex-col gap-1.5'>
                <Label htmlFor='form-screen'>Screen</Label>
                <Select
                  items={[1, 2, 3, 4, 5].map(screen => ({ label: `Screen ${screen}`, value: String(screen) }))}
                  value={String(formScreen)}
                  onValueChange={value => value && setFormScreen(Number(value))}
                >
                  <SelectTrigger id='form-screen' className='w-full'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent alignItemWithTrigger={false}>
                    <SelectGroup>
                      {[1, 2, 3, 4, 5].map(screen => (
                        <SelectItem key={screen} value={String(screen)}>
                          Screen {screen}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
              <div className='flex flex-col gap-1.5'>
                <Label htmlFor='form-format'>Format</Label>
                <Select
                  items={(movieById.get(formMovieId)?.formats ?? FORMAT_ITEMS.map(item => item.value as Format)).map(
                    format => ({ label: format, value: format })
                  )}
                  value={formFormat}
                  onValueChange={value => value && setFormFormat(value as Format)}
                >
                  <SelectTrigger id='form-format' className='w-full'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent alignItemWithTrigger={false}>
                    <SelectGroup>
                      {(movieById.get(formMovieId)?.formats ?? FORMAT_ITEMS.map(item => item.value as Format)).map(
                        format => (
                          <SelectItem key={format} value={format}>
                            {format}
                          </SelectItem>
                        )
                      )}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className='grid grid-cols-2 gap-3'>
              <div className='flex flex-col gap-1.5'>
                <Label>Start time</Label>
                <ShowtimeTimePicker value={formTime} onChange={setFormTime} />
              </div>
              <div className='flex flex-col gap-1.5'>
                <Label htmlFor='form-runtime'>Runtime (minutes)</Label>
                <Input
                  id='form-runtime'
                  type='number'
                  min={60}
                  max={240}
                  value={formRuntime}
                  onChange={event => setFormRuntime(Number(event.target.value) || 0)}
                />
              </div>
            </div>

            <div className='flex flex-col gap-1.5'>
              <Label>Ticket price per seat</Label>
              <div className='grid grid-cols-1 gap-3 sm:grid-cols-3'>
                <div className='flex flex-col gap-1'>
                  <span className='text-muted-foreground text-xs'>Recliner</span>
                  <Input
                    type='number'
                    min={0}
                    value={formRecliner}
                    onChange={event => setFormRecliner(Number(event.target.value) || 0)}
                  />
                </div>
                <div className='flex flex-col gap-1'>
                  <span className='text-muted-foreground text-xs'>Premium</span>
                  <Input
                    type='number'
                    min={0}
                    value={formPremium}
                    onChange={event => setFormPremium(Number(event.target.value) || 0)}
                  />
                </div>
                <div className='flex flex-col gap-1'>
                  <span className='text-muted-foreground text-xs'>Normal</span>
                  <Input
                    type='number'
                    min={0}
                    value={formNormal}
                    onChange={event => setFormNormal(Number(event.target.value) || 0)}
                  />
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant='outline' onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button onClick={submitForm} disabled={!formMovieId}>
              {formMode === 'add' ? 'Add showtime' : 'Save changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default CinemaBookingConsole
