'use client'

import type { CSSProperties, ReactElement } from 'react'
import { Fragment, cloneElement, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'

import type {
  Column,
  ColumnDef,
  ColumnOrderState,
  ColumnPinningState,
  Row,
  RowSelectionState,
  SortingState,
  Table as TanstackTable,
  VisibilityState
} from '@tanstack/react-table'
import { flexRender, getCoreRowModel, getSortedRowModel, useReactTable } from '@tanstack/react-table'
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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle
} from '@/components/ui/sheet'
import { Switch } from '@/components/ui/switch'
import { Table, TableBody, TableCell, TableHead, TableRow } from '@/components/ui/table'
import { useIsMobile } from '@/hooks/use-mobile'
import { cn } from '@/lib/utils'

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

export type AttendanceStatus = 'present' | 'late' | 'absent' | 'leave' | 'weekend'

export type DayRecord = {
  date: string
  hours: number
  status: AttendanceStatus
}

export type ApprovalStatus = 'pending' | 'approved'

export type Employee = {
  id: string
  name: string
  email: string
  avatar: string
  avatarFallback: string
  team: string
  role: string
  days: DayRecord[]
  targetHours: number
  previousWeekHours: number
  weeklyTrend: number[]
  approvalStatus: ApprovalStatus
  leaveAllowance: number
  leaveUsed: number
}

type RowStatus = 'on-track' | 'behind' | 'over'
type ViewMode = 'raw' | 'trend'

const TEAM_ORDER = ['Engineering', 'Design', 'Sales', 'Support', 'Marketing']

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const DEFAULT_COLUMN_VISIBILITY: VisibilityState = { change: false }

const MOVABLE_COLUMN_IDS = [
  'name',
  'attendance',
  'trend',
  'momentum',
  'avgWeekly',
  'consistency',
  'projected',
  'total',
  'change',
  'target',
  'leaveBalance',
  'status',
  'approval'
]

const ROLE_OPTIONS = [
  'Account Executive',
  'Backend Engineer',
  'Content Strategist',
  'Customer Success Manager',
  'Design Lead',
  'DevOps Engineer',
  'Engineering Manager',
  'Frontend Engineer',
  'Growth Marketer',
  'Marketing Manager',
  'Product Designer',
  'QA Engineer',
  'SDR',
  'Sales Director',
  'Sales Manager',
  'Senior Engineer',
  'Support Lead',
  'Support Specialist',
  'UX Researcher',
  'Visual Designer'
]

const AVATAR_PRESETS = [
  'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-74.png',
  'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-75.png',
  'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-76.png',
  'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-77.png',
  'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-78.png',
  'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-79.png',
  'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-80.png',
  'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-81.png',
  'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-82.png',
  'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-83.png'
]

const COLUMN_LABELS: Record<string, string> = {
  total: 'Hours',
  change: 'WoW Change',
  target: 'Target',
  leaveBalance: 'Leave Balance',
  momentum: 'Momentum',
  avgWeekly: 'Avg / Week',
  consistency: 'Consistency',
  projected: 'Projected Next Week',
  status: 'Status',
  approval: 'Approval'
}

type ColumnGroup = {
  label: string
  icon: ReactElement<{ className?: string }>
  columnIds: string[]
}

const STATUS_OPTIONS: { status: AttendanceStatus; label: string; hours: number }[] = [
  { status: 'present', label: 'Present', hours: 8 },
  { status: 'late', label: 'Late', hours: 6 },
  { status: 'absent', label: 'Absent', hours: 0 },
  { status: 'leave', label: 'Leave', hours: 0 }
]

const STATUS_ITEMS = [
  { label: 'All statuses', value: 'all' },
  { label: 'On track', value: 'on-track' },
  { label: 'Behind', value: 'behind' },
  { label: 'Over', value: 'over' }
]

const STATUS_CONFIG: Record<RowStatus, { label: string; className: string; note: string }> = {
  'on-track': {
    label: 'On Track',
    className: 'bg-emerald-600/10 text-emerald-600 dark:bg-emerald-400/10 dark:text-emerald-400',
    note: 'Steady pace'
  },
  behind: { label: 'Behind', className: 'bg-destructive/10 text-destructive', note: 'Needs attention' },
  over: {
    label: 'Over',
    className: 'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400',
    note: 'Monitor overtime'
  }
}

const ROW_STATUS_TONE: Record<RowStatus, { bar: string; text: string }> = {
  'on-track': { bar: 'bg-emerald-600 dark:bg-emerald-400', text: 'text-emerald-600 dark:text-emerald-400' },
  behind: { bar: 'bg-destructive', text: 'text-destructive' },
  over: { bar: 'bg-amber-600 dark:bg-amber-400', text: 'text-amber-600 dark:text-amber-400' }
}

type Momentum = 'improving' | 'steady' | 'declining'

const MOMENTUM_CONFIG: Record<
  Momentum,
  { label: string; textClass: string; icon: ReactElement<{ className?: string }> }
> = {
  improving: {
    label: 'Improving',
    textClass: 'text-emerald-600 dark:text-emerald-400',
    icon: (
      <IconPlaceholder
        lucide='TrendingUpIcon'
        tabler='IconTrendingUp'
        hugeicons='ChartLineData01Icon'
        phosphor='TrendUpIcon'
        remixicon='RiLineChartLine'
      />
    )
  },
  steady: {
    label: 'Steady',
    textClass: 'text-muted-foreground',
    icon: (
      <IconPlaceholder
        lucide='ArrowRightIcon'
        tabler='IconArrowRight'
        hugeicons='ArrowRight01Icon'
        phosphor='ArrowRightIcon'
        remixicon='RiArrowRightLine'
      />
    )
  },
  declining: {
    label: 'Declining',
    textClass: 'text-destructive',
    icon: (
      <IconPlaceholder
        lucide='TrendingDownIcon'
        tabler='IconTrendingDown'
        hugeicons='ArrowDownRight01Icon'
        phosphor='TrendDownIcon'
        remixicon='RiArrowDownLine'
      />
    )
  }
}

const CONSISTENCY_CONFIG: Record<Consistency, { label: string; dotClass: string }> = {
  'very-consistent': { label: 'Very Consistent', dotClass: 'bg-emerald-600 dark:bg-emerald-400' },
  consistent: { label: 'Consistent', dotClass: 'bg-amber-600 dark:bg-amber-400' },
  variable: { label: 'Variable', dotClass: 'bg-destructive' }
}

const DAY_STATUS_DOT: Record<AttendanceStatus, string> = {
  present: 'bg-emerald-600 dark:bg-emerald-400',
  late: 'bg-amber-600 dark:bg-amber-400',
  absent: 'bg-destructive',
  leave: 'bg-sky-600 dark:bg-sky-400',
  weekend: 'bg-muted-foreground/40'
}

const COLUMN_GROUPS: ColumnGroup[] = [
  {
    label: 'Hours',
    icon: (
      <IconPlaceholder
        lucide='ClockIcon'
        tabler='IconClock'
        hugeicons='Clock01Icon'
        phosphor='ClockIcon'
        remixicon='RiTimeLine'
      />
    ),
    columnIds: ['total', 'change', 'target']
  },
  {
    label: 'Trend',
    icon: (
      <IconPlaceholder
        lucide='TrendingUpIcon'
        tabler='IconTrendingUp'
        hugeicons='ChartLineData01Icon'
        phosphor='TrendUpIcon'
        remixicon='RiLineChartLine'
      />
    ),
    columnIds: ['momentum', 'avgWeekly', 'consistency', 'projected']
  },
  {
    label: 'Status',
    icon: (
      <IconPlaceholder
        lucide='CircleCheckBigIcon'
        tabler='IconCircleCheck'
        hugeicons='CheckmarkCircle02Icon'
        phosphor='CheckCircleIcon'
        remixicon='RiCheckboxCircleLine'
      />
    ),
    columnIds: ['status', 'approval', 'leaveBalance']
  }
]

const formatHours = (value: number) => `${Number.isInteger(value) ? value : value.toFixed(1)}h`

const totalHours = (employee: Employee) => employee.days.reduce((sum, day) => sum + day.hours, 0)

const variance = (employee: Employee) => Math.round((totalHours(employee) - employee.targetHours) * 10) / 10

const weekOverWeekChange = (employee: Employee) =>
  Math.round((totalHours(employee) - employee.previousWeekHours) * 10) / 10

const attendanceRate = (employee: Employee) => {
  const workDays = employee.days.filter(day => day.status !== 'weekend')
  const presentDays = workDays.filter(day => day.status === 'present' || day.status === 'late')

  return workDays.length ? Math.round((presentDays.length / workDays.length) * 100) : 0
}

const rowStatus = (employee: Employee): RowStatus => {
  const value = variance(employee)

  if (value < -2) return 'behind'
  if (value > 4) return 'over'

  return 'on-track'
}

const isDeclining = (employee: Employee) => {
  const recentWeeks = employee.weeklyTrend.slice(-2)

  return recentWeeks.length === 2 && recentWeeks.every(value => value < employee.targetHours)
}

const presentStreak = (employee: Employee) => {
  let streak = 0

  for (let index = employee.days.length - 1; index >= 0; index--) {
    const day = employee.days[index]

    if (day.status === 'weekend') continue
    if (day.status === 'present' || day.status === 'late') streak++
    else break
  }

  return streak
}

const momentumTrend = (employee: Employee): { state: Momentum; diff: number } => {
  const trend = employee.weeklyTrend

  if (trend.length < 2) return { state: 'steady', diff: 0 }

  const splitIndex = Math.ceil(trend.length / 2)
  const earlier = trend.slice(0, splitIndex)
  const recent = trend.slice(splitIndex)
  const earlierAvg = earlier.reduce((sum, value) => sum + value, 0) / earlier.length
  const recentAvg = recent.length ? recent.reduce((sum, value) => sum + value, 0) / recent.length : earlierAvg
  const diff = Math.round((recentAvg - earlierAvg) * 10) / 10

  const state: Momentum = diff > 1 ? 'improving' : diff < -1 ? 'declining' : 'steady'

  return { state, diff }
}

const avgWeeklyHours = (employee: Employee) =>
  employee.weeklyTrend.length
    ? employee.weeklyTrend.reduce((sum, value) => sum + value, 0) / employee.weeklyTrend.length
    : 0

const weeklyStdDev = (employee: Employee) => {
  const trend = employee.weeklyTrend

  if (trend.length < 2) return 0

  const mean = avgWeeklyHours(employee)
  const variance = trend.reduce((sum, value) => sum + (value - mean) ** 2, 0) / trend.length

  return Math.sqrt(variance)
}

type Consistency = 'very-consistent' | 'consistent' | 'variable'

const consistencyLevel = (employee: Employee): Consistency => {
  const stdDev = weeklyStdDev(employee)

  if (stdDev <= 2) return 'very-consistent'
  if (stdDev <= 5) return 'consistent'

  return 'variable'
}

const projectedNextWeek = (employee: Employee) => {
  const trend = employee.weeklyTrend

  if (trend.length < 2) return trend.at(-1) ?? 0

  const slope = (trend.at(-1)! - trend[0]) / (trend.length - 1)

  return Math.max(0, trend.at(-1)! + slope)
}

type FilterFieldType = 'text' | 'number' | 'select'

type FilterFieldConfig = {
  id: string
  label: string
  type: FilterFieldType
  options?: { label: string; value: string }[]
  icon: ReactElement<{ className?: string }>
}

const TEXT_OPERATORS = [
  { label: 'contains', value: 'contains' },
  { label: 'equals', value: 'equals' },
  { label: 'starts with', value: 'startsWith' },
  { label: 'ends with', value: 'endsWith' }
]

const NUMBER_OPERATORS = [
  { label: '=', value: 'equals' },
  { label: '>', value: 'greaterThan' },
  { label: '<', value: 'lessThan' }
]

const SELECT_OPERATORS = [
  { label: 'is', value: 'is' },
  { label: 'is not', value: 'isNot' }
]

const OPERATORS_BY_TYPE: Record<FilterFieldType, { label: string; value: string }[]> = {
  text: TEXT_OPERATORS,
  number: NUMBER_OPERATORS,
  select: SELECT_OPERATORS
}

const DEFAULT_OPERATOR: Record<FilterFieldType, string> = {
  text: 'contains',
  number: 'greaterThan',
  select: 'is'
}

const NEGATE_OPERATOR: Record<string, string> = {
  is: 'isNot',
  isNot: 'is',
  greaterThan: 'lessThan',
  lessThan: 'greaterThan'
}

const FILTERABLE_FIELDS: FilterFieldConfig[] = [
  {
    id: 'name',
    label: 'Employee Name',
    type: 'text',
    icon: (
      <IconPlaceholder
        lucide='UserIcon'
        tabler='IconUser'
        hugeicons='UserIcon'
        phosphor='UserIcon'
        remixicon='RiUserLine'
      />
    )
  },
  {
    id: 'team',
    label: 'Team',
    type: 'select',
    options: TEAM_ORDER.map(team => ({ label: team, value: team })),
    icon: (
      <IconPlaceholder
        lucide='UsersIcon'
        tabler='IconUsers'
        hugeicons='UserGroup03Icon'
        phosphor='UsersIcon'
        remixicon='RiGroupLine'
      />
    )
  },
  {
    id: 'role',
    label: 'Role',
    type: 'select',
    options: ROLE_OPTIONS.map(role => ({ label: role, value: role })),
    icon: (
      <IconPlaceholder
        lucide='BriefcaseIcon'
        tabler='IconBriefcase'
        hugeicons='Briefcase06Icon'
        phosphor='BriefcaseIcon'
        remixicon='RiBriefcaseLine'
      />
    )
  },
  {
    id: 'status',
    label: 'Status',
    type: 'select',
    options: [
      { label: 'On Track', value: 'on-track' },
      { label: 'Behind', value: 'behind' },
      { label: 'Over', value: 'over' }
    ],
    icon: (
      <IconPlaceholder
        lucide='ActivityIcon'
        tabler='IconActivity'
        hugeicons='Activity03Icon'
        phosphor='PulseIcon'
        remixicon='RiPulseLine'
      />
    )
  },
  {
    id: 'approval',
    label: 'Approval',
    type: 'select',
    options: [
      { label: 'Pending', value: 'pending' },
      { label: 'Approved', value: 'approved' }
    ],
    icon: (
      <IconPlaceholder
        lucide='CircleCheckBigIcon'
        tabler='IconCircleCheck'
        hugeicons='CheckmarkCircle02Icon'
        phosphor='CheckCircleIcon'
        remixicon='RiCheckboxCircleLine'
      />
    )
  },
  {
    id: 'target',
    label: 'Target Hours',
    type: 'number',
    icon: (
      <IconPlaceholder
        lucide='ClockIcon'
        tabler='IconClock'
        hugeicons='Clock01Icon'
        phosphor='ClockIcon'
        remixicon='RiTimeLine'
      />
    )
  },
  {
    id: 'variance',
    label: 'Variance',
    type: 'number',
    icon: (
      <IconPlaceholder
        lucide='ArrowUpDownIcon'
        tabler='IconArrowsDownUp'
        hugeicons='ArrowUpDownIcon'
        phosphor='CaretUpDownIcon'
        remixicon='RiArrowUpDownLine'
      />
    )
  }
]

type FilterRule = {
  id: string
  fieldId: string
  operator: string
  value: string
}

const matchesFilterRules = (employee: Employee, rules: FilterRule[]) => {
  for (const rule of rules) {
    if (!rule.value) continue
    const val = rule.value.toLowerCase()

    if (rule.fieldId === 'name') {
      const itemVal = employee.name.toLowerCase()

      if (rule.operator === 'contains' && !itemVal.includes(val)) return false
      if (rule.operator === 'equals' && itemVal !== val) return false
      if (rule.operator === 'startsWith' && !itemVal.startsWith(val)) return false
      if (rule.operator === 'endsWith' && !itemVal.endsWith(val)) return false
    } else if (rule.fieldId === 'role') {
      if (rule.operator === 'is' && employee.role !== rule.value) return false
      if (rule.operator === 'isNot' && employee.role === rule.value) return false
    } else if (rule.fieldId === 'team') {
      if (rule.operator === 'is' && employee.team !== rule.value) return false
      if (rule.operator === 'isNot' && employee.team === rule.value) return false
    } else if (rule.fieldId === 'status') {
      if (rule.operator === 'is' && rowStatus(employee) !== rule.value) return false
      if (rule.operator === 'isNot' && rowStatus(employee) === rule.value) return false
    } else if (rule.fieldId === 'approval') {
      if (rule.operator === 'is' && employee.approvalStatus !== rule.value) return false
      if (rule.operator === 'isNot' && employee.approvalStatus === rule.value) return false
    } else if (rule.fieldId === 'target') {
      const numVal = parseFloat(rule.value)

      if (!Number.isNaN(numVal)) {
        if (rule.operator === 'equals' && employee.targetHours !== numVal) return false
        if (rule.operator === 'greaterThan' && employee.targetHours <= numVal) return false
        if (rule.operator === 'lessThan' && employee.targetHours >= numVal) return false
      }
    } else if (rule.fieldId === 'variance') {
      const numVal = parseFloat(rule.value)

      if (!Number.isNaN(numVal)) {
        const empVariance = variance(employee)

        if (rule.operator === 'equals' && empVariance !== numVal) return false
        if (rule.operator === 'greaterThan' && empVariance <= numVal) return false
        if (rule.operator === 'lessThan' && empVariance >= numVal) return false
      }
    }
  }

  return true
}

const TrendSparkline = ({ id, values }: { id: string; values: number[] }) => {
  const positive = values.length >= 2 ? values.at(-1)! >= values[0] : true
  const min = Math.min(...values)
  const max = Math.max(...values)
  const range = max - min || 1

  const width = 72
  const height = 24
  const padX = 2
  const padY = 3

  const pts: [number, number][] = values.map((value, index) => [
    padX + (index / (values.length - 1)) * (width - 2 * padX),
    padY + (1 - (value - min) / range) * (height - 2 * padY)
  ])

  let linePath = `M ${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`

  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(i - 1, 0)]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[Math.min(i + 2, pts.length - 1)]

    const cp1x = p1[0] + (p2[0] - p0[0]) / 6
    const cp1y = p1[1] + (p2[1] - p0[1]) / 6
    const cp2x = p2[0] - (p3[0] - p1[0]) / 6
    const cp2y = p2[1] - (p3[1] - p1[1]) / 6

    linePath += ` C ${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`
  }

  const areaPath = `${linePath} L ${pts[pts.length - 1][0].toFixed(1)},${height} L ${pts[0][0].toFixed(1)},${height} Z`

  const gradId = `trend-ribbon-${id}`

  return (
    <div className='flex w-[72px] shrink-0 flex-col gap-1'>
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className={cn('overflow-visible', positive ? 'text-emerald-600 dark:text-emerald-400' : 'text-destructive')}
        aria-hidden='true'
      >
        <defs>
          <linearGradient id={gradId} x1='0' y1='0' x2='0' y2='1'>
            <stop offset='0%' stopColor='currentColor' stopOpacity='0.22' />
            <stop offset='100%' stopColor='currentColor' stopOpacity='0' />
          </linearGradient>
        </defs>
        <path d={areaPath} fill={`url(#${gradId})`} />
        <path
          d={linePath}
          fill='none'
          stroke='currentColor'
          strokeWidth='1.5'
          strokeLinecap='round'
          strokeLinejoin='round'
        />
      </svg>
      <div className='text-muted-foreground flex w-full justify-between font-mono text-[9px] leading-none tabular-nums'>
        <span>{formatHours(min)}</span>
        <span>{formatHours(max)}</span>
      </div>
    </div>
  )
}

const EditableTargetCell = ({ value, onCommit }: { value: number; onCommit: (next: number) => void }) => {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(String(value))
  const skipBlurRef = useRef(false)

  const commit = () => {
    const parsed = Number(draft)

    if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 50) {
      onCommit(parsed)
    } else {
      toast.error('Weekly goal must be between 0 and 50 hours')
    }

    setEditing(false)
  }

  if (!editing) {
    return (
      <button
        type='button'
        className='group/target flex w-fit flex-col items-start gap-1 text-left'
        onClick={() => {
          setDraft(String(value))
          setEditing(true)
        }}
      >
        <span className='inline-flex w-fit items-center gap-1.5'>
          <span className='bg-muted group-hover/target:bg-primary/10 flex size-5 shrink-0 items-center justify-center rounded-md transition-colors'>
            <IconPlaceholder
              lucide='TargetIcon'
              tabler='IconTarget'
              hugeicons='Target01Icon'
              phosphor='TargetIcon'
              remixicon='RiFocus2Line'
              className='text-muted-foreground group-hover/target:text-primary size-3 shrink-0'
            />
          </span>
          <span className='text-sm font-medium tabular-nums'>{formatHours(value)}</span>
          <IconPlaceholder
            lucide='PencilIcon'
            tabler='IconPencil'
            hugeicons='PencilEdit01Icon'
            phosphor='PencilSimpleIcon'
            remixicon='RiPencilLine'
            className='text-muted-foreground size-3 shrink-0 opacity-0 group-hover/target:opacity-100'
          />
        </span>
        <span className='text-muted-foreground text-[11px]'>Weekly goal</span>
      </button>
    )
  }

  return (
    <Input
      autoFocus
      type='number'
      min={0}
      max={40}
      step={0.5}
      value={draft}
      onChange={event => setDraft(event.target.value)}
      onKeyDown={event => {
        if (event.key === 'Enter') commit()

        if (event.key === 'Escape') {
          skipBlurRef.current = true
          setEditing(false)
        }
      }}
      onBlur={() => {
        if (skipBlurRef.current) {
          skipBlurRef.current = false

          return
        }

        commit()
      }}
      className='h-7 w-16 px-2 text-sm'
    />
  )
}

const AttendanceStrip = ({
  employee,
  onUpdateDays,
  showWeekends = true
}: {
  employee: Employee
  onUpdateDays: (dayIndexes: number[], status: AttendanceStatus) => void
  showWeekends?: boolean
}) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const dayButtonRefs = useRef<Record<number, HTMLButtonElement | null>>({})
  const dragRef = useRef<{ start: number; end: number } | null>(null)
  const [dragRange, setDragRange] = useState<{ start: number; end: number } | null>(null)
  const [selection, setSelection] = useState<number[]>([])
  const [legendPos, setLegendPos] = useState<{ left: number; top: number } | null>(null)

  const dayRange = (from: number, to: number) => {
    const [start, end] = from <= to ? [from, to] : [to, from]

    return Array.from({ length: end - start + 1 }, (_, offset) => start + offset).filter(
      index => employee.days[index]?.status !== 'weekend'
    )
  }

  const startDrag = (index: number) => {
    if (employee.days[index]?.status === 'weekend') return
    dragRef.current = { start: index, end: index }
    setDragRange({ start: index, end: index })
    setSelection([])
  }

  const extendDrag = (index: number) => {
    if (dragRef.current === null) return
    dragRef.current = { ...dragRef.current, end: index }
    setDragRange({ ...dragRef.current })
  }

  useEffect(() => {
    const commitDrag = () => {
      if (dragRef.current === null) return

      setSelection(dayRange(dragRef.current.start, dragRef.current.end))
      dragRef.current = null
      setDragRange(null)
    }

    window.addEventListener('mouseup', commitDrag)

    return () => window.removeEventListener('mouseup', commitDrag)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (selection.length === 0) return

    const handleOutsideClick = (event: MouseEvent) => {
      if (containerRef.current?.contains(event.target as Node)) return
      setSelection([])
    }

    document.addEventListener('mousedown', handleOutsideClick)

    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [selection])

  const isHighlighted = (index: number) => {
    if (dragRange) return dayRange(dragRange.start, dragRange.end).includes(index)

    return selection.includes(index)
  }

  useLayoutEffect(() => {
    if (selection.length === 0 || !containerRef.current) {
      setLegendPos(null)

      return
    }

    const firstButton = dayButtonRefs.current[selection[0]]
    const lastButton = dayButtonRefs.current[selection[selection.length - 1]]

    if (!firstButton || !lastButton) return

    const containerRect = containerRef.current.getBoundingClientRect()
    const firstRect = firstButton.getBoundingClientRect()
    const lastRect = lastButton.getBoundingClientRect()

    setLegendPos({
      left: (firstRect.left + lastRect.right) / 2 - containerRect.left,
      top: firstRect.bottom - containerRect.top
    })
  }, [selection])

  const applyStatus = (status: AttendanceStatus) => {
    onUpdateDays(selection, status)
    setSelection([])
  }

  return (
    <div ref={containerRef} className='relative'>
      <div className='flex gap-1'>
        {employee.days.map((day, index) => {
          const isWeekend = day.status === 'weekend'

          if (isWeekend && !showWeekends) return null

          return (
            <button
              key={index}
              ref={el => {
                dayButtonRefs.current[index] = el
              }}
              type='button'
              disabled={isWeekend}
              onMouseDown={() => startDrag(index)}
              onMouseEnter={() => extendDrag(index)}
              className={cn(
                'flex w-7 flex-col items-center gap-0.5 rounded-md py-1 transition-colors',
                isWeekend ? 'cursor-default' : 'cursor-pointer hover:opacity-80',
                isHighlighted(index) && 'ring-primary ring-2 ring-offset-1'
              )}
            >
              <span className='text-muted-foreground text-[9px]'>{DAY_LABELS[index][0]}</span>
              {isWeekend ? (
                <span className='text-muted-foreground text-xs'>—</span>
              ) : (
                <span
                  className={cn(
                    'flex size-5 items-center justify-center rounded-full text-[10px] font-semibold text-white',
                    DAY_STATUS_DOT[day.status]
                  )}
                >
                  {day.status === 'absent' ? 0 : Math.round(day.hours)}
                </span>
              )}
            </button>
          )
        })}
      </div>
      {selection.length > 0 && legendPos && (
        <div
          style={{ left: legendPos.left, top: legendPos.top }}
          className='bg-popover absolute z-20 mt-1.5 flex w-fit -translate-x-1/2 items-center gap-1 rounded-lg border p-1.5 shadow-lg'
        >
          {STATUS_OPTIONS.map(option => (
            <Button
              key={option.status}
              size='sm'
              variant='ghost'
              className='h-7 gap-1.5 rounded-md px-2 text-[11px] font-medium'
              onClick={() => applyStatus(option.status)}
            >
              <span className={cn('size-2 rounded-full', DAY_STATUS_DOT[option.status])} />
              {option.label}
            </Button>
          ))}
          <div className='bg-border h-5 w-px shrink-0' />
          <Button
            size='icon'
            variant='ghost'
            className='size-7 shrink-0'
            aria-label='Cancel selection'
            onClick={() => setSelection([])}
          >
            <IconPlaceholder
              lucide='XIcon'
              tabler='IconX'
              hugeicons='Cancel01Icon'
              phosphor='XIcon'
              remixicon='RiCloseLine'
              className='size-3.5'
            />
          </Button>
        </div>
      )}
    </div>
  )
}

const pinStyles = (column: Column<Employee, unknown>): CSSProperties => {
  const pinned = column.getIsPinned()

  return !pinned
    ? {}
    : {
        position: 'sticky',
        left: pinned === 'left' ? `${column.getStart('left')}px` : undefined,
        right: pinned === 'right' ? `${column.getAfter('right')}px` : undefined,
        zIndex: 1,
        boxShadow: pinned === 'left' ? 'inset -1px 0 0 var(--border)' : 'inset 1px 0 0 var(--border)'
      }
}

const ColumnHeader = ({
  column,
  table,
  title,
  headerIcon,
  movableColumns = true
}: {
  column: Column<Employee, unknown>
  table: TanstackTable<Employee>
  title: string
  headerIcon: ReactElement<{ className?: string }>
  movableColumns?: boolean
}) => {
  const pinned = column.getIsPinned()

  const order = table.getState().columnOrder.length
    ? table.getState().columnOrder
    : table.getAllLeafColumns().map(item => item.id)

  const movable = order.filter(
    id =>
      MOVABLE_COLUMN_IDS.includes(id) &&
      !table.getState().columnPinning.left?.includes(id) &&
      !table.getState().columnPinning.right?.includes(id)
  )

  const index = movable.indexOf(column.id)

  const move = (direction: -1 | 1) => {
    const target = movable[index + direction]

    if (!target) return
    table.setColumnOrder(previous => {
      const next = previous.length ? [...previous] : table.getAllLeafColumns().map(item => item.id)
      const current = next.indexOf(column.id)

      const targetIndex = next.indexOf(target)

      ;[next[current], next[targetIndex]] = [next[targetIndex], next[current]]

      return next
    })
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant='ghost'
          size='sm'
          className='w-full justify-start gap-1.5 bg-transparent px-0 font-medium hover:bg-transparent focus-visible:bg-transparent data-[state=open]:bg-transparent'
        >
          {cloneElement(headerIcon, { className: 'size-3.5 shrink-0' })}
          <span className='truncate'>{title}</span>
          {column.getIsSorted() === 'asc' && (
            <IconPlaceholder
              lucide='ArrowUpIcon'
              tabler='IconArrowUp'
              hugeicons='ArrowUp01Icon'
              phosphor='ArrowUpIcon'
              remixicon='RiArrowUpLine'
            />
          )}
          {column.getIsSorted() === 'desc' && (
            <IconPlaceholder
              lucide='ArrowDownIcon'
              tabler='IconArrowDown'
              hugeicons='ArrowDown01Icon'
              phosphor='ArrowDownIcon'
              remixicon='RiArrowDownLine'
            />
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent collisionPadding={16} align='start' className='w-48'>
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={() => column.toggleSorting(false)}>
            {cloneElement(
              <IconPlaceholder
                lucide='ArrowUpIcon'
                tabler='IconArrowUp'
                hugeicons='ArrowUp01Icon'
                phosphor='ArrowUpIcon'
                remixicon='RiArrowUpLine'
              />,
              { className: 'size-4' }
            )}
            Sort ascending
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => column.toggleSorting(true)}>
            {cloneElement(
              <IconPlaceholder
                lucide='ArrowDownIcon'
                tabler='IconArrowDown'
                hugeicons='ArrowDown01Icon'
                phosphor='ArrowDownIcon'
                remixicon='RiArrowDownLine'
              />,
              { className: 'size-4' }
            )}
            Sort descending
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem disabled={!movableColumns || Boolean(pinned) || index <= 0} onClick={() => move(-1)}>
            {cloneElement(
              <IconPlaceholder
                lucide='ArrowLeftIcon'
                tabler='IconArrowLeft'
                hugeicons='ArrowLeft01Icon'
                phosphor='ArrowLeftIcon'
                remixicon='RiArrowLeftLine'
              />,
              { className: 'size-4' }
            )}
            Move to left
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={!movableColumns || Boolean(pinned) || index === -1 || index === movable.length - 1}
            onClick={() => move(1)}
          >
            {cloneElement(
              <IconPlaceholder
                lucide='ArrowRightIcon'
                tabler='IconArrowRight'
                hugeicons='ArrowRight01Icon'
                phosphor='ArrowRightIcon'
                remixicon='RiArrowRightLine'
              />,
              { className: 'size-4' }
            )}
            Move to right
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

type TeamApprovalSummary = {
  team: string
  pendingCount: number
  total: number
}

const ApprovalQueuePopover = ({
  rows,
  onApproveTeam,
  onApproveAllPending
}: {
  rows: Employee[]
  onApproveTeam: (team: string) => void
  onApproveAllPending: () => void
}) => {
  const [open, setOpen] = useState(false)

  const teamSummaries: TeamApprovalSummary[] = TEAM_ORDER.filter(team => rows.some(item => item.team === team))
    .map(team => {
      const teamRows = rows.filter(item => item.team === team)

      return {
        team,
        pendingCount: teamRows.filter(item => item.approvalStatus === 'pending').length,
        total: teamRows.length
      }
    })
    .filter(summary => summary.pendingCount > 0)

  const totalPending = teamSummaries.reduce((sum, item) => sum + item.pendingCount, 0)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant='outline' className='gap-1.5'>
          <IconPlaceholder
            lucide='CircleCheckBigIcon'
            tabler='IconCircleCheck'
            hugeicons='CheckmarkCircle02Icon'
            phosphor='CheckCircleIcon'
            remixicon='RiCheckboxCircleLine'
            className='size-3.5'
          />
          Approval Queue
          {totalPending > 0 && (
            <Badge
              variant='secondary'
              className='bg-primary/10 text-primary h-5 rounded-full px-1.5 text-[11px] font-medium'
            >
              {totalPending}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent collisionPadding={16} align='end' className='w-80 gap-0 p-0'>
        <div className='flex items-center gap-2.5 border-b p-2'>
          <span className='bg-primary/10 text-primary flex size-8 shrink-0 items-center justify-center rounded-md'>
            <IconPlaceholder
              lucide='CircleCheckBigIcon'
              tabler='IconCircleCheck'
              hugeicons='CheckmarkCircle02Icon'
              phosphor='CheckCircleIcon'
              remixicon='RiCheckboxCircleLine'
              className='size-4'
            />
          </span>
          <div className='min-w-0'>
            <h4 className='text-sm font-semibold'>Approval Queue</h4>
            <p className='text-muted-foreground text-[11px]'>
              {totalPending} pending across {teamSummaries.length} team{teamSummaries.length === 1 ? '' : 's'}
            </p>
          </div>
        </div>

        {teamSummaries.length === 0 ? (
          <div className='text-muted-foreground flex flex-col items-center gap-1.5 p-6 text-center text-xs'>
            <IconPlaceholder
              lucide='CircleCheckBigIcon'
              tabler='IconCircleCheck'
              hugeicons='CheckmarkCircle02Icon'
              phosphor='CheckCircleIcon'
              remixicon='RiCheckboxCircleLine'
              className='size-5 text-emerald-600 dark:text-emerald-400'
            />
            All timesheets are approved
          </div>
        ) : (
          <div className='flex max-h-64 flex-col gap-2.5 overflow-y-auto p-3.5'>
            {teamSummaries.map(item => (
              <div key={item.team} className='flex items-center justify-between gap-2'>
                <div className='min-w-0'>
                  <p className='truncate text-xs font-medium'>{item.team}</p>
                  <p className='text-muted-foreground text-[11px]'>
                    {item.pendingCount} of {item.total} pending
                  </p>
                </div>
                <Button
                  size='sm'
                  variant='outline'
                  className='h-7 shrink-0 px-2 text-xs'
                  onClick={() => onApproveTeam(item.team)}
                >
                  Approve
                </Button>
              </div>
            ))}
          </div>
        )}

        {totalPending > 0 && (
          <div className='border-t p-3'>
            <Button
              size='sm'
              className='h-8 w-full gap-1.5 text-xs'
              onClick={() => {
                onApproveAllPending()
                setOpen(false)
              }}
            >
              <IconPlaceholder
                lucide='CircleCheckBigIcon'
                tabler='IconCircleCheck'
                hugeicons='CheckmarkCircle02Icon'
                phosphor='CheckCircleIcon'
                remixicon='RiCheckboxCircleLine'
                className='size-3.5'
              />
              Approve All ({totalPending})
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}

const ColumnVisibilityMenu = <TData,>({ table }: { table: TanstackTable<TData> }) => {
  const isMobile = useIsMobile()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant='outline' className='gap-1.5'>
          <IconPlaceholder
            lucide='Columns3Icon'
            tabler='IconColumns3'
            hugeicons='Columns2'
            phosphor='TableIcon'
            remixicon='RiLayoutColumnLine'
            className='size-3.5'
          />
          Columns
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        collisionPadding={16}
        align='end'
        className={cn('w-56', isMobile && 'max-w-[calc(100vw-2rem)]')}
      >
        <DropdownMenuGroup>
          {COLUMN_GROUPS.map((group, index) => {
            const allColumns = table.getAllLeafColumns()
            const columns = group.columnIds.map(id => allColumns.find(col => col.id === id)).filter(Boolean)

            if (columns.length === 0) return null
            const visibleCount = columns.filter(col => col!.getIsVisible()).length

            const items = columns.map(column => (
              <DropdownMenuCheckboxItem
                key={column!.id}
                checked={column!.getIsVisible()}
                onCheckedChange={value => column!.toggleVisibility(!!value)}
              >
                {COLUMN_LABELS[column!.id] ?? column!.id}
              </DropdownMenuCheckboxItem>
            ))

            if (isMobile) {
              return (
                <Fragment key={group.label}>
                  {index > 0 && <DropdownMenuSeparator />}
                  <DropdownMenuLabel className='flex items-center gap-2'>
                    {cloneElement(group.icon, { className: 'size-4' })}
                    <span>{group.label}</span>
                    <span className='text-muted-foreground bg-card ml-auto flex size-5 items-center justify-center rounded-sm border text-xs'>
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
                  {cloneElement(group.icon, { className: 'size-4' })}
                  <span>{group.label}</span>
                  <span className='text-muted-foreground bg-card ml-auto flex size-5 items-center justify-center rounded-sm border text-xs'>
                    {visibleCount}
                  </span>
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent collisionPadding={16} className='w-52'>
                  {items}
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            )
          })}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const DENSITY_ITEMS = [
  { label: 'Comfortable', value: 'comfortable' },
  { label: 'Compact', value: 'compact' }
]

const CustomizeMenu = ({
  density,
  onDensityChange,
  rowStripes,
  onRowStripesChange,
  columnBorders,
  onColumnBordersChange,
  showAvatars,
  onShowAvatarsChange,
  showWeekends,
  onShowWeekendsChange,
  movableColumns,
  onMovableColumnsChange,
  onReset
}: {
  density: 'compact' | 'comfortable'
  onDensityChange: (value: 'compact' | 'comfortable') => void
  rowStripes: boolean
  onRowStripesChange: (value: boolean) => void
  columnBorders: boolean
  onColumnBordersChange: (value: boolean) => void
  showAvatars: boolean
  onShowAvatarsChange: (value: boolean) => void
  showWeekends: boolean
  onShowWeekendsChange: (value: boolean) => void
  movableColumns: boolean
  onMovableColumnsChange: (value: boolean) => void
  onReset: () => void
}) => (
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <Button variant='outline' className='gap-1.5'>
        <IconPlaceholder
          lucide='SlidersHorizontalIcon'
          tabler='IconAdjustmentsHorizontal'
          hugeicons='SlidersHorizontalIcon'
          phosphor='SlidersHorizontalIcon'
          remixicon='RiEqualizerLine'
          className='size-3.5'
        />
        Customize
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent collisionPadding={16} align='end' className='w-64'>
      <p className='text-muted-foreground px-2 pt-1.5 pb-1 text-xs font-medium'>Appearance</p>
      <div className='flex items-center justify-between gap-2 px-2 py-1.5'>
        <span className='text-sm'>Density</span>
        <Select
          value={density}
          onValueChange={(val: string) => onDensityChange((val ?? 'comfortable') as 'compact' | 'comfortable')}
        >
          <SelectTrigger className='h-7 w-32' onClick={e => e.stopPropagation()}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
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
        <span className='text-sm'>Row stripes</span>
        <Switch checked={rowStripes} onCheckedChange={onRowStripesChange} onClick={e => e.stopPropagation()} />
      </div>
      <div className='flex items-center justify-between gap-2 px-2 py-1.5'>
        <span className='text-sm'>Column borders</span>
        <Switch checked={columnBorders} onCheckedChange={onColumnBordersChange} onClick={e => e.stopPropagation()} />
      </div>
      <div className='flex items-center justify-between gap-2 px-2 py-1.5'>
        <span className='text-sm'>Show avatar photos</span>
        <Switch checked={showAvatars} onCheckedChange={onShowAvatarsChange} onClick={e => e.stopPropagation()} />
      </div>
      <div className='flex items-center justify-between gap-2 px-2 py-1.5'>
        <span className='text-sm'>Show weekends</span>
        <Switch checked={showWeekends} onCheckedChange={onShowWeekendsChange} onClick={e => e.stopPropagation()} />
      </div>
      <DropdownMenuSeparator />
      <p className='text-muted-foreground px-2 pt-1.5 pb-1 text-xs font-medium'>Columns</p>
      <div className='flex items-center justify-between gap-2 px-2 py-1.5'>
        <span className='text-sm'>Movable columns</span>
        <Switch checked={movableColumns} onCheckedChange={onMovableColumnsChange} onClick={e => e.stopPropagation()} />
      </div>
      <DropdownMenuSeparator />
      <DropdownMenuItem onClick={onReset}>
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
)

const generateEmployeeId = () => `emp-${Date.now()}`

const buildSyntheticDays = (targetHours: number): DayRecord[] => {
  const perDay = Math.round((targetHours / 5) * 2) / 2

  return [0, 1, 2, 3, 4]
    .map(index => ({ date: DAY_LABELS[index], hours: perDay, status: 'present' as AttendanceStatus }))
    .concat([
      { date: DAY_LABELS[5], hours: 0, status: 'weekend' as AttendanceStatus },
      { date: DAY_LABELS[6], hours: 0, status: 'weekend' as AttendanceStatus }
    ])
}

const EmployeeFormDialog = ({
  open,
  onOpenChange,
  onSave
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (employee: Employee) => void
}) => {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [team, setTeam] = useState(TEAM_ORDER[0])
  const [role, setRole] = useState('')
  const [targetHoursStr, setTargetHoursStr] = useState('40')
  const [avatar, setAvatar] = useState(AVATAR_PRESETS[0])
  const fileInputRef = useRef<HTMLInputElement>(null)

  const targetHours = Math.max(0, parseFloat(targetHoursStr) || 0)

  const initials =
    (name.trim() || 'New Hire')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(part => part[0].toUpperCase())
      .join('') || 'NH'

  const handleAvatarFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]

    if (!file) return
    const reader = new FileReader()

    reader.onload = () => {
      if (typeof reader.result === 'string') setAvatar(reader.result)
    }

    reader.readAsDataURL(file)
  }

  const resetForm = () => {
    setName('')
    setEmail('')
    setTeam(TEAM_ORDER[0])
    setRole('')
    setTargetHoursStr('40')
    setAvatar(AVATAR_PRESETS[0])
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!name.trim()) {
      toast.error('Employee name is required')

      return
    }

    onSave({
      id: generateEmployeeId(),
      name: name.trim(),
      email: email.trim() || `${name.trim().toLowerCase().replace(/\s+/g, '.')}@shadcnstudio.com`,
      avatar,
      avatarFallback: initials,
      team,
      role: role.trim() || 'Team Member',
      days: buildSyntheticDays(targetHours),
      targetHours,
      previousWeekHours: targetHours,
      weeklyTrend: [targetHours, targetHours, targetHours, targetHours, targetHours, targetHours],
      approvalStatus: 'pending',
      leaveAllowance: 20,
      leaveUsed: 0
    })
    resetForm()
    onOpenChange(false)
  }

  return (
    <Sheet
      open={open}
      onOpenChange={value => {
        if (!value) resetForm()
        onOpenChange(value)
      }}
    >
      <SheetContent className='flex w-full flex-col gap-0 sm:max-w-xl!'>
        <SheetHeader className='border-b pb-4'>
          <SheetTitle>Add a new employee</SheetTitle>
          <SheetDescription>Enter team member details — attendance starts tracking from today.</SheetDescription>
        </SheetHeader>

        <form onSubmit={handleSubmit} className='flex flex-1 flex-col overflow-y-auto'>
          <div className='flex flex-1 flex-col gap-4 px-6 py-4'>
            {/* Live Preview Card */}
            <div className='bg-muted/40 flex items-center justify-between rounded-xl border p-3.5'>
              <div className='flex items-center gap-3'>
                <Avatar className='size-10 after:hidden'>
                  <AvatarImage src={avatar} alt={name || 'Preview'} />
                  <AvatarFallback>{initials}</AvatarFallback>
                </Avatar>
                <div className='flex flex-col'>
                  <span className='text-foreground text-sm font-medium'>{name.trim() || 'New employee'}</span>
                  <span className='text-muted-foreground text-xs'>
                    {role.trim() || 'Team Member'} · {team}
                  </span>
                </div>
              </div>
              <div className='text-right'>
                <span className='text-foreground text-sm font-semibold'>{formatHours(targetHours)}</span>
                <p className='text-muted-foreground text-[11px]'>Weekly target</p>
              </div>
            </div>

            <div className='space-y-2'>
              <Label className='text-xs'>Avatar</Label>
              <div className='flex items-center gap-2.5 overflow-x-auto p-1'>
                {AVATAR_PRESETS.map((preset, idx) => {
                  const isSelected = avatar === preset

                  return (
                    <button
                      key={idx}
                      type='button'
                      onClick={() => setAvatar(preset)}
                      className={cn(
                        'relative size-9 shrink-0 cursor-pointer rounded-full p-0.5 transition-all',
                        isSelected
                          ? 'border-primary border-2 shadow-xs'
                          : 'border border-transparent opacity-65 hover:opacity-100'
                      )}
                    >
                      <img src={preset} alt={`Preset ${idx + 1}`} className='size-full rounded-full object-cover' />
                      {isSelected && (
                        <span className='bg-primary text-primary-foreground absolute -right-0.5 -bottom-0.5 flex size-3.5 items-center justify-center rounded-full shadow-xs'>
                          <IconPlaceholder
                            lucide='CheckIcon'
                            tabler='IconCheck'
                            hugeicons='Tick02Icon'
                            phosphor='CheckIcon'
                            remixicon='RiCheckLine'
                            className='size-2.5 stroke-[3]'
                          />
                        </span>
                      )}
                    </button>
                  )
                })}
                <Button
                  type='button'
                  variant='outline'
                  size='icon'
                  className='size-9 shrink-0 rounded-full'
                  onClick={() => fileInputRef.current?.click()}
                  title='Upload custom avatar'
                >
                  <IconPlaceholder
                    lucide='UploadIcon'
                    tabler='IconUpload'
                    hugeicons='Upload01Icon'
                    phosphor='UploadSimpleIcon'
                    remixicon='RiUploadLine'
                    className='size-3.5'
                  />
                </Button>
                <input ref={fileInputRef} type='file' accept='image/*' className='hidden' onChange={handleAvatarFile} />
              </div>
            </div>

            <div className='grid grid-cols-2 gap-3'>
              <div className='space-y-1.5'>
                <Label className='text-xs'>Full Name</Label>
                <Input placeholder='Jordan Blake' value={name} onChange={e => setName(e.target.value)} required />
              </div>
              <div className='space-y-1.5'>
                <Label className='text-xs'>Email</Label>
                <Input
                  type='email'
                  placeholder='jordan.blake@shadcnstudio.com'
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className='grid grid-cols-1 gap-3 sm:grid-cols-3'>
              <div className='space-y-1.5'>
                <Label className='text-xs'>Team</Label>
                <Select value={team} onValueChange={(val: string) => val && setTeam(val)}>
                  <SelectTrigger className='w-full'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {TEAM_ORDER.map(item => (
                        <SelectItem key={item} value={item}>
                          {item}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
              <div className='space-y-1.5'>
                <Label htmlFor='employee-role' className='text-xs'>
                  Role
                </Label>
                <Select value={role} onValueChange={setRole}>
                  <SelectTrigger id='employee-role' className='w-full'>
                    <SelectValue placeholder='Select role' />
                  </SelectTrigger>
                  <SelectContent
                    align='start'
                    className='max-h-64 min-w-56 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
                  >
                    <SelectGroup>
                      {ROLE_OPTIONS.map(item => (
                        <SelectItem key={item} value={item}>
                          {item}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
              <div className='space-y-1.5'>
                <Label className='text-xs'>Weekly Target</Label>
                <Input
                  type='number'
                  step='0.5'
                  min='0'
                  max='50'
                  value={targetHoursStr}
                  onChange={e => setTargetHoursStr(e.target.value)}
                />
              </div>
            </div>
          </div>

          <SheetFooter className='flex-row justify-end gap-2 border-t px-6 py-4'>
            <SheetClose asChild>
              <Button type='button' variant='outline'>
                Cancel
              </Button>
            </SheetClose>
            <Button type='submit'>Add employee</Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}

const EmployeeDatatable = ({ data }: { data: Employee[] }) => {
  const [rows, setRows] = useState(data)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | RowStatus>('all')
  const [viewMode, setViewMode] = useState<ViewMode>('raw')
  const [columnOrder, setColumnOrder] = useState<ColumnOrderState>([])
  const [columnPinning, setColumnPinning] = useState<ColumnPinningState>({})
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(DEFAULT_COLUMN_VISIBILITY)
  const [sorting, setSorting] = useState<SortingState>([])
  const [pendingDelete, setPendingDelete] = useState<Employee | null>(null)
  const [collapsedTeams, setCollapsedTeams] = useState<Set<string>>(new Set(TEAM_ORDER.slice(1)))
  const [formDialogOpen, setFormDialogOpen] = useState(false)
  const [filterRules, setFilterRules] = useState<FilterRule[]>([])
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})

  // Appearance state
  const [density, setDensity] = useState<'compact' | 'comfortable'>('compact')
  const [rowStripes, setRowStripes] = useState(false)
  const [columnBorders, setColumnBorders] = useState(false)
  const [showAvatars, setShowAvatars] = useState(true)
  const [showWeekends, setShowWeekends] = useState(true)
  const [movableColumns, setMovableColumns] = useState(true)

  const addEmployee = (employee: Employee) => {
    setRows(previous => [employee, ...previous])
    toast.success(`${employee.name} added to ${employee.team}`)
  }

  const updateTarget = (id: string, value: number) => {
    setRows(previous => previous.map(item => (item.id === id ? { ...item, targetHours: value } : item)))
    toast.success('Target hours updated')
  }

  const updateDays = (employee: Employee, dayIndexes: number[], status: AttendanceStatus) => {
    if (dayIndexes.length === 0) return

    const option = STATUS_OPTIONS.find(item => item.status === status)

    if (!option) return

    setRows(previous =>
      previous.map(item => {
        if (item.id !== employee.id) return item

        const days = item.days.map((day, index) =>
          dayIndexes.includes(index) ? { ...day, status, hours: option.hours } : day
        )

        return { ...item, days }
      })
    )

    toast.success(
      `Marked ${dayIndexes.length} day${dayIndexes.length === 1 ? '' : 's'} as ${option.label} for ${employee.name}`
    )
  }

  const toggleApproval = (id: string) => {
    setRows(previous =>
      previous.map(item =>
        item.id === id ? { ...item, approvalStatus: item.approvalStatus === 'approved' ? 'pending' : 'approved' } : item
      )
    )
    toast.success('Approval status updated')
  }

  const approveEmployee = (id: string) => {
    setRows(previous => previous.map(item => (item.id === id ? { ...item, approvalStatus: 'approved' } : item)))
    toast.success('Timesheet approved')
  }

  const approveTeam = (team: string) => {
    setRows(previous => previous.map(item => (item.team === team ? { ...item, approvalStatus: 'approved' } : item)))
    toast.success(`${team} timesheets approved`)
  }

  const approveAllPending = () => {
    const pendingCount = rows.filter(item => item.approvalStatus === 'pending').length

    if (!pendingCount) return
    setRows(previous =>
      previous.map(item => (item.approvalStatus === 'pending' ? { ...item, approvalStatus: 'approved' } : item))
    )
    toast.success(`Approved ${pendingCount} timesheet${pendingCount === 1 ? '' : 's'}`)
  }

  const filtered = useMemo(
    () =>
      rows.filter(item => {
        const query = search.trim().toLowerCase()

        const matchesQuery =
          !query || `${item.name} ${item.team} ${item.role} ${item.email}`.toLowerCase().includes(query)

        const matchesStatus = statusFilter === 'all' || rowStatus(item) === statusFilter
        const matchesRules = matchesFilterRules(item, filterRules)

        return matchesQuery && matchesStatus && matchesRules
      }),
    [rows, search, statusFilter, filterRules]
  )

  const addFilterRule = (fieldId: string) => {
    const field = FILTERABLE_FIELDS.find(f => f.id === fieldId)

    if (!field) return

    const newRule: FilterRule = {
      id: String(Date.now()),
      fieldId,
      operator: DEFAULT_OPERATOR[field.type],
      value: ''
    }

    setFilterRules(prev => [...prev, newRule])
  }

  const removeFilterRule = (id: string) => {
    setFilterRules(prev => prev.filter(r => r.id !== id))
  }

  const updateFilterRule = (id: string, updates: Partial<FilterRule>) => {
    setFilterRules(prev => prev.map(r => (r.id === id ? { ...r, ...updates } : r)))
  }

  const duplicateFilterRule = (rule: FilterRule) => {
    setFilterRules(prev => [...prev, { ...rule, id: String(Date.now()) }])
  }

  const negateFilterRule = (rule: FilterRule) => {
    const negated = NEGATE_OPERATOR[rule.operator]

    if (negated) updateFilterRule(rule.id, { operator: negated })
  }

  const clearFilters = () => {
    setSearch('')
    setStatusFilter('all')
    setFilterRules([])
  }

  const columns = useMemo<ColumnDef<Employee>[]>(() => {
    const selectColumn: ColumnDef<Employee> = {
      id: 'select',
      header: ({ table }) => (
        <div className='flex min-w-12 items-center justify-center'>
          <Checkbox
            checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && 'indeterminate')}
            onCheckedChange={value => table.toggleAllPageRowsSelected(!!value)}
            aria-label='Select all'
          />
        </div>
      ),
      cell: ({ row }) => (
        <div className='flex min-w-12 items-center justify-center'>
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={value => row.toggleSelected(!!value)}
            aria-label='Select row'
          />
        </div>
      ),
      size: 48,
      minSize: 48,
      enableSorting: false,
      enableHiding: false
    }

    const nameColumn: ColumnDef<Employee> = {
      accessorKey: 'name',
      header: ({ column, table }) => (
        <ColumnHeader
          column={column}
          table={table}
          movableColumns={movableColumns}
          title='Employee'
          headerIcon={
            <IconPlaceholder
              lucide='UserIcon'
              tabler='IconUser'
              hugeicons='UserIcon'
              phosphor='UserIcon'
              remixicon='RiUserLine'
            />
          }
        />
      ),
      cell: ({ row }) => {
        const streak = presentStreak(row.original)

        return (
          <div className='flex min-w-0 items-center gap-2.5'>
            <Avatar className='size-9 shrink-0'>
              {showAvatars && <AvatarImage src={row.original.avatar} alt={row.original.name} loading='lazy' />}
              <AvatarFallback className='text-xs'>{row.original.avatarFallback}</AvatarFallback>
            </Avatar>
            <div className='min-w-0'>
              <div className='flex min-w-0 items-center gap-1.5'>
                <p className='truncate font-medium'>{row.original.name}</p>
                {streak >= 3 && (
                  <Badge
                    variant='outline'
                    className='border-primary/20 bg-primary/10 text-primary h-5 shrink-0 gap-0.5 px-1.5 text-[10px] font-semibold'
                  >
                    <IconPlaceholder
                      lucide='ZapIcon'
                      tabler='IconBolt'
                      hugeicons='FlashIcon'
                      phosphor='LightningIcon'
                      remixicon='RiFlashlightLine'
                      className='size-2.5'
                    />
                    {streak}d streak
                  </Badge>
                )}
              </div>
              <p className='text-muted-foreground truncate text-xs'>{row.original.role}</p>
            </div>
          </div>
        )
      },
      size: 230
    }

    const attendanceColumn: ColumnDef<Employee> = {
      id: 'attendance',
      header: ({ column, table }) => (
        <ColumnHeader
          column={column}
          table={table}
          movableColumns={movableColumns}
          title='Attendance'
          headerIcon={
            <IconPlaceholder
              lucide='ClockIcon'
              tabler='IconClock'
              hugeicons='Clock01Icon'
              phosphor='ClockIcon'
              remixicon='RiTimeLine'
            />
          }
        />
      ),
      cell: ({ row }) => (
        <AttendanceStrip
          employee={row.original}
          onUpdateDays={(dayIndexes, status) => updateDays(row.original, dayIndexes, status)}
          showWeekends={showWeekends}
        />
      ),
      enableSorting: false,
      size: 260
    }

    const trendColumn: ColumnDef<Employee> = {
      id: 'trend',
      header: ({ column, table }) => (
        <ColumnHeader
          column={column}
          table={table}
          movableColumns={movableColumns}
          title='Trend'
          headerIcon={
            <IconPlaceholder
              lucide='TrendingUpIcon'
              tabler='IconTrendingUp'
              hugeicons='ChartLineData01Icon'
              phosphor='TrendUpIcon'
              remixicon='RiLineChartLine'
            />
          }
        />
      ),
      cell: ({ row }) => {
        const change = weekOverWeekChange(row.original)
        const positive = change >= 0

        return (
          <div className='flex items-center gap-2'>
            <TrendSparkline id={row.original.id} values={row.original.weeklyTrend} />
            <span
              className={cn(
                'inline-flex items-center gap-0.5 text-xs font-semibold tabular-nums',
                positive ? 'text-emerald-600 dark:text-emerald-400' : 'text-destructive'
              )}
            >
              {positive ? (
                <IconPlaceholder
                  lucide='ArrowUpRightIcon'
                  tabler='IconArrowUpRight'
                  hugeicons='ArrowUpRight01Icon'
                  phosphor='ArrowUpRightIcon'
                  remixicon='RiArrowRightUpLine'
                  className='size-3 shrink-0'
                />
              ) : (
                <IconPlaceholder
                  lucide='ArrowDownRightIcon'
                  tabler='IconArrowDownRight'
                  hugeicons='ArrowDownRight01Icon'
                  phosphor='ArrowDownRightIcon'
                  remixicon='RiArrowRightDownLongLine'
                  className='size-3 shrink-0'
                />
              )}
              {positive ? '+' : ''}
              {formatHours(change)}
            </span>
          </div>
        )
      },
      size: 160
    }

    const momentumColumn: ColumnDef<Employee> = {
      id: 'momentum',
      accessorFn: row => momentumTrend(row).state,
      header: ({ column, table }) => (
        <ColumnHeader
          column={column}
          table={table}
          movableColumns={movableColumns}
          title='Momentum'
          headerIcon={
            <IconPlaceholder
              lucide='ActivityIcon'
              tabler='IconActivity'
              hugeicons='Activity03Icon'
              phosphor='PulseIcon'
              remixicon='RiPulseLine'
            />
          }
        />
      ),
      cell: ({ row }) => {
        const { state, diff } = momentumTrend(row.original)
        const cfg = MOMENTUM_CONFIG[state]

        return (
          <div className='flex flex-col gap-1'>
            <span className={cn('inline-flex w-fit items-center gap-1.5 text-sm font-medium', cfg.textClass)}>
              {cloneElement(cfg.icon, { className: 'size-3.5 shrink-0' })}
              {cfg.label}
            </span>
            {diff !== 0 && (
              <span className='text-muted-foreground text-[11px] tabular-nums'>
                {diff > 0 ? '+' : ''}
                {formatHours(diff)} vs earlier weeks
              </span>
            )}
          </div>
        )
      },
      size: 150
    }

    const avgWeeklyColumn: ColumnDef<Employee> = {
      id: 'avgWeekly',
      accessorFn: row => avgWeeklyHours(row),
      header: ({ column, table }) => (
        <ColumnHeader
          column={column}
          table={table}
          movableColumns={movableColumns}
          title='Avg / Week'
          headerIcon={
            <IconPlaceholder
              lucide='ClockIcon'
              tabler='IconClock'
              hugeicons='Clock01Icon'
              phosphor='ClockIcon'
              remixicon='RiTimeLine'
            />
          }
        />
      ),
      cell: ({ row }) => {
        const trend = row.original.weeklyTrend
        const avg = avgWeeklyHours(row.original)
        const min = trend.length ? Math.min(...trend) : 0
        const max = trend.length ? Math.max(...trend) : 0

        return (
          <div className='flex flex-col gap-1'>
            <span className='text-sm font-medium tabular-nums'>{formatHours(avg)}</span>
            <span className='text-muted-foreground text-[11px] tabular-nums'>
              {formatHours(min)} – {formatHours(max)} range
            </span>
          </div>
        )
      },
      size: 110
    }

    const consistencyColumn: ColumnDef<Employee> = {
      id: 'consistency',
      accessorFn: row => consistencyLevel(row),
      header: ({ column, table }) => (
        <ColumnHeader
          column={column}
          table={table}
          movableColumns={movableColumns}
          title='Consistency'
          headerIcon={
            <IconPlaceholder
              lucide='CircleCheckBigIcon'
              tabler='IconCircleCheck'
              hugeicons='CheckmarkCircle02Icon'
              phosphor='CheckCircleIcon'
              remixicon='RiCheckboxCircleLine'
            />
          }
        />
      ),
      cell: ({ row }) => {
        const level = consistencyLevel(row.original)
        const cfg = CONSISTENCY_CONFIG[level]
        const stdDev = weeklyStdDev(row.original)
        const filledBars = level === 'very-consistent' ? 3 : level === 'consistent' ? 2 : 1

        return (
          <div className='flex items-center gap-2'>
            <div className='flex items-end gap-0.5' aria-hidden='true'>
              {[0, 1, 2].map(barIndex => (
                <span
                  key={barIndex}
                  className={cn('w-1 rounded-sm', barIndex < filledBars ? cfg.dotClass : 'bg-muted')}
                  style={{ height: `${8 + barIndex * 4}px` }}
                />
              ))}
            </div>
            <div className='flex flex-col gap-0.5'>
              <span className='text-sm font-medium'>{cfg.label}</span>
              <span className='text-muted-foreground text-[11px] tabular-nums'>±{formatHours(stdDev)} swing</span>
            </div>
          </div>
        )
      },
      size: 150
    }

    const projectedColumn: ColumnDef<Employee> = {
      id: 'projected',
      accessorFn: row => projectedNextWeek(row),
      header: ({ column, table }) => (
        <ColumnHeader
          column={column}
          table={table}
          movableColumns={movableColumns}
          title='Projected Next Week'
          headerIcon={
            <IconPlaceholder
              lucide='SparklesIcon'
              tabler='IconSparkles'
              hugeicons='SparklesIcon'
              phosphor='SparkleIcon'
              remixicon='RiMagicLine'
            />
          }
        />
      ),
      cell: ({ row }) => {
        const projected = projectedNextWeek(row.original)
        const target = row.original.targetHours
        const onTrack = target ? projected >= target * 0.95 : true

        return (
          <div className='flex flex-col items-center gap-1 text-center'>
            <span className='flex items-center justify-center gap-1.5'>
              <IconPlaceholder
                lucide='SparklesIcon'
                tabler='IconSparkles'
                hugeicons='SparklesIcon'
                phosphor='SparkleIcon'
                remixicon='RiMagicLine'
                className='text-primary size-3 shrink-0'
              />
              <span className='text-primary text-sm font-medium tabular-nums'>~{formatHours(projected)}</span>
            </span>
            <span className='text-muted-foreground text-[11px]'>{onTrack ? 'On track' : 'Below target'}</span>
          </div>
        )
      },
      size: 130
    }

    const totalColumn: ColumnDef<Employee> = {
      id: 'total',
      accessorFn: row => totalHours(row),
      header: ({ column, table }) => (
        <ColumnHeader
          column={column}
          table={table}
          movableColumns={movableColumns}
          title='Hours'
          headerIcon={
            <IconPlaceholder
              lucide='ClockIcon'
              tabler='IconClock'
              hugeicons='Clock01Icon'
              phosphor='ClockIcon'
              remixicon='RiTimeLine'
            />
          }
        />
      ),
      cell: ({ row }) => {
        const total = totalHours(row.original)
        const target = row.original.targetHours
        const pct = target ? Math.round((total / target) * 100) : 0
        const value = variance(row.original)

        const tone =
          value < 0 ? ROW_STATUS_TONE.behind : ROW_STATUS_TONE[rowStatus(row.original) === 'over' ? 'over' : 'on-track']

        return (
          <div className='flex flex-col gap-1'>
            <span className='text-sm font-medium tabular-nums'>
              {formatHours(total)} <span className='text-muted-foreground font-normal'>/ {formatHours(target)}</span>
            </span>
            <span className={cn('inline-flex items-center gap-1 text-[11px] tabular-nums', tone.text)}>
              {value < 0 ? (
                <IconPlaceholder
                  lucide='ArrowDownIcon'
                  tabler='IconArrowDown'
                  hugeicons='ArrowDown01Icon'
                  phosphor='ArrowDownIcon'
                  remixicon='RiArrowDownLine'
                  className='size-3 shrink-0'
                />
              ) : (
                <IconPlaceholder
                  lucide='ArrowUpIcon'
                  tabler='IconArrowUp'
                  hugeicons='ArrowUp01Icon'
                  phosphor='ArrowUpIcon'
                  remixicon='RiArrowUpLine'
                  className='size-3 shrink-0'
                />
              )}
              {value > 0 ? '+' : ''}
              {formatHours(value)} ({pct}%)
            </span>
          </div>
        )
      },
      size: 140
    }

    const changeColumn: ColumnDef<Employee> = {
      id: 'change',
      accessorFn: row => weekOverWeekChange(row),
      header: ({ column, table }) => (
        <ColumnHeader
          column={column}
          table={table}
          movableColumns={movableColumns}
          title='WoW Change'
          headerIcon={
            <IconPlaceholder
              lucide='ArrowUpDownIcon'
              tabler='IconArrowsDownUp'
              hugeicons='ArrowUpDownIcon'
              phosphor='CaretUpDownIcon'
              remixicon='RiArrowUpDownLine'
            />
          }
        />
      ),
      cell: ({ row }) => {
        const change = weekOverWeekChange(row.original)

        return (
          <span
            className={cn(
              'text-sm font-medium tabular-nums',
              change >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-destructive'
            )}
          >
            {change >= 0 ? '+' : ''}
            {formatHours(change)}
          </span>
        )
      },
      size: 100
    }

    const targetColumn: ColumnDef<Employee> = {
      id: 'target',
      accessorFn: row => row.targetHours,
      header: ({ column, table }) => (
        <ColumnHeader
          column={column}
          table={table}
          movableColumns={movableColumns}
          title='Target'
          headerIcon={
            <IconPlaceholder
              lucide='TargetIcon'
              tabler='IconTarget'
              hugeicons='Target01Icon'
              phosphor='TargetIcon'
              remixicon='RiFocus2Line'
            />
          }
        />
      ),
      cell: ({ row }) => (
        <EditableTargetCell value={row.original.targetHours} onCommit={next => updateTarget(row.original.id, next)} />
      ),
      size: 110
    }

    const leaveBalanceColumn: ColumnDef<Employee> = {
      id: 'leaveBalance',
      accessorFn: row => row.leaveAllowance - row.leaveUsed,
      header: ({ column, table }) => (
        <ColumnHeader
          column={column}
          table={table}
          movableColumns={movableColumns}
          title='Leave Balance'
          headerIcon={
            <IconPlaceholder
              lucide='CalendarIcon'
              tabler='IconCalendar'
              hugeicons='Calendar04Icon'
              phosphor='CalendarBlankIcon'
              remixicon='RiCalendarLine'
            />
          }
        />
      ),
      cell: ({ row }) => {
        const { leaveAllowance } = row.original
        const remaining = Math.max(0, leaveAllowance - row.original.leaveUsed)
        const pct = leaveAllowance ? Math.round((remaining / leaveAllowance) * 100) : 0

        const tone =
          remaining <= 3 ? ROW_STATUS_TONE.behind : remaining <= 7 ? ROW_STATUS_TONE.over : ROW_STATUS_TONE['on-track']

        return (
          <div className='flex flex-col gap-1'>
            <span className='text-sm font-medium tabular-nums'>
              {remaining}d <span className='text-muted-foreground font-normal'>/ {leaveAllowance}d</span>
            </span>
            <div className='bg-muted h-1.5 w-16 overflow-hidden rounded-full'>
              <div className={cn('h-full rounded-full', tone.bar)} style={{ width: `${Math.min(100, pct)}%` }} />
            </div>
            {remaining <= 3 ? (
              <span className='text-destructive text-[11px] font-medium'>Low balance</span>
            ) : (
              <span className='text-muted-foreground text-[11px] tabular-nums'>{pct}% remaining</span>
            )}
          </div>
        )
      },
      size: 130
    }

    const statusColumn: ColumnDef<Employee> = {
      id: 'status',
      accessorFn: row => rowStatus(row),
      header: ({ column, table }) => (
        <ColumnHeader
          column={column}
          table={table}
          movableColumns={movableColumns}
          title='Status'
          headerIcon={
            <IconPlaceholder
              lucide='CircleCheckBigIcon'
              tabler='IconCircleCheck'
              hugeicons='CheckmarkCircle02Icon'
              phosphor='CheckCircleIcon'
              remixicon='RiCheckboxCircleLine'
            />
          }
        />
      ),
      cell: ({ row }) => {
        const status = rowStatus(row.original)
        const cfg = STATUS_CONFIG[status]

        return (
          <div className='flex flex-col gap-1'>
            <Badge className={cn('h-auto w-fit rounded-sm px-1.5', cfg.className)}>{cfg.label}</Badge>
            <span className='text-muted-foreground text-[11px]'>{cfg.note}</span>
          </div>
        )
      },
      size: 130
    }

    const approvalColumn: ColumnDef<Employee> = {
      id: 'approval',
      accessorFn: row => row.approvalStatus,
      header: ({ column, table }) => (
        <ColumnHeader
          column={column}
          table={table}
          movableColumns={movableColumns}
          title='Approval'
          headerIcon={
            <IconPlaceholder
              lucide='CircleCheckBigIcon'
              tabler='IconCircleCheck'
              hugeicons='CheckmarkCircle02Icon'
              phosphor='CheckCircleIcon'
              remixicon='RiCheckboxCircleLine'
            />
          }
        />
      ),
      cell: ({ row }) => {
        const approved = row.original.approvalStatus === 'approved'

        return (
          <button
            type='button'
            onClick={() => toggleApproval(row.original.id)}
            className={cn(
              'flex flex-col items-start gap-1 rounded-md px-1.5 py-1 text-left',
              !approved && 'hover:bg-muted'
            )}
          >
            <span
              className={cn(
                'inline-flex items-center gap-1.5 text-xs font-medium',
                approved ? 'text-emerald-600 dark:text-emerald-400' : 'text-muted-foreground'
              )}
            >
              {approved ? (
                <IconPlaceholder
                  lucide='CircleCheckBigIcon'
                  tabler='IconCircleCheck'
                  hugeicons='CheckmarkCircle02Icon'
                  phosphor='CheckCircleIcon'
                  remixicon='RiCheckboxCircleLine'
                  className='size-3.5'
                />
              ) : (
                <IconPlaceholder
                  lucide='CircleIcon'
                  tabler='IconCircle'
                  hugeicons='CircleIcon'
                  phosphor='CircleIcon'
                  remixicon='RiCircleLine'
                  className='size-3.5'
                />
              )}
              {approved ? 'Approved' : 'Pending'}
            </span>
            <span className='text-muted-foreground pl-[21px] text-[11px]'>
              {approved ? 'Finalized' : 'Awaiting review'}
            </span>
          </button>
        )
      },
      size: 130
    }

    const actionsColumn: ColumnDef<Employee> = {
      id: 'actions',
      header: () => <span className='text-muted-foreground block text-center font-medium'>Actions</span>,
      cell: ({ row }) => (
        <div className='flex items-center justify-center'>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant='ghost' size='icon-sm' aria-label={`Actions for ${row.original.name}`}>
                <IconPlaceholder
                  lucide='EllipsisIcon'
                  tabler='IconDots'
                  hugeicons='MoreHorizontalIcon'
                  phosphor='DotsThreeIcon'
                  remixicon='RiMoreLine'
                />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent collisionPadding={16} align='end' className='min-w-36'>
              <DropdownMenuItem
                disabled={row.original.approvalStatus === 'approved'}
                onClick={() => approveEmployee(row.original.id)}
              >
                Approve
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant='destructive' onClick={() => setPendingDelete(row.original)}>
                Remove employee
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
      size: 70,
      enableHiding: false
    }

    return viewMode === 'raw'
      ? [
          selectColumn,
          nameColumn,
          attendanceColumn,
          totalColumn,
          changeColumn,
          targetColumn,
          leaveBalanceColumn,
          statusColumn,
          approvalColumn,
          actionsColumn
        ]
      : [
          selectColumn,
          nameColumn,
          trendColumn,
          momentumColumn,
          avgWeeklyColumn,
          consistencyColumn,
          projectedColumn,
          approvalColumn,
          actionsColumn
        ]
  }, [viewMode, movableColumns, showWeekends, showAvatars])

  const table = useReactTable({
    data: filtered,
    columns,
    getRowId: row => row.id,
    enableColumnPinning: true,
    enableRowSelection: true,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onColumnOrderChange: setColumnOrder,
    onColumnPinningChange: setColumnPinning,
    onColumnVisibilityChange: setColumnVisibility,
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    state: { columnOrder, columnPinning, columnVisibility, sorting, rowSelection }
  })

  const selectedEmployees = table.getSelectedRowModel().rows.map(row => row.original)

  const approveSelected = () => {
    const ids = new Set(selectedEmployees.map(item => item.id))

    setRows(previous => previous.map(item => (ids.has(item.id) ? { ...item, approvalStatus: 'approved' } : item)))
    toast.success(`Approved ${ids.size} timesheet${ids.size === 1 ? '' : 's'}`)
    setRowSelection({})
  }

  const exportSelected = (format: 'csv' | 'excel' | 'json' | 'pdf') => {
    const exportTable = [
      [
        'Employee',
        'Team',
        'Role',
        ...DAY_LABELS,
        'Total',
        'Target',
        'Variance',
        'Utilization',
        'Leave Balance',
        'Status',
        'Risk',
        'Approval'
      ],
      ...selectedEmployees.map(item => [
        item.name,
        item.team,
        item.role,
        ...item.days.map(day => (day.status === 'weekend' ? '-' : formatHours(day.hours))),
        formatHours(totalHours(item)),
        formatHours(item.targetHours),
        formatHours(variance(item)),
        `${item.targetHours ? Math.round((totalHours(item) / item.targetHours) * 100) : 0}%`,
        `${Math.max(0, item.leaveAllowance - item.leaveUsed)}d`,
        STATUS_CONFIG[rowStatus(item)].label,
        isDeclining(item) ? 'Declining' : '',
        item.approvalStatus === 'approved' ? 'Approved' : 'Pending'
      ])
    ]

    const [headers, ...body] = exportTable

    if (format === 'csv') {
      const csvContent = exportTable.map(line => line.join(',')).join('\n')

      downloadFile(csvContent, 'selected-employees.csv', 'text/csv;charset=utf-8;')
    } else if (format === 'excel') {
      const htmlRows = body.map(line => `<tr>${line.map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('')
      const html = `<table><tr>${headers.map(header => `<th>${header}</th>`).join('')}</tr>${htmlRows}</table>`

      downloadFile(html, 'selected-employees.xls', 'application/vnd.ms-excel')
    } else if (format === 'json') {
      downloadFile(JSON.stringify(selectedEmployees, null, 2), 'selected-employees.json', 'application/json')
    } else {
      printHtml(buildPrintHtml('Selected Employees', exportTable))
    }

    toast.success(`Exported ${selectedEmployees.length} selected employee${selectedEmployees.length === 1 ? '' : 's'}`)
  }

  const groupedEntries: [string, Row<Employee>[]][] = (() => {
    const map = new Map<string, Row<Employee>[]>()

    table.getSortedRowModel().rows.forEach(row => {
      const key = row.original.team

      if (!map.has(key)) map.set(key, [])
      map.get(key)!.push(row)
    })

    return TEAM_ORDER.filter(key => map.has(key)).map(key => [key, map.get(key)!] as [string, Row<Employee>[]])
  })()

  const toggleTeam = (key: string) => {
    setCollapsedTeams(previous => {
      const next = new Set(previous)

      if (next.has(key)) next.delete(key)
      else next.add(key)

      return next
    })
  }

  const expandAll = () => setCollapsedTeams(new Set())
  const collapseAll = () => setCollapsedTeams(new Set(groupedEntries.map(([key]) => key)))

  const isFiltering = search.trim().length > 0 || statusFilter !== 'all' || filterRules.length > 0

  const allTeamsCollapsed = groupedEntries.length > 0 && groupedEntries.every(([key]) => collapsedTeams.has(key))

  const toggleExpandCollapse = () => (allTeamsCollapsed ? expandAll() : collapseAll())

  const stats = useMemo(
    () => ({
      total: filtered.length,
      avgAttendance: filtered.length
        ? Math.round(filtered.reduce((sum, item) => sum + attendanceRate(item), 0) / filtered.length)
        : 0,
      declining: filtered.filter(isDeclining).length
    }),
    [filtered]
  )

  const buildExportTable = () => {
    const exportRows = table.getSortedRowModel().rows.map(row => row.original)

    return [
      [
        'Employee',
        'Team',
        'Role',
        ...DAY_LABELS,
        'Total',
        'Target',
        'Variance',
        'Utilization',
        'Leave Balance',
        'Status',
        'Risk',
        'Approval'
      ],
      ...exportRows.map(item => [
        item.name,
        item.team,
        item.role,
        ...item.days.map(day => (day.status === 'weekend' ? '-' : formatHours(day.hours))),
        formatHours(totalHours(item)),
        formatHours(item.targetHours),
        formatHours(variance(item)),
        `${item.targetHours ? Math.round((totalHours(item) / item.targetHours) * 100) : 0}%`,
        `${Math.max(0, item.leaveAllowance - item.leaveUsed)}d`,
        STATUS_CONFIG[rowStatus(item)].label,
        isDeclining(item) ? 'Declining' : '',
        item.approvalStatus === 'approved' ? 'Approved' : 'Pending'
      ])
    ]
  }

  const downloadFile = (content: string, filename: string, type: string) => {
    const link = document.createElement('a')

    link.href = URL.createObjectURL(new Blob([content], { type }))
    link.download = filename
    link.click()
    URL.revokeObjectURL(link.href)
  }

  const exportCsv = () => {
    const exportTable = buildExportTable()
    const csv = exportTable.map(row => row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(',')).join('\n')

    downloadFile(csv, 'employee-attendance.csv', 'text/csv;charset=utf-8;')
    toast.success(`Exported ${exportTable.length - 1} employees as CSV`)
  }

  const exportExcel = () => {
    const exportTable = buildExportTable()
    const tsv = exportTable.map(row => row.join('\t')).join('\n')

    downloadFile(tsv, 'employee-attendance.xls', 'application/vnd.ms-excel')
    toast.success(`Exported ${exportTable.length - 1} employees as Excel`)
  }

  const exportJson = () => {
    const [headers, ...body] = buildExportTable()
    const records = body.map(row => Object.fromEntries(headers.map((header, index) => [header, row[index]])))

    downloadFile(JSON.stringify(records, null, 2), 'employee-attendance.json', 'application/json')
    toast.success(`Exported ${records.length} employees as JSON`)
  }

  const exportPdf = () => {
    printHtml(buildPrintHtml('Team Attendance', buildExportTable()))
  }

  return (
    <div className='w-full'>
      {/* Page Title Bar */}
      <div className='flex flex-col gap-3 border-b px-4 py-4 sm:flex-row sm:items-center sm:justify-between'>
        <div>
          <h2 className='text-foreground text-lg font-semibold tracking-tight'>Team Attendance</h2>
          <p className='text-muted-foreground mt-0.5 text-xs'>
            {stats.total} employees · {stats.avgAttendance}% avg attendance · {stats.declining} at risk
          </p>
        </div>
        <Button className='gap-1.5' onClick={() => setFormDialogOpen(true)}>
          <IconPlaceholder
            lucide='PlusIcon'
            tabler='IconPlus'
            hugeicons='PlusSignIcon'
            phosphor='PlusIcon'
            remixicon='RiAddLine'
            className='size-4'
          />
          Add Employee
        </Button>
      </div>

      {/* Toolbar */}
      <div className='flex flex-col gap-3 border-b p-4'>
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <div className='bg-muted flex w-fit flex-wrap items-center rounded-lg p-1'>
            <Button
              size='sm'
              variant={viewMode === 'raw' ? 'outline' : 'ghost'}
              className={cn(
                'h-8 rounded-md px-3 text-xs shadow-none',
                viewMode === 'raw' && 'bg-background hover:bg-background shadow-xs'
              )}
              onClick={() => setViewMode('raw')}
            >
              Attendance
            </Button>
            <Button
              size='sm'
              variant={viewMode === 'trend' ? 'outline' : 'ghost'}
              className={cn(
                'h-8 rounded-md px-3 text-xs shadow-none',
                viewMode === 'trend' && 'bg-background hover:bg-background shadow-xs'
              )}
              onClick={() => setViewMode('trend')}
            >
              Trend
            </Button>
          </div>
          <div className='flex w-full flex-wrap items-center gap-2 sm:w-auto'>
            <ApprovalQueuePopover rows={rows} onApproveTeam={approveTeam} onApproveAllPending={approveAllPending} />
            <Select value={statusFilter} onValueChange={value => setStatusFilter(value as 'all' | RowStatus)}>
              <SelectTrigger className='w-40 max-w-full'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {STATUS_ITEMS.map(item => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
            <Button variant='outline' onClick={toggleExpandCollapse}>
              {allTeamsCollapsed ? 'Expand all' : 'Collapse all'}
            </Button>
          </div>
        </div>
        <div className='grid grid-cols-2 items-center gap-2 border-t pt-3 sm:flex sm:flex-wrap'>
          <div className='relative col-span-2 w-full min-w-0 flex-auto sm:w-auto sm:max-w-70 sm:min-w-56 sm:flex-1'>
            <IconPlaceholder
              lucide='SearchIcon'
              tabler='IconSearch'
              hugeicons='SearchIcon'
              phosphor='MagnifyingGlassIcon'
              remixicon='RiSearchLine'
              className='text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2'
            />
            <Input
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder='Search employees, teams, or roles...'
              className='pl-9'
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
                  className='size-3.5'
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
          {isFiltering && (
            <Button variant='outline' className='order-last col-span-2 sm:order-none' onClick={clearFilters}>
              Clear filters
            </Button>
          )}
          <div className='contents sm:ml-auto sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:gap-2'>
            <CustomizeMenu
              density={density}
              onDensityChange={setDensity}
              rowStripes={rowStripes}
              onRowStripesChange={setRowStripes}
              columnBorders={columnBorders}
              onColumnBordersChange={setColumnBorders}
              showAvatars={showAvatars}
              onShowAvatarsChange={setShowAvatars}
              showWeekends={showWeekends}
              onShowWeekendsChange={setShowWeekends}
              movableColumns={movableColumns}
              onMovableColumnsChange={setMovableColumns}
              onReset={() => {
                setDensity('compact')
                setRowStripes(false)
                setColumnBorders(false)
                setShowAvatars(true)
                setShowWeekends(true)
                setMovableColumns(true)
                setColumnOrder([])
                setColumnPinning({})
                setColumnVisibility(DEFAULT_COLUMN_VISIBILITY)
              }}
            />
            <ColumnVisibilityMenu table={table} />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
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
              </DropdownMenuTrigger>
              <DropdownMenuContent collisionPadding={16} align='end'>
                <DropdownMenuItem onClick={exportCsv}>Export CSV</DropdownMenuItem>
                <DropdownMenuItem onClick={exportExcel}>Export for Excel</DropdownMenuItem>
                <DropdownMenuItem onClick={exportJson}>Export JSON</DropdownMenuItem>
                <DropdownMenuItem onClick={exportPdf}>Export PDF</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Filter Rule Chips Bar */}
        {filterRules.length > 0 && (
          <div className='flex flex-wrap items-center gap-2 border-t pt-3'>
            {filterRules.map(rule => {
              const field = FILTERABLE_FIELDS.find(f => f.id === rule.fieldId)

              if (!field) return null
              const operators = OPERATORS_BY_TYPE[field.type]

              return (
                <div
                  key={rule.id}
                  className='border-input has-[input:focus]:ring-ring/50 flex h-9 w-auto flex-nowrap items-center gap-2 rounded-md border px-2.5 has-[input:focus]:ring-[3px]'
                >
                  <div className='flex shrink-0 items-center gap-1.5'>
                    {cloneElement(field.icon, { className: 'text-muted-foreground size-3.5 shrink-0' })}
                    <span className='text-sm font-medium whitespace-nowrap'>{field.label}</span>
                  </div>
                  <div className='bg-border h-5 w-px shrink-0' />
                  <Select
                    value={rule.operator}
                    onValueChange={(val: string) => val && updateFilterRule(rule.id, { operator: val })}
                  >
                    <SelectTrigger className='text-muted-foreground h-7 w-auto shrink-0 gap-1 border-none bg-transparent px-0 shadow-none focus-visible:ring-0'>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent align='start'>
                      <SelectGroup>
                        {operators.map(op => (
                          <SelectItem key={op.value} value={op.value}>
                            {op.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  <div className='bg-border h-5 w-px shrink-0' />
                  {field.type === 'select' && field.options ? (
                    <Select
                      value={rule.value}
                      onValueChange={(val: string) => val && updateFilterRule(rule.id, { value: val })}
                    >
                      <SelectTrigger className='h-7 w-auto min-w-24 shrink-0 border-none bg-transparent px-0 shadow-none focus-visible:ring-0'>
                        <SelectValue placeholder='Select...' />
                      </SelectTrigger>
                      <SelectContent
                        align='start'
                        className='max-h-64 min-w-56 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
                      >
                        <SelectGroup>
                          {field.options.map(opt => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  ) : (
                    <Input
                      type={field.type === 'number' ? 'number' : 'text'}
                      placeholder='Value...'
                      value={rule.value}
                      onChange={e => updateFilterRule(rule.id, { value: e.target.value })}
                      className='h-7 w-24 shrink-0 border-none bg-transparent px-0 shadow-none focus-visible:ring-0'
                    />
                  )}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant='ghost'
                        size='icon'
                        className='size-6 shrink-0'
                        aria-label={`More options for ${field.label} filter`}
                      >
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
                    <DropdownMenuContent collisionPadding={16} align='end' className='w-36'>
                      <DropdownMenuItem onClick={() => duplicateFilterRule(rule)}>
                        <IconPlaceholder
                          lucide='CopyIcon'
                          tabler='IconCopy'
                          hugeicons='CopyIcon'
                          phosphor='CopyIcon'
                          remixicon='RiFileCopyLine'
                          className='size-4'
                        />
                        <span>Duplicate</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        disabled={!NEGATE_OPERATOR[rule.operator]}
                        onClick={() => negateFilterRule(rule)}
                      >
                        <IconPlaceholder
                          lucide='ArrowLeftRightIcon'
                          tabler='IconArrowsLeftRight'
                          hugeicons='ArrowLeftRightIcon'
                          phosphor='ArrowsLeftRightIcon'
                          remixicon='RiArrowLeftRightLine'
                          className='size-4'
                        />
                        <span>Negate</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem variant='destructive' onClick={() => removeFilterRule(rule.id)}>
                        <IconPlaceholder
                          lucide='Trash2Icon'
                          tabler='IconTrash'
                          hugeicons='Delete02Icon'
                          phosphor='TrashIcon'
                          remixicon='RiDeleteBinLine'
                          className='size-4'
                        />
                        <span>Remove</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              )
            })}
          </div>
        )}
      </div>
      <div className='overflow-x-auto border-b'>
        <Table className='min-w-[1000px]'>
          <TableBody>
            {groupedEntries.length ? (
              groupedEntries.flatMap(([team, teamRows]) => {
                const collapsed = !isFiltering && collapsedTeams.has(team)

                const avgAttendance = Math.round(
                  teamRows.reduce((sum, row) => sum + attendanceRate(row.original), 0) / teamRows.length
                )

                const avgVariance =
                  Math.round((teamRows.reduce((sum, row) => sum + variance(row.original), 0) / teamRows.length) * 10) /
                  10

                const avgLeaveBalance = Math.round(
                  teamRows.reduce(
                    (sum, row) => sum + Math.max(0, row.original.leaveAllowance - row.original.leaveUsed),
                    0
                  ) / teamRows.length
                )

                const lowLeaveCount = teamRows.filter(
                  row => Math.max(0, row.original.leaveAllowance - row.original.leaveUsed) <= 3
                ).length

                const approvedCount = teamRows.filter(row => row.original.approvalStatus === 'approved').length
                const pendingCount = teamRows.length - approvedCount

                return [
                  <TableRow key={`team-${team}`} className='bg-muted/40 hover:bg-muted/40'>
                    <TableCell colSpan={columns.length} className='h-10 py-2'>
                      <div className='flex w-full items-center gap-2'>
                        <button
                          type='button'
                          className='flex items-center gap-2 text-left'
                          onClick={() => toggleTeam(team)}
                        >
                          <IconPlaceholder
                            lucide='ChevronRightIcon'
                            tabler='IconChevronRight'
                            hugeicons='ArrowRight01Icon'
                            phosphor='CaretRightIcon'
                            remixicon='RiArrowRightSLine'
                            className={cn('size-3.5 shrink-0 transition-transform', !collapsed && 'rotate-90')}
                          />
                          <span className='font-medium'>{team}</span>
                          <span className='text-muted-foreground tabular-nums'>{teamRows.length}</span>
                        </button>
                        <span className='text-muted-foreground ml-auto flex items-center gap-4 text-xs'>
                          <span>
                            Avg attendance{' '}
                            <span className='text-foreground font-medium tabular-nums'>{avgAttendance}%</span>
                          </span>
                          <span>
                            Avg variance{' '}
                            <span
                              className={cn(
                                'font-medium tabular-nums',
                                avgVariance < 0
                                  ? 'text-destructive'
                                  : avgVariance > 0
                                    ? 'text-amber-600 dark:text-amber-400'
                                    : 'text-foreground'
                              )}
                            >
                              {avgVariance > 0 ? '+' : ''}
                              {formatHours(avgVariance)}
                            </span>
                          </span>
                          <span>
                            Avg leave{' '}
                            <span
                              className={cn(
                                'font-medium tabular-nums',
                                lowLeaveCount > 0 ? 'text-destructive' : 'text-foreground'
                              )}
                            >
                              {avgLeaveBalance}d left
                            </span>
                          </span>
                          <span>
                            <span className='text-foreground font-medium tabular-nums'>{approvedCount}</span>/
                            {teamRows.length} approved
                          </span>
                        </span>
                        {pendingCount > 0 && (
                          <Button
                            size='sm'
                            variant='outline'
                            className='h-6 shrink-0 px-2 text-xs'
                            onClick={() => approveTeam(team)}
                          >
                            Approve all
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>,
                  ...(collapsed
                    ? []
                    : table.getHeaderGroups().map(group => (
                        <TableRow key={`${team}-columns-${group.id}`} className='hover:bg-card'>
                          {group.headers.map(header => (
                            <TableHead
                              key={header.id}
                              style={{ width: `${header.getSize()}px`, ...pinStyles(header.column) }}
                              className={cn(
                                'bg-muted/20',
                                header.column.id === 'select' ? 'px-0' : 'first:pl-4',
                                density === 'compact' ? 'h-8 text-xs' : 'h-10 text-xs',
                                columnBorders && 'border-r last:border-r-0'
                              )}
                            >
                              {header.isPlaceholder
                                ? null
                                : flexRender(header.column.columnDef.header, header.getContext())}
                            </TableHead>
                          ))}
                        </TableRow>
                      ))),
                  ...(collapsed
                    ? []
                    : teamRows.map((row, rowIndex) => (
                        <TableRow
                          key={row.id}
                          className={cn(rowStripes && rowIndex % 2 === 1 && 'bg-muted/50 hover:bg-muted/70')}
                        >
                          {row.getVisibleCells().map(cell => (
                            <TableCell
                              key={cell.id}
                              style={{ width: `${cell.column.getSize()}px`, ...pinStyles(cell.column) }}
                              className={cn(
                                cell.column.id === 'select' ? 'px-0' : 'first:pl-4',
                                density === 'compact' ? 'py-1.5 text-xs' : 'py-2.5 text-sm',
                                columnBorders && 'border-r last:border-r-0',
                                cell.column.getIsPinned() && 'bg-background'
                              )}
                            >
                              {flexRender(cell.column.columnDef.cell, cell.getContext())}
                            </TableCell>
                          ))}
                        </TableRow>
                      )))
                ]
              })
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className='h-28 text-center'>
                  <p className='font-medium'>No employees found</p>
                  <p className='text-muted-foreground mt-1 text-sm'>Try removing a search term or filter.</p>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className='px-4 py-3'>
        <p className='text-muted-foreground text-sm tabular-nums'>
          {filtered.length} employee{filtered.length === 1 ? '' : 's'} across {groupedEntries.length} team
          {groupedEntries.length === 1 ? '' : 's'}
        </p>
        {viewMode === 'raw' && (
          <p className='text-muted-foreground mt-1 text-xs'>
            Click or drag across days in the Attendance column to update attendance status.
          </p>
        )}
      </div>

      {/* Floating Bulk Actions Bar */}
      {selectedEmployees.length > 0 && (
        <div className='bg-background/95 supports-[backdrop-filter]:bg-background/80 fixed bottom-6 left-1/2 z-30 flex max-w-[calc(100vw-2rem)] -translate-x-1/2 flex-wrap items-center justify-center gap-x-3 gap-y-2 rounded-xl border p-2 shadow-lg backdrop-blur-md'>
          <Badge variant='secondary' className='ml-1 h-6 font-medium'>
            {selectedEmployees.length} selected
          </Badge>
          <div className='bg-border hidden h-4 w-px sm:block' />
          <div className='flex flex-wrap items-center justify-center gap-1.5'>
            <Button size='sm' variant='outline' className='h-7 gap-1 text-xs' onClick={approveSelected}>
              <IconPlaceholder
                lucide='CircleCheckBigIcon'
                tabler='IconCircleCheck'
                hugeicons='CheckmarkCircle02Icon'
                phosphor='CheckCircleIcon'
                remixicon='RiCheckboxCircleLine'
                className='size-3.5'
              />
              Approve
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size='sm' variant='outline' className='h-7 gap-1 text-xs'>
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
              </DropdownMenuTrigger>
              <DropdownMenuContent collisionPadding={16} align='end'>
                <DropdownMenuItem onClick={() => exportSelected('csv')}>Export CSV</DropdownMenuItem>
                <DropdownMenuItem onClick={() => exportSelected('excel')}>Export for Excel</DropdownMenuItem>
                <DropdownMenuItem onClick={() => exportSelected('json')}>Export JSON</DropdownMenuItem>
                <DropdownMenuItem onClick={() => exportSelected('pdf')}>Export PDF</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button
              size='sm'
              variant='ghost'
              className='text-muted-foreground h-7 px-2 text-xs'
              onClick={() => setRowSelection({})}
            >
              Deselect
            </Button>
          </div>
        </div>
      )}

      <AlertDialog open={Boolean(pendingDelete)} onOpenChange={open => !open && setPendingDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove employee</AlertDialogTitle>
            <AlertDialogDescription>
              This removes {pendingDelete?.name} from this demo table. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant='destructive'
              onClick={() => {
                if (pendingDelete) setRows(previous => previous.filter(item => item.id !== pendingDelete.id))
                setPendingDelete(null)
                toast.success('Employee removed')
              }}
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <EmployeeFormDialog open={formDialogOpen} onOpenChange={setFormDialogOpen} onSave={addEmployee} />
    </div>
  )
}

export default EmployeeDatatable
