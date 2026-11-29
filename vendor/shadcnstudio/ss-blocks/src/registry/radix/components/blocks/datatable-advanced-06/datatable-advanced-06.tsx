'use client'

import type { ReactElement } from 'react'
import { cloneElement, createContext, useCallback, useContext, useId, useMemo, useState } from 'react'

import type {
  Column,
  ColumnDef,
  ColumnOrderState,
  RowSelectionState,
  SortingState,
  Table as TanstackTable,
  VisibilityState
} from '@tanstack/react-table'
import { flexRender, getCoreRowModel, getSortedRowModel, useReactTable } from '@tanstack/react-table'
import { toast } from 'sonner'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList
} from '@/components/ui/command'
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
import { useIsMobile } from '@/hooks/use-mobile'
import { usePagination } from '@/hooks/use-pagination'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card'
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
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

export type Priority = 'essential' | 'strategic' | 'discretionary'

export type BudgetLine = {
  id: string
  name: string
  department: string
  owner: string
  ownerAvatar: string
  priority: Priority
  cap: number
  months: number[]
  notes?: string
}

const QUARTERS = [
  { label: 'Q1', months: [0, 1, 2] },
  { label: 'Q2', months: [3, 4, 5] },
  { label: 'Q3', months: [6, 7, 8] },
  { label: 'Q4', months: [9, 10, 11] }
]

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const PAGE_SIZE_OPTIONS = [6, 10, 20]

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0
})

const formatCurrency = (value: number) => currencyFormatter.format(value)

const compactCurrencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 1
})

const formatCurrencyCompact = (value: number) => compactCurrencyFormatter.format(value)

const hashString = (value: string) => {
  let hash = 0

  for (let index = 0; index < value.length; index++) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0
  }

  return hash
}

const getInitials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase() ?? '')
    .join('')

const slugify = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

/** Deterministic line-item code so the Line item column carries a scannable identifier, not just a name. */
const lineItemCode = (id: string) => `BL-${1000 + (hashString(id) % 9000)}`

/** Each icon is a literal <IconPlaceholder> element (never spread from a variable) so every icon-library prop stays statically analyzable. */
const LINE_ITEM_ICONS: ReactElement<{ className?: string }>[] = [
  <IconPlaceholder
    key='receipt'
    lucide='ReceiptTextIcon'
    tabler='IconReceipt2'
    hugeicons='Invoice03Icon'
    phosphor='ReceiptIcon'
    remixicon='RiBillLine'
  />,
  <IconPlaceholder
    key='wallet'
    lucide='WalletIcon'
    tabler='IconWallet'
    hugeicons='WalletIcon'
    phosphor='WalletIcon'
    remixicon='RiWalletLine'
  />,
  <IconPlaceholder
    key='credit-card'
    lucide='CreditCardIcon'
    tabler='IconCreditCard'
    hugeicons='CreditCardIcon'
    phosphor='CreditCardIcon'
    remixicon='RiBankCardLine'
  />,
  <IconPlaceholder
    key='tag'
    lucide='TagIcon'
    tabler='IconTag'
    hugeicons='Tag01Icon'
    phosphor='TagIcon'
    remixicon='RiPriceTag3Line'
  />,
  <IconPlaceholder
    key='shopping-bag'
    lucide='ShoppingBagIcon'
    tabler='IconShoppingBag'
    hugeicons='ShoppingBag01Icon'
    phosphor='ShoppingBagIcon'
    remixicon='RiShoppingBag3Line'
  />,
  <IconPlaceholder
    key='file-text'
    lucide='FileTextIcon'
    tabler='IconFileText'
    hugeicons='File01Icon'
    phosphor='FileTextIcon'
    remixicon='RiFileTextLine'
  />,
  <IconPlaceholder
    key='package'
    lucide='PackageIcon'
    tabler='IconPackage'
    hugeicons='PackageIcon'
    phosphor='PackageIcon'
    remixicon='RiBox3Line'
  />,
  <IconPlaceholder
    key='layers'
    lucide='LayersIcon'
    tabler='IconStack'
    hugeicons='Layers01Icon'
    phosphor='StackIcon'
    remixicon='RiStackLine'
  />
]

/** Deterministic per-row icon so the Line item column doesn't read as one repeated glyph down the whole table. */
const lineItemIcon = (id: string) => LINE_ITEM_ICONS[hashString(id) % LINE_ITEM_ICONS.length]

const OWNER_TITLES: Record<string, string> = {
  'Maya Chen': 'Marketing Lead',
  'Jordan Patel': 'Content Manager',
  'Alex Rivera': 'Engineering Manager',
  'Sam Okafor': 'DevOps Lead',
  'Priya Shah': 'Sales Ops Manager',
  'Liam Novak': 'Sales Director',
  'Nina Torres': 'Operations Manager',
  'Chris Dube': 'Logistics Lead',
  'Omar Haddad': 'Facilities Manager'
}

const ownerTitle = (owner: string) => OWNER_TITLES[owner] ?? 'Budget Owner'

/** Each icon is a literal <IconPlaceholder> element (never spread from a variable) so every icon-library prop stays statically analyzable. */
const DEPARTMENT_ICONS: Record<string, ReactElement<{ className?: string }>> = {
  Marketing: (
    <IconPlaceholder
      lucide='MegaphoneIcon'
      tabler='IconSpeakerphone'
      hugeicons='MegaphoneIcon'
      phosphor='MegaphoneIcon'
      remixicon='RiMegaphoneLine'
    />
  ),
  Engineering: (
    <IconPlaceholder
      lucide='CodeIcon'
      tabler='IconCode'
      hugeicons='SourceCodeIcon'
      phosphor='CodeIcon'
      remixicon='RiCodeLine'
    />
  ),
  Sales: (
    <IconPlaceholder
      lucide='TrendingUpIcon'
      tabler='IconTrendingUp'
      hugeicons='TradeUpIcon'
      phosphor='TrendUpIcon'
      remixicon='RiLineChartLine'
    />
  ),
  Operations: (
    <IconPlaceholder
      lucide='SettingsIcon'
      tabler='IconSettings'
      hugeicons='Settings01Icon'
      phosphor='GearIcon'
      remixicon='RiSettings3Line'
    />
  ),
  Facilities: (
    <IconPlaceholder
      lucide='Building2Icon'
      tabler='IconBuilding'
      hugeicons='Building02Icon'
      phosphor='BuildingsIcon'
      remixicon='RiBuilding3Line'
    />
  )
}

const DEFAULT_DEPARTMENT_ICON = DEPARTMENT_ICONS.Facilities

const departmentIcon = (value: string) => DEPARTMENT_ICONS[value] ?? DEFAULT_DEPARTMENT_ICON

const getRowTotal = (row: BudgetLine) => row.months.reduce((sum, value) => sum + value, 0)

/** Next-year projection from the H1→H2 growth trend — reused by both the Spend Trend and Forecast columns. */
const getForecast = (row: BudgetLine) => {
  const firstHalf = row.months.slice(0, 6).reduce((sum, value) => sum + value, 0)
  const secondHalf = row.months.slice(6).reduce((sum, value) => sum + value, 0)
  const growthRate = firstHalf > 0 ? (secondHalf - firstHalf) / firstHalf : 0
  const total = getRowTotal(row)

  return { amount: total * (1 + growthRate), growthRate }
}

/** Non-destructive scaling used by the scenario simulator — every visual in the block reads from this, never mutating real data until Apply. */
const applyScenarioToRow = (row: BudgetLine, pct: number): BudgetLine => ({
  ...row,
  months: row.months.map(value => Math.max(Math.round(value * (1 + pct / 100)), 0))
})

type PaceTone = 'on-pace' | 'near-cap' | 'over-cap'

const PACE_TONE_CLASSES: Record<
  PaceTone,
  {
    text: string
    bar: string
    dot: string
    chip: string
    wash: string
    hoverWash: string
    activeWash: string
    activeBorder: string
  }
> = {
  'on-pace': {
    text: 'text-emerald-600 dark:text-emerald-400',
    bar: 'bg-emerald-600 dark:bg-emerald-400',
    dot: 'bg-emerald-600 dark:bg-emerald-400',
    chip: 'bg-emerald-600/10 dark:bg-emerald-400/10',
    wash: 'bg-gradient-to-br from-emerald-600/5 to-transparent dark:from-emerald-400/5',
    hoverWash: 'hover:from-emerald-600/10 dark:hover:from-emerald-400/10',
    activeWash: 'from-emerald-600/15 dark:from-emerald-400/15',
    activeBorder: 'border-emerald-600/30 dark:border-emerald-400/30'
  },
  'near-cap': {
    text: 'text-amber-600 dark:text-amber-400',
    bar: 'bg-amber-600 dark:bg-amber-400',
    dot: 'bg-amber-600 dark:bg-amber-400',
    chip: 'bg-amber-600/10 dark:bg-amber-400/10',
    wash: 'bg-gradient-to-br from-amber-600/5 to-transparent dark:from-amber-400/5',
    hoverWash: 'hover:from-amber-600/10 dark:hover:from-amber-400/10',
    activeWash: 'from-amber-600/15 dark:from-amber-400/15',
    activeBorder: 'border-amber-600/30 dark:border-amber-400/30'
  },
  'over-cap': {
    text: 'text-destructive',
    bar: 'bg-destructive',
    dot: 'bg-destructive',
    chip: 'bg-destructive/10',
    wash: 'bg-gradient-to-br from-destructive/5 to-transparent',
    hoverWash: 'hover:from-destructive/10',
    activeWash: 'from-destructive/15',
    activeBorder: 'border-destructive/30'
  }
}

/** The one headline metric allowed real tri-color — every other bar in this block stays neutral primary. */
const PACE_LABELS: Record<PaceTone, string> = {
  'on-pace': 'On pace',
  'near-cap': 'Near cap',
  'over-cap': 'Over cap'
}

const PACE_TONE_ICONS: Record<PaceTone, ReactElement<{ className?: string }>> = {
  'on-pace': (
    <IconPlaceholder
      lucide='CircleCheckIcon'
      tabler='IconCircleCheck'
      hugeicons='CheckmarkCircle02Icon'
      phosphor='CheckCircleIcon'
      remixicon='RiCheckboxCircleLine'
    />
  ),
  'near-cap': (
    <IconPlaceholder
      lucide='TriangleAlertIcon'
      tabler='IconAlertTriangle'
      hugeicons='Alert02Icon'
      phosphor='WarningIcon'
      remixicon='RiAlertLine'
    />
  ),
  'over-cap': (
    <IconPlaceholder
      lucide='CircleAlertIcon'
      tabler='IconAlertCircle'
      hugeicons='AlertCircleIcon'
      phosphor='WarningCircleIcon'
      remixicon='RiErrorWarningLine'
    />
  )
}

const getPaceTone = (ratio: number): PaceTone => {
  if (ratio <= 1) return 'on-pace'
  if (ratio <= 1.1) return 'near-cap'

  return 'over-cap'
}

/** Cumulative spend vs. a flat "on track" line, month by month — a trend, not a static snapshot. */
const cumulativePaceTrend = (months: number[], cap: number): number[] => {
  const monthlyTarget = cap / 12
  let cumulative = 0

  return months.map((value, index) => {
    cumulative += value
    const expected = monthlyTarget * (index + 1)

    return expected ? cumulative / expected : 0
  })
}

/**
 * A tone badge + a line of cumulative pace vs. "on track" — not a bar, not a ring. Shows the
 * trajectory that produced today's %, not just a fill level.
 */
const PaceIndicator = ({
  ratio,
  tone,
  months,
  cap
}: {
  ratio: number
  tone: PaceTone
  months: number[]
  cap: number
}) => (
  <div className='flex flex-col gap-1'>
    <div className='flex items-center gap-2'>
      <span className={cn('text-sm font-semibold tabular-nums', PACE_TONE_CLASSES[tone].text)}>
        {Math.round(ratio * 100)}%
      </span>
      <span
        className={cn(
          'rounded-full px-2 py-0.5 text-[10px] font-medium',
          PACE_TONE_CLASSES[tone].chip,
          PACE_TONE_CLASSES[tone].text
        )}
      >
        {PACE_LABELS[tone]}
      </span>
    </div>
    <AreaSparkline
      values={cumulativePaceTrend(months, cap)}
      reference={1}
      showArea={false}
      width={76}
      height={16}
      className={PACE_TONE_CLASSES[tone].text}
    />
  </div>
)

/**
 * Hand-rolled gradient-filled area path (no chart library) — displays a clean trend curve.
 */
const AreaSparkline = ({
  values,
  reference,
  width = 96,
  height = 24,
  showArea = true,
  showDots = false,
  showReferenceLine = false,
  className
}: {
  values: number[]
  reference?: number
  width?: number
  height?: number
  showArea?: boolean
  showDots?: boolean
  showReferenceLine?: boolean
  className?: string
}) => {
  const gradientId = useId()
  const max = Math.max(...values, reference ?? 0, 1)
  const stepX = values.length > 1 ? width / (values.length - 1) : 0

  const points = values.map((value, index) => [
    values.length > 1 ? index * stepX : width / 2,
    height - Math.max((value / max) * height, 1)
  ])

  const linePath = points.map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)}`).join(' ')
  const areaPath = `${linePath} L${width},${height} L0,${height} Z`
  const referenceY = reference !== undefined ? height - (reference / max) * height : undefined

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio='none'
      className={cn('text-primary overflow-visible', className)}
      aria-hidden='true'
    >
      {showArea && (
        <defs>
          <linearGradient id={gradientId} x1='0' y1='0' x2='0' y2='1'>
            <stop offset='0%' stopColor='currentColor' stopOpacity='0.3' />
            <stop offset='100%' stopColor='currentColor' stopOpacity='0' />
          </linearGradient>
        </defs>
      )}
      {showReferenceLine && referenceY !== undefined && (
        <line
          x1={0}
          y1={referenceY}
          x2={width}
          y2={referenceY}
          className='stroke-muted-foreground/40'
          strokeWidth='1'
          strokeDasharray='2 2'
        />
      )}
      {showArea && <path d={areaPath} fill={`url(#${gradientId})`} />}
      <path
        d={linePath}
        fill='none'
        className='stroke-current'
        strokeWidth='1.5'
        strokeLinecap='round'
        strokeLinejoin='round'
      />
      {showDots &&
        referenceY !== undefined &&
        points.map(
          ([x, y], index) =>
            values[index] > (reference ?? 0) && <circle key={index} cx={x} cy={y} r='1.4' className='fill-current' />
        )}
    </svg>
  )
}

type CandleSparklineProps = {
  months: number[]
  cap?: number
  reference?: number
  width?: number
  height?: number
  className?: string
}

/**
 * Centered divergence bar chart showing spend variation against a middle horizontal line.
 * Consolidates into 6 bold bi-monthly periods so each bar is clearly visible and longer,
 * extending UP for spend above target pace (solid primary) and DOWN for spend below (subtle primary shade).
 */
const CandleSparkline = ({ months, cap, reference, width = 76, height = 30, className }: CandleSparklineProps) => {
  if (!months || months.length === 0) {
    return null
  }

  // If 12 months are provided, group into 6 bi-monthly periods for clean, bold visibility
  const periods =
    months.length === 12
      ? [0, 2, 4, 6, 8, 10].map(startIndex => {
          const val = months[startIndex] + months[startIndex + 1]
          const label = `${MONTH_LABELS[startIndex]}–${MONTH_LABELS[startIndex + 1]}`

          return { value: val, label }
        })
      : months.map((val, i) => ({
          value: val,
          label: MONTH_LABELS[i] ?? `P${i + 1}`
        }))

  const periodCount = periods.length
  const totalSpend = periods.reduce((sum, p) => sum + p.value, 0)

  const baseline = reference
    ? reference * (months.length === 12 ? 2 : 1)
    : cap && cap > 0
      ? cap / periodCount
      : totalSpend / periodCount

  const deltas = periods.map(p => p.value - baseline)
  const maxDelta = Math.max(...deltas.map(d => Math.abs(d)), baseline * 0.1, 1)

  const middleY = height / 2
  const paddingY = 2
  const maxBarH = middleY - paddingY
  const minBarH = 5

  const slotWidth = width / periodCount
  const barWidth = Math.max(4, Math.min(6.5, slotWidth - 5))

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={cn('shrink-0 overflow-visible', className)}
      aria-hidden='true'
    >
      <line x1={0} y1={middleY} x2={width} y2={middleY} className='stroke-border' strokeWidth='1' />
      {periods.map((period, i) => {
        const delta = deltas[i]
        const isUp = delta >= 0
        const ratio = Math.abs(delta) / maxDelta
        const barHeight = Math.max(minBarH + Math.pow(ratio, 0.65) * (maxBarH - minBarH), minBarH)

        const slotX = i * slotWidth
        const barX = slotX + (slotWidth - barWidth) / 2
        const barY = isUp ? middleY - barHeight : middleY

        const diffText = `${delta >= 0 ? '+' : ''}${formatCurrency(Math.round(delta))}`

        return (
          <rect
            key={i}
            x={barX}
            y={barY}
            width={barWidth}
            height={barHeight}
            rx={1}
            className={isUp ? 'fill-emerald-600 dark:fill-emerald-400' : 'fill-destructive'}
          >
            <title>{`${period.label}: ${formatCurrency(Math.round(period.value))} (${diffText} vs target pace)`}</title>
          </rect>
        )
      })}
    </svg>
  )
}

/** The row's monthly spend history rendered as a divergence bar chart against the target monthly pace. */
const TrendSparkline = ({ months, cap, width = 76, height = 30, className }: CandleSparklineProps) => (
  <CandleSparkline months={months} cap={cap} width={width} height={height} className={className} />
)

type RowStatus = 'edited' | 'saved'

const STATUS_STYLES: Record<RowStatus, { label: string; className: string }> = {
  edited: { label: 'Edited', className: 'bg-primary/10 text-primary' },
  saved: { label: 'Saved', className: 'bg-muted text-muted-foreground' }
}

const StatusBadge = ({ status }: { status: RowStatus }) => (
  <span
    className={cn(
      'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium',
      STATUS_STYLES[status].className
    )}
  >
    {STATUS_STYLES[status].label}
  </span>
)

const PRIORITY_META: Record<Priority, { label: string; icon: ReactElement<{ className?: string }> }> = {
  essential: {
    label: 'Essential',
    icon: (
      <IconPlaceholder
        lucide='ShieldCheckIcon'
        tabler='IconShieldCheck'
        hugeicons='ShieldCheck'
        phosphor='ShieldCheckIcon'
        remixicon='RiShieldCheckLine'
      />
    )
  },
  strategic: {
    label: 'Strategic',
    icon: (
      <IconPlaceholder
        lucide='TargetIcon'
        tabler='IconTarget'
        hugeicons='Target01Icon'
        phosphor='TargetIcon'
        remixicon='RiFocus2Line'
      />
    )
  },
  discretionary: {
    label: 'Discretionary',
    icon: (
      <IconPlaceholder
        lucide='SparkleIcon'
        tabler='IconSparkles'
        hugeicons='SparklesIcon'
        phosphor='SparkleIcon'
        remixicon='RiSparklingLine'
      />
    )
  }
}

const PriorityBadge = ({ priority }: { priority: Priority }) => (
  <Badge variant='outline' className='gap-1 font-normal'>
    {cloneElement(PRIORITY_META[priority].icon, { className: 'size-3' })}
    {PRIORITY_META[priority].label}
  </Badge>
)

const PRIORITY_ITEMS = (Object.keys(PRIORITY_META) as Priority[]).map(value => ({
  label: PRIORITY_META[value].label,
  value
}))

type FilterFieldType = 'text' | 'number' | 'select'
type FilterFieldId = 'name' | 'owner' | 'department' | 'priority' | 'cap' | 'totalSpend' | 'pacePercent'

type FilterFieldConfig = {
  id: FilterFieldId
  label: string
  type: FilterFieldType
  icon: ReactElement<{ className?: string }>
  options?: { label: string; value: string }[]
}

type ActiveFilter = {
  id: string
  fieldId: FilterFieldId
  operator: string
  value: string
}

const TEXT_OPERATORS = [
  { label: 'Contains', value: 'contains' },
  { label: 'Does not contain', value: 'doesNotContain' },
  { label: 'Is', value: 'is' },
  { label: 'Is not', value: 'isNot' }
]

const NUMBER_OPERATORS = [
  { label: 'Is', value: 'is' },
  { label: 'Is not', value: 'isNot' },
  { label: 'Greater than', value: 'gt' },
  { label: 'Less than', value: 'lt' }
]

const SELECT_OPERATORS = [
  { label: 'Is', value: 'is' },
  { label: 'Is not', value: 'isNot' }
]

const OPERATORS_BY_TYPE: Record<FilterFieldType, { label: string; value: string }[]> = {
  text: TEXT_OPERATORS,
  number: NUMBER_OPERATORS,
  select: SELECT_OPERATORS
}

const DEFAULT_OPERATOR: Record<FilterFieldType, string> = { text: 'contains', number: 'is', select: 'is' }

const NEGATE_OPERATOR: Record<string, string> = {
  contains: 'doesNotContain',
  doesNotContain: 'contains',
  is: 'isNot',
  isNot: 'is',
  gt: 'lt',
  lt: 'gt'
}

const DEFAULT_FILTER_FIELD_ID: FilterFieldId = 'name'

const createDefaultFilters = (): ActiveFilter[] => [
  { id: DEFAULT_FILTER_FIELD_ID, fieldId: DEFAULT_FILTER_FIELD_ID, operator: DEFAULT_OPERATOR.text, value: '' }
]

const BASE_FILTER_FIELDS: FilterFieldConfig[] = [
  {
    id: 'name',
    label: 'Line item',
    type: 'text',
    icon: (
      <IconPlaceholder
        lucide='ReceiptTextIcon'
        tabler='IconReceipt2'
        hugeicons='Invoice03Icon'
        phosphor='ReceiptIcon'
        remixicon='RiBillLine'
      />
    )
  },
  {
    id: 'owner',
    label: 'Owner',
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
    id: 'department',
    label: 'Department',
    type: 'select',
    icon: (
      <IconPlaceholder
        lucide='Building2Icon'
        tabler='IconBuilding'
        hugeicons='Building02Icon'
        phosphor='BuildingsIcon'
        remixicon='RiBuilding3Line'
      />
    )
  },
  {
    id: 'priority',
    label: 'Priority',
    type: 'select',
    icon: (
      <IconPlaceholder
        lucide='TargetIcon'
        tabler='IconTarget'
        hugeicons='Target01Icon'
        phosphor='TargetIcon'
        remixicon='RiFocus2Line'
      />
    ),
    options: PRIORITY_ITEMS
  },
  {
    id: 'cap',
    label: 'Annual Cap',
    type: 'number',
    icon: (
      <IconPlaceholder
        lucide='CircleDollarSignIcon'
        tabler='IconCurrencyDollar'
        hugeicons='DollarCircleIcon'
        phosphor='CurrencyDollarIcon'
        remixicon='RiMoneyDollarCircleLine'
      />
    )
  },
  {
    id: 'totalSpend',
    label: 'Total spend',
    type: 'number',
    icon: (
      <IconPlaceholder
        lucide='WalletIcon'
        tabler='IconWallet'
        hugeicons='WalletIcon'
        phosphor='WalletIcon'
        remixicon='RiWalletLine'
      />
    )
  },
  {
    id: 'pacePercent',
    label: 'Pace %',
    type: 'number',
    icon: (
      <IconPlaceholder
        lucide='PercentIcon'
        tabler='IconCirclePercentage'
        hugeicons='PercentIcon'
        phosphor='PercentIcon'
        remixicon='RiDiscountPercentLine'
      />
    )
  }
]

const getFilterFieldValue = (row: BudgetLine, fieldId: FilterFieldId): string | number => {
  if (fieldId === 'name') return row.name
  if (fieldId === 'owner') return row.owner
  if (fieldId === 'department') return row.department
  if (fieldId === 'priority') return PRIORITY_META[row.priority].label
  if (fieldId === 'cap') return row.cap
  if (fieldId === 'totalSpend') return getRowTotal(row)
  if (fieldId === 'pacePercent') return row.cap ? Math.round((getRowTotal(row) / row.cap) * 100) : 0

  return ''
}

const matchesFilter = (row: BudgetLine, filter: ActiveFilter, fields: FilterFieldConfig[]): boolean => {
  const config = fields.find(field => field.id === filter.fieldId)

  if (!config) return true

  const rawValue = getFilterFieldValue(row, filter.fieldId)

  if (config.type === 'number') {
    if (!filter.value) return true

    const rowNumber = Number(rawValue)
    const filterNumber = Number(filter.value)

    if (Number.isNaN(filterNumber)) return true
    if (filter.operator === 'isNot') return rowNumber !== filterNumber
    if (filter.operator === 'gt') return rowNumber > filterNumber
    if (filter.operator === 'lt') return rowNumber < filterNumber

    return rowNumber === filterNumber
  }

  if (config.type === 'select') {
    if (!filter.value) return true
    if (filter.operator === 'isNot') return String(rawValue) !== filter.value

    return String(rawValue) === filter.value
  }

  const text = String(rawValue).toLowerCase()
  const query = filter.value.toLowerCase()

  if (!query) return true
  if (filter.operator === 'doesNotContain') return !text.includes(query)
  if (filter.operator === 'is') return text === query
  if (filter.operator === 'isNot') return text !== query

  return text.includes(query)
}

const createFilterId = () => Math.random().toString(36).slice(2)

const FilterDivider = ({ className }: { className?: string } = {}) => (
  <div className={cn('bg-primary/20 h-6 w-px shrink-0', className)} />
)

const FilterChip = ({
  filter,
  fields,
  onChange,
  onDuplicate,
  onNegate,
  onRemove
}: {
  filter: ActiveFilter
  fields: FilterFieldConfig[]
  onChange: (next: ActiveFilter) => void
  onDuplicate: () => void
  onNegate: () => void
  onRemove: () => void
}) => {
  const config = fields.find(field => field.id === filter.fieldId)

  if (!config) return null

  const operators = OPERATORS_BY_TYPE[config.type]
  const canNegate = Boolean(NEGATE_OPERATOR[filter.operator])

  return (
    <div className='border-input has-[input:focus]:ring-ring/50 flex min-h-9 w-full flex-wrap items-center gap-2 rounded-md border px-2.5 py-1.5 has-[input:focus]:ring-[3px] sm:h-9 sm:w-auto sm:flex-nowrap sm:overflow-x-auto sm:py-0'>
      <div className='flex shrink-0 items-center gap-1.5'>
        {cloneElement(config.icon, { className: 'text-muted-foreground size-3.5 shrink-0' })}
        <span className='text-sm font-medium whitespace-nowrap'>{config.label}</span>
      </div>
      <div className='basis-full sm:hidden' />
      <FilterDivider className='hidden sm:block' />
      <Select value={filter.operator} onValueChange={value => onChange({ ...filter, operator: value, value: '' })}>
        <SelectTrigger className='text-muted-foreground h-7 w-auto shrink-0 gap-1 border-none bg-transparent px-0 shadow-none focus-visible:ring-0'>
          <SelectValue />
        </SelectTrigger>
        <SelectContent align='start'>
          <SelectGroup>
            {operators.map(operator => (
              <SelectItem key={operator.value} value={operator.value}>
                {operator.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      <FilterDivider />
      {config.type === 'select' && (
        <Select value={filter.value} onValueChange={value => onChange({ ...filter, value })}>
          <SelectTrigger className='h-7 w-auto min-w-24 shrink-0 border-none bg-transparent px-0 shadow-none focus-visible:ring-0'>
            <SelectValue placeholder='Select...' />
          </SelectTrigger>
          <SelectContent align='start'>
            <SelectGroup>
              {config.options?.map(option => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      )}
      {config.type === 'number' && (
        <Input
          type='number'
          placeholder='Value...'
          value={filter.value}
          onChange={event => onChange({ ...filter, value: event.target.value })}
          className='h-7 w-24 shrink-0 border-none bg-transparent px-0 shadow-none focus-visible:ring-0'
        />
      )}
      {config.type === 'text' && (
        <Input
          type='text'
          placeholder='Search...'
          value={filter.value}
          onChange={event => onChange({ ...filter, value: event.target.value })}
          className='h-7 w-28 shrink-0 border-none bg-transparent px-0 shadow-none focus-visible:ring-0'
        />
      )}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant='ghost'
            size='icon'
            className='size-6 shrink-0'
            aria-label={`More options for ${config.label} filter`}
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
        <DropdownMenuContent collisionPadding={16} align='end' className='min-w-30'>
          <DropdownMenuGroup>
            <DropdownMenuItem onClick={onDuplicate}>
              <IconPlaceholder
                lucide='CopyIcon'
                tabler='IconCopy'
                hugeicons='Copy01Icon'
                phosphor='CopyIcon'
                remixicon='RiFileCopyLine'
                className='size-4'
              />
              <span>Duplicate</span>
            </DropdownMenuItem>
            <DropdownMenuItem disabled={!canNegate} onClick={onNegate}>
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
            <DropdownMenuItem variant='destructive' onClick={onRemove}>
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
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

const AddFilterMenu = ({
  availableFields,
  onAdd
}: {
  availableFields: FilterFieldConfig[]
  onAdd: (field: FilterFieldConfig) => void
}) => {
  const [open, setOpen] = useState(false)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant='outline' className='shrink-0 gap-1.5'>
          <IconPlaceholder
            lucide='FilterIcon'
            tabler='IconFilter'
            hugeicons='FilterIcon'
            phosphor='FunnelIcon'
            remixicon='RiFilter3Line'
            className='size-3.5'
          />
          Filters
        </Button>
      </PopoverTrigger>
      <PopoverContent collisionPadding={16} align='start' className='w-50 p-0'>
        <Command>
          <CommandInput placeholder='Search attributes...' />
          <CommandList>
            <CommandEmpty>No attributes found.</CommandEmpty>
            <CommandGroup>
              {availableFields.map(field => (
                <CommandItem
                  key={field.id}
                  value={field.label}
                  onSelect={() => {
                    onAdd(field)
                    setOpen(false)
                  }}
                >
                  {cloneElement(field.icon, { className: 'size-4' })}
                  {field.label}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

const PaceBucketCard = ({
  tone,
  icon,
  count,
  share,
  totalSpend,
  departmentCount,
  trendDelta,
  months,
  active,
  onClick,
  formatMoney = formatCurrency
}: {
  tone: PaceTone
  icon: ReactElement<{ className?: string }>
  count: number
  share: number
  totalSpend: number
  departmentCount: number
  trendDelta: number
  months: number[]
  active: boolean
  onClick: () => void
  formatMoney?: (value: number) => string
}) => {
  const trendPositive = trendDelta <= 0

  return (
    <button
      type='button'
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'relative min-w-52 flex-1 shrink-0 cursor-pointer overflow-hidden rounded-lg border p-3.5 text-left transition-colors',
        PACE_TONE_CLASSES[tone].wash,
        PACE_TONE_CLASSES[tone].hoverWash,
        active ? cn(PACE_TONE_CLASSES[tone].activeWash, PACE_TONE_CLASSES[tone].activeBorder) : 'border-border'
      )}
    >
      <div className='flex items-center justify-between gap-2'>
        <span className='flex items-center gap-1.5 text-sm font-medium'>
          <span
            className={cn('flex size-6 shrink-0 items-center justify-center rounded-md', PACE_TONE_CLASSES[tone].chip)}
          >
            {cloneElement(icon, { className: cn('size-3.5', PACE_TONE_CLASSES[tone].text) })}
          </span>
          {PACE_LABELS[tone]}
        </span>
        <span className='text-muted-foreground text-xs'>
          {count} items · {Math.round(share * 100)}%
        </span>
      </div>
      <div className='mt-1.5 flex items-baseline gap-1.5'>
        <span className={cn('text-xl font-semibold tabular-nums', PACE_TONE_CLASSES[tone].text)}>
          {formatMoney(totalSpend)}
        </span>
        <span
          className={cn(
            'flex items-center gap-0.5 text-xs font-medium whitespace-nowrap',
            trendPositive ? 'text-muted-foreground' : 'text-destructive'
          )}
        >
          {trendPositive ? (
            <IconPlaceholder
              lucide='TrendingDownIcon'
              tabler='IconTrendingDown'
              hugeicons='TradeDownIcon'
              phosphor='TrendDownIcon'
              remixicon='RiLineChartLine'
              className='size-3'
            />
          ) : (
            <IconPlaceholder
              lucide='TrendingUpIcon'
              tabler='IconTrendingUp'
              hugeicons='TradeUpIcon'
              phosphor='TrendUpIcon'
              remixicon='RiLineChartLine'
              className='size-3'
            />
          )}
          {trendPositive ? '' : '+'}
          {Math.round(Math.abs(trendDelta) * 100)}pp H2
        </span>
      </div>
      <div className={cn('mt-2', PACE_TONE_CLASSES[tone].text)}>
        <AreaSparkline values={months} width={200} height={36} className='h-9 w-full text-current' />
      </div>
      <div className='mt-1 flex items-center justify-between text-xs'>
        <span className='text-muted-foreground'>{departmentCount} departments</span>
        <span className={cn('font-medium', PACE_TONE_CLASSES[tone].text)}>{PACE_LABELS[tone]}</span>
      </div>
    </button>
  )
}

const NamePreview = ({ row, status }: { row: BudgetLine; status: RowStatus }) => {
  const total = getRowTotal(row)
  const ratio = row.cap ? total / row.cap : 0
  const tone = getPaceTone(ratio)

  return (
    <HoverCard openDelay={150}>
      <HoverCardTrigger asChild>
        <span className='flex w-full min-w-0 cursor-default items-center gap-2'>
          <span className='bg-muted text-muted-foreground flex size-8 shrink-0 items-center justify-center rounded-md'>
            {cloneElement(lineItemIcon(row.id), { className: 'size-4.5' })}
          </span>
          <span className='flex min-w-0 flex-col'>
            <span className='flex min-w-0 items-center gap-1.5'>
              {status === 'edited' && (
                <span className='bg-primary size-1.5 shrink-0 rounded-full' title='Edited locally, not yet saved' />
              )}
              <span className='min-w-0 truncate text-sm font-medium'>{row.name}</span>
            </span>
            <span className='text-muted-foreground bg-muted w-fit truncate rounded px-1 font-mono text-[10px]'>
              {lineItemCode(row.id)}
            </span>
          </span>
        </span>
      </HoverCardTrigger>
      <HoverCardContent className='w-64 p-3' side='right'>
        <div className='flex items-center gap-2'>
          <Avatar className='size-8 shrink-0'>
            <AvatarImage src={`${row.ownerAvatar}?width=64&format=auto`} alt={row.owner} loading='lazy' />
            <AvatarFallback className='text-xs'>{getInitials(row.owner)}</AvatarFallback>
          </Avatar>
          <div className='min-w-0'>
            <p className='truncate text-sm font-medium'>{row.owner}</p>
            <span className='flex items-center gap-1.5 text-xs'>
              <span className='bg-muted-foreground/50 size-1.5 shrink-0 rounded-full' />
              <span className='text-muted-foreground'>{row.department}</span>
            </span>
          </div>
        </div>
        <div className='mt-3 grid grid-cols-2 gap-2 border-t pt-3 text-xs'>
          <div>
            <p className='text-muted-foreground'>Annual cap</p>
            <p className='font-medium tabular-nums'>{formatCurrency(row.cap)}</p>
          </div>
          <div>
            <p className='text-muted-foreground'>Pace</p>
            <p className={cn('font-medium tabular-nums', PACE_TONE_CLASSES[tone].text)}>{Math.round(ratio * 100)}%</p>
          </div>
        </div>
      </HoverCardContent>
    </HoverCard>
  )
}

const MOVABLE_COLUMN_IDS = ['owner', 'department', 'cap', 'pace', 'forecast', 'priority', 'status']

const MovableColumnsContext = createContext(true)

const ColumnHeaderMenu = ({
  column,
  table,
  title,
  align = 'start'
}: {
  column: Column<BudgetLine, unknown>
  table: TanstackTable<BudgetLine>
  title: string
  align?: 'start' | 'end'
}) => {
  const movableColumns = useContext(MovableColumnsContext)
  const isMobile = useIsMobile()

  const order = table.getState().columnOrder.length
    ? table.getState().columnOrder
    : table.getAllLeafColumns().map(item => item.id)

  const movable = order.filter(id => MOVABLE_COLUMN_IDS.includes(id))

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
          className={cn(
            'w-full gap-1.5 bg-transparent px-0 font-medium hover:bg-transparent focus-visible:bg-transparent data-[state=open]:bg-transparent',
            align === 'end' ? 'justify-end' : 'justify-start'
          )}
        >
          <span className='truncate'>{title}</span>
          {column.getIsSorted() === 'asc' && (
            <IconPlaceholder
              lucide='ArrowUpIcon'
              tabler='IconArrowUp'
              hugeicons='ArrowUp01Icon'
              phosphor='ArrowUpIcon'
              remixicon='RiArrowUpLine'
              className='size-3.5'
            />
          )}
          {column.getIsSorted() === 'desc' && (
            <IconPlaceholder
              lucide='ArrowDownIcon'
              tabler='IconArrowDown'
              hugeicons='ArrowDown01Icon'
              phosphor='ArrowDownIcon'
              remixicon='RiArrowDownLine'
              className='size-3.5'
            />
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        collisionPadding={16}
        align='start'
        className={cn('w-48', isMobile && 'max-w-[calc(100vw-2rem)]')}
      >
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={() => column.toggleSorting(false)}>
            <IconPlaceholder
              lucide='ArrowUpIcon'
              tabler='IconArrowUp'
              hugeicons='ArrowUp01Icon'
              phosphor='ArrowUpIcon'
              remixicon='RiArrowUpLine'
              className='size-4'
            />
            Sort ascending
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => column.toggleSorting(true)}>
            <IconPlaceholder
              lucide='ArrowDownIcon'
              tabler='IconArrowDown'
              hugeicons='ArrowDown01Icon'
              phosphor='ArrowDownIcon'
              remixicon='RiArrowDownLine'
              className='size-4'
            />
            Sort descending
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem disabled={!movableColumns || index <= 0} onClick={() => move(-1)}>
            <IconPlaceholder
              lucide='ArrowLeftIcon'
              tabler='IconArrowLeft'
              hugeicons='ArrowLeft01Icon'
              phosphor='ArrowLeftIcon'
              remixicon='RiArrowLeftLine'
              className='size-4'
            />
            Move to left
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={!movableColumns || index === -1 || index === movable.length - 1}
            onClick={() => move(1)}
          >
            <IconPlaceholder
              lucide='ArrowRightIcon'
              tabler='IconArrowRight'
              hugeicons='ArrowRight01Icon'
              phosphor='ArrowRightIcon'
              remixicon='RiArrowRightLine'
              className='size-4'
            />
            Move to right
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        {isMobile ? (
          <DropdownMenuGroup>
            <DropdownMenuLabel className='flex items-center gap-2'>
              <IconPlaceholder
                lucide='Columns3Icon'
                tabler='IconLayoutColumns'
                hugeicons='LayoutThreeColumnIcon'
                phosphor='ColumnsIcon'
                remixicon='RiLayoutColumnLine'
                className='size-4'
              />
              <span>Columns</span>
            </DropdownMenuLabel>
            {table
              .getAllColumns()
              .filter(col => col.getCanHide())
              .map(col => (
                <DropdownMenuCheckboxItem
                  key={col.id}
                  checked={col.getIsVisible()}
                  onCheckedChange={value => col.toggleVisibility(!!value)}
                  onSelect={e => e.preventDefault()}
                >
                  {COLUMN_LABELS[col.id] ?? col.id}
                </DropdownMenuCheckboxItem>
              ))}
          </DropdownMenuGroup>
        ) : (
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <IconPlaceholder
                lucide='Columns3Icon'
                tabler='IconLayoutColumns'
                hugeicons='LayoutThreeColumnIcon'
                phosphor='ColumnsIcon'
                remixicon='RiLayoutColumnLine'
                className='size-4'
              />
              <span>Columns</span>
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent collisionPadding={16} className='w-44'>
              {table
                .getAllColumns()
                .filter(col => col.getCanHide())
                .map(col => (
                  <DropdownMenuCheckboxItem
                    key={col.id}
                    checked={col.getIsVisible()}
                    onCheckedChange={value => col.toggleVisibility(!!value)}
                    onSelect={e => e.preventDefault()}
                  >
                    {COLUMN_LABELS[col.id] ?? col.id}
                  </DropdownMenuCheckboxItem>
                ))}
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const COLUMN_LABELS: Record<string, string> = {
  owner: 'Owner',
  department: 'Department',
  cap: 'Annual Cap',
  forecast: 'FY27 Forecast',
  priority: 'Priority',
  status: 'Status'
}

const DENSITY_ITEMS = [
  { label: 'Comfortable', value: 'comfortable' },
  { label: 'Compact', value: 'compact' }
]

const CustomizeMenu = ({
  density,
  onDensityChange,
  columnLines,
  onColumnLinesChange,
  rowStripes,
  onRowStripesChange,
  movableColumns,
  onMovableColumnsChange,
  compactCurrency,
  onCompactCurrencyChange,
  highlightOverCap,
  onHighlightOverCapChange,
  onReset
}: {
  density: 'compact' | 'comfortable'
  onDensityChange: (value: 'compact' | 'comfortable') => void
  columnLines: boolean
  onColumnLinesChange: (value: boolean) => void
  rowStripes: boolean
  onRowStripesChange: (value: boolean) => void
  movableColumns: boolean
  onMovableColumnsChange: (value: boolean) => void
  compactCurrency: boolean
  onCompactCurrencyChange: (value: boolean) => void
  highlightOverCap: boolean
  onHighlightOverCapChange: (value: boolean) => void
  onReset: () => void
}) => (
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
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
    </DropdownMenuTrigger>
    <DropdownMenuContent collisionPadding={16} align='end' className='w-64'>
      <p className='text-muted-foreground px-2 pt-1.5 pb-1 text-xs font-medium'>Appearance</p>
      <div className='flex items-center justify-between gap-2 px-2 py-1.5'>
        <span className='text-sm'>Density</span>
        <Select value={density} onValueChange={value => onDensityChange(value as 'compact' | 'comfortable')}>
          <SelectTrigger className='h-7 w-32' onClick={event => event.stopPropagation()}>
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
        <span className='text-sm'>Column lines</span>
        <Switch
          checked={columnLines}
          onCheckedChange={onColumnLinesChange}
          onClick={event => event.stopPropagation()}
        />
      </div>
      <div className='flex items-center justify-between gap-2 px-2 py-1.5'>
        <span className='text-sm'>Row stripes</span>
        <Switch checked={rowStripes} onCheckedChange={onRowStripesChange} onClick={event => event.stopPropagation()} />
      </div>
      <DropdownMenuSeparator />
      <p className='text-muted-foreground px-2 pt-1.5 pb-1 text-xs font-medium'>Columns</p>
      <div className='flex items-center justify-between gap-2 px-2 py-1.5'>
        <span className='text-sm'>Movable columns</span>
        <Switch
          checked={movableColumns}
          onCheckedChange={onMovableColumnsChange}
          onClick={event => event.stopPropagation()}
        />
      </div>
      <DropdownMenuSeparator />
      <p className='text-muted-foreground px-2 pt-1.5 pb-1 text-xs font-medium'>Data</p>
      <div className='flex items-center justify-between gap-2 px-2 py-1.5'>
        <span className='text-sm'>Compact currency</span>
        <Switch
          checked={compactCurrency}
          onCheckedChange={onCompactCurrencyChange}
          onClick={event => event.stopPropagation()}
        />
      </div>
      <div className='flex items-center justify-between gap-2 px-2 py-1.5'>
        <span className='text-sm'>Highlight over budget items</span>
        <Switch
          checked={highlightOverCap}
          onCheckedChange={onHighlightOverCapChange}
          onClick={event => event.stopPropagation()}
        />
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

const SCENARIO_PRESETS = [-20, -10, -5, 5, 10, 20]

/**
 * The block's core unique feature: a non-destructive "what if" simulator for the whole dataset at
 * once — every Pace badge, KPI bucket, Spend Trend chart, and the footer totals re-derive from the
 * scaled preview while this is open, and nothing is written to real data until Apply.
 */
const ScenarioMenu = ({
  open,
  onOpenChange,
  pct,
  onPctChange,
  itemCount,
  actualTotal,
  projectedTotal,
  onApply,
  onDiscard
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  pct: number
  onPctChange: (pct: number) => void
  itemCount: number
  actualTotal: number
  projectedTotal: number
  onApply: () => void
  onDiscard: () => void
}) => {
  const delta = projectedTotal - actualTotal
  const deltaPositive = delta >= 0
  const maxTotal = Math.max(actualTotal, projectedTotal, 1)

  return (
    <Popover
      open={open}
      onOpenChange={next => {
        onOpenChange(next)
        if (!next) onDiscard()
      }}
    >
      <PopoverTrigger asChild>
        <Button
          variant='outline'
          className={cn(
            'border-primary/30 bg-primary/5 hover:bg-primary/10 relative gap-1.5',
            open && 'border-primary text-primary bg-primary/10'
          )}
        >
          <IconPlaceholder
            lucide='FlaskConicalIcon'
            tabler='IconFlask'
            hugeicons='TestTubeIcon'
            phosphor='FlaskIcon'
            remixicon='RiTestTubeLine'
            className='text-primary size-3.5'
          />
          Scenario
          {pct !== 0 ? (
            <Badge variant='secondary' className='h-5 min-w-5 rounded-full px-1 text-xs'>
              {pct > 0 ? '+' : ''}
              {pct}%
            </Badge>
          ) : (
            <span className='relative flex size-1.5' aria-hidden='true'>
              <span className='bg-primary/60 absolute inline-flex size-full animate-ping rounded-full' />
              <span className='bg-primary relative inline-flex size-1.5 rounded-full' />
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent collisionPadding={16} align='end' className='w-80 gap-0 p-0'>
        <div className='border-b p-3.5'>
          <p className='flex items-center gap-1.5 text-sm font-medium'>
            <IconPlaceholder
              lucide='FlaskConicalIcon'
              tabler='IconFlask'
              hugeicons='TestTubeIcon'
              phosphor='FlaskIcon'
              remixicon='RiTestTubeLine'
              className='text-primary size-3.5'
            />
            Budget scenario
          </p>
          <p className='text-muted-foreground mt-1 text-xs'>
            Preview scaling spend across all {itemCount} line items — nothing saves until you apply.
          </p>
        </div>
        <div className='p-3.5'>
          <div className='flex items-center justify-between'>
            <span className='text-muted-foreground text-xs'>Adjustment</span>
            {pct !== 0 && (
              <button
                type='button'
                onClick={() => onPctChange(0)}
                className='text-muted-foreground hover:text-foreground text-xs underline-offset-2 hover:underline'
              >
                Reset
              </button>
            )}
          </div>
          <p
            className={cn(
              'text-3xl font-semibold tabular-nums',
              pct > 0 ? 'text-destructive' : pct < 0 ? 'text-primary' : 'text-muted-foreground'
            )}
          >
            {pct > 0 ? '+' : ''}
            {pct}%
          </p>
          <Slider
            value={[pct]}
            min={-25}
            max={25}
            step={1}
            onValueChange={nextValue => onPctChange(Array.isArray(nextValue) ? nextValue[0] : nextValue)}
            className='mt-3'
          />
          <div className='mt-2 flex flex-wrap items-center gap-1.5'>
            {SCENARIO_PRESETS.map(preset => (
              <Button
                key={preset}
                type='button'
                variant={pct === preset ? 'secondary' : 'outline'}
                size='sm'
                className='h-6 px-2 text-xs'
                onClick={() => onPctChange(preset)}
              >
                {preset > 0 ? '+' : ''}
                {preset}%
              </Button>
            ))}
          </div>
          <div className='mt-3.5 flex flex-col gap-2 rounded-md border p-2.5'>
            <div className='flex items-center justify-between text-xs'>
              <span className='text-muted-foreground'>Actual</span>
              <span className='font-medium tabular-nums'>{formatCurrency(actualTotal)}</span>
            </div>
            <div className='bg-muted h-1.5 overflow-hidden rounded-full'>
              <span
                className='bg-muted-foreground/40 block h-full rounded-full'
                style={{ width: `${Math.max((actualTotal / maxTotal) * 100, 2)}%` }}
              />
            </div>
            <div className='mt-1 flex items-center justify-between text-xs'>
              <span className='text-muted-foreground'>Projected</span>
              <span className='font-semibold tabular-nums'>{formatCurrency(projectedTotal)}</span>
            </div>
            <div className='bg-muted h-1.5 overflow-hidden rounded-full'>
              <span
                className={cn('block h-full rounded-full', deltaPositive ? 'bg-destructive' : 'bg-primary')}
                style={{ width: `${Math.max((projectedTotal / maxTotal) * 100, 2)}%` }}
              />
            </div>
            <div className='flex items-center justify-between border-t pt-2 text-xs'>
              <span className='text-muted-foreground'>Difference</span>
              <span className={cn('font-medium tabular-nums', deltaPositive ? 'text-destructive' : 'text-primary')}>
                {deltaPositive ? '+' : ''}
                {formatCurrency(delta)}
              </span>
            </div>
          </div>
          <div className='mt-3 flex items-center gap-2'>
            <Button type='button' variant='outline' size='sm' className='flex-1' onClick={onDiscard}>
              Discard
            </Button>
            <Button type='button' size='sm' className='flex-1' onClick={onApply} disabled={pct === 0}>
              Apply to all {itemCount}
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

const OWNER_ITEMS = [
  'Maya Chen',
  'Jordan Patel',
  'Alex Rivera',
  'Sam Okafor',
  'Priya Shah',
  'Liam Novak',
  'Nina Torres',
  'Chris Dube',
  'Omar Haddad'
]

/** Gender-matched avatar per owner, picked by hand so the portrait agrees with the name — the hash fallback below can't know gender. */
const OWNER_AVATAR_ID: Record<string, number> = {
  'Maya Chen': 76,
  'Jordan Patel': 77,
  'Alex Rivera': 78,
  'Sam Okafor': 79,
  'Priya Shah': 80,
  'Liam Novak': 74,
  'Nina Torres': 84,
  'Chris Dube': 83,
  'Omar Haddad': 75
}

export const avatarUrl = (name: string) =>
  `https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-${OWNER_AVATAR_ID[name] ?? (hashString(name) % 20) + 74}.png`

type BudgetFormState = {
  name: string
  department: string
  owner: string
  priority: Priority
  cap: string
  months: string[]
  notes: string
}

const emptyFormState = (): BudgetFormState => ({
  name: '',
  department: '',
  owner: '',
  priority: 'strategic',
  cap: '',
  months: Array.from({ length: 12 }, () => '0'),
  notes: ''
})

const formStateFromRow = (row: BudgetLine): BudgetFormState => ({
  name: row.name,
  department: row.department,
  owner: row.owner,
  priority: row.priority,
  cap: String(row.cap),
  months: row.months.map(String),
  notes: row.notes ?? ''
})

/** Add + edit share one form — an advanced Sheet with Details and Monthly Spend tabs, not a one-field dialog. */
const BudgetSheet = ({
  open,
  onOpenChange,
  mode,
  initial,
  departments,
  onSave
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  mode: 'add' | 'edit'
  initial: BudgetLine | null
  departments: string[]
  onSave: (row: BudgetLine) => void
}) => {
  const [tab, setTab] = useState('details')
  const [form, setForm] = useState<BudgetFormState>(() => (initial ? formStateFromRow(initial) : emptyFormState()))
  const [formKey, setFormKey] = useState(initial?.id ?? 'new')

  if ((initial?.id ?? 'new') !== formKey) {
    setFormKey(initial?.id ?? 'new')
    setForm(initial ? formStateFromRow(initial) : emptyFormState())
    setTab('details')
  }

  const capNumber = Number(form.cap) || 0
  const monthNumbers = form.months.map(value => Number(value) || 0)
  const total = monthNumbers.reduce((sum, value) => sum + value, 0)
  const ratio = capNumber ? total / capNumber : 0
  const tone = getPaceTone(ratio)
  const isValid = form.name.trim().length > 0 && Boolean(form.department) && Boolean(form.owner) && capNumber > 0

  const setMonth = (index: number, raw: string) => {
    setForm(previous => ({ ...previous, months: previous.months.map((value, idx) => (idx === index ? raw : value)) }))
  }

  const setQuarterTotal = (quarterIndex: number, raw: string) => {
    const parsed = Number(raw)

    if (!Number.isFinite(parsed) || parsed < 0) return

    const monthIndexes = QUARTERS[quarterIndex].months
    const currentValues = monthIndexes.map(index => Number(form.months[index]) || 0)
    const currentSum = currentValues.reduce((sum, value) => sum + value, 0)

    const nextValues =
      currentSum > 0
        ? currentValues.map(value => Math.round((value / currentSum) * parsed))
        : monthIndexes.map(() => Math.round(parsed / monthIndexes.length))

    setForm(previous => {
      const months = [...previous.months]

      monthIndexes.forEach((monthIndex, idx) => {
        months[monthIndex] = String(nextValues[idx])
      })

      return { ...previous, months }
    })
  }

  const handleSubmit = () => {
    if (!isValid) return

    const row: BudgetLine = {
      id:
        initial?.id ??
        `budget-${slugify(form.department)}-${slugify(form.name)}-${Math.random().toString(36).slice(2, 7)}`,
      name: form.name.trim(),
      department: form.department,
      owner: form.owner,
      ownerAvatar: initial?.ownerAvatar ?? avatarUrl(form.owner),
      priority: form.priority,
      cap: capNumber,
      months: monthNumbers,
      notes: form.notes.trim() || undefined
    }

    onSave(row)
    toast.success(mode === 'add' ? `Added ${row.name} to the budget grid` : `Saved changes to ${row.name}`)
    onOpenChange(false)
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className='flex w-full flex-col gap-0 sm:max-w-lg!'>
        <SheetHeader className='border-b px-6 py-4'>
          <SheetTitle className='flex items-center gap-1.5'>
            {mode === 'add' ? (
              <IconPlaceholder
                lucide='PlusIcon'
                tabler='IconPlus'
                hugeicons='PlusSignIcon'
                phosphor='PlusIcon'
                remixicon='RiAddLine'
                className='text-primary size-3.5'
              />
            ) : (
              <IconPlaceholder
                lucide='PencilLineIcon'
                tabler='IconPencil'
                hugeicons='PencilEdit02Icon'
                phosphor='PencilSimpleLineIcon'
                remixicon='RiPencilLine'
                className='text-primary size-3.5'
              />
            )}
            {mode === 'add' ? 'Add a budget line' : `Edit ${initial?.name ?? 'budget line'}`}
          </SheetTitle>
          <SheetDescription>
            Set the annual cap, owner, and monthly spend — everything can be revisited later.
          </SheetDescription>
        </SheetHeader>
        <Tabs value={tab} onValueChange={value => setTab(String(value))} className='min-h-0 flex-1 gap-0'>
          <TabsList variant='line' className='w-full justify-start rounded-none border-b px-6'>
            <TabsTrigger value='details'>Details</TabsTrigger>
            <TabsTrigger value='monthly'>Monthly spend</TabsTrigger>
          </TabsList>
          <div className='flex-1 overflow-y-auto px-6 py-4'>
            <TabsContent value='details' className='flex flex-col gap-4'>
              <div className='border-primary/20 bg-primary/5 flex items-center gap-3 rounded-lg border p-3'>
                <span className='bg-background text-primary flex size-10 shrink-0 items-center justify-center rounded-md border shadow-sm'>
                  {cloneElement(lineItemIcon(form.name.trim() || 'new-line-item'), { className: 'size-5' })}
                </span>
                <div className='min-w-0 flex-1'>
                  <p className='truncate text-sm font-medium'>{form.name.trim() || 'New line item'}</p>
                  <div className='mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-1'>
                    {form.department ? (
                      <span className='text-muted-foreground flex items-center gap-1 text-xs'>
                        {cloneElement(departmentIcon(form.department), { className: 'size-3' })}
                        {form.department}
                      </span>
                    ) : (
                      <span className='text-muted-foreground text-xs italic'>No department</span>
                    )}
                    {form.owner ? (
                      <span className='text-muted-foreground flex items-center gap-1 text-xs'>
                        <Avatar className='size-4'>
                          <AvatarImage
                            src={`${avatarUrl(form.owner)}?width=32&format=auto`}
                            alt={form.owner}
                            loading='lazy'
                          />
                          <AvatarFallback className='text-[8px]'>{getInitials(form.owner)}</AvatarFallback>
                        </Avatar>
                        {form.owner}
                      </span>
                    ) : (
                      <span className='text-muted-foreground text-xs italic'>No owner</span>
                    )}
                  </div>
                </div>
                {capNumber > 0 && (
                  <div className='shrink-0 text-right'>
                    <p className='text-muted-foreground text-[10px]'>Monthly</p>
                    <p className='text-sm font-semibold tabular-nums'>{formatCurrency(capNumber / 12)}</p>
                  </div>
                )}
              </div>
              <div className='flex flex-col gap-1.5'>
                <Label htmlFor='budget-sheet-name'>Line item</Label>
                <Input
                  id='budget-sheet-name'
                  value={form.name}
                  onChange={event => setForm(previous => ({ ...previous, name: event.target.value }))}
                  placeholder='Paid Search'
                  autoFocus
                />
              </div>
              <div className='flex flex-col gap-1.5'>
                <Label>Priority</Label>
                <div role='radiogroup' className='grid grid-cols-3 gap-2'>
                  {(Object.keys(PRIORITY_META) as Priority[]).map(value => {
                    const meta = PRIORITY_META[value]
                    const checked = form.priority === value

                    return (
                      <button
                        key={value}
                        type='button'
                        role='radio'
                        aria-checked={checked}
                        onClick={() => setForm(previous => ({ ...previous, priority: value }))}
                        className={cn(
                          'hover:bg-muted/60 flex flex-col items-start gap-1.5 rounded-md border p-2.5 text-left transition-colors',
                          checked && 'border-primary bg-primary/5'
                        )}
                      >
                        <span
                          className={cn(
                            'flex size-6 items-center justify-center rounded-md',
                            checked ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
                          )}
                        >
                          {cloneElement(meta.icon, { className: 'size-3.5' })}
                        </span>
                        <span className='text-xs font-medium'>{meta.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
              <div className='grid grid-cols-2 gap-3'>
                <div className='flex flex-col gap-1.5'>
                  <Label htmlFor='budget-sheet-department'>Department</Label>
                  <Select
                    value={form.department}
                    onValueChange={value => setForm(previous => ({ ...previous, department: value }))}
                  >
                    <SelectTrigger id='budget-sheet-department' className='w-full'>
                      <SelectValue placeholder='Select department' />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {departments.map(value => (
                          <SelectItem key={value} value={value}>
                            {value}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
                <div className='flex flex-col gap-1.5'>
                  <Label htmlFor='budget-sheet-owner'>Owner</Label>
                  <Select
                    value={form.owner}
                    onValueChange={value => setForm(previous => ({ ...previous, owner: value }))}
                  >
                    <SelectTrigger id='budget-sheet-owner' className='w-full'>
                      <SelectValue placeholder='Select owner' />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {OWNER_ITEMS.map(value => (
                          <SelectItem key={value} value={value}>
                            <span className='flex items-center gap-2'>
                              <Avatar className='size-5 shrink-0'>
                                <AvatarImage
                                  src={`${avatarUrl(value)}?width=48&format=auto`}
                                  alt={value}
                                  loading='lazy'
                                />
                                <AvatarFallback className='text-[9px]'>{getInitials(value)}</AvatarFallback>
                              </Avatar>
                              {value}
                            </span>
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className='flex flex-col gap-1.5'>
                <Label htmlFor='budget-sheet-cap'>Annual cap</Label>
                <div className='relative'>
                  <span className='text-muted-foreground pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm'>
                    $
                  </span>
                  <Input
                    id='budget-sheet-cap'
                    type='number'
                    min='0'
                    inputMode='numeric'
                    value={form.cap}
                    onChange={event => setForm(previous => ({ ...previous, cap: event.target.value }))}
                    placeholder='60000'
                    className='pl-6'
                  />
                </div>
              </div>
              {capNumber > 0 && (
                <div className='bg-muted/40 rounded-md border p-3'>
                  <div className='flex items-center justify-between text-sm'>
                    <span className='text-muted-foreground'>Pace preview</span>
                    <PaceIndicator ratio={ratio} tone={tone} months={monthNumbers} cap={capNumber} />
                  </div>
                  <div className='mt-3 flex items-center justify-between border-t pt-3'>
                    <span className='text-muted-foreground text-xs'>Spend trend preview</span>
                    <TrendSparkline months={monthNumbers} cap={capNumber} />
                  </div>
                </div>
              )}
              <div className='flex flex-col gap-1.5'>
                <Label htmlFor='budget-sheet-notes'>Notes</Label>
                <Textarea
                  id='budget-sheet-notes'
                  value={form.notes}
                  onChange={event => setForm(previous => ({ ...previous, notes: event.target.value }))}
                  placeholder='Context for approvers — why this cap, what changed since last year, upcoming commitments...'
                  className='min-h-24 resize-none'
                />
              </div>
            </TabsContent>
            <TabsContent value='monthly' className='flex flex-col gap-4'>
              <div className='bg-muted/40 rounded-md border p-3'>
                <div className='flex items-center justify-between text-sm'>
                  <span className='text-muted-foreground'>Total this year</span>
                  <span className='font-semibold tabular-nums'>{formatCurrency(total)}</span>
                </div>
                <div className='mt-2.5 flex items-center justify-between'>
                  <TrendSparkline months={monthNumbers} cap={capNumber} />
                  {(() => {
                    const firstHalf = monthNumbers.slice(0, 6).reduce((sum, value) => sum + value, 0)
                    const secondHalf = monthNumbers.slice(6).reduce((sum, value) => sum + value, 0)
                    const growthRate = firstHalf > 0 ? (secondHalf - firstHalf) / firstHalf : 0
                    const positive = growthRate >= 0

                    return (
                      <span
                        className={cn(
                          'flex items-center gap-0.5 text-xs font-medium',
                          positive ? 'text-primary' : 'text-muted-foreground'
                        )}
                      >
                        {positive ? (
                          <IconPlaceholder
                            lucide='TrendingUpIcon'
                            tabler='IconTrendingUp'
                            hugeicons='TradeUpIcon'
                            phosphor='TrendUpIcon'
                            remixicon='RiLineChartLine'
                            className='size-3'
                          />
                        ) : (
                          <IconPlaceholder
                            lucide='TrendingDownIcon'
                            tabler='IconTrendingDown'
                            hugeicons='TradeDownIcon'
                            phosphor='TrendDownIcon'
                            remixicon='RiLineChartLine'
                            className='size-3'
                          />
                        )}
                        {positive ? '+' : ''}
                        {Math.round(growthRate * 100)}% H2
                      </span>
                    )
                  })()}
                </div>
              </div>
              <div className='grid grid-cols-2 gap-3'>
                {QUARTERS.map((quarter, quarterIndex) => {
                  const quarterMonths = quarter.months.map(index => monthNumbers[index])
                  const quarterTotal = quarterMonths.reduce((sum, value) => sum + value, 0)
                  const quarterMax = Math.max(...quarterMonths, 1)
                  const monthlyPace = capNumber / 12

                  return (
                    <div key={quarter.label} className='rounded-md border p-3'>
                      <div className='mb-2 flex items-center justify-between gap-2'>
                        <span className='flex items-center gap-2 text-sm font-medium'>
                          {quarter.label}
                          <span className='flex h-3.5 items-end gap-0.5' aria-hidden='true'>
                            {quarterMonths.map((value, idx) => (
                              <span
                                key={idx}
                                className={cn(
                                  'w-1 rounded-[1px]',
                                  value > monthlyPace ? 'bg-primary/70' : 'bg-primary/30'
                                )}
                                style={{ height: `${Math.max((value / quarterMax) * 100, 25)}%` }}
                              />
                            ))}
                          </span>
                        </span>
                        <div className='flex items-center gap-1'>
                          <Input
                            value={quarterTotal}
                            onChange={event => setQuarterTotal(quarterIndex, event.target.value)}
                            className='h-7 w-20 rounded-sm px-1.5 text-right text-xs tabular-nums'
                            aria-label={`${quarter.label} total`}
                          />
                        </div>
                      </div>
                      <div className='flex flex-col gap-1.5'>
                        {quarter.months.map(monthIndex => {
                          const value = monthNumbers[monthIndex]

                          return (
                            <div key={monthIndex} className='flex items-center gap-2'>
                              <span className='text-muted-foreground w-8 shrink-0 text-xs'>
                                {MONTH_LABELS[monthIndex]}
                              </span>
                              <Input
                                type='number'
                                min='0'
                                value={form.months[monthIndex]}
                                onChange={event => setMonth(monthIndex, event.target.value)}
                                className='h-7 flex-1 rounded-sm px-1.5 text-right text-xs tabular-nums'
                                aria-label={`${MONTH_LABELS[monthIndex]} amount`}
                              />
                              <span
                                className={cn(
                                  'w-1 shrink-0 self-stretch rounded-full',
                                  value > monthlyPace ? 'bg-primary' : 'bg-primary/30'
                                )}
                              />
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )
                })}
              </div>
            </TabsContent>
          </div>
        </Tabs>
        <SheetFooter className='border-t px-6 py-4'>
          <SheetClose asChild>
            <Button variant='outline'>Cancel</Button>
          </SheetClose>
          <Button onClick={handleSubmit} disabled={!isValid}>
            {mode === 'add' ? 'Add line item' : 'Save changes'}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

const DEFAULT_COLUMN_VISIBILITY: VisibilityState = { forecast: false, priority: false, status: false }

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

const rowsEqual = (a: BudgetLine, b: BudgetLine) =>
  a.name === b.name &&
  a.department === b.department &&
  a.owner === b.owner &&
  a.priority === b.priority &&
  a.cap === b.cap &&
  (a.notes ?? '') === (b.notes ?? '') &&
  a.months.every((value, index) => value === b.months[index])

const BudgetGrid = ({ data }: { data: BudgetLine[] }) => {
  const [rows, setRows] = useState(() =>
    data.map(row => (hashString(row.id) % 5 === 0 ? { ...row, cap: Math.round(row.cap * 1.04) } : row))
  )

  /** The last explicitly saved value for each row, distinct from `data` — a sheet save commits here so it stops reading as "Edited". */
  const [baseline, setBaseline] = useState(data)

  const [budgetSheet, setBudgetSheet] = useState<{ mode: 'add' | 'edit'; rowId?: string } | null>(null)
  const [activeFilters, setActiveFiltersState] = useState<ActiveFilter[]>(createDefaultFilters)
  const [paceFilter, setPaceFilter] = useState<PaceTone | null>(null)
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnOrder, setColumnOrder] = useState<ColumnOrderState>([])
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(DEFAULT_COLUMN_VISIBILITY)
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const [pageIndex, setPageIndex] = useState(0)
  const [pageSize, setPageSize] = useState(PAGE_SIZE_OPTIONS[1])
  const [density, setDensity] = useState<'compact' | 'comfortable'>('comfortable')
  const [columnLines, setColumnLines] = useState(false)
  const [rowStripes, setRowStripes] = useState(false)
  const [movableColumns, setMovableColumns] = useState(true)
  const [compactCurrency, setCompactCurrency] = useState(false)
  const [highlightOverCap, setHighlightOverCap] = useState(false)
  const [scenarioOpen, setScenarioOpen] = useState(false)
  const [scenarioPct, setScenarioPct] = useState(0)

  const formatMoney = compactCurrency ? formatCurrencyCompact : formatCurrency
  const scenarioActive = scenarioOpen && scenarioPct !== 0

  const updateFilters = (updater: (previous: ActiveFilter[]) => ActiveFilter[]) => {
    setActiveFiltersState(updater)
    setPageIndex(0)
  }

  const addFilter = (field: FilterFieldConfig) => {
    updateFilters(previous => [
      ...previous,
      { id: `${field.id}-${createFilterId()}`, fieldId: field.id, operator: DEFAULT_OPERATOR[field.type], value: '' }
    ])
  }

  const duplicateFilter = (filter: ActiveFilter) => {
    updateFilters(previous => {
      const index = previous.findIndex(item => item.id === filter.id)
      const copy = { ...filter, id: `${filter.fieldId}-${createFilterId()}` }

      return [...previous.slice(0, index + 1), copy, ...previous.slice(index + 1)]
    })
  }

  const negateFilter = (filter: ActiveFilter) => {
    const negated = NEGATE_OPERATOR[filter.operator]

    if (!negated) return

    updateFilters(previous => previous.map(item => (item.id === filter.id ? { ...item, operator: negated } : item)))
  }

  const removeFilter = (filter: ActiveFilter) => {
    updateFilters(previous => previous.filter(item => item.id !== filter.id))
  }

  const departments = useMemo(() => [...new Set(data.map(row => row.department))], [data])

  const filterableFields = useMemo<FilterFieldConfig[]>(
    () =>
      BASE_FILTER_FIELDS.map(field =>
        field.id === 'department' ? { ...field, options: departments.map(value => ({ label: value, value })) } : field
      ),
    [departments]
  )

  const availableFields = useMemo(
    () => filterableFields.filter(field => !activeFilters.some(filter => filter.fieldId === field.id)),
    [filterableFields, activeFilters]
  )

  const rowStatus = useMemo(() => {
    const statusByRow = new Map<string, RowStatus>()

    rows.forEach(row => {
      const original = baseline.find(item => item.id === row.id)

      statusByRow.set(row.id, original && !rowsEqual(row, original) ? 'edited' : 'saved')
    })

    return statusByRow
  }, [rows, baseline])

  /** The whole table's single source of truth while a scenario is being previewed — real `rows` are never mutated until Apply. */
  const effectiveRows = useMemo(
    () => (scenarioActive ? rows.map(row => applyScenarioToRow(row, scenarioPct)) : rows),
    [rows, scenarioActive, scenarioPct]
  )

  const scenarioTotals = useMemo(() => {
    const actualTotal = rows.reduce((sum, row) => sum + getRowTotal(row), 0)
    const projectedTotal = rows.reduce((sum, row) => sum + getRowTotal(applyScenarioToRow(row, scenarioPct)), 0)

    return { actualTotal, projectedTotal }
  }, [rows, scenarioPct])

  const paceBuckets = useMemo(() => {
    const buckets: Record<
      PaceTone,
      {
        count: number
        total: number
        departments: Set<string>
        firstHalf: number
        secondHalf: number
        months: number[]
      }
    > = {
      'on-pace': { count: 0, total: 0, departments: new Set(), firstHalf: 0, secondHalf: 0, months: Array(12).fill(0) },
      'near-cap': {
        count: 0,
        total: 0,
        departments: new Set(),
        firstHalf: 0,
        secondHalf: 0,
        months: Array(12).fill(0)
      },
      'over-cap': { count: 0, total: 0, departments: new Set(), firstHalf: 0, secondHalf: 0, months: Array(12).fill(0) }
    }

    effectiveRows.forEach(row => {
      const total = getRowTotal(row)
      const tone = getPaceTone(row.cap ? total / row.cap : 0)
      const bucket = buckets[tone]
      const firstHalf = row.months.slice(0, 6).reduce((sum, value) => sum + value, 0)
      const secondHalf = row.months.slice(6).reduce((sum, value) => sum + value, 0)

      bucket.count += 1
      bucket.total += total
      bucket.departments.add(row.department)
      bucket.firstHalf += firstHalf
      bucket.secondHalf += secondHalf
      row.months.forEach((value, index) => {
        bucket.months[index] += value
      })
    })

    return buckets
  }, [effectiveRows])

  /** The Department column's tone comes from here — the department's own aggregate pace, not an arbitrary per-name hue. */
  const departmentStats = useMemo(() => {
    const stats = new Map<string, { itemCount: number; capSum: number; spendSum: number }>()

    effectiveRows.forEach(row => {
      const entry = stats.get(row.department) ?? { itemCount: 0, capSum: 0, spendSum: 0 }

      entry.itemCount += 1
      entry.capSum += row.cap
      entry.spendSum += getRowTotal(row)
      stats.set(row.department, entry)
    })

    return stats
  }, [effectiveRows])

  const filteredRows = useMemo(() => {
    return effectiveRows.filter(row => {
      if (!activeFilters.every(filter => matchesFilter(row, filter, filterableFields))) return false
      if (!paceFilter) return true

      const total = getRowTotal(row)

      return getPaceTone(row.cap ? total / row.cap : 0) === paceFilter
    })
  }, [effectiveRows, activeFilters, filterableFields, paceFilter])

  const footerTotals = useMemo(() => {
    const capSum = filteredRows.reduce((sum, row) => sum + row.cap, 0)
    const spendSum = filteredRows.reduce((sum, row) => sum + getRowTotal(row), 0)
    const forecastSum = filteredRows.reduce((sum, row) => sum + getForecast(row).amount, 0)
    const paceRatio = capSum ? spendSum / capSum : 0

    return { capSum, spendSum, forecastSum, paceRatio, tone: getPaceTone(paceRatio) }
  }, [filteredRows])

  const resetRow = useCallback(
    (rowId: string) => {
      const original = baseline.find(item => item.id === rowId)

      if (!original) return

      setRows(previous => previous.map(row => (row.id === rowId ? { ...original } : row)))
      toast.success(`Reset ${original.name} to its original budget`)
    },
    [baseline]
  )

  const duplicateRow = useCallback(
    (rowId: string) => {
      const source = rows.find(row => row.id === rowId)

      if (!source) return

      /** Strips any existing "(copy)"/"(copy N)" suffix first, so duplicating a duplicate renumbers flatly instead of stacking "(copy) (copy) (copy)...". */
      const baseName = source.name.replace(/ \(copy(?: \d+)?\)$/, '')
      const copyCount = rows.filter(row => row.name.startsWith(`${baseName} (copy`)).length

      const copy: BudgetLine = {
        ...source,
        id: `${source.id}-copy-${Math.random().toString(36).slice(2, 6)}`,
        name: copyCount === 0 ? `${baseName} (copy)` : `${baseName} (copy ${copyCount + 1})`
      }

      setRows(previous => {
        const index = previous.findIndex(row => row.id === rowId)

        return [...previous.slice(0, index + 1), copy, ...previous.slice(index + 1)]
      })
      toast.success(`Duplicated ${source.name}`)
    },
    [rows]
  )

  const handleSaveRow = (row: BudgetLine) => {
    setRows(previous => {
      if (previous.some(item => item.id === row.id)) return previous.map(item => (item.id === row.id ? row : item))

      return [row, ...previous]
    })
    setBaseline(previous => {
      if (previous.some(item => item.id === row.id)) return previous.map(item => (item.id === row.id ? row : item))

      return [row, ...previous]
    })
  }

  const applyScenario = () => {
    if (scenarioPct === 0) return

    setRows(previous => previous.map(row => applyScenarioToRow(row, scenarioPct)))
    toast.success(`Applied ${scenarioPct > 0 ? '+' : ''}${scenarioPct}% to ${rows.length} line items`)
    setScenarioOpen(false)
    setScenarioPct(0)
  }

  const discardScenario = () => {
    setScenarioOpen(false)
    setScenarioPct(0)
  }

  const columns = useMemo<ColumnDef<BudgetLine>[]>(
    () => [
      {
        id: 'select',
        header: ({ table }) => (
          <Checkbox
            checked={table.getIsAllRowsSelected() || (table.getIsSomeRowsSelected() && 'indeterminate')}
            onCheckedChange={value => table.toggleAllRowsSelected(!!value)}
            aria-label='Select all'
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={value => row.toggleSelected(!!value)}
            aria-label='Select row'
          />
        ),
        size: 36,
        enableSorting: false,
        enableHiding: false
      },
      {
        id: 'name',
        header: ({ column, table }) => <ColumnHeaderMenu column={column} table={table} title='Line item' />,
        accessorFn: row => row.name,
        cell: ({ row }) => <NamePreview row={row.original} status={rowStatus.get(row.original.id) ?? 'saved'} />,
        enableHiding: false,
        enableSorting: true,
        size: 210
      },
      {
        id: 'owner',
        header: ({ column, table }) => <ColumnHeaderMenu column={column} table={table} title='Owner' />,
        accessorFn: row => row.owner,
        cell: ({ row }) => (
          <span className='flex items-center gap-2'>
            <Avatar className='size-8 shrink-0'>
              <AvatarImage
                src={`${row.original.ownerAvatar}?width=48&format=auto`}
                alt={row.original.owner}
                loading='lazy'
              />
              <AvatarFallback className='text-[10px]'>{getInitials(row.original.owner)}</AvatarFallback>
            </Avatar>
            <span className='flex min-w-0 flex-col gap-0.5'>
              <span className='truncate text-sm font-medium'>{row.original.owner}</span>
              <Badge variant='secondary' className='w-fit px-1 text-[10px] font-normal'>
                {ownerTitle(row.original.owner)}
              </Badge>
            </span>
          </span>
        ),
        enableSorting: true,
        size: 180
      },
      {
        id: 'department',
        header: ({ column, table }) => <ColumnHeaderMenu column={column} table={table} title='Department' />,
        accessorFn: row => row.department,
        cell: ({ row }) => {
          const stats = departmentStats.get(row.original.department)
          const paceRatio = stats?.capSum ? stats.spendSum / stats.capSum : 0
          const tone = getPaceTone(paceRatio)

          return (
            <span className='flex items-center gap-2'>
              <span className='bg-muted text-muted-foreground flex size-8 shrink-0 items-center justify-center rounded-md'>
                {cloneElement(departmentIcon(row.original.department), { className: 'size-4.5' })}
              </span>
              <span className='flex min-w-0 flex-col'>
                <span className='truncate text-sm font-medium'>{row.original.department}</span>
                <span className={cn('truncate text-[10px]', PACE_TONE_CLASSES[tone].text)}>
                  {stats?.itemCount ?? 0} items · {Math.round(paceRatio * 100)}% avg
                </span>
              </span>
            </span>
          )
        },
        enableSorting: true,
        size: 150
      },
      {
        id: 'cap',
        header: ({ column, table }) => <ColumnHeaderMenu column={column} table={table} title='Annual Cap' />,
        accessorFn: row => row.cap,
        cell: ({ row }) => (
          <div className='flex flex-col items-center'>
            <span className='tabular-nums'>{formatMoney(row.original.cap)}</span>
            <span className='text-muted-foreground text-[10px] tabular-nums'>
              {formatMoney(row.original.cap / 12)}/mo
            </span>
          </div>
        ),
        enableSorting: true,
        size: 110
      },
      {
        id: 'pace',
        header: ({ column, table }) => <ColumnHeaderMenu column={column} table={table} title='Pace' />,
        accessorFn: row => (row.cap ? getRowTotal(row) / row.cap : 0),
        cell: ({ row }) => {
          const total = getRowTotal(row.original)
          const ratio = row.original.cap ? total / row.original.cap : 0
          const tone = getPaceTone(ratio)

          return <PaceIndicator ratio={ratio} tone={tone} months={row.original.months} cap={row.original.cap} />
        },
        enableHiding: false,
        enableSorting: true,
        size: 140
      },
      {
        id: 'spendTrend',
        header: () => <span className='font-medium'>Spend Trend</span>,
        accessorFn: row => getRowTotal(row),
        cell: ({ row }) => {
          const { growthRate } = getForecast(row.original)
          const positive = growthRate >= 0

          return (
            <button
              type='button'
              onClick={() => setBudgetSheet({ mode: 'edit', rowId: row.original.id })}
              className='group -mx-1 flex items-center gap-2 rounded-sm px-1 py-1'
              aria-label={`Edit monthly spend for ${row.original.name}`}
            >
              <TrendSparkline months={row.original.months} cap={row.original.cap} />
              <span
                className={cn(
                  'flex items-center gap-0.5 text-xs font-medium',
                  positive ? 'text-primary' : 'text-muted-foreground'
                )}
              >
                {positive ? (
                  <IconPlaceholder
                    lucide='TrendingUpIcon'
                    tabler='IconTrendingUp'
                    hugeicons='TradeUpIcon'
                    phosphor='TrendUpIcon'
                    remixicon='RiLineChartLine'
                    className='size-3'
                  />
                ) : (
                  <IconPlaceholder
                    lucide='TrendingDownIcon'
                    tabler='IconTrendingDown'
                    hugeicons='TradeDownIcon'
                    phosphor='TrendDownIcon'
                    remixicon='RiLineChartLine'
                    className='size-3'
                  />
                )}
                {positive ? '+' : ''}
                {Math.round(growthRate * 100)}%
              </span>
              <IconPlaceholder
                lucide='PencilLineIcon'
                tabler='IconPencil'
                hugeicons='PencilEdit02Icon'
                phosphor='PencilSimpleLineIcon'
                remixicon='RiPencilLine'
                className='text-muted-foreground size-3 opacity-0 transition-opacity group-hover:opacity-100'
              />
            </button>
          )
        },
        enableHiding: false,
        enableSorting: true,
        size: 170
      },
      {
        id: 'forecast',
        header: ({ column, table }) => <ColumnHeaderMenu column={column} table={table} title='FY27 Forecast' />,
        accessorFn: row => getForecast(row).amount,
        cell: ({ row }) => {
          const { amount, growthRate } = getForecast(row.original)
          const positive = growthRate >= 0

          return (
            <div className='flex flex-col'>
              <span className='text-sm font-medium tabular-nums'>{formatMoney(amount)}</span>
              <span className={cn('text-xs', positive ? 'text-primary' : 'text-muted-foreground')}>
                {positive ? '+' : ''}
                {Math.round(growthRate * 100)}% trend
              </span>
            </div>
          )
        },
        enableSorting: true,
        size: 130
      },
      {
        id: 'priority',
        header: ({ column, table }) => <ColumnHeaderMenu column={column} table={table} title='Priority' />,
        accessorFn: row => PRIORITY_META[row.priority].label,
        cell: ({ row }) => <PriorityBadge priority={row.original.priority} />,
        enableSorting: true,
        size: 140
      },
      {
        id: 'status',
        header: ({ column, table }) => <ColumnHeaderMenu column={column} table={table} title='Status' />,
        cell: ({ row }) => <StatusBadge status={rowStatus.get(row.original.id) ?? 'saved'} />,
        enableSorting: false,
        size: 100
      },
      {
        id: 'total',
        header: ({ column, table }) => <ColumnHeaderMenu column={column} table={table} title='Total' align='end' />,
        accessorFn: row => getRowTotal(row),
        cell: ({ row }) => (
          <span className='block text-right font-semibold tabular-nums'>{formatMoney(getRowTotal(row.original))}</span>
        ),
        enableHiding: false,
        enableSorting: true,
        size: 110
      },
      {
        id: 'actions',
        header: () => null,
        cell: ({ row }) => {
          const status = rowStatus.get(row.original.id) ?? 'saved'

          return (
            <div className='flex items-center justify-end gap-2'>
              {status === 'edited' && <StatusBadge status={status} />}
              <div className='divide-x overflow-hidden rounded-md border'>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant='ghost'
                      size='icon-sm'
                      className='rounded-none'
                      aria-label={`Edit ${row.original.name}`}
                      onClick={() => setBudgetSheet({ mode: 'edit', rowId: row.original.id })}
                    >
                      <IconPlaceholder
                        lucide='PencilLineIcon'
                        tabler='IconPencil'
                        hugeicons='PencilEdit02Icon'
                        phosphor='PencilSimpleLineIcon'
                        remixicon='RiPencilLine'
                        className='size-3.5'
                      />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Edit budget</TooltipContent>
                </Tooltip>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant='ghost'
                      size='icon-sm'
                      className='rounded-none'
                      aria-label={`More actions for ${row.original.name}`}
                    >
                      <IconPlaceholder
                        lucide='EllipsisVerticalIcon'
                        tabler='IconDotsVertical'
                        hugeicons='EllipsisVertical'
                        phosphor='DotsThreeVerticalIcon'
                        remixicon='RiMore2Line'
                        className='size-4'
                      />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent collisionPadding={16} align='end' className='w-48'>
                    <DropdownMenuItem onClick={() => duplicateRow(row.original.id)}>
                      <IconPlaceholder
                        lucide='CopyIcon'
                        tabler='IconCopy'
                        hugeicons='Copy01Icon'
                        phosphor='CopyIcon'
                        remixicon='RiFileCopyLine'
                        className='size-4'
                      />
                      Duplicate
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => resetRow(row.original.id)}>
                      <IconPlaceholder
                        lucide='RotateCcwIcon'
                        tabler='IconRotateClockwise2'
                        hugeicons='RefreshIcon'
                        phosphor='ArrowCounterClockwiseIcon'
                        remixicon='RiRefreshLine'
                        className='size-4'
                      />
                      Reset to original
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          )
        },
        enableHiding: false,
        enableSorting: false,
        size: 120
      }
    ],
    [rowStatus, formatMoney, departmentStats, duplicateRow, resetRow]
  )

  const table = useReactTable({
    data: filteredRows,
    columns,
    getRowId: row => row.id,
    state: { sorting, columnOrder, columnVisibility, rowSelection },
    onSortingChange: setSorting,
    onColumnOrderChange: setColumnOrder,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel()
  })

  const sortedRows = table.getSortedRowModel().rows
  const pageCount = Math.max(Math.ceil(sortedRows.length / pageSize), 1)
  const safePageIndex = Math.min(pageIndex, pageCount - 1)
  const pageRows = sortedRows.slice(safePageIndex * pageSize, safePageIndex * pageSize + pageSize)

  const { pages, showLeftEllipsis, showRightEllipsis } = usePagination({
    currentPage: safePageIndex + 1,
    totalPages: pageCount,
    paginationItemsToDisplay: 5
  })

  const selectedRows = table.getSelectedRowModel().rows.map(row => row.original)

  const selectionStats = useMemo(() => {
    const capSum = selectedRows.reduce((sum, row) => sum + row.cap, 0)
    const spendSum = selectedRows.reduce((sum, row) => sum + getRowTotal(row), 0)

    return { capSum, spendSum, paceRatio: capSum ? spendSum / capSum : 0 }
  }, [selectedRows])

  const buildExportTable = (source: BudgetLine[]): (string | number)[][] => [
    ['Line item', 'Owner', 'Department', 'Priority', 'Annual Cap', ...MONTH_LABELS, 'Total', 'FY27 Forecast'],
    ...source.map(row => [
      row.name,
      row.owner,
      row.department,
      PRIORITY_META[row.priority].label,
      row.cap,
      ...row.months,
      getRowTotal(row),
      Math.round(getForecast(row).amount)
    ])
  ]

  const exportCsv = (source: BudgetLine[], label: string) => {
    const exportTable = buildExportTable(source)

    const csv = exportTable
      .map(line => line.map(value => `"${String(value).replace(/"/g, '""')}"`).join(','))
      .join('\n')

    downloadFile(csv, 'budget-grid.csv', 'text/csv;charset=utf-8;')
    toast.success(`Exported ${exportTable.length - 1} ${label} as CSV`)
  }

  const exportExcel = () => {
    const exportTable = buildExportTable(filteredRows)
    const tsv = exportTable.map(line => line.join('\t')).join('\n')

    downloadFile(tsv, 'budget-grid.xls', 'application/vnd.ms-excel')
    toast.success(`Exported ${exportTable.length - 1} rows as Excel`)
  }

  const exportJson = () => {
    const [headers, ...body] = buildExportTable(filteredRows)
    const records = body.map(row => Object.fromEntries(headers.map((header, index) => [header, row[index]])))

    downloadFile(JSON.stringify(records, null, 2), 'budget-grid.json', 'application/json')
    toast.success(`Exported ${records.length} rows as JSON`)
  }

  const exportPdf = () => {
    printHtml(buildPrintHtml('Budget Grid', buildExportTable(filteredRows)))
  }

  const resetSelected = () => {
    selectedRows.forEach(row => resetRow(row.id))
    table.resetRowSelection()
  }

  const clearAll = () => {
    updateFilters(() => createDefaultFilters())
    setPaceFilter(null)
    table.resetRowSelection()
  }

  const editingRow = budgetSheet?.mode === 'edit' ? (rows.find(row => row.id === budgetSheet.rowId) ?? null) : null

  const rangeStart = sortedRows.length === 0 ? 0 : safePageIndex * pageSize + 1
  const rangeEnd = Math.min(sortedRows.length, safePageIndex * pageSize + pageSize)

  return (
    <div className='w-full'>
      <div className='flex flex-wrap items-center justify-between gap-3 border-b p-4'>
        <div>
          <p className='text-sm font-semibold'>Budget Planning · FY2026</p>
          <p className='text-muted-foreground text-xs'>Line items allocated across {departments.length} departments</p>
        </div>
        <Button className='gap-1.5' onClick={() => setBudgetSheet({ mode: 'add' })}>
          <IconPlaceholder
            lucide='PlusIcon'
            tabler='IconPlus'
            hugeicons='PlusSignIcon'
            phosphor='PlusIcon'
            remixicon='RiAddLine'
            className='size-3.5'
          />
          Add line item
        </Button>
      </div>
      <div className='border-b p-4'>
        <div className='flex gap-3 overflow-x-auto'>
          {(['on-pace', 'near-cap', 'over-cap'] as PaceTone[]).map(tone => {
            const bucket = paceBuckets[tone]
            const trendDelta = bucket.firstHalf > 0 ? (bucket.secondHalf - bucket.firstHalf) / bucket.firstHalf : 0

            return (
              <PaceBucketCard
                key={tone}
                tone={tone}
                icon={PACE_TONE_ICONS[tone]}
                count={bucket.count}
                share={rows.length ? bucket.count / rows.length : 0}
                totalSpend={bucket.total}
                departmentCount={bucket.departments.size}
                trendDelta={trendDelta}
                months={bucket.months}
                active={paceFilter === tone}
                onClick={() => setPaceFilter(previous => (previous === tone ? null : tone))}
                formatMoney={formatMoney}
              />
            )
          })}
        </div>
      </div>
      <div className='flex flex-col flex-wrap gap-2 border-b p-4 sm:flex-row sm:items-center sm:justify-between'>
        <div className='flex min-w-0 flex-wrap items-center gap-2'>
          {activeFilters.map(filter => (
            <FilterChip
              key={filter.id}
              filter={filter}
              fields={filterableFields}
              onChange={next => updateFilters(previous => previous.map(item => (item.id === next.id ? next : item)))}
              onDuplicate={() => duplicateFilter(filter)}
              onNegate={() => negateFilter(filter)}
              onRemove={() => removeFilter(filter)}
            />
          ))}
          {availableFields.length > 0 && <AddFilterMenu availableFields={availableFields} onAdd={addFilter} />}
        </div>
        <div className='mb-auto flex shrink-0 items-start gap-2 max-md:flex-wrap'>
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
              <DropdownMenuItem onClick={() => exportCsv(filteredRows, 'rows')}>Export CSV</DropdownMenuItem>
              <DropdownMenuItem onClick={exportExcel}>Export for Excel</DropdownMenuItem>
              <DropdownMenuItem onClick={exportJson}>Export JSON</DropdownMenuItem>
              <DropdownMenuItem onClick={exportPdf}>Export PDF</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <CustomizeMenu
            density={density}
            onDensityChange={setDensity}
            columnLines={columnLines}
            onColumnLinesChange={setColumnLines}
            rowStripes={rowStripes}
            onRowStripesChange={setRowStripes}
            movableColumns={movableColumns}
            onMovableColumnsChange={setMovableColumns}
            compactCurrency={compactCurrency}
            onCompactCurrencyChange={setCompactCurrency}
            highlightOverCap={highlightOverCap}
            onHighlightOverCapChange={setHighlightOverCap}
            onReset={() => {
              setDensity('comfortable')
              setColumnLines(false)
              setRowStripes(false)
              setMovableColumns(true)
              setCompactCurrency(false)
              setHighlightOverCap(false)
            }}
          />
          <ScenarioMenu
            open={scenarioOpen}
            onOpenChange={setScenarioOpen}
            pct={scenarioPct}
            onPctChange={setScenarioPct}
            itemCount={rows.length}
            actualTotal={scenarioTotals.actualTotal}
            projectedTotal={scenarioTotals.projectedTotal}
            onApply={applyScenario}
            onDiscard={discardScenario}
          />
          <Button variant='outline' onClick={clearAll}>
            Clear
          </Button>
        </div>
      </div>
      {scenarioActive && (
        <div className='bg-primary/5 border-primary/20 flex flex-wrap items-center justify-between gap-3 border-b px-4 py-2 text-sm'>
          <span className='flex items-center gap-2'>
            <IconPlaceholder
              lucide='FlaskConicalIcon'
              tabler='IconFlask'
              hugeicons='TestTubeIcon'
              phosphor='FlaskIcon'
              remixicon='RiTestTubeLine'
              className='text-primary size-4'
            />
            <span className='font-medium'>
              Previewing {scenarioPct > 0 ? '+' : ''}
              {scenarioPct}%
            </span>
            <span className='text-muted-foreground'>across {rows.length} line items — not saved</span>
          </span>
          <div className='flex items-center gap-2'>
            <Button variant='outline' size='sm' onClick={discardScenario}>
              Discard
            </Button>
            <Button size='sm' onClick={applyScenario}>
              Apply
            </Button>
          </div>
        </div>
      )}
      {selectedRows.length > 0 && (
        <div className='bg-muted/50 flex flex-wrap items-center justify-between gap-3 border-b px-4 py-2 text-sm'>
          <div className='flex flex-wrap items-center gap-4'>
            <span>
              <span className='font-medium'>{selectedRows.length}</span> selected
            </span>
            <span className='bg-border hidden h-4 w-px sm:block' />
            <span className='text-muted-foreground flex items-center gap-1 text-xs'>
              Cap <span className='text-foreground font-medium tabular-nums'>{formatMoney(selectionStats.capSum)}</span>
            </span>
            <span className='text-muted-foreground flex items-center gap-1 text-xs'>
              Spend{' '}
              <span className='text-foreground font-medium tabular-nums'>{formatMoney(selectionStats.spendSum)}</span>
            </span>
            <span className='text-muted-foreground flex items-center gap-1 text-xs'>
              Avg pace
              <span
                className={cn(
                  'font-medium tabular-nums',
                  PACE_TONE_CLASSES[getPaceTone(selectionStats.paceRatio)].text
                )}
              >
                {Math.round(selectionStats.paceRatio * 100)}%
              </span>
            </span>
          </div>
          <div className='flex items-center gap-2'>
            <Button variant='outline' size='sm' onClick={resetSelected}>
              Reset selected
            </Button>
            <Button variant='outline' size='sm' onClick={() => exportCsv(selectedRows, 'selected rows')}>
              Export selected
            </Button>
            <Button variant='outline' size='sm' onClick={() => table.resetRowSelection()}>
              Clear
            </Button>
          </div>
        </div>
      )}
      <div className='overflow-x-auto'>
        <MovableColumnsContext.Provider value={movableColumns}>
          <Table className='min-w-[1220px] table-fixed'>
            <TableHeader>
              {table.getHeaderGroups().map(group => (
                <TableRow key={group.id} className='hover:bg-card'>
                  {group.headers.map(header => (
                    <TableHead
                      key={header.id}
                      style={{ width: `${header.getSize()}px` }}
                      className={cn(
                        'first:pl-4 last:pr-4',
                        density === 'compact' ? 'h-8' : 'h-10',
                        columnLines && 'border-r last:border-r-0'
                      )}
                    >
                      {flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {pageRows.length ? (
                pageRows.map((row, rowIndex) => {
                  const isStriped = rowStripes && rowIndex % 2 === 1
                  const total = getRowTotal(row.original)
                  const isOverCap = highlightOverCap && row.original.cap > 0 && total > row.original.cap

                  return (
                    <TableRow
                      key={row.id}
                      data-state={row.getIsSelected() && 'selected'}
                      className={cn(isStriped && 'bg-muted/40', isOverCap && 'bg-destructive/5')}
                    >
                      {row.getVisibleCells().map(cell => (
                        <TableCell
                          key={cell.id}
                          style={{ width: `${cell.column.getSize()}px` }}
                          className={cn(
                            'first:pl-4 last:pr-4',
                            density === 'compact' ? 'py-1.5' : 'py-2.5',
                            columnLines && 'border-r last:border-r-0'
                          )}
                        >
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                      ))}
                    </TableRow>
                  )
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={columns.length} className='h-28 text-center'>
                    <p className='font-medium'>No line items found</p>
                    <p className='text-muted-foreground mt-1 text-sm'>Try removing a search term or filter.</p>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
            <TableFooter>
              <TableRow className='bg-muted/40 hover:bg-muted/40'>
                {table.getFlatHeaders().map(header => {
                  const columnId = header.column.id
                  const cellStyle = { width: `${header.getSize()}px` }

                  const cellClassName = cn(
                    'first:pl-4 last:pr-4',
                    density === 'compact' ? 'py-1.5' : 'py-2.5',
                    columnLines && 'border-r last:border-r-0'
                  )

                  if (columnId === 'name') {
                    return (
                      <TableCell key={header.id} style={cellStyle} className={cn(cellClassName, 'font-semibold')}>
                        {`Total · ${filteredRows.length} items`}
                      </TableCell>
                    )
                  }

                  if (columnId === 'cap') {
                    return (
                      <TableCell key={header.id} style={cellStyle} className={cellClassName}>
                        <span className='block text-center font-semibold tabular-nums'>
                          {formatMoney(footerTotals.capSum)}
                        </span>
                      </TableCell>
                    )
                  }

                  if (columnId === 'pace') {
                    return (
                      <TableCell key={header.id} style={cellStyle} className={cellClassName}>
                        <span className={cn('font-semibold tabular-nums', PACE_TONE_CLASSES[footerTotals.tone].text)}>
                          {Math.round(footerTotals.paceRatio * 100)}% avg
                        </span>
                      </TableCell>
                    )
                  }

                  if (columnId === 'forecast') {
                    return (
                      <TableCell key={header.id} style={cellStyle} className={cellClassName}>
                        <span className='block font-semibold tabular-nums'>
                          {formatMoney(footerTotals.forecastSum)}
                        </span>
                      </TableCell>
                    )
                  }

                  if (columnId === 'total') {
                    return (
                      <TableCell key={header.id} style={cellStyle} className={cellClassName}>
                        <span className='block text-right font-semibold tabular-nums'>
                          {formatMoney(footerTotals.spendSum)}
                        </span>
                      </TableCell>
                    )
                  }

                  return <TableCell key={header.id} style={cellStyle} className={cellClassName} />
                })}
              </TableRow>
            </TableFooter>
          </Table>
        </MovableColumnsContext.Provider>
      </div>
      <div className='flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3'>
        <p className='text-muted-foreground text-sm'>Click a row&apos;s Spend Trend to edit its monthly budget.</p>
        <div className='flex items-center gap-4'>
          <div className='flex items-center gap-2'>
            <span className='text-muted-foreground text-xs'>Rows per page</span>
            <Select
              value={String(pageSize)}
              onValueChange={value => {
                setPageSize(Number(value))
                setPageIndex(0)
              }}
            >
              <SelectTrigger className='h-8 w-17.5'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className='min-w-17.5'>
                <SelectGroup>
                  {PAGE_SIZE_OPTIONS.map(size => (
                    <SelectItem key={size} value={String(size)}>
                      {size}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
          <p className='text-muted-foreground text-xs'>
            {rangeStart}–{rangeEnd} of {sortedRows.length} line items
          </p>
          <div className='flex items-center gap-1'>
            <Button
              variant='outline'
              size='icon-sm'
              disabled={safePageIndex === 0}
              onClick={() => setPageIndex(previous => Math.max(previous - 1, 0))}
              aria-label='Previous page'
            >
              <IconPlaceholder
                lucide='ChevronLeftIcon'
                tabler='IconChevronLeft'
                hugeicons='ArrowLeft01Icon'
                phosphor='CaretLeftIcon'
                remixicon='RiArrowLeftSLine'
                className='size-4'
              />
            </Button>
            {showLeftEllipsis && <span className='text-muted-foreground px-1 text-xs'>…</span>}
            {pages.map(page => (
              <Button
                key={page}
                size='icon-sm'
                variant={page === safePageIndex + 1 ? 'secondary' : 'outline'}
                onClick={() => setPageIndex(page - 1)}
                aria-current={page === safePageIndex + 1 ? 'page' : undefined}
              >
                {page}
              </Button>
            ))}
            {showRightEllipsis && <span className='text-muted-foreground px-1 text-xs'>…</span>}
            <Button
              variant='outline'
              size='icon-sm'
              disabled={safePageIndex >= pageCount - 1}
              onClick={() => setPageIndex(previous => Math.min(previous + 1, pageCount - 1))}
              aria-label='Next page'
            >
              <IconPlaceholder
                lucide='ChevronRightIcon'
                tabler='IconChevronRight'
                hugeicons='ArrowRight01Icon'
                phosphor='CaretRightIcon'
                remixicon='RiArrowRightSLine'
                className='size-4'
              />
            </Button>
          </div>
        </div>
      </div>
      <BudgetSheet
        open={budgetSheet !== null}
        onOpenChange={open => !open && setBudgetSheet(null)}
        mode={budgetSheet?.mode ?? 'add'}
        initial={editingRow}
        departments={departments}
        onSave={handleSaveRow}
      />
    </div>
  )
}

export { CandleSparkline, TrendSparkline }

export default BudgetGrid
