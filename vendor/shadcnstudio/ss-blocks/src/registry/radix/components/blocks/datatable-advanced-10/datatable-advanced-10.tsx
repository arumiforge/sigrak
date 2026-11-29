'use client'

import { Fragment, cloneElement, useId, useMemo, useState } from 'react'

import type { Column, ColumnDef, SortingState, VisibilityState } from '@tanstack/react-table'
import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable
} from '@tanstack/react-table'
import { toast } from 'sonner'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@/components/ui/alert-dialog'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger
} from '@/components/ui/sheet'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useIsMobile } from '@/hooks/use-mobile'
import { cn } from '@/lib/utils'

// Domain types ----------------------------------------------------------------

export type Section = 'patio' | 'bar' | 'dining' | 'private'
export type Floor = 'floor-1' | 'floor-2' | 'floor-3'
export type ReservationStatus = 'confirmed' | 'seated' | 'waitlisted' | 'completed' | 'no-show' | 'cancelled'
export type SpecialRequest = 'allergy' | 'birthday' | 'high-chair' | 'vip'

export type DiningTable = {
  id: string
  label: string
  capacity: number
  section: Section
  floor: Floor
}

export type Reservation = {
  id: string
  guestName: string
  guestAvatar?: string
  partySize: number
  time: string
  phone: string
  status: ReservationStatus
  assignedTableIds: string[]
  section: Section
  serverId: string
  seatedAt?: string
  turnTimeMinutes: number
  specialRequest?: SpecialRequest
  seatPreference?: string
  depositAmount?: number
  isWalkIn?: boolean
}

export type Server = { id: string; name: string }

type RestaurantReservationConsoleProps = {
  reservations: Reservation[]
  tables: DiningTable[]
  servers: Server[]
}

type PendingAction =
  | { type: 'swap'; reservationId: string; tableId: string }
  | { type: 'merge'; reservationId: string; tableAId: string; tableBId: string }

// Meta -----------------------------------------------------------------------

const TURN_TIME_TARGET = 90

// A fixed "now" keeps every derived countdown/elapsed value reproducible across renders, the
// same convention used elsewhere in this block family.
const NOW_MINUTES = 19 * 60 + 3
const NOW_LABEL = 'Wed, Nov 4 · 7:03 PM'

const FLOORS: Floor[] = ['floor-1', 'floor-2', 'floor-3']

const FLOOR_META: Record<Floor, { label: string }> = {
  'floor-1': { label: 'Floor 01' },
  'floor-2': { label: 'Floor 02' },
  'floor-3': { label: 'Floor 03' }
}

const SECTION_META: Record<Section, { label: string; description: string }> = {
  patio: { label: 'Patio', description: 'Open-air outdoor seating' },
  bar: { label: 'Bar', description: 'Bar-height seating by the counter' },
  dining: { label: 'Dining Room', description: 'Main indoor dining floor' },
  private: { label: 'Private Room', description: 'Enclosed room for parties & events' }
}

const SectionIcon = ({ section, className }: { section: Section; className?: string }) => {
  switch (section) {
    case 'patio':
      return (
        <IconPlaceholder
          lucide='LeafIcon'
          tabler='IconLeaf'
          hugeicons='LeafIcon'
          phosphor='LeafIcon'
          remixicon='RiLeafLine'
          className={className}
        />
      )
    case 'bar':
      return (
        <IconPlaceholder
          lucide='GlassWaterIcon'
          tabler='IconGlassCocktail'
          hugeicons='GlassWater'
          phosphor='MartiniIcon'
          remixicon='RiCupLine'
          className={className}
        />
      )
    case 'dining':
      return (
        <IconPlaceholder
          lucide='UtensilsIcon'
          tabler='IconToolsKitchen2'
          hugeicons='RestaurantIcon'
          phosphor='ForkKnifeIcon'
          remixicon='RiRestaurantLine'
          className={className}
        />
      )
    case 'private':
      return (
        <IconPlaceholder
          lucide='LockIcon'
          tabler='IconLock'
          hugeicons='LockIcon'
          phosphor='LockIcon'
          remixicon='RiLockLine'
          className={className}
        />
      )
  }
}

const RESERVATION_STATUS_META: Record<ReservationStatus, { label: string; dotClass: string; textClass: string }> = {
  confirmed: { label: 'Confirmed', dotClass: 'bg-primary', textClass: 'text-primary' },
  seated: {
    label: 'Seated',
    dotClass: 'bg-green-600 dark:bg-green-400',
    textClass: 'text-green-600 dark:text-green-400'
  },
  waitlisted: {
    label: 'Waitlisted',
    dotClass: 'bg-amber-600 dark:bg-amber-400',
    textClass: 'text-amber-600 dark:text-amber-400'
  },

  // Completed dims the same green as Seated — it's the same "dined" outcome, just in the past.
  // Cancelled dims the same red as No-show — a negative outcome, but a closed one rather than a
  // live problem, so it reads lighter than the destructive-at-full-intensity No-show badge.
  completed: {
    label: 'Completed',
    dotClass: 'bg-green-600/60 dark:bg-green-400/60',
    textClass: 'text-green-600/80 dark:text-green-400/80'
  },
  'no-show': { label: 'No-show', dotClass: 'bg-destructive', textClass: 'text-destructive' },
  cancelled: { label: 'Cancelled', dotClass: 'bg-destructive/50', textClass: 'text-destructive/70' }
}

const REQUEST_META: Record<
  SpecialRequest,
  { label: string; lucide: string; tabler: string; hugeicons: string; phosphor: string; remixicon: string }
> = {
  allergy: {
    label: 'Allergy',
    lucide: 'TriangleAlertIcon',
    tabler: 'IconAlertTriangle',
    hugeicons: 'Alert02Icon',
    phosphor: 'WarningIcon',
    remixicon: 'RiAlertLine'
  },
  birthday: {
    label: 'Birthday',
    lucide: 'GiftIcon',
    tabler: 'IconGift',
    hugeicons: 'GiftIcon',
    phosphor: 'GiftIcon',
    remixicon: 'RiGiftLine'
  },
  'high-chair': {
    label: 'High chair',
    lucide: 'BabyIcon',
    tabler: 'IconBabyCarriage',
    hugeicons: 'BabyIcon',
    phosphor: 'BabyIcon',
    remixicon: 'RiParentLine'
  },
  vip: {
    label: 'VIP',
    lucide: 'CrownIcon',
    tabler: 'IconCrown',
    hugeicons: 'CrownIcon',
    phosphor: 'CrownIcon',
    remixicon: 'RiVipCrownLine'
  }
}

const TABLE_TILE_META: Record<
  'available' | 'reserved' | 'occupied',
  { label: string; description: string; dot: string; ring: string; face: string }
> = {
  available: {
    label: 'Available',
    description: 'Open and ready to seat',
    dot: 'bg-green-600 dark:bg-green-400',
    ring: 'ring-green-600/40 dark:ring-green-400/40',
    face: 'bg-green-600/10 dark:bg-green-400/10'
  },

  // Amber reuses the same "pending/not-yet-here" accent as the Waitlisted status badge
  // elsewhere in this block, instead of introducing a new one-off hue.
  reserved: {
    label: 'Reserved',
    description: 'Holding an upcoming or waitlisted party — marked with an "R" badge',
    dot: 'bg-amber-600 dark:bg-amber-400',
    ring: 'ring-amber-600/40 dark:ring-amber-400/40',
    face: 'bg-amber-600/10 dark:bg-amber-400/10'
  },
  occupied: {
    label: 'Occupied',
    description: 'Guests currently seated and dining',
    dot: 'bg-primary/70',
    ring: 'ring-primary/40',
    face: 'bg-primary/5'
  }
}

const COLUMN_GROUPS = [
  {
    label: 'Guest Details',
    icon: (
      <IconPlaceholder
        lucide='UserIcon'
        tabler='IconUser'
        hugeicons='UserIcon'
        phosphor='UserIcon'
        remixicon='RiUserLine'
        className='size-4'
      />
    ),
    columnIds: ['guestName', 'phone', 'notes']
  },
  {
    label: 'Reservation Details',
    icon: (
      <IconPlaceholder
        lucide='CalendarIcon'
        tabler='IconCalendar'
        hugeicons='Calendar03Icon'
        phosphor='CalendarIcon'
        remixicon='RiCalendarLine'
        className='size-4'
      />
    ),
    columnIds: ['partySize', 'time', 'status', 'tables', 'section', 'server', 'deposit']
  }
]

const COLUMN_LABELS: Record<string, string> = {
  guestName: 'Guest',
  partySize: 'Party',
  time: 'Time',
  status: 'Status',
  tables: 'Table(s)',
  section: 'Section',
  server: 'Server',
  notes: 'Notes',
  phone: 'Phone',
  deposit: 'Deposit'
}

const DEFAULT_COLUMN_VISIBILITY: VisibilityState = {
  section: false,
  server: false,
  notes: false,
  phone: false,
  deposit: false
}

// Filter rule builder ----------------------------------------------------------
// Mirrors datatable-advanced-01's field-driven filter mechanism: pick a field from a dropdown to
// append a chip, each chip carries its own operator + value, all rules AND together.

type FilterFieldType = 'text' | 'number' | 'select'

type FilterFieldConfig = {
  id: 'guestName' | 'status' | 'section' | 'partySize'
  label: string
  type: FilterFieldType
  options?: { label: string; value: string }[]
  icon: React.ReactElement<{ className?: string }>
}

type FilterRule = { id: string; fieldId: FilterFieldConfig['id']; operator: string; value: string }

const TEXT_OPERATORS = [{ value: 'contains', label: 'Contains' }]

const NUMBER_OPERATORS = [
  { value: 'greaterThan', label: 'Greater than' },
  { value: 'lessThan', label: 'Less than' },
  { value: 'equals', label: 'Equals' }
]

const SELECT_OPERATORS = [
  { value: 'is', label: 'Is' },
  { value: 'isNot', label: 'Is not' }
]

const OPERATORS_BY_TYPE: Record<FilterFieldType, { value: string; label: string }[]> = {
  text: TEXT_OPERATORS,
  number: NUMBER_OPERATORS,
  select: SELECT_OPERATORS
}

const DEFAULT_OPERATOR: Record<FilterFieldType, string> = { text: 'contains', number: 'greaterThan', select: 'is' }

const NEGATE_OPERATOR: Record<string, string> = {
  is: 'isNot',
  isNot: 'is',
  greaterThan: 'lessThan',
  lessThan: 'greaterThan'
}

const matchesFilterRules = (reservation: Reservation, rules: FilterRule[]) => {
  for (const rule of rules) {
    if (!rule.value.trim()) continue

    if (rule.fieldId === 'guestName') {
      if (!rule.value) continue
      const hit = reservation.guestName.toLowerCase().includes(rule.value.toLowerCase())

      if (!hit) return false
    } else if (rule.fieldId === 'status') {
      if (!rule.value) continue
      const match = reservation.status === rule.value

      if (rule.operator === 'is' ? !match : match) return false
    } else if (rule.fieldId === 'section') {
      if (!rule.value) continue
      const match = reservation.section === rule.value

      if (rule.operator === 'is' ? !match : match) return false
    } else if (rule.fieldId === 'partySize') {
      const value = Number(rule.value)

      if (Number.isNaN(value)) continue
      if (rule.operator === 'greaterThan' && !(reservation.partySize > value)) return false
      if (rule.operator === 'lessThan' && !(reservation.partySize < value)) return false
      if (rule.operator === 'equals' && !(reservation.partySize === value)) return false
    }
  }

  return true
}

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0
})

const initials = (name: string) =>
  name
    .split(' ')
    .map(part => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

// Time helpers ------------------------------------------------------------------

const parseTimeToMinutes = (time: string) => {
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(time.trim())

  if (!match) return 0
  let hour = Number(match[1]) % 12
  const minute = Number(match[2])

  if (/pm/i.test(match[3])) hour += 12

  return hour * 60 + minute
}

const formatMinutesAsClock = (minutes: number) => {
  const wrapped = ((minutes % 1440) + 1440) % 1440
  const hour24 = Math.floor(wrapped / 60)
  const mins = wrapped % 60
  const period = hour24 >= 12 ? 'PM' : 'AM'
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12

  return `${hour12}:${String(mins).padStart(2, '0')} ${period}`
}

// A table is only ever "occupied"/"reserved" because a live reservation claims it — never a
// separately stored flag that could drift out of sync with the reservation list.
const activeReservationForTable = (tableId: string, reservations: Reservation[]) =>
  reservations.find(
    r =>
      r.assignedTableIds.includes(tableId) &&
      (r.status === 'seated' || r.status === 'confirmed' || r.status === 'waitlisted')
  )

const tableLiveStatus = (tableId: string, reservations: Reservation[]): 'available' | 'reserved' | 'occupied' => {
  const r = activeReservationForTable(tableId, reservations)

  if (!r) return 'available'

  return r.status === 'seated' ? 'occupied' : 'reserved'
}

const statusSubtext = (r: Reservation): { text: string; destructive?: boolean } | null => {
  if (r.status === 'confirmed') {
    const diff = parseTimeToMinutes(r.time) - NOW_MINUTES

    return { text: diff <= 0 ? 'Arriving now' : `In ${diff} min` }
  }

  if (r.status === 'waitlisted') return { text: `Waiting ${r.turnTimeMinutes}m`, destructive: r.turnTimeMinutes > 20 }
  if (r.status === 'completed') return { text: `Dined ${r.turnTimeMinutes}m` }
  if (r.status === 'no-show') return { text: 'Table released' }
  if (r.status === 'cancelled') return { text: 'Cancelled by guest' }

  return null
}

type ActivityItem = { label: string; time: string; pending?: boolean }

// Derived entirely from the reservation's own fields — no separately authored activity log to
// keep in sync. Every candidate event is timestamped and then checked against "now": an event
// that hasn't actually happened yet is never shown as already-completed history (the one
// exception is "Expected arrival", which is deliberately the single forward-looking/pending entry).
const getActivity = (r: Reservation): ActivityItem[] => {
  const requestMinute = parseTimeToMinutes(r.time)
  const raw: { label: string; minute: number; time: string; alwaysShow?: boolean }[] = []

  if (r.isWalkIn) {
    raw.push({ label: 'Walked in', minute: requestMinute, time: r.time })
  } else {
    raw.push({ label: 'Booked online', minute: requestMinute - 180, time: formatMinutesAsClock(requestMinute - 180) })

    if (r.status !== 'cancelled') {
      raw.push({
        label: 'Confirmation sent by SMS',
        minute: requestMinute - 120,
        time: formatMinutesAsClock(requestMinute - 120)
      })
    }
  }

  if (r.status === 'waitlisted') raw.push({ label: 'Added to waitlist', minute: requestMinute, time: r.time })

  if (r.status === 'confirmed' || r.status === 'seated' || r.status === 'completed') {
    raw.push({ label: 'Reminder sent', minute: requestMinute - 30, time: formatMinutesAsClock(requestMinute - 30) })
  }

  if (r.status === 'confirmed') {
    raw.push({ label: 'Expected arrival', minute: requestMinute, time: r.time, alwaysShow: true })
  }

  if (r.status === 'seated' || r.status === 'completed') {
    const seatedMinute = parseTimeToMinutes(r.seatedAt ?? r.time)

    raw.push({ label: 'Guest seated', minute: seatedMinute, time: r.seatedAt ?? r.time })
  }

  if (r.status === 'completed') {
    const closedMinute = parseTimeToMinutes(r.seatedAt ?? r.time) + r.turnTimeMinutes

    raw.push({ label: 'Table closed', minute: closedMinute, time: formatMinutesAsClock(closedMinute) })
  }

  if (r.status === 'no-show') {
    raw.push({ label: 'Marked no-show', minute: requestMinute + 15, time: formatMinutesAsClock(requestMinute + 15) })
  }

  if (r.status === 'cancelled') {
    raw.push({ label: 'Cancelled', minute: requestMinute - 60, time: formatMinutesAsClock(requestMinute - 60) })
  }

  return raw
    .filter(item => item.alwaysShow || item.minute <= NOW_MINUTES)
    .sort((a, b) => a.minute - b.minute)
    .map(item => ({ label: item.label, time: item.time, pending: item.minute > NOW_MINUTES }))
}

// Small presentational pieces -------------------------------------------------

// Each header stat gets a visual matched to what kind of number it actually is, not one chart
// reused four times: a trend over the day (histogram), a share of a whole (split bar), a value
// against a real target (bullet bar), or a change versus a baseline (delta chip).

const formatHourShort = (hour: number) => {
  const period = hour >= 12 ? 'p' : 'a'
  const hour12 = hour % 12 === 0 ? 12 : hour % 12

  return `${hour12}${period}`
}

const StatHistogram = ({ values, hours }: { values: number[]; hours: number[] }) => {
  const max = Math.max(...values, 1)

  return (
    <div className='flex shrink-0 flex-col items-end gap-1.5'>
      <div className='flex h-11 w-24 items-end gap-1'>
        {values.map((value, i) => (
          <span
            key={i}
            className={cn('w-2 rounded-sm', i === values.length - 1 ? 'bg-primary' : 'bg-primary/30')}
            style={{ height: `${Math.max(Math.round((value / max) * 100), 12)}%` }}
          />
        ))}
      </div>
      {hours.length > 0 && (
        <p className='text-muted-foreground text-xs'>
          {formatHourShort(hours[0])}–{formatHourShort(hours[hours.length - 1])}
        </p>
      )}
    </div>
  )
}

const StatSplitBar = ({
  segments,
  leftLabel,
  rightLabel
}: {
  segments: { pct: number; className: string }[]
  leftLabel: string
  rightLabel: string
}) => (
  <div className='flex shrink-0 flex-col items-end gap-1.5'>
    <div className='bg-muted flex h-2 w-24 overflow-hidden rounded-full'>
      {segments.map((segment, i) => (
        <span
          key={i}
          className={cn('h-full first:rounded-l-full last:rounded-r-full', segment.className)}
          style={{ width: `${segment.pct}%` }}
        />
      ))}
    </div>
    <div className='flex w-24 items-center justify-between text-xs font-medium'>
      <span className='text-green-600 dark:text-green-400'>{leftLabel}</span>
      <span className='text-primary'>{rightLabel}</span>
    </div>
  </div>
)

const StatBulletBar = ({
  pct,
  targetPct,
  targetLabel,
  className
}: {
  pct: number
  targetPct: number
  targetLabel: string
  className: string
}) => (
  <div className='flex shrink-0 flex-col items-end gap-1.5'>
    <div className='bg-muted relative h-2 w-24 rounded-full'>
      <span
        className={cn('absolute inset-y-0 left-0 rounded-full', className)}
        style={{ width: `${Math.min(pct, 100)}%` }}
      />
      <span
        className='bg-foreground absolute -top-1 -bottom-1 w-0.5'
        style={{ left: `${Math.min(targetPct, 100)}%` }}
      />
    </div>
    <p className='text-muted-foreground text-xs'>Target {targetLabel}</p>
  </div>
)

const StatDeltaChip = ({ deltaPoints, baselineLabel }: { deltaPoints: number; baselineLabel: string }) => {
  const isWorse = deltaPoints > 0
  const isBetter = deltaPoints < 0

  return (
    <div
      className={cn(
        'flex shrink-0 flex-col items-end gap-1 text-sm font-medium',
        isWorse ? 'text-destructive' : isBetter ? 'text-green-600 dark:text-green-400' : 'text-muted-foreground'
      )}
    >
      <span className='flex items-center gap-1'>
        {isWorse ? (
          <IconPlaceholder
            lucide='ArrowUpIcon'
            tabler='IconArrowUp'
            hugeicons='ArrowUp01Icon'
            phosphor='ArrowUpIcon'
            remixicon='RiArrowUpLine'
            className='size-4'
          />
        ) : (
          <IconPlaceholder
            lucide='ArrowDownIcon'
            tabler='IconArrowDown'
            hugeicons='ArrowDown01Icon'
            phosphor='ArrowDownIcon'
            remixicon='RiArrowDownLine'
            className='size-4'
          />
        )}
        {Math.abs(deltaPoints)} pts
      </span>
      <span className='text-muted-foreground text-xs font-normal'>vs typical {baselineLabel}</span>
    </div>
  )
}

const StatCard = ({
  icon,
  label,
  value,
  hint,
  tone = 'default',
  onClick,
  active,
  visual
}: {
  icon: React.ReactElement<{ className?: string }>
  label: string
  value: string
  hint?: string
  tone?: 'default' | 'destructive'
  onClick?: () => void
  active?: boolean
  visual?: React.ReactNode
}) => (
  <button
    type='button'
    onClick={onClick}
    className={cn(
      'bg-background flex min-w-0 flex-1 items-center justify-between gap-4 rounded-lg border p-4 text-left shadow-xs transition-colors',
      onClick ? 'hover:border-primary/40 cursor-pointer' : 'cursor-default',
      active && 'border-primary ring-primary/30 ring-1'
    )}
  >
    <div className='flex min-w-0 flex-1 items-start gap-3'>
      <div className='bg-muted text-muted-foreground flex size-9 shrink-0 items-center justify-center rounded-md'>
        {icon}
      </div>
      <div className='min-w-0'>
        <p className='text-muted-foreground text-xs'>{label}</p>
        <p
          className={cn(
            'text-lg font-semibold tracking-tight tabular-nums',
            tone === 'destructive' && 'text-destructive'
          )}
        >
          {value}
        </p>
        {hint && <p className='text-muted-foreground truncate text-xs'>{hint}</p>}
      </div>
    </div>
    <div className='shrink-0'>{visual}</div>
  </button>
)

const PartyDots = ({ count }: { count: number }) => (
  <div className='flex max-w-16 flex-wrap gap-0.5'>
    {Array.from({ length: count }).map((_, i) => (
      <span key={i} className='bg-muted-foreground/50 size-1.5 rounded-full' />
    ))}
  </div>
)

// One bar-in-cell device reused with a different target/tone per status that has a real duration
// to compare against: live turn-time vs the target while seated, final dine time vs the same
// target once completed (muted, since it's history), wait time vs the wait threshold while
// waitlisted (amber, the same accent as the Waitlisted badge itself).
const SegmentMeter = ({
  minutes,
  target,
  tone
}: {
  minutes: number
  target: number
  tone: 'primary' | 'muted' | 'amber'
}) => {
  const segments = 6
  const filled = Math.min(Math.round((minutes / target) * segments), segments)
  const over = minutes > target

  const filledClass = over
    ? 'bg-destructive'
    : tone === 'muted'
      ? 'bg-green-600/60 dark:bg-green-400/60'
      : tone === 'amber'
        ? 'bg-amber-600 dark:bg-amber-400'
        : 'bg-primary'

  const textClass = over
    ? 'text-destructive'
    : tone === 'amber'
      ? 'text-amber-600 dark:text-amber-400'
      : tone === 'muted'
        ? 'text-green-600/80 dark:text-green-400/80'
        : 'text-muted-foreground'

  return (
    <div className='flex items-center gap-1.5'>
      <div className='flex gap-0.5'>
        {Array.from({ length: segments }).map((_, i) => (
          <span key={i} className={cn('h-2.5 w-1 rounded-full', i < filled ? filledClass : 'bg-muted')} />
        ))}
      </div>
      <span className={cn('text-xs tabular-nums', textClass)}>{minutes}m</span>
    </div>
  )
}

// A confirmed reservation's bar fills up as its arrival time approaches (within the next hour),
// mirroring the "arriving within the hour" KPI logic rather than inventing a new window.
const ArrivalCountdown = ({ diffMinutes }: { diffMinutes: number }) => {
  const windowMinutes = 60
  const clamped = Math.max(0, Math.min(diffMinutes, windowMinutes))
  const pct = Math.round(((windowMinutes - clamped) / windowMinutes) * 100)
  const arrivingNow = diffMinutes <= 0

  return (
    <div className='flex items-center gap-1.5'>
      <div className='bg-muted h-1.5 w-10 overflow-hidden rounded-full'>
        <span className='bg-primary block h-full rounded-full' style={{ width: `${pct}%` }} />
      </div>
      <span className='text-muted-foreground text-xs'>{arrivingNow ? 'Now' : `${diffMinutes}m`}</span>
    </div>
  )
}

const StatusCell = ({ reservation }: { reservation: Reservation }) => {
  const meta = RESERVATION_STATUS_META[reservation.status]
  const sub = statusSubtext(reservation)

  return (
    <div className='flex flex-col gap-1'>
      <span className={cn('flex items-center gap-1.5 text-sm font-medium', meta.textClass)}>
        <span className={cn('size-1.5 rounded-full', meta.dotClass)} />
        {meta.label}
      </span>

      {reservation.status === 'seated' && (
        <SegmentMeter minutes={reservation.turnTimeMinutes} target={TURN_TIME_TARGET} tone='primary' />
      )}

      {reservation.status === 'completed' && (
        <SegmentMeter minutes={reservation.turnTimeMinutes} target={TURN_TIME_TARGET} tone='muted' />
      )}

      {reservation.status === 'waitlisted' && (
        <SegmentMeter minutes={reservation.turnTimeMinutes} target={20} tone='amber' />
      )}

      {reservation.status === 'confirmed' && (
        <ArrivalCountdown diffMinutes={parseTimeToMinutes(reservation.time) - NOW_MINUTES} />
      )}

      {reservation.status === 'no-show' && sub && (
        <span className='text-destructive flex items-center gap-1 text-xs'>
          <IconPlaceholder
            lucide='BanIcon'
            tabler='IconBan'
            hugeicons='ShieldBanIcon'
            phosphor='ProhibitIcon'
            remixicon='RiProhibitedLine'
            className='size-3'
          />
          {sub.text}
        </span>
      )}

      {reservation.status === 'cancelled' && sub && (
        <span className='text-muted-foreground flex items-center gap-1 text-xs'>
          <IconPlaceholder
            lucide='XIcon'
            tabler='IconX'
            hugeicons='Cancel01Icon'
            phosphor='XIcon'
            remixicon='RiCloseLine'
            className='size-3'
          />
          {sub.text}
        </span>
      )}
    </div>
  )
}

const SortIcon = ({ column }: { column: Column<Reservation, unknown> }) => {
  const sorted = column.getIsSorted()

  if (sorted === 'asc')
    return (
      <IconPlaceholder
        lucide='ArrowUpIcon'
        tabler='IconArrowUp'
        hugeicons='ArrowUp01Icon'
        phosphor='ArrowUpIcon'
        remixicon='RiArrowUpLine'
        className='size-3.5'
      />
    )

  if (sorted === 'desc')
    return (
      <IconPlaceholder
        lucide='ArrowDownIcon'
        tabler='IconArrowDown'
        hugeicons='ArrowDown01Icon'
        phosphor='ArrowDownIcon'
        remixicon='RiArrowDownLine'
        className='size-3.5'
      />
    )

  return (
    <IconPlaceholder
      lucide='ChevronsUpDownIcon'
      tabler='IconSelector'
      hugeicons='ArrowUpDownIcon'
      phosphor='ArrowsDownUpIcon'
      remixicon='RiExpandUpDownLine'
      className='text-muted-foreground/60 size-3.5'
    />
  )
}

const sortableHeader =
  (label: string) =>
  ({ column }: { column: Column<Reservation, unknown> }) => (
    <button
      type='button'
      className='flex items-center gap-1'
      onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
    >
      {label}
      <SortIcon column={column} />
    </button>
  )

// Floor plan panel ----------------------------------------------------------------

// A table's physical footprint is a function of its capacity, not an arbitrary style choice — a
// 2-top reads as a small square with one chair on each side, a 12-top as a long table with chairs
// banked along both long edges, mirroring how a real floor plan legend distinguishes table types.
// Capped at a max footprint (box + both chair arms) that still fits one column of the floor
// grid even at 12 seats — a 10-top and 12-top share the same box/arm size and are told apart by
// their top/bottom chair count instead of growing wider, so no tile ever overflows its cell.
const SHAPE_BY_CAPACITY = (capacity: number) => {
  if (capacity <= 2) return { box: 'size-7', top: 1, bottom: 1, left: 0, right: 0 }
  if (capacity <= 4) return { box: 'size-9', top: 1, bottom: 1, left: 1, right: 1 }
  if (capacity <= 6) return { box: 'h-8 w-12', top: 2, bottom: 2, left: 1, right: 1 }
  if (capacity <= 8) return { box: 'h-8 w-14', top: 3, bottom: 3, left: 1, right: 1 }
  if (capacity <= 10) return { box: 'h-9 w-16', top: 3, bottom: 3, left: 2, right: 2 }

  return { box: 'h-9 w-16', top: 4, bottom: 4, left: 2, right: 2 }
}

const ChairRow = ({ count, vertical, dotClass }: { count: number; vertical?: boolean; dotClass: string }) =>
  count > 0 ? (
    <div className={cn('flex gap-1', vertical ? 'flex-col' : 'flex-row')}>
      {Array.from({ length: count }).map((_, i) => (
        <span key={i} className={cn(vertical ? 'h-3.5 w-2' : 'h-2 w-3.5', 'rounded-full', dotClass)} />
      ))}
    </div>
  ) : null

const TableChip = ({
  table,
  reservations,
  servers,
  onSelectReservation,
  highlighted
}: {
  table: DiningTable
  reservations: Reservation[]
  servers: Server[]
  onSelectReservation: (reservationId: string) => void
  highlighted?: boolean
}) => {
  const reservation = activeReservationForTable(table.id, reservations)
  const status = tableLiveStatus(table.id, reservations)
  const meta = TABLE_TILE_META[status]
  const server = reservation ? servers.find(s => s.id === reservation.serverId) : undefined
  const shape = SHAPE_BY_CAPACITY(table.capacity)

  const chip = (
    <div id={`floor-table-${table.id}`} className='flex scroll-mt-20 flex-col items-center gap-1'>
      <ChairRow count={shape.top} dotClass={meta.dot} />
      <div className='relative flex items-center gap-1'>
        <ChairRow count={shape.left} vertical dotClass={meta.dot} />
        <div
          className={cn(
            'flex items-center justify-center rounded-md transition-shadow',
            shape.box,
            meta.face,
            highlighted && 'ring-primary ring-2 ring-offset-2'
          )}
        />
        <ChairRow count={shape.right} vertical dotClass={meta.dot} />
        {status === 'reserved' && (
          <span className='absolute -top-2.5 -right-2.5 flex size-3.5 items-center justify-center rounded-full bg-amber-600 text-[8px] leading-none font-bold text-white dark:bg-amber-400 dark:text-black'>
            R
          </span>
        )}
      </div>
      <ChairRow count={shape.bottom} dotClass={meta.dot} />
      <div className='text-center'>
        <p className='text-xs leading-tight font-medium'>{table.label}</p>
        <p className='text-muted-foreground text-[10px] leading-tight'>Seats {table.capacity}</p>
      </div>
    </div>
  )

  return (
    <HoverCard>
      <HoverCardTrigger asChild>
        <button
          type='button'
          className={reservation ? 'cursor-pointer' : 'cursor-default'}
          onClick={reservation ? () => onSelectReservation(reservation.id) : undefined}
        >
          {chip}
        </button>
      </HoverCardTrigger>
      <HoverCardContent className='w-48 p-2.5' sideOffset={2}>
        {reservation ? (
          <>
            <p className='text-xs font-medium'>{reservation.guestName}</p>
            <p className='text-muted-foreground text-xs'>
              Party of {reservation.partySize} · {reservation.time}
            </p>
            {server && <p className='text-muted-foreground text-xs'>Server: {server.name}</p>}
            <p className='text-muted-foreground mt-1 text-[10px]'>Click the table to jump to this guest in the list</p>
          </>
        ) : (
          <>
            <p className='text-xs font-medium'>
              {table.label} · Seats {table.capacity}
            </p>
            <p className='text-muted-foreground text-xs'>{SECTION_META[table.section].label} · Available now</p>
          </>
        )}
      </HoverCardContent>
    </HoverCard>
  )
}

const FloorPlanPanel = ({
  tables,
  reservations,
  servers,
  onSelectReservation,
  openFloor,
  onOpenFloorChange,
  highlightedTableId
}: {
  tables: DiningTable[]
  reservations: Reservation[]
  servers: Server[]
  onSelectReservation: (reservationId: string) => void
  openFloor: Floor | null
  onOpenFloorChange: (floor: Floor | null) => void
  highlightedTableId: string | null
}) => {
  // Only one floor's table list is open at a time — a host comparing floors wants one focused
  // list, not both long zone breakdowns stacked and scrolling past each other. Lifted to the
  // parent so a row click elsewhere can also drive which floor is open.
  const toggleFloor = (floor: Floor) => onOpenFloorChange(openFloor === floor ? null : floor)

  return (
    <div className='flex w-full shrink-0 flex-col gap-3 @min-[900px]:sticky @min-[900px]:top-4 @min-[900px]:w-[360px]'>
      <div className='flex items-start justify-between gap-2'>
        <div>
          <h3 className='text-sm font-semibold'>Floor plan</h3>
          <p className='text-muted-foreground text-xs'>Live table status across all floors.</p>
        </div>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant='outline' size='icon' className='size-7' aria-label='What the colors mean'>
              <IconPlaceholder
                lucide='CircleHelpIcon'
                tabler='IconHelp'
                hugeicons='HelpCircleIcon'
                phosphor='QuestionIcon'
                remixicon='RiQuestionLine'
                className='size-4'
              />
            </Button>
          </PopoverTrigger>
          <PopoverContent collisionPadding={16} align='end' className='w-64 space-y-1'>
            <p className='text-muted-foreground text-xs font-medium'>What the colors mean</p>
            {(Object.keys(TABLE_TILE_META) as (keyof typeof TABLE_TILE_META)[]).map(key => (
              <div key={key} className='flex items-start gap-1.5 text-sm'>
                <span className={cn('mt-1.5 size-2 shrink-0 rounded-full', TABLE_TILE_META[key].dot)} />
                <p>
                  <span className='font-medium'>{TABLE_TILE_META[key].label}</span>{' '}
                  <span className='text-muted-foreground'>— {TABLE_TILE_META[key].description}</span>
                </p>
              </div>
            ))}
          </PopoverContent>
        </Popover>
      </div>

      <div className='divide-y rounded-lg border'>
        {FLOORS.map(floor => {
          const floorTables = tables.filter(t => t.floor === floor)
          const occupiedOrReserved = floorTables.filter(t => tableLiveStatus(t.id, reservations) !== 'available')
          const available = floorTables.length - occupiedOrReserved.length
          const pct = Math.round((occupiedOrReserved.length / Math.max(floorTables.length, 1)) * 100)
          const isOpen = openFloor === floor

          return (
            <Collapsible key={floor} open={isOpen} onOpenChange={() => toggleFloor(floor)}>
              <CollapsibleTrigger className='focus-visible:ring-ring/50 flex w-full items-center gap-3 p-3 text-left outline-none focus-visible:ring-[3px]'>
                <IconPlaceholder
                  lucide='ChevronDownIcon'
                  tabler='IconChevronDown'
                  hugeicons='ArrowDown01Icon'
                  phosphor='CaretDownIcon'
                  remixicon='RiArrowDownSLine'
                  className={cn('size-4 shrink-0 transition-transform', isOpen && 'rotate-180')}
                />
                <span className='text-sm font-medium whitespace-nowrap'>{FLOOR_META[floor].label}</span>
                <Badge variant='secondary' className='font-normal'>
                  {available}/{floorTables.length} available
                </Badge>
                <div className='bg-muted ml-auto h-1.5 w-24 overflow-hidden rounded-full'>
                  <span className='bg-primary block h-full rounded-full' style={{ width: `${pct}%` }} />
                </div>
              </CollapsibleTrigger>
              <CollapsibleContent className='overflow-hidden transition-[height] duration-300 ease-out data-[state=closed]:h-0 data-[state=open]:h-(--radix-collapsible-content-height)'>
                {/* All tables on the floor render together in one open grid, not grouped under
                    zone headers — the point is to read top-down like a real room laid out in
                    rows, not sorted into a filed list. */}
                <div className='bg-muted/30 mx-4 mb-4 grid grid-cols-3 place-items-center gap-x-2 gap-y-6 rounded-lg p-4'>
                  {floorTables.map(t => (
                    <TableChip
                      key={t.id}
                      table={t}
                      reservations={reservations}
                      servers={servers}
                      onSelectReservation={onSelectReservation}
                      highlighted={t.id === highlightedTableId}
                    />
                  ))}
                </div>
              </CollapsibleContent>
            </Collapsible>
          )
        })}
      </div>
    </div>
  )
}

// Booking details content ------------------------------------------------------

const BookingDetailsContent = ({
  reservation,
  tables,
  reservations,
  servers,
  onSeatNow,
  onMarkCompleted,
  onMessage,
  onEdit,
  onRequestSwap,
  onRequestMerge
}: {
  reservation: Reservation
  tables: DiningTable[]
  reservations: Reservation[]
  servers: Server[]
  onSeatNow: (id: string) => void
  onMarkCompleted: (id: string) => void
  onMessage: (name: string) => void
  onEdit: () => void
  onRequestSwap: (tableId: string) => void
  onRequestMerge: (tableAId: string, tableBId: string) => void
}) => {
  const server = servers.find(s => s.id === reservation.serverId)

  const suggestions = useMemo(() => {
    if (!['confirmed', 'seated', 'waitlisted'].includes(reservation.status)) return null

    const assigned = tables.filter(t => reservation.assignedTableIds.includes(t.id))
    const assignedCapacity = assigned.reduce((sum, t) => sum + t.capacity, 0)

    // Only a reservation with an actual seating problem — unassigned, or an assigned table that
    // doesn't actually fit the party — needs suggestions. A party already seated at (or holding)
    // a table that fits them has nothing to fix, so the section stays hidden rather than
    // offering pointless alternatives.
    const needsTable = assigned.length === 0 || assignedCapacity < reservation.partySize

    if (!needsTable) return null

    const openTables = tables.filter(
      t => !reservation.assignedTableIds.includes(t.id) && !activeReservationForTable(t.id, reservations)
    )

    const sameSection = openTables.filter(t => t.section === reservation.section)
    const otherSection = openTables.filter(t => t.section !== reservation.section)
    const singleFits = [...sameSection, ...otherSection].filter(t => t.capacity >= reservation.partySize)

    const alternatives: React.ReactNode[] = []

    singleFits.slice(0, 2).forEach(t => {
      alternatives.push(
        <SuggestionRow
          key={t.id}
          label={t.label}
          location={SECTION_META[t.section].label}
          subtext={`Seats ${t.capacity} · free now`}
          action={
            <Button size='sm' variant='outline' onClick={() => onRequestSwap(t.id)}>
              Swap
            </Button>
          }
        />
      )
    })

    // A merge is only ever offered when no single open table fits on its own — never as a filler
    // alongside a swap that already solves the problem by itself.
    if (singleFits.length === 0) {
      let mergePair: [DiningTable, DiningTable] | undefined

      for (let i = 0; i < sameSection.length && !mergePair; i++) {
        for (let j = i + 1; j < sameSection.length && !mergePair; j++) {
          if (sameSection[i].capacity + sameSection[j].capacity >= reservation.partySize) {
            mergePair = [sameSection[i], sameSection[j]]
          }
        }
      }

      if (mergePair) {
        alternatives.push(
          <SuggestionRow
            key={`${mergePair[0].id}-${mergePair[1].id}`}
            label={`${mergePair[0].label} ${mergePair[1].label}`}
            location={`${SECTION_META[mergePair[0].section].label} · merge two tables`}
            subtext={`Seats ${mergePair[0].capacity + mergePair[1].capacity} · free all evening`}
            action={
              <Button size='sm' variant='outline' onClick={() => onRequestMerge(mergePair![0].id, mergePair![1].id)}>
                Merge
              </Button>
            }
          />
        )
      }
    }

    return { assigned, alternatives }
  }, [reservation, tables, reservations, onRequestSwap, onRequestMerge])

  return (
    <div className='flex flex-col gap-4'>
      <div className='rounded-lg border p-3'>
        <div className='flex items-start justify-between gap-2'>
          <div className='flex items-center gap-2.5'>
            <Avatar className='size-9'>
              <AvatarImage src={reservation.guestAvatar} alt={reservation.guestName} />
              <AvatarFallback className='text-xs'>{initials(reservation.guestName)}</AvatarFallback>
            </Avatar>
            <div>
              <p className='text-sm font-medium'>{reservation.guestName}</p>
              <p className='text-muted-foreground flex items-center gap-1 text-xs'>
                {reservation.isWalkIn ? 'Walk-in' : 'Reservation'} · Party of {reservation.partySize}
                {reservation.specialRequest && (
                  <Badge variant='outline' className='h-4 px-1 text-[10px]'>
                    {REQUEST_META[reservation.specialRequest].label}
                  </Badge>
                )}
              </p>
            </div>
          </div>
          <div className='flex shrink-0 items-center gap-2'>
            <span
              className={cn(
                'flex items-center gap-1.5 text-xs font-medium',
                RESERVATION_STATUS_META[reservation.status].textClass
              )}
            >
              <span className={cn('size-1.5 rounded-full', RESERVATION_STATUS_META[reservation.status].dotClass)} />
              {RESERVATION_STATUS_META[reservation.status].label}
            </span>
            <Button
              size='icon'
              variant='ghost'
              className='size-6'
              aria-label='Edit reservation details'
              onClick={onEdit}
            >
              <IconPlaceholder
                lucide='PencilIcon'
                tabler='IconPencil'
                hugeicons='PencilEdit02Icon'
                phosphor='PencilSimpleIcon'
                remixicon='RiPencilLine'
                className='size-3.5'
              />
            </Button>
          </div>
        </div>

        <div className='mt-3 grid grid-cols-2 gap-3 border-t pt-3 text-xs'>
          <div>
            <p className='text-muted-foreground'>Time</p>
            <p className='font-medium'>
              {reservation.time} – {formatMinutesAsClock(parseTimeToMinutes(reservation.time) + TURN_TIME_TARGET)}
            </p>
          </div>
          <div>
            <p className='text-muted-foreground'>{reservation.status === 'seated' ? 'Seated' : 'Arrives'}</p>
            <p className='font-medium'>{statusSubtext(reservation)?.text ?? reservation.time}</p>
          </div>
          <div>
            <p className='text-muted-foreground'>Table</p>
            <p className='font-medium'>
              {reservation.assignedTableIds.length > 0
                ? `${reservation.assignedTableIds.map(id => tables.find(t => t.id === id)?.label ?? id).join(', ')} · ${SECTION_META[reservation.section].label}`
                : 'Not yet assigned'}
            </p>
          </div>
          <div>
            <p className='text-muted-foreground'>Notes</p>
            <p className='font-medium'>
              {[
                reservation.seatPreference,
                reservation.specialRequest && REQUEST_META[reservation.specialRequest].label
              ]
                .filter(Boolean)
                .join(' · ') || '—'}
            </p>
          </div>
        </div>

        {['confirmed', 'seated', 'waitlisted'].includes(reservation.status) && (
          <div className='mt-3 flex gap-2 border-t pt-3'>
            {reservation.status === 'seated' ? (
              <Button size='sm' className='flex-1' onClick={() => onMarkCompleted(reservation.id)}>
                Mark completed
              </Button>
            ) : (
              <Button
                size='sm'
                className='flex-1'
                disabled={reservation.assignedTableIds.length === 0}
                onClick={() => onSeatNow(reservation.id)}
              >
                Seat now
              </Button>
            )}
            <Button size='sm' variant='outline' className='flex-1' onClick={() => onMessage(reservation.guestName)}>
              Message
            </Button>
          </div>
        )}

        {server && <p className='text-muted-foreground mt-2 text-xs'>Server: {server.name}</p>}
      </div>

      {suggestions && (
        <div className='flex flex-col gap-2'>
          <div className='flex items-center justify-between'>
            <h4 className='text-sm font-semibold'>Suggested tables</h4>
            <span className='text-muted-foreground text-xs'>
              Party of {reservation.partySize} · {reservation.time}
            </span>
          </div>
          <div className='flex flex-col gap-1.5'>
            {suggestions.assigned.map(t => (
              <SuggestionRow
                key={t.id}
                label={t.label}
                location={SECTION_META[t.section].label}
                subtext={`Seats ${t.capacity} · free until ${formatMinutesAsClock(parseTimeToMinutes(reservation.time) + TURN_TIME_TARGET)}`}
                action={
                  <Badge variant='secondary' className='text-xs'>
                    Assigned
                  </Badge>
                }
              />
            ))}
            {suggestions.alternatives.length > 0 ? (
              suggestions.alternatives
            ) : suggestions.assigned.length === 0 ? (
              <p className='text-muted-foreground text-xs'>No open tables match this party size right now.</p>
            ) : null}
          </div>
        </div>
      )}

      <div className='flex flex-col gap-2'>
        <h4 className='text-sm font-semibold'>Activity</h4>
        <ul className='flex flex-col gap-2.5'>
          {getActivity(reservation).map((item, i) => (
            <li key={i} className='flex items-start justify-between gap-2 text-xs'>
              <span className='flex items-center gap-2'>
                <span
                  className={cn(
                    'size-1.5 rounded-full',
                    item.pending ? 'border-muted-foreground border' : 'bg-foreground'
                  )}
                />
                {item.label}
              </span>
              <span className='text-muted-foreground shrink-0'>{item.time}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

const SuggestionRow = ({
  label,
  location,
  subtext,
  action
}: {
  label: string
  location: string
  subtext: string
  action: React.ReactNode
}) => (
  <div className='flex items-center justify-between gap-2 rounded-lg border p-2.5'>
    <div className='min-w-0'>
      <p className='truncate text-xs font-medium'>
        {label} <span className='text-muted-foreground font-normal'>· {location}</span>
      </p>
      <p className='text-muted-foreground text-xs'>{subtext}</p>
    </div>
    {action}
  </div>
)

// Export helpers ---------------------------------------------------------------

const escapeHtml = (value: string | number) =>
  String(value).replace(
    /[&<>"']/g,
    char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!
  )

const buildPrintHtml = (title: string, rows: (string | number)[][]) => {
  const [headers, ...body] = rows
  const headHtml = headers.map(header => `<th>${escapeHtml(header)}</th>`).join('')
  const bodyHtml = body.map(row => `<tr>${row.map(value => `<td>${escapeHtml(value)}</td>`).join('')}</tr>`).join('')

  return `<!doctype html>
<html>
  <head>
    <meta charset='utf-8' />
    <title>${escapeHtml(title)}</title>
    <style>
      body { font-family: ui-sans-serif, system-ui, sans-serif; padding: 24px; color: #111; }
      h1 { font-size: 18px; margin-bottom: 4px; }
      p { color: #666; margin-top: 0; margin-bottom: 16px; font-size: 12px; }
      table { width: 100%; border-collapse: collapse; font-size: 11px; }
      th, td { border: 1px solid #e5e5e5; padding: 6px 8px; text-align: left; }
      th { background: #f5f5f5; }
    </style>
  </head>
  <body>
    <h1>${escapeHtml(title)}</h1>
    <p>${body.length} rows</p>
    <table>
      <thead><tr>${headHtml}</tr></thead>
      <tbody>${bodyHtml}</tbody>
    </table>
  </body>
</html>`
}

const printHtml = (html: string) => {
  const iframe = document.createElement('iframe')

  iframe.style.position = 'fixed'
  iframe.style.right = '0'
  iframe.style.bottom = '0'
  iframe.style.width = '0'
  iframe.style.height = '0'
  iframe.style.border = '0'
  document.body.appendChild(iframe)

  iframe.onload = () => {
    iframe.contentWindow?.print()
    setTimeout(() => document.body.removeChild(iframe), 1000)
  }

  iframe.srcdoc = html
}

const downloadFile = (content: string, filename: string, type: string) => {
  const link = document.createElement('a')

  link.href = URL.createObjectURL(new Blob([content], { type }))
  link.download = filename
  link.click()
  URL.revokeObjectURL(link.href)
}

const toCsvRow = (row: (string | number)[]) => row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(',')

// Main component ----------------------------------------------------------------

const RestaurantReservationConsole = ({
  reservations: initialReservations,
  tables,
  servers
}: RestaurantReservationConsoleProps) => {
  const isMobile = useIsMobile()
  const [reservations, setReservations] = useState(initialReservations)

  const [viewedReservationId, setViewedReservationId] = useState<string | null>(
    initialReservations.find(r => r.status === 'confirmed')?.id ?? null
  )

  // Which floor's table list the Floor Plan panel has open, and which single tile (if any) is
  // highlighted from a row click — lifted up here so a row click can drive the panel instead of
  // the panel only ever driving itself.
  const [activeFloor, setActiveFloor] = useState<Floor | null>(FLOORS[0])
  const [highlightedTableId, setHighlightedTableId] = useState<string | null>(null)

  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null)
  const [pendingCancelId, setPendingCancelId] = useState<string | null>(null)
  const [pendingBulkCancel, setPendingBulkCancel] = useState(false)
  const [addOpen, setAddOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [detailsOpen, setDetailsOpen] = useState(false)

  const [search, setSearch] = useState('')
  const [filterRules, setFilterRules] = useState<FilterRule[]>([])
  const [sorting, setSorting] = useState<SortingState>([{ id: 'time', desc: false }])
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(DEFAULT_COLUMN_VISIBILITY)

  const serverById = useMemo(() => new Map(servers.map(s => [s.id, s])), [servers])

  const FILTERABLE_FIELDS: FilterFieldConfig[] = useMemo(
    () => [
      {
        id: 'guestName',
        label: 'Guest name',
        type: 'text',
        icon: (
          <IconPlaceholder
            lucide='SearchIcon'
            tabler='IconSearch'
            hugeicons='SearchIcon'
            phosphor='MagnifyingGlassIcon'
            remixicon='RiSearchLine'
          />
        )
      },
      {
        id: 'status',
        label: 'Status',
        type: 'select',
        options: (Object.keys(RESERVATION_STATUS_META) as ReservationStatus[]).map(status => ({
          label: RESERVATION_STATUS_META[status].label,
          value: status
        })),
        icon: (
          <IconPlaceholder
            lucide='CircleCheckIcon'
            tabler='IconCircleCheck'
            hugeicons='CheckmarkCircle02Icon'
            phosphor='CheckCircleIcon'
            remixicon='RiCheckboxCircleLine'
          />
        )
      },
      {
        id: 'section',
        label: 'Section',
        type: 'select',
        options: (Object.keys(SECTION_META) as Section[]).map(section => ({
          label: SECTION_META[section].label,
          value: section
        })),
        icon: (
          <IconPlaceholder
            lucide='Grid2X2Icon'
            tabler='IconLayoutGrid'
            hugeicons='GridViewIcon'
            phosphor='GridFourIcon'
            remixicon='RiLayoutGridLine'
          />
        )
      },
      {
        id: 'partySize',
        label: 'Party size',
        type: 'number',
        icon: (
          <IconPlaceholder
            lucide='UsersIcon'
            tabler='IconUsers'
            hugeicons='UserGroup03Icon'
            phosphor='UsersIcon'
            remixicon='RiGroupLine'
          />
        )
      }
    ],
    []
  )

  const addFilterRule = (fieldId: FilterFieldConfig['id']) => {
    const field = FILTERABLE_FIELDS.find(f => f.id === fieldId)

    if (!field) return
    const operator = DEFAULT_OPERATOR[field.type]
    const value = ''

    setFilterRules(prev => [
      ...prev,
      { id: `rule-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, fieldId, operator, value }
    ])
  }

  const updateFilterRule = (id: string, updates: Partial<Pick<FilterRule, 'operator' | 'value'>>) =>
    setFilterRules(prev => prev.map(rule => (rule.id === id ? { ...rule, ...updates } : rule)))

  const removeFilterRule = (id: string) => setFilterRules(prev => prev.filter(rule => rule.id !== id))

  const duplicateFilterRule = (rule: FilterRule) =>
    setFilterRules(prev => [...prev, { ...rule, id: `rule-${Date.now()}-${Math.random().toString(36).slice(2, 7)}` }])

  const negateFilterRule = (rule: FilterRule) => {
    const negated = NEGATE_OPERATOR[rule.operator]

    if (negated) updateFilterRule(rule.id, { operator: negated })
  }

  const filteredReservations = useMemo(() => {
    return reservations.filter(r => {
      if (search && !r.guestName.toLowerCase().includes(search.toLowerCase())) return false

      return matchesFilterRules(r, filterRules)
    })
  }, [reservations, search, filterRules])

  const viewedReservation = reservations.find(r => r.id === viewedReservationId)

  const waitlist = reservations.filter(r => r.status === 'waitlisted')
  const seatedNow = reservations.filter(r => r.status === 'seated')

  const coversToday = reservations
    .filter(r => r.status !== 'cancelled' && r.status !== 'no-show')
    .reduce((sum, r) => sum + r.partySize, 0)

  const occupiedTableCount = tables.filter(t => tableLiveStatus(t.id, reservations) === 'occupied').length
  const availableTableCount = tables.filter(t => tableLiveStatus(t.id, reservations) === 'available').length

  // Covers bucketed by hour of day, in service order — the "Covers today" header stat's trend
  // histogram, not a separately authored series.
  const hourlyCoversMap = new Map<number, number>()

  reservations
    .filter(r => r.status !== 'cancelled' && r.status !== 'no-show')
    .forEach(r => {
      const hour = Math.floor(parseTimeToMinutes(r.time) / 60)

      hourlyCoversMap.set(hour, (hourlyCoversMap.get(hour) ?? 0) + r.partySize)
    })

  const hourlyCoversEntries = Array.from(hourlyCoversMap.entries()).sort(([a], [b]) => a - b)
  const hourlyCovers = hourlyCoversEntries.map(([, covers]) => covers)
  const hourlyCoversHours = hourlyCoversEntries.map(([hour]) => hour)

  const arrivingWithinHour = reservations.filter(
    r =>
      r.status === 'confirmed' &&
      parseTimeToMinutes(r.time) - NOW_MINUTES <= 60 &&
      parseTimeToMinutes(r.time) >= NOW_MINUTES
  ).length

  const avgWait =
    waitlist.length > 0 ? Math.round(waitlist.reduce((sum, r) => sum + r.turnTimeMinutes, 0) / waitlist.length) : 0

  const completedOrNoShow = reservations.filter(r => r.status === 'completed' || r.status === 'no-show')

  const noShowRate = completedOrNoShow.length
    ? Math.round((reservations.filter(r => r.status === 'no-show').length / completedOrNoShow.length) * 100)
    : 0

  const openDetails = (id: string) => {
    setViewedReservationId(id)
    setDetailsOpen(true)
  }

  const columns = useMemo<ColumnDef<Reservation>[]>(
    () => [
      {
        id: 'select',
        header: ({ table }) => (
          <Checkbox
            checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && 'indeterminate')}
            onCheckedChange={value => table.toggleAllPageRowsSelected(!!value)}
            aria-label='Select all rows on this page'
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={value => row.toggleSelected(!!value)}
            aria-label='Select row'
          />
        ),
        enableSorting: false,
        enableHiding: false
      },
      {
        accessorKey: 'guestName',
        header: sortableHeader('Guest'),
        cell: ({ row }) => {
          const r = row.original

          // A regular is recognized by how many times their name shows up in the book, never a
          // stored "is VIP" flag that could drift out of sync with their actual booking history.
          const visitCount = reservations.filter(
            other => other.guestName.toLowerCase() === r.guestName.toLowerCase() && other.status !== 'cancelled'
          ).length

          return (
            <div className='flex items-center gap-2'>
              <Avatar className='size-8'>
                <AvatarImage src={r.guestAvatar} alt={r.guestName} />
                <AvatarFallback className='text-xs'>{initials(r.guestName)}</AvatarFallback>
              </Avatar>
              <div className='flex flex-col'>
                <span className='text-sm font-medium'>{r.guestName}</span>
                <span className='text-muted-foreground flex items-center gap-1 text-xs'>
                  {r.isWalkIn ? 'Walk-in' : 'Reservation'}
                  {visitCount > 1 && (
                    <Badge variant='secondary' className='h-4 px-1 text-[10px] font-normal'>
                      {visitCount}x visitor
                    </Badge>
                  )}
                </span>
              </div>
            </div>
          )
        }
      },
      {
        accessorKey: 'partySize',
        header: sortableHeader('Party'),
        cell: ({ row }) => (
          <div className='flex flex-col gap-1'>
            <span className='text-sm font-medium tabular-nums'>{row.original.partySize}</span>
            <PartyDots count={row.original.partySize} />
          </div>
        )
      },
      {
        id: 'time',
        accessorKey: 'time',
        header: sortableHeader('Time'),
        sortingFn: (a, b) => parseTimeToMinutes(a.original.time) - parseTimeToMinutes(b.original.time),
        cell: ({ row }) => <span className='text-sm'>{row.original.time}</span>
      },
      {
        accessorKey: 'status',
        header: sortableHeader('Status'),
        cell: ({ row }) => <StatusCell reservation={row.original} />
      },
      {
        id: 'tables',
        header: sortableHeader('Table(s)'),
        sortingFn: (a, b) => (a.original.assignedTableIds[0] ?? '').localeCompare(b.original.assignedTableIds[0] ?? ''),
        cell: ({ row }) => {
          const r = row.original

          if (r.assignedTableIds.length === 0) return <span className='text-muted-foreground text-xs'>Unassigned</span>

          const assignedCapacity = r.assignedTableIds.reduce(
            (sum, id) => sum + (tables.find(t => t.id === id)?.capacity ?? 0),
            0
          )

          const fits = assignedCapacity >= r.partySize

          return (
            <div className='flex flex-wrap items-center gap-1'>
              {r.assignedTableIds.map(id => (
                <Badge key={id} variant='outline' className='text-xs'>
                  {tables.find(t => t.id === id)?.label ?? id}
                </Badge>
              ))}
              <span className={cn('text-[10px]', fits ? 'text-muted-foreground' : 'text-destructive font-medium')}>
                {assignedCapacity} seats
              </span>
            </div>
          )
        }
      },
      {
        id: 'section',
        accessorKey: 'section',
        header: 'Section',
        cell: ({ row }) => (
          <Badge variant='outline' className='gap-1'>
            <SectionIcon section={row.original.section} className='size-3' />
            {SECTION_META[row.original.section].label}
          </Badge>
        )
      },
      {
        id: 'server',
        header: 'Server',
        cell: ({ row }) => {
          const server = serverById.get(row.original.serverId)

          if (!server) return null

          // A host assigning a new table wants to see server workload right next to their name,
          // not look it up separately — computed live from active reservations, never stored.
          const activeTableCount = reservations.filter(
            r => r.serverId === server.id && (r.status === 'seated' || r.status === 'confirmed')
          ).length

          return (
            <div className='flex items-center gap-1.5'>
              <Avatar className='size-6'>
                <AvatarFallback className='text-[10px]'>{initials(server.name)}</AvatarFallback>
              </Avatar>
              <span className='text-sm'>{server.name}</span>
              <Badge variant='secondary' className='h-4 px-1 text-[10px] font-normal'>
                {activeTableCount} {activeTableCount === 1 ? 'table' : 'tables'}
              </Badge>
            </div>
          )
        }
      },
      {
        id: 'notes',
        header: 'Notes',
        cell: ({ row }) => {
          const r = row.original

          const text = [r.seatPreference, r.specialRequest && REQUEST_META[r.specialRequest].label]
            .filter(Boolean)
            .join(' · ')

          if (!text) return <span className='text-muted-foreground text-xs'>—</span>

          return <span className='text-muted-foreground block max-w-40 truncate text-xs'>{text}</span>
        }
      },
      {
        id: 'phone',
        header: 'Phone',
        cell: ({ row }) => <span className='text-muted-foreground text-xs tabular-nums'>{row.original.phone}</span>
      },
      {
        id: 'deposit',
        header: 'Deposit',
        cell: ({ row }) => {
          const amount = row.original.depositAmount

          if (!amount) return <span className='text-muted-foreground text-xs'>—</span>

          return (
            <Badge className='border-0 bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400'>
              {currencyFormatter.format(amount)} paid
            </Badge>
          )
        }
      },
      {
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => {
          const r = row.original

          return (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant='ghost' size='icon' aria-label='Row actions'>
                  <IconPlaceholder
                    lucide='EllipsisIcon'
                    tabler='IconDots'
                    hugeicons='MoreHorizontalIcon'
                    phosphor='DotsThreeIcon'
                    remixicon='RiMoreLine'
                    className='size-4'
                  />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent collisionPadding={16} align='end' className='w-48 whitespace-nowrap'>
                <DropdownMenuItem onClick={() => openDetails(r.id)}>
                  <IconPlaceholder
                    lucide='EyeIcon'
                    tabler='IconEye'
                    hugeicons='ViewIcon'
                    phosphor='EyeIcon'
                    remixicon='RiEyeLine'
                    className='size-4'
                  />
                  View details
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    setViewedReservationId(r.id)
                    setEditOpen(true)
                  }}
                >
                  <IconPlaceholder
                    lucide='PencilIcon'
                    tabler='IconPencil'
                    hugeicons='PencilEdit02Icon'
                    phosphor='PencilSimpleIcon'
                    remixicon='RiPencilLine'
                    className='size-4'
                  />
                  Edit details
                </DropdownMenuItem>
                {['confirmed', 'seated', 'waitlisted'].includes(r.status) && (
                  <>
                    {r.status === 'seated' ? (
                      <DropdownMenuItem onClick={() => markCompleted(r.id)}>
                        <IconPlaceholder
                          lucide='CircleCheckIcon'
                          tabler='IconCircleCheck'
                          hugeicons='CheckmarkCircle02Icon'
                          phosphor='CheckCircleIcon'
                          remixicon='RiCheckboxCircleLine'
                          className='size-4'
                        />
                        Mark completed
                      </DropdownMenuItem>
                    ) : (
                      <DropdownMenuItem disabled={r.assignedTableIds.length === 0} onClick={() => markSeated(r.id)}>
                        <IconPlaceholder
                          lucide='UtensilsCrossedIcon'
                          tabler='IconToolsKitchen2'
                          hugeicons='RestaurantIcon'
                          phosphor='ForkKnifeIcon'
                          remixicon='RiRestaurantLine'
                          className='size-4'
                        />
                        Seat now
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem onClick={() => sendMessage(r.guestName)}>
                      <IconPlaceholder
                        lucide='MessageSquareIcon'
                        tabler='IconMessage'
                        hugeicons='MessageIcon'
                        phosphor='ChatCircleIcon'
                        remixicon='RiChat3Line'
                        className='size-4'
                      />
                      Message
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem variant='destructive' onClick={() => setPendingCancelId(r.id)}>
                      <IconPlaceholder
                        lucide='BanIcon'
                        tabler='IconBan'
                        hugeicons='ShieldBanIcon'
                        phosphor='ProhibitIcon'
                        remixicon='RiProhibitedLine'
                        className='size-4'
                      />
                      Cancel reservation
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )
        },
        enableSorting: false,
        enableHiding: false
      }
    ],
    [tables, serverById, reservations]
  )

  const table = useReactTable({
    data: filteredReservations,
    columns,
    state: { sorting, columnVisibility },
    onSortingChange: setSorting,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 12 } }
  })

  const selectedRows = table.getFilteredSelectedRowModel().rows
  const selectedCount = selectedRows.length

  // A floor-plan tile click never opens the Booking Details dialog directly — it highlights and
  // scrolls to that guest's row in the master list instead, flipping pages first if the row
  // currently lives on a different page than the one showing.
  const goToReservationRow = (id: string) => {
    setViewedReservationId(id)

    const sortedRows = table.getSortedRowModel().rows
    const index = sortedRows.findIndex(row => row.original.id === id)

    if (index >= 0) {
      const pageSize = table.getState().pagination.pageSize

      table.setPageIndex(Math.floor(index / pageSize))
    }

    requestAnimationFrame(() => {
      document.getElementById(`reservation-row-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    })
  }

  // The reverse direction of the jump above — a row click opens that reservation's table on the
  // Floor Plan panel (switching floors if needed) and scrolls/highlights its tile. A reservation
  // with no table assigned yet has nothing to show, so the click is a no-op.
  const showTableOnFloorPlan = (reservation: Reservation) => {
    const tableId = reservation.assignedTableIds[0]

    if (!tableId) return
    const assignedTable = tables.find(t => t.id === tableId)

    if (!assignedTable) return

    setActiveFloor(assignedTable.floor)
    setHighlightedTableId(tableId)

    setTimeout(() => {
      document.getElementById(`floor-table-${tableId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }, 320)
  }

  const bulkMessage = () => {
    toast.success(`Message sent to ${selectedCount} guest${selectedCount === 1 ? '' : 's'}`)
  }

  const bulkExportSelected = () => {
    const rows: (string | number)[][] = [
      ['Guest', 'Party', 'Time', 'Status', 'Table(s)', 'Section', 'Server', 'Phone'],
      ...selectedRows.map(row => [
        row.original.guestName,
        row.original.partySize,
        row.original.time,
        RESERVATION_STATUS_META[row.original.status].label,
        row.original.assignedTableIds.map(id => tables.find(t => t.id === id)?.label ?? id).join(', ') || 'Unassigned',
        SECTION_META[row.original.section].label,
        serverById.get(row.original.serverId)?.name ?? '',
        row.original.phone
      ])
    ]

    downloadFile(rows.map(toCsvRow).join('\n'), 'selected-reservations.csv', 'text/csv')
    toast.success(`Exported ${selectedCount} reservations`)
  }

  const confirmBulkCancel = () => {
    const ids = new Set(selectedRows.map(row => row.original.id))

    setReservations(prev =>
      prev.map(r => (ids.has(r.id) && r.status !== 'cancelled' ? { ...r, status: 'cancelled' } : r))
    )
    toast.success(`Cancelled ${selectedCount} reservation${selectedCount === 1 ? '' : 's'}`)
    table.resetRowSelection()
    setPendingBulkCancel(false)
  }

  const markSeated = (id: string) => {
    setReservations(prev =>
      prev.map(r =>
        r.id === id ? { ...r, status: 'seated', seatedAt: formatMinutesAsClock(NOW_MINUTES), turnTimeMinutes: 0 } : r
      )
    )
    toast.success('Guest seated')
  }

  const markCompleted = (id: string) => {
    setReservations(prev => prev.map(r => (r.id === id ? { ...r, status: 'completed' } : r)))
    toast.success('Table marked complete')
  }

  const sendMessage = (name: string) => toast.success(`Message sent to ${name}`)

  const cancelReservation = (id: string) => {
    setReservations(prev => prev.map(r => (r.id === id ? { ...r, status: 'cancelled' } : r)))
    toast.success('Reservation cancelled')
  }

  const updateReservationDetails = (id: string, values: ReservationFormValues) => {
    setReservations(prev =>
      prev.map(r =>
        r.id === id
          ? {
              ...r,
              guestName: values.guestName,
              guestAvatar: values.guestAvatar,
              partySize: values.partySize,
              time: values.time,
              section: values.section,
              phone: values.phone,
              seatPreference: values.seatPreference || undefined
            }
          : r
      )
    )
    setEditOpen(false)
    toast.success('Reservation updated')
  }

  const confirmPendingAction = () => {
    if (!pendingAction) return

    if (pendingAction.type === 'swap') {
      const newTable = tables.find(t => t.id === pendingAction.tableId)

      setReservations(prev =>
        prev.map(r =>
          r.id === pendingAction.reservationId
            ? { ...r, assignedTableIds: [pendingAction.tableId], section: newTable?.section ?? r.section }
            : r
        )
      )
      toast.success(`Moved to ${newTable?.label}`)
    } else {
      const tableA = tables.find(t => t.id === pendingAction.tableAId)
      const tableB = tables.find(t => t.id === pendingAction.tableBId)

      setReservations(prev =>
        prev.map(r =>
          r.id === pendingAction.reservationId
            ? { ...r, assignedTableIds: [pendingAction.tableAId, pendingAction.tableBId] }
            : r
        )
      )
      toast.success(`Merged ${tableA?.label} and ${tableB?.label}`)
    }

    setPendingAction(null)
  }

  const exportRows = (): (string | number)[][] => [
    ['Guest', 'Party', 'Time', 'Status', 'Table(s)', 'Section', 'Server', 'Phone'],
    ...filteredReservations.map(r => [
      r.guestName,
      r.partySize,
      r.time,
      RESERVATION_STATUS_META[r.status].label,
      r.assignedTableIds.map(id => tables.find(t => t.id === id)?.label ?? id).join(', ') || 'Unassigned',
      SECTION_META[r.section].label,
      serverById.get(r.serverId)?.name ?? '',
      r.phone
    ])
  ]

  const handleExport = (format: 'csv' | 'excel' | 'json' | 'pdf') => {
    const rows = exportRows()

    if (format === 'csv' || format === 'excel') {
      const content = rows.map(toCsvRow).join('\n')

      downloadFile(
        content,
        `reservations.${format === 'csv' ? 'csv' : 'xls'}`,
        format === 'csv' ? 'text/csv' : 'application/vnd.ms-excel'
      )
    } else if (format === 'json') {
      downloadFile(JSON.stringify(filteredReservations, null, 2), 'reservations.json', 'application/json')
    } else {
      printHtml(buildPrintHtml('Reservations', rows))
    }

    toast.success(`Exported ${filteredReservations.length} reservations as ${format.toUpperCase()}`)
  }

  const clearAll = () => {
    setSearch('')
    setFilterRules([])
    setSorting([{ id: 'time', desc: false }])
  }

  return (
    <div className='@container flex flex-col gap-4 p-4 md:p-6'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <div>
          <h2 className='text-lg font-semibold'>Restaurant Reservations</h2>
          <p className='text-muted-foreground text-sm'>
            {coversToday} covers today · {waitlist.length} waitlisted
          </p>
        </div>
        <Sheet open={addOpen} onOpenChange={setAddOpen}>
          <SheetTrigger asChild>
            <Button>
              <IconPlaceholder
                lucide='PlusIcon'
                tabler='IconPlus'
                hugeicons='PlusSignIcon'
                phosphor='PlusIcon'
                remixicon='RiAddLine'
                className='size-4'
              />
              New reservation
            </Button>
          </SheetTrigger>
          <ReservationFormSheet
            mode='add'
            tables={tables}
            reservations={reservations}
            onSubmit={values => {
              const bestFit = tables.find(
                t =>
                  t.section === values.section &&
                  t.capacity >= values.partySize &&
                  !activeReservationForTable(t.id, reservations)
              )

              const newReservation: Reservation = {
                id: `res-${Date.now()}`,
                guestName: values.guestName,
                guestAvatar: values.guestAvatar,
                partySize: values.partySize,
                time: values.time,
                phone: values.phone,
                section: values.section,
                seatPreference: values.seatPreference || undefined,
                status: bestFit ? 'confirmed' : 'waitlisted',
                assignedTableIds: bestFit ? [bestFit.id] : [],
                serverId: 'srv-1',
                turnTimeMinutes: 0
              }

              setReservations(prev => [newReservation, ...prev])
              setAddOpen(false)
              toast.success(`${newReservation.guestName} added`)
            }}
          />
        </Sheet>
      </div>

      <div className='grid grid-cols-1 gap-3 @xl:grid-cols-2 @5xl:grid-cols-4'>
        <StatCard
          icon={
            <IconPlaceholder
              lucide='UsersIcon'
              tabler='IconUsers'
              hugeicons='UserGroup03Icon'
              phosphor='UsersIcon'
              remixicon='RiGroupLine'
              className='size-4.5'
            />
          }
          label='Covers today'
          value={String(coversToday)}
          hint={`${seatedNow.length} dining now`}
          visual={<StatHistogram values={hourlyCovers} hours={hourlyCoversHours} />}
        />
        <StatCard
          icon={
            <IconPlaceholder
              lucide='Grid2X2Icon'
              tabler='IconLayoutGrid'
              hugeicons='GridViewIcon'
              phosphor='GridFourIcon'
              remixicon='RiLayoutGridLine'
              className='size-4.5'
            />
          }
          label='Tables occupied'
          value={`${occupiedTableCount}/${tables.length}`}
          hint={`${Math.round((occupiedTableCount / Math.max(tables.length, 1)) * 100)}% full · ${arrivingWithinHour} arriving within the hour`}
          visual={
            <StatSplitBar
              segments={[
                {
                  pct: Math.round((availableTableCount / Math.max(tables.length, 1)) * 100),
                  className: 'bg-green-600 dark:bg-green-400'
                },
                {
                  pct: Math.round(((tables.length - availableTableCount) / Math.max(tables.length, 1)) * 100),
                  className: 'bg-primary/10'
                }
              ]}
              leftLabel={`${availableTableCount} open`}
              rightLabel={`${tables.length - availableTableCount} busy`}
            />
          }
        />
        <StatCard
          icon={
            <IconPlaceholder
              lucide='TimerIcon'
              tabler='IconStopwatch'
              hugeicons='StopWatchIcon'
              phosphor='TimerIcon'
              remixicon='RiTimerLine'
              className='size-4.5'
            />
          }
          label='Avg wait'
          value={`${avgWait}m`}
          hint={`${waitlist.length} on waitlist`}
          tone={avgWait > 20 ? 'destructive' : 'default'}
          visual={
            <StatBulletBar
              pct={Math.min(Math.round((avgWait / 40) * 100), 100)}
              targetPct={(20 / 40) * 100}
              targetLabel='20m'
              className={avgWait > 20 ? 'bg-destructive' : 'bg-primary'}
            />
          }
        />
        <StatCard
          icon={
            <IconPlaceholder
              lucide='UserRoundXIcon'
              tabler='IconUserOff'
              hugeicons='UserBlock02Icon'
              phosphor='UserMinusIcon'
              remixicon='RiUserUnfollowLine'
              className='size-4.5'
            />
          }
          label='No-show rate'
          value={`${noShowRate}%`}
          hint={`${completedOrNoShow.length} completed`}
          tone={noShowRate > 10 ? 'destructive' : 'default'}
          visual={<StatDeltaChip deltaPoints={noShowRate - 10} baselineLabel='10%' />}
        />
      </div>

      <div className='flex flex-wrap items-center justify-between gap-2'>
        <div className='flex flex-wrap items-center gap-2'>
          <div className='relative'>
            <IconPlaceholder
              lucide='SearchIcon'
              tabler='IconSearch'
              hugeicons='SearchIcon'
              phosphor='MagnifyingGlassIcon'
              remixicon='RiSearchLine'
              className='text-muted-foreground absolute top-1/2 left-2.5 size-4 -translate-y-1/2'
            />
            <Input
              placeholder='Search guest…'
              value={search}
              onChange={e => setSearch(e.target.value)}
              className='h-9 w-48 pl-8'
            />
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant='outline' className='gap-1.5'>
                <IconPlaceholder
                  lucide='FilterIcon'
                  tabler='IconFilter'
                  hugeicons='FilterIcon'
                  phosphor='FunnelIcon'
                  remixicon='RiFilterLine'
                  className='size-4'
                />
                Filter
                {filterRules.length > 0 && (
                  <Badge variant='outline' className='bg-card ml-1 h-5 rounded-sm px-1.5 text-xs'>
                    {filterRules.length}
                  </Badge>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent collisionPadding={16} align='start' className='w-48'>
              <p className='text-muted-foreground px-2 pt-1.5 pb-1 text-xs font-medium'>Add filter rule</p>
              {FILTERABLE_FIELDS.map(field => (
                <DropdownMenuItem key={field.id} onClick={() => addFilterRule(field.id)}>
                  {cloneElement(field.icon, { className: 'size-3.5' })}
                  <span>{field.label}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className='flex items-center gap-2'>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant='outline' className='gap-1.5'>
                <IconPlaceholder
                  lucide='Columns3Icon'
                  tabler='IconLayoutColumns'
                  hugeicons='LayoutThreeColumnIcon'
                  phosphor='ColumnsIcon'
                  remixicon='RiLayoutColumnLine'
                  className='size-4'
                />
                Columns
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              collisionPadding={16}
              align='end'
              className={cn('w-64', isMobile && 'max-w-[calc(100vw-2rem)]')}
            >
              <DropdownMenuGroup>
                {COLUMN_GROUPS.map((group, index) => {
                  const columns = group.columnIds.flatMap(id => {
                    const column = table.getColumn(id)

                    return column && column.getCanHide() ? [column] : []
                  })

                  const visibleCount = columns.filter(column => column.getIsVisible()).length

                  const items = columns.map(column => (
                    <DropdownMenuCheckboxItem
                      key={column.id}
                      checked={column.getIsVisible()}
                      onCheckedChange={value => column.toggleVisibility(!!value)}
                    >
                      {COLUMN_LABELS[column.id] ?? column.id}
                    </DropdownMenuCheckboxItem>
                  ))

                  if (isMobile) {
                    return (
                      <Fragment key={group.label}>
                        {index > 0 && <DropdownMenuSeparator />}
                        <DropdownMenuLabel className='flex items-center gap-2'>
                          {group.icon}
                          <span className='whitespace-nowrap'>{group.label}</span>
                          <span className='text-muted-foreground bg-card mr-auto flex size-5 items-center justify-center rounded-sm border text-xs shadow-xs'>
                            {visibleCount}
                          </span>
                        </DropdownMenuLabel>
                        {items}
                      </Fragment>
                    )
                  }

                  return (
                    <DropdownMenuSub key={group.label}>
                      <DropdownMenuSubTrigger>
                        {group.icon}
                        <span className='whitespace-nowrap'>{group.label}</span>
                        <span className='text-muted-foreground bg-card mr-auto flex size-5 items-center justify-center rounded-sm border text-xs shadow-xs'>
                          {visibleCount}
                        </span>
                      </DropdownMenuSubTrigger>
                      <DropdownMenuSubContent collisionPadding={16} className='w-44'>
                        {items}
                      </DropdownMenuSubContent>
                    </DropdownMenuSub>
                  )
                })}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant='outline' className='gap-1.5'>
                <IconPlaceholder
                  lucide='DownloadIcon'
                  tabler='IconDownload'
                  hugeicons='Download01Icon'
                  phosphor='DownloadSimpleIcon'
                  remixicon='RiDownload2Line'
                  className='size-4'
                />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent collisionPadding={16} align='end'>
              <DropdownMenuItem onClick={() => handleExport('csv')}>CSV</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport('excel')}>Excel</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport('json')}>JSON</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => handleExport('pdf')}>Print / PDF</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button variant='outline' className='gap-1.5' onClick={clearAll}>
            <IconPlaceholder
              lucide='XIcon'
              tabler='IconX'
              hugeicons='Cancel01Icon'
              phosphor='XIcon'
              remixicon='RiCloseLine'
              className='size-4'
            />
            Clear
          </Button>
        </div>
      </div>

      {filterRules.length > 0 && (
        <div className='flex flex-wrap items-center gap-2'>
          {filterRules.map(rule => {
            const field = FILTERABLE_FIELDS.find(f => f.id === rule.fieldId)

            if (!field) return null

            return (
              <div
                key={rule.id}
                className='border-input has-[input:focus]:ring-ring/50 flex h-9 items-center gap-1 rounded-md border px-2.5 text-xs has-[input:focus]:ring-[3px]'
              >
                {cloneElement(field.icon, { className: 'text-muted-foreground size-3.5' })}
                <span className='font-medium'>{field.label}</span>
                <span className='bg-border mx-0.5 h-4 w-px' />
                <Select value={rule.operator} onValueChange={value => updateFilterRule(rule.id, { operator: value! })}>
                  <SelectTrigger className='h-7 w-auto gap-1 border-0 bg-transparent px-1.5 text-xs shadow-none dark:bg-transparent'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {OPERATORS_BY_TYPE[field.type].map(op => (
                        <SelectItem key={op.value} value={op.value}>
                          {op.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
                <span className='bg-border mx-0.5 h-4 w-px' />
                {field.type === 'select' ? (
                  <Select value={rule.value} onValueChange={value => updateFilterRule(rule.id, { value: value! })}>
                    <SelectTrigger className='h-7 w-auto gap-1 border-0 bg-transparent px-1.5 text-xs shadow-none dark:bg-transparent'>
                      <SelectValue placeholder='Value…' />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {field.options?.map(option => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                ) : (
                  <Input
                    value={rule.value}
                    onChange={e => updateFilterRule(rule.id, { value: e.target.value })}
                    type={field.type === 'number' ? 'number' : 'text'}
                    placeholder={field.type === 'number' ? '0' : 'Value…'}
                    className='h-7 w-24 border-0 bg-transparent px-1.5 text-xs shadow-none focus-visible:ring-0 dark:bg-transparent'
                  />
                )}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant='ghost' size='icon' className='size-6' aria-label='Filter rule actions'>
                      <IconPlaceholder
                        lucide='EllipsisVerticalIcon'
                        tabler='IconDotsVertical'
                        hugeicons='EllipsisVertical'
                        phosphor='DotsThreeVerticalIcon'
                        remixicon='RiMore2Line'
                        className='size-3.5'
                      />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent collisionPadding={16} align='end'>
                    <DropdownMenuItem onClick={() => duplicateFilterRule(rule)}>
                      <IconPlaceholder
                        lucide='CopyIcon'
                        tabler='IconCopy'
                        hugeicons='CopyIcon'
                        phosphor='CopyIcon'
                        remixicon='RiFileCopyLine'
                        className='size-4'
                      />
                      Duplicate
                    </DropdownMenuItem>
                    <DropdownMenuItem disabled={!NEGATE_OPERATOR[rule.operator]} onClick={() => negateFilterRule(rule)}>
                      <IconPlaceholder
                        lucide='ArrowLeftRightIcon'
                        tabler='IconArrowsLeftRight'
                        hugeicons='ArrowLeftRightIcon'
                        phosphor='ArrowsLeftRightIcon'
                        remixicon='RiArrowLeftRightLine'
                        className='size-4'
                      />
                      Negate
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem variant='destructive' onClick={() => removeFilterRule(rule.id)}>
                      <IconPlaceholder
                        lucide='Trash2Icon'
                        tabler='IconTrash'
                        hugeicons='Delete02Icon'
                        phosphor='TrashIcon'
                        remixicon='RiDeleteBinLine'
                        className='size-4'
                      />
                      Remove
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            )
          })}
        </div>
      )}

      {selectedCount > 0 && (
        <div className='bg-muted/40 flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2'>
          <p className='text-sm font-medium'>
            {selectedCount} reservation{selectedCount === 1 ? '' : 's'} selected
          </p>
          <div className='flex items-center gap-2'>
            <Button size='sm' variant='outline' onClick={bulkMessage}>
              Message
            </Button>
            <Button size='sm' variant='outline' onClick={bulkExportSelected}>
              Export
            </Button>
            <Button size='sm' variant='outline' className='text-destructive' onClick={() => setPendingBulkCancel(true)}>
              Cancel reservations
            </Button>
            <Button size='sm' variant='ghost' onClick={() => table.resetRowSelection()}>
              Clear
            </Button>
          </div>
        </div>
      )}

      <div className='flex flex-col gap-4 @min-[900px]:flex-row'>
        <div className='min-w-0 flex-1'>
          <div className='overflow-x-auto rounded-lg border'>
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map(headerGroup => (
                  <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map(header => (
                      <TableHead key={header.id}>
                        {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {table.getRowModel().rows.map(row => (
                  <TableRow
                    key={row.id}
                    id={`reservation-row-${row.original.id}`}
                    data-state={row.getIsSelected() && 'selected'}
                    className={cn('cursor-pointer', row.original.id === viewedReservationId && 'bg-primary/5')}
                    onClick={() => showTableOnFloorPlan(row.original)}
                  >
                    {row.getVisibleCells().map(cell => (
                      <TableCell
                        key={cell.id}
                        onClick={
                          cell.column.id === 'select' || cell.column.id === 'actions'
                            ? e => e.stopPropagation()
                            : undefined
                        }
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className='flex flex-wrap items-center justify-between gap-3 py-3'>
            <p className='text-muted-foreground text-xs'>
              {table.getFilteredSelectedRowModel().rows.length} of {filteredReservations.length} selected
            </p>
            <div className='flex items-center gap-2'>
              <span className='text-muted-foreground text-xs whitespace-nowrap'>Rows per page</span>
              <Select
                value={String(table.getState().pagination.pageSize)}
                onValueChange={value => {
                  if (!value) return
                  table.setPageSize(Number(value))
                  table.setPageIndex(0)
                }}
              >
                <SelectTrigger className='w-20' aria-label='Rows per page'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {[12, 25, 50, 100].map(size => (
                      <SelectItem key={size} value={String(size)}>
                        {size}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
            <div className='flex items-center gap-2'>
              <span className='text-muted-foreground text-xs'>
                Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}
              </span>
              <Button
                size='sm'
                variant='outline'
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
              >
                Previous
              </Button>
              <Button size='sm' variant='outline' onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>
                Next
              </Button>
            </div>
          </div>
        </div>

        <FloorPlanPanel
          tables={tables}
          reservations={reservations}
          servers={servers}
          onSelectReservation={goToReservationRow}
          openFloor={activeFloor}
          onOpenFloorChange={setActiveFloor}
          highlightedTableId={highlightedTableId}
        />
      </div>

      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className='max-h-[85vh] overflow-y-auto sm:max-w-md'>
          {viewedReservation && (
            <>
              <DialogHeader>
                <DialogTitle>Booking details</DialogTitle>
                <DialogDescription>{NOW_LABEL}</DialogDescription>
              </DialogHeader>
              <BookingDetailsContent
                reservation={viewedReservation}
                tables={tables}
                reservations={reservations}
                servers={servers}
                onSeatNow={markSeated}
                onMarkCompleted={markCompleted}
                onMessage={sendMessage}
                onEdit={() => {
                  setDetailsOpen(false)
                  setEditOpen(true)
                }}
                onRequestSwap={tableId => {
                  setDetailsOpen(false)
                  setPendingAction({ type: 'swap', reservationId: viewedReservation.id, tableId })
                }}
                onRequestMerge={(tableAId, tableBId) => {
                  setDetailsOpen(false)
                  setPendingAction({ type: 'merge', reservationId: viewedReservation.id, tableAId, tableBId })
                }}
              />
            </>
          )}
        </DialogContent>
      </Dialog>

      <Sheet open={editOpen && !!viewedReservation} onOpenChange={setEditOpen}>
        {viewedReservation && (
          <ReservationFormSheet
            mode='edit'
            initialValues={viewedReservation}
            tables={tables}
            reservations={reservations}
            onSubmit={values => updateReservationDetails(viewedReservation.id, values)}
          />
        )}
      </Sheet>

      <Dialog open={!!pendingAction} onOpenChange={open => !open && setPendingAction(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{pendingAction?.type === 'merge' ? 'Merge tables?' : 'Reassign table?'}</DialogTitle>
            <DialogDescription>
              {pendingAction?.type === 'swap' && viewedReservation && (
                <>
                  Move {viewedReservation.guestName}&apos;s party of {viewedReservation.partySize} to{' '}
                  {tables.find(t => t.id === pendingAction.tableId)?.label}.
                </>
              )}
              {pendingAction?.type === 'merge' && viewedReservation && (
                <>
                  Combine {tables.find(t => t.id === pendingAction.tableAId)?.label} and{' '}
                  {tables.find(t => t.id === pendingAction.tableBId)?.label} to seat {viewedReservation.guestName}
                  &apos;s party of {viewedReservation.partySize}.
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant='outline' onClick={() => setPendingAction(null)}>
              Cancel
            </Button>
            <Button onClick={confirmPendingAction}>Confirm</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!pendingCancelId} onOpenChange={open => !open && setPendingCancelId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel reservation?</AlertDialogTitle>
            <AlertDialogDescription>
              This marks the reservation as cancelled and frees its table. This can&apos;t be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep reservation</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (pendingCancelId) cancelReservation(pendingCancelId)
                setPendingCancelId(null)
              }}
            >
              Cancel reservation
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={pendingBulkCancel} onOpenChange={setPendingBulkCancel}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel {selectedCount} reservations?</AlertDialogTitle>
            <AlertDialogDescription>
              This marks all selected reservations as cancelled and frees their tables. This can&apos;t be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep reservations</AlertDialogCancel>
            <AlertDialogAction onClick={confirmBulkCancel}>Cancel reservations</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

type ReservationFormValues = {
  guestAvatar?: string
  guestName: string
  partySize: number
  time: string
  section: Section
  phone: string
  seatPreference: string
}

const ReservationFormSheet = ({
  mode,
  initialValues,
  tables,
  reservations,
  onSubmit
}: {
  mode: 'add' | 'edit'
  initialValues?: Partial<ReservationFormValues>
  tables: DiningTable[]
  reservations: Reservation[]
  onSubmit: (values: ReservationFormValues) => void
}) => {
  const photoId = useId()
  const [guestAvatar, setGuestAvatar] = useState(initialValues?.guestAvatar ?? '')
  const [guestName, setGuestName] = useState(initialValues?.guestName ?? '')
  const [partySize, setPartySize] = useState(initialValues?.partySize ?? 2)

  const [time, setTime] = useState(() => {
    const minutes = parseTimeToMinutes(initialValues?.time ?? '7:00 PM')

    return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
  })

  const [section, setSection] = useState<Section>(initialValues?.section ?? 'dining')
  const [phone, setPhone] = useState((initialValues?.phone ?? '').replace(/\D/g, ''))
  const [seatPreference, setSeatPreference] = useState(initialValues?.seatPreference ?? '')

  // Only a brand-new reservation auto-matches a table — editing existing details never silently
  // moves a guest's table; that stays a deliberate Swap/Merge action in Suggested Tables.
  const bestFit =
    mode === 'add'
      ? tables.find(
          t => t.section === section && t.capacity >= partySize && !activeReservationForTable(t.id, reservations)
        )
      : undefined

  const isValid = guestName.trim().length > 0 && /^\d+$/.test(phone) && /^\d{2}:\d{2}$/.test(time)

  const handleSubmit = () => {
    if (!isValid) return
    const [hours, minutes] = time.split(':').map(Number)

    onSubmit({
      guestName: guestName.trim(),
      guestAvatar,
      partySize,
      time: formatMinutesAsClock(hours * 60 + minutes),
      section,
      phone,
      seatPreference: seatPreference.trim()
    })
  }

  return (
    <SheetContent className='flex w-full flex-col gap-0 sm:max-w-md!'>
      <SheetHeader className='border-b pb-4'>
        <SheetTitle>{mode === 'add' ? 'New reservation' : 'Edit reservation'}</SheetTitle>
        <SheetDescription>
          {mode === 'add'
            ? 'Guests are matched to the first open table that fits their party.'
            : "Update this guest's booking details. Table assignment is managed separately."}
        </SheetDescription>
      </SheetHeader>

      <div className='flex-1 space-y-3 overflow-y-auto px-6 py-4'>
        <div className='flex items-center gap-3'>
          <Avatar className='size-14'>
            <AvatarImage src={guestAvatar} alt={guestName || 'Guest photo'} />
            <AvatarFallback>{initials(guestName) || '?'}</AvatarFallback>
          </Avatar>
          <div className='min-w-0 flex-1 space-y-1.5'>
            <Label htmlFor={photoId}>Guest photo</Label>
            <Input
              id={photoId}
              type='file'
              accept='image/*'
              onChange={event => {
                const file = event.target.files?.[0]

                if (!file) return

                if (!file.type.startsWith('image/') || file.size > 5 * 1024 * 1024) {
                  toast.error('Choose an image smaller than 5 MB.')
                  event.target.value = ''

                  return
                }

                const reader = new FileReader()

                reader.onload = () => setGuestAvatar(String(reader.result))
                reader.onerror = () => toast.error('Could not read this photo. Please try again.')
                reader.readAsDataURL(file)
              }}
            />
          </div>
        </div>
        <div className='space-y-1.5'>
          <Label>Guest name</Label>
          <Input value={guestName} onChange={e => setGuestName(e.target.value)} placeholder='Jordan Ellis' />
        </div>
        <div className='grid grid-cols-2 gap-3'>
          <div className='space-y-1.5'>
            <Label>Party size</Label>
            <Input type='number' min={1} value={partySize} onChange={e => setPartySize(Number(e.target.value) || 1)} />
          </div>
          <div className='space-y-1.5'>
            <Label>Time</Label>
            <Input
              type='time'
              step={60}
              aria-label='Reservation time'
              value={time}
              onChange={e => setTime(e.target.value)}
              className='bg-background min-w-0 appearance-none [&::-webkit-calendar-picker-indicator]:hidden'
            />
          </div>
        </div>
        <div className='space-y-1.5'>
          <Label>Section preference</Label>
          <Select value={section} onValueChange={value => setSection((value ?? 'dining') as Section)}>
            <SelectTrigger className='w-full px-3 py-2' aria-label='Section preference'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent className='p-1.5'>
              <SelectGroup>
                {(Object.keys(SECTION_META) as Section[]).map(s => (
                  <SelectItem key={s} value={s} className='py-2 pr-8 pl-3'>
                    {SECTION_META[s].label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
        <div className='space-y-1.5'>
          <Label>Phone</Label>
          <Input
            type='tel'
            inputMode='numeric'
            pattern='[0-9]*'
            autoComplete='tel'
            value={phone}
            onChange={e => setPhone(e.target.value.replace(/\D/g, ''))}
            placeholder='5550100000'
          />
        </div>
        <div className='space-y-1.5'>
          <Label>Notes</Label>
          <Input
            value={seatPreference}
            onChange={e => setSeatPreference(e.target.value)}
            placeholder='Window seat, birthday, nut allergy…'
          />
        </div>

        {mode === 'add' && (
          <div className='bg-muted rounded-md p-2 text-xs'>
            {bestFit ? (
              <span>
                Will be assigned to <span className='font-medium'>{bestFit.label}</span>
              </span>
            ) : (
              <span className='text-amber-600 dark:text-amber-400'>No open table fits — guest will be waitlisted</span>
            )}
          </div>
        )}
      </div>

      <SheetFooter className='border-t px-6 py-4'>
        <Button onClick={handleSubmit} disabled={!isValid}>
          {mode === 'add' ? 'Add reservation' : 'Save changes'}
        </Button>
      </SheetFooter>
    </SheetContent>
  )
}

export default RestaurantReservationConsole
