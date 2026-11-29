'use client'

import type { CSSProperties, ReactElement } from 'react'
import {
  Fragment,
  cloneElement,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState
} from 'react'

import type {
  Column,
  ColumnDef,
  ColumnOrderState,
  ColumnPinningState,
  PaginationState,
  RowSelectionState,
  SortingState,
  Table as TanstackTable,
  VisibilityState
} from '@tanstack/react-table'
import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable
} from '@tanstack/react-table'
import { toast } from 'sonner'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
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
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem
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
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { useIsMobile } from '@/hooks/use-mobile'
import { usePagination } from '@/hooks/use-pagination'
import { cn } from '@/lib/utils'

export type Rep = {
  id: string
  name: string
  avatar: string
  avatarFallback: string
  team: string
  region: string
  segment: string
  target: number
  actual: number

  /** Trailing attainment ratio (actual/target) for the last 6 completed periods, oldest first. */
  history: number[]
}

type PaceStatus = 'on-track' | 'at-risk' | 'will-miss'

type FilterFieldType = 'text' | 'number' | 'select'
type FilterFieldId = 'rep' | 'team' | 'region' | 'segment' | 'target' | 'actual' | 'attainment'

type FilterFieldConfig = {
  id: FilterFieldId
  label: string
  type: FilterFieldType
  icon: ReactElement<{ className?: string }>
  options?: { label: string; value: string }[]
}

type FilterRule = {
  id: string
  fieldId: FilterFieldId
  operator: string
  value: string
}

type FilterGroup = {
  id: string
  combinator: 'and' | 'or'
  rules: FilterRule[]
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

const DEFAULT_OPERATOR: Record<FilterFieldType, string> = {
  text: 'contains',
  number: 'is',
  select: 'is'
}

const BASE_FILTER_FIELDS: FilterFieldConfig[] = [
  {
    id: 'rep',
    label: 'Rep',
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
    id: 'region',
    label: 'Region',
    type: 'select',
    icon: (
      <IconPlaceholder
        lucide='GlobeIcon'
        tabler='IconWorld'
        hugeicons='Globe02Icon'
        phosphor='GlobeIcon'
        remixicon='RiGlobalLine'
      />
    )
  },
  {
    id: 'segment',
    label: 'Segment',
    type: 'select',
    icon: (
      <IconPlaceholder
        lucide='TagIcon'
        tabler='IconTag'
        hugeicons='Tag01Icon'
        phosphor='TagIcon'
        remixicon='RiPriceTag3Line'
      />
    )
  },
  {
    id: 'target',
    label: 'Target',
    type: 'number',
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
  {
    id: 'actual',
    label: 'Actual',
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
    id: 'attainment',
    label: 'Attainment %',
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

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0
})

const formatCurrency = (value: number) => currencyFormatter.format(value)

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

/** Deterministic pseudo-history ending at the rep's actual attainment, so a new row's Trend chart looks plausible immediately. */
const generateHistory = (seed: string, currentRatio: number): number[] =>
  Array.from({ length: 6 }, (_, index) => {
    if (index === 5) return Math.round(currentRatio * 100) / 100

    const noise = (((hashString(`${seed}-${index}`) % 21) - 10) / 100) * 2
    const value = Math.max(0.5, currentRatio + noise)

    return Math.round(value * 100) / 100
  })

const CATEGORY_DOT_TONES = ['bg-primary', 'bg-primary/70', 'bg-primary/45']

/** Stable per-value shade of primary so the same team always gets the same dot, without hardcoding a lookup table. */
const categoryTone = (value: string) => CATEGORY_DOT_TONES[hashString(value) % CATEGORY_DOT_TONES.length]

/** Shade-of-primary scale (light → strong) for Trend/Growth/Pace — intensity carries the signal instead of a red/green hue swap. */
const PRIMARY_SHADE_CHIP = {
  light: 'bg-primary/10 text-primary',
  medium: 'bg-primary/20 text-primary',
  strong: 'bg-primary text-primary-foreground'
}

/** Shared subtle emerald/amber/rose attainment tone — refined, low-fatigue colors for high-density tables. */
const attainmentTone = (pct: number): { text: string; bar: string; chip: string } =>
  pct >= 100
    ? {
        text: 'text-emerald-600 dark:text-emerald-400',
        bar: 'bg-emerald-500/85 dark:bg-emerald-400/90',
        chip: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400'
      }
    : pct >= 80
      ? {
          text: 'text-amber-600 dark:text-amber-400',
          bar: 'bg-amber-500/80 dark:bg-amber-400/80',
          chip: 'border-amber-500/20 bg-amber-500/10 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400'
        }
      : {
          text: 'text-destructive',
          bar: 'bg-destructive',
          chip: 'border-destructive/20 bg-destructive/10 text-destructive'
        }

/** Derived (not stored) so volume + price + mix always sums exactly to the row's variance. */
const splitVariance = (id: string, variance: number): { volume: number; price: number; mix: number } => {
  const hash = hashString(id)
  const volumeShare = 0.3 + (hash % 41) / 100
  const priceShare = 0.15 + ((hash >>> 5) % 31) / 100
  const normalizer = volumeShare + priceShare + 0.2

  const volume = Math.round((variance * volumeShare) / normalizer)
  const price = Math.round((variance * priceShare) / normalizer)
  const mix = Math.round(variance - volume - price)

  return { volume, price, mix }
}

const getFilterFieldValue = (rep: Rep, fieldId: FilterFieldId): string | number => {
  if (fieldId === 'rep') return rep.name
  if (fieldId === 'team') return rep.team
  if (fieldId === 'region') return rep.region
  if (fieldId === 'segment') return rep.segment
  if (fieldId === 'target') return rep.target
  if (fieldId === 'actual') return rep.actual
  if (fieldId === 'attainment') return rep.target ? Math.round((rep.actual / rep.target) * 100) : 0

  return ''
}

const matchesRule = (rep: Rep, rule: FilterRule, fields: FilterFieldConfig[]): boolean => {
  const config = fields.find(field => field.id === rule.fieldId)

  if (!config) return true

  const rawValue = getFilterFieldValue(rep, rule.fieldId)

  if (config.type === 'number') {
    if (!rule.value) return true

    const repNumber = Number(rawValue)
    const ruleNumber = Number(rule.value)

    if (Number.isNaN(ruleNumber)) return true
    if (rule.operator === 'isNot') return repNumber !== ruleNumber
    if (rule.operator === 'gt') return repNumber > ruleNumber
    if (rule.operator === 'lt') return repNumber < ruleNumber

    return repNumber === ruleNumber
  }

  if (config.type === 'select') {
    if (!rule.value) return true
    if (rule.operator === 'isNot') return String(rawValue) !== rule.value

    return String(rawValue) === rule.value
  }

  const text = String(rawValue).toLowerCase()
  const query = rule.value.toLowerCase()

  if (!query) return true
  if (rule.operator === 'doesNotContain') return !text.includes(query)
  if (rule.operator === 'is') return text === query
  if (rule.operator === 'isNot') return text !== query

  return text.includes(query)
}

const matchesGroup = (rep: Rep, group: FilterGroup, fields: FilterFieldConfig[]): boolean => {
  if (!group.rules.length) return true

  const results = group.rules.map(rule => matchesRule(rep, rule, fields))

  return group.combinator === 'and' ? results.every(Boolean) : results.some(Boolean)
}

const createId = () => Math.random().toString(36).slice(2)

const createRule = (field: FilterFieldConfig): FilterRule => ({
  id: createId(),
  fieldId: field.id,
  operator: DEFAULT_OPERATOR[field.type],
  value: ''
})

const createGroup = (field: FilterFieldConfig): FilterGroup => ({
  id: createId(),
  combinator: 'and',
  rules: [createRule(field)]
})

const describeRule = (rule: FilterRule, fields: FilterFieldConfig[]): string => {
  const config = fields.find(field => field.id === rule.fieldId)

  if (!config) return ''

  const operatorLabel = (
    OPERATORS_BY_TYPE[config.type].find(item => item.value === rule.operator)?.label ?? 'is'
  ).toLowerCase()

  const valueLabel =
    config.type === 'select'
      ? (config.options?.find(option => option.value === rule.value)?.label ?? rule.value)
      : rule.value

  return `${config.label} ${operatorLabel} ${valueLabel || '…'}`
}

const describeFilters = (
  rootRules: FilterRule[],
  groups: FilterGroup[],
  rootCombinator: 'and' | 'or',
  fields: FilterFieldConfig[]
): string => {
  const parts = [
    ...rootRules.map(rule => describeRule(rule, fields)),
    ...groups
      .map(group => {
        const groupParts = group.rules.map(rule => describeRule(rule, fields)).filter(Boolean)

        if (!groupParts.length) return ''

        const joined = groupParts.join(` ${group.combinator} `)

        return groupParts.length > 1 ? `(${joined})` : joined
      })
      .filter(Boolean)
  ].filter(Boolean)

  return parts.join(` ${rootCombinator} `)
}

const DEFAULT_DAYS_REMAINING = 60
const DEFAULT_TREND_CONFIDENCE = 100

const getTrendDelta = (history: number[]): number => {
  if (history.length < 2) return 0

  let total = 0

  for (let index = 1; index < history.length; index++) total += history[index] - history[index - 1]

  return total / (history.length - 1)
}

/** Consecutive most-recent periods at/above target — a different signal than the average, rewards current form. */
const getHitStreak = (history: number[]): number => {
  let streak = 0

  for (let index = history.length - 1; index >= 0; index--) {
    if (history[index] < 1) break
    streak++
  }

  return streak
}

type Momentum = 'accelerating' | 'steady' | 'cooling'

const getMomentum = (history: number[]): Momentum => {
  const delta = getTrendDelta(history)

  if (delta > 0.015) return 'accelerating'
  if (delta < -0.015) return 'cooling'

  return 'steady'
}

const MOMENTUM_META: Record<Momentum, { label: string; text: string; icon: ReactElement<{ className?: string }> }> = {
  accelerating: {
    label: 'Accelerating',
    text: 'text-emerald-600 dark:text-emerald-400',
    icon: (
      <IconPlaceholder
        lucide='TrendingUpIcon'
        tabler='IconTrendingUp'
        hugeicons='TradeUpIcon'
        phosphor='TrendUpIcon'
        remixicon='RiArrowRightUpLine'
      />
    )
  },
  steady: {
    label: 'Steady',
    text: 'text-muted-foreground',
    icon: (
      <IconPlaceholder
        lucide='MinusIcon'
        tabler='IconMinus'
        hugeicons='MinusSignIcon'
        phosphor='MinusIcon'
        remixicon='RiSubtractLine'
      />
    )
  },
  cooling: {
    label: 'Cooling off',
    text: 'text-destructive',
    icon: (
      <IconPlaceholder
        lucide='TrendingDownIcon'
        tabler='IconTrendingDown'
        hugeicons='TradeDownIcon'
        phosphor='TrendDownIcon'
        remixicon='RiArrowRightDownLine'
      />
    )
  }
}

/**
 * `periodsRemaining`/`trendConfidence` default to the block's baseline assumptions but are exposed
 * as live controls by the Quota Re-forecast Simulator — a pure "what if" lens, not stored data, so
 * there's nothing to Apply/Discard: every rep's projection and the KPI buckets just re-derive live.
 */
const getForecast = (
  rep: Rep,
  daysRemaining: number = DEFAULT_DAYS_REMAINING,
  trendConfidence: number = DEFAULT_TREND_CONFIDENCE
): { current: number; projected: number; status: PaceStatus } => {
  const current = rep.target ? rep.actual / rep.target : 0
  const periods = daysRemaining / 30
  const projected = current + getTrendDelta(rep.history) * (trendConfidence / 100) * periods
  const status: PaceStatus = projected >= 1 ? 'on-track' : projected >= 0.9 ? 'at-risk' : 'will-miss'

  return { current, projected, status }
}

const PACE_META: Record<
  PaceStatus,
  { label: string; barClassName: string; chipClassName: string; icon: ReactElement<{ className?: string }> }
> = {
  'on-track': {
    label: 'On track',
    barClassName: 'bg-primary',
    chipClassName: 'bg-primary/10 text-primary',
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
  'at-risk': {
    label: 'At risk',
    barClassName: 'bg-muted-foreground',
    chipClassName: 'bg-muted text-muted-foreground',
    icon: (
      <IconPlaceholder
        lucide='TriangleAlertIcon'
        tabler='IconAlertTriangle'
        hugeicons='Alert02Icon'
        phosphor='WarningIcon'
        remixicon='RiErrorWarningLine'
      />
    )
  },
  'will-miss': {
    label: 'Will miss',
    barClassName: 'bg-destructive',
    chipClassName: 'bg-destructive/10 text-destructive',
    icon: (
      <IconPlaceholder
        lucide='CircleXIcon'
        tabler='IconCircleX'
        hugeicons='CancelCircleIcon'
        phosphor='XCircleIcon'
        remixicon='RiCloseCircleLine'
      />
    )
  }
}

const getStatusChecks = (rep: Rep, forecast: { current: number; projected: number }): boolean[] => {
  const hits = rep.history.filter(value => value >= 1).length

  return [forecast.current >= 0.9, hits >= Math.ceil(rep.history.length / 2), forecast.projected >= forecast.current]
}

const PACE_CHECK_LABELS = [
  '90%+ attainment right now',
  'Hit target in most recent periods',
  'Trending up toward target'
]

const MOVABLE_COLUMN_IDS = ['name', 'region', 'rank', 'target', 'actual', 'variance', 'trendDelta', 'pace', 'repId']

const pinStyles = (column: Column<Rep, unknown>, stripeBackground?: string): CSSProperties => {
  const pinned = column.getIsPinned()

  return !pinned
    ? {}
    : {
        position: 'sticky',
        left: pinned === 'left' ? `${column.getStart('left')}px` : undefined,
        right: pinned === 'right' ? `${column.getAfter('right')}px` : undefined,
        zIndex: 1,
        boxShadow: pinned === 'left' ? 'inset -1px 0 0 var(--border)' : 'inset 1px 0 0 var(--border)',
        background: stripeBackground ?? ''
      }
}

const MovableColumnsContext = createContext(true)

const ColumnHeader = ({
  column,
  table,
  title,
  headerIcon
}: {
  column: Column<Rep, unknown>
  table: TanstackTable<Rep>
  title: string
  headerIcon: ReactElement<{ className?: string }>
}) => {
  const movableColumns = useContext(MovableColumnsContext)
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
          {headerIcon}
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
      <DropdownMenuContent collisionPadding={16} align='start' className='w-48'>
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
          {pinned ? (
            <DropdownMenuItem onClick={() => column.pin(false)}>
              <IconPlaceholder
                lucide='ArrowLeftRightIcon'
                tabler='IconArrowsLeftRight'
                hugeicons='ArrowLeftRightIcon'
                phosphor='ArrowsLeftRightIcon'
                remixicon='RiArrowLeftRightLine'
                className='size-4'
              />
              Unpin column
            </DropdownMenuItem>
          ) : (
            <>
              <DropdownMenuItem onClick={() => column.pin('left')}>
                <IconPlaceholder
                  lucide='ArrowLeftToLineIcon'
                  tabler='IconArrowBarLeft'
                  hugeicons='ArrowLeft01Icon'
                  phosphor='ArrowLeftIcon'
                  remixicon='RiArrowLeftLine'
                  className='size-4'
                />
                Pin to left
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => column.pin('right')}>
                <IconPlaceholder
                  lucide='ArrowRightToLineIcon'
                  tabler='IconArrowBarRight'
                  hugeicons='ArrowRight01Icon'
                  phosphor='ArrowRightIcon'
                  remixicon='RiArrowRightLine'
                  className='size-4'
                />
                Pin to right
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem disabled={!movableColumns || Boolean(pinned) || index <= 0} onClick={() => move(-1)}>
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
            disabled={!movableColumns || Boolean(pinned) || index === -1 || index === movable.length - 1}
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
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const FilterRuleRow = ({
  rule,
  fields,
  onChange,
  onRemove
}: {
  rule: FilterRule
  fields: FilterFieldConfig[]
  onChange: (next: FilterRule) => void
  onRemove: () => void
}) => {
  const config = fields.find(field => field.id === rule.fieldId) ?? fields[0]
  const operators = OPERATORS_BY_TYPE[config.type]

  return (
    <div className='flex gap-2 max-sm:flex-wrap'>
      <Select
        value={rule.fieldId}
        onValueChange={(value: string) => {
          const nextField = fields.find(field => field.id === value)

          if (!nextField) return
          onChange({ ...rule, fieldId: nextField.id, operator: DEFAULT_OPERATOR[nextField.type], value: '' })
        }}
      >
        <SelectTrigger className='h-8 gap-2'>
          {cloneElement(config.icon, { className: 'size-4' })}
          <SelectValue />
        </SelectTrigger>
        <SelectContent align='start'>
          <SelectGroup>
            {fields.map(field => (
              <SelectItem key={field.id} value={field.id}>
                {field.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      <Select
        value={rule.operator}
        onValueChange={(value: string) => value && onChange({ ...rule, operator: value, value: '' })}
      >
        <SelectTrigger className='h-8'>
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
      {config.type === 'select' ? (
        <Select value={rule.value} onValueChange={(value: string) => onChange({ ...rule, value: value ?? '' })}>
          <SelectTrigger className='h-8'>
            <SelectValue placeholder={`Any ${config.label.toLowerCase()}`} />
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
      ) : (
        <Input
          value={rule.value}
          onChange={event => onChange({ ...rule, value: event.target.value })}
          type={config.type === 'number' ? 'number' : 'text'}
          placeholder='Value'
          className='h-8'
        />
      )}
      <Button
        variant='secondary'
        size='icon'
        className='ml-auto size-8 shrink-0'
        aria-label='Remove filter'
        onClick={onRemove}
      >
        <IconPlaceholder
          lucide='XIcon'
          tabler='IconX'
          hugeicons='Cancel01Icon'
          phosphor='XIcon'
          remixicon='RiCloseLine'
          className='size-4'
        />
      </Button>
    </div>
  )
}

const FilterBuilder = ({
  fields,
  open,
  onOpenChange,
  rootCombinator,
  onRootCombinatorChange,
  rootRules,
  onRootRulesChange,
  groups,
  onGroupsChange
}: {
  fields: FilterFieldConfig[]
  open: boolean
  onOpenChange: (open: boolean) => void
  rootCombinator: 'and' | 'or'
  onRootCombinatorChange: (value: 'and' | 'or') => void
  rootRules: FilterRule[]
  onRootRulesChange: (rules: FilterRule[]) => void
  groups: FilterGroup[]
  onGroupsChange: (groups: FilterGroup[]) => void
}) => {
  const activeCount = rootRules.length + groups.reduce((sum, group) => sum + group.rules.length, 0)

  const addRule = () => onRootRulesChange([...rootRules, createRule(fields[0])])
  const addGroup = () => onGroupsChange([...groups, createGroup(fields[0])])

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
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
          Filter rules
          {activeCount > 0 && (
            <Badge variant='secondary' className='h-5 min-w-5 rounded-full px-1 text-xs'>
              {activeCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent collisionPadding={16} align='start' className='p-0 sm:w-[min(calc(100vw-2rem),420px)]'>
        <div className='space-y-4 p-4'>
          {!activeCount ? (
            <div className='flex flex-col items-center justify-center gap-2 text-center sm:min-h-45'>
              <div className='bg-muted flex size-10 items-center justify-center rounded-full'>
                <IconPlaceholder
                  lucide='FilterIcon'
                  tabler='IconFilter'
                  hugeicons='FilterIcon'
                  phosphor='FunnelIcon'
                  remixicon='RiFilter3Line'
                  className='text-muted-foreground size-4'
                />
              </div>
              <div className='font-medium'>No filters yet</div>
              <div className='text-muted-foreground text-sm'>Add rules or group rules to narrow this list.</div>
              <div className='mt-2 flex flex-wrap justify-center gap-2'>
                <Button variant='outline' size='sm' className='gap-1.5' onClick={addRule}>
                  <IconPlaceholder
                    lucide='PlusIcon'
                    tabler='IconPlus'
                    hugeicons='PlusSignIcon'
                    phosphor='PlusIcon'
                    remixicon='RiAddLine'
                    className='size-3.5'
                  />
                  Add rule
                </Button>
                <Button variant='outline' size='sm' className='gap-1.5' onClick={addGroup}>
                  <IconPlaceholder
                    lucide='FolderPlusIcon'
                    tabler='IconFolderPlus'
                    hugeicons='FolderAddIcon'
                    phosphor='FolderPlusIcon'
                    remixicon='RiFolderAddLine'
                    className='size-3.5'
                  />
                  Add group
                </Button>
              </div>
            </div>
          ) : (
            <div className='space-y-3'>
              <div className='flex flex-col gap-2 sm:flex-row sm:items-center'>
                <span className='text-sm font-medium'>Match</span>
                <Button
                  variant='outline'
                  size='sm'
                  className='w-fit gap-1.5'
                  onClick={() => onRootCombinatorChange(rootCombinator === 'and' ? 'or' : 'and')}
                >
                  {rootCombinator === 'and' ? 'All' : 'Any'}
                  <IconPlaceholder
                    lucide='RefreshCwIcon'
                    tabler='IconRefresh'
                    hugeicons='RefreshIcon'
                    phosphor='ArrowsClockwiseIcon'
                    remixicon='RiRefreshLine'
                    className='size-3.5'
                  />
                </Button>
                <span className='text-sm font-medium'>rules</span>
              </div>

              {rootRules.length > 0 && (
                <div className='space-y-2 rounded-lg border p-3'>
                  <div className='text-muted-foreground text-xs font-medium'>Rules</div>
                  {rootRules.map(rule => (
                    <FilterRuleRow
                      key={rule.id}
                      rule={rule}
                      fields={fields}
                      onChange={next => onRootRulesChange(rootRules.map(item => (item.id === rule.id ? next : item)))}
                      onRemove={() => onRootRulesChange(rootRules.filter(item => item.id !== rule.id))}
                    />
                  ))}
                </div>
              )}

              {groups.map(group => (
                <div key={group.id} className='bg-muted/20 space-y-3 rounded-lg border border-l-4 p-3'>
                  <div className='flex flex-wrap items-center gap-2'>
                    <span className='text-sm font-medium'>Group matches</span>
                    <Button
                      variant='outline'
                      size='sm'
                      onClick={() =>
                        onGroupsChange(
                          groups.map(item =>
                            item.id === group.id
                              ? { ...item, combinator: item.combinator === 'and' ? 'or' : 'and' }
                              : item
                          )
                        )
                      }
                    >
                      {group.combinator === 'and' ? 'All' : 'Any'}
                    </Button>
                    <Button
                      variant='secondary'
                      size='sm'
                      className='ml-auto'
                      onClick={() => onGroupsChange(groups.filter(item => item.id !== group.id))}
                    >
                      Remove group
                    </Button>
                  </div>
                  <div className='space-y-2'>
                    {group.rules.map(rule => (
                      <FilterRuleRow
                        key={rule.id}
                        rule={rule}
                        fields={fields}
                        onChange={next =>
                          onGroupsChange(
                            groups.map(item =>
                              item.id === group.id
                                ? {
                                    ...item,
                                    rules: item.rules.map(groupRule => (groupRule.id === rule.id ? next : groupRule))
                                  }
                                : item
                            )
                          )
                        }
                        onRemove={() =>
                          onGroupsChange(
                            groups.map(item =>
                              item.id === group.id
                                ? { ...item, rules: item.rules.filter(groupRule => groupRule.id !== rule.id) }
                                : item
                            )
                          )
                        }
                      />
                    ))}
                  </div>
                  <Button
                    variant='outline'
                    size='sm'
                    className='gap-1.5'
                    onClick={() =>
                      onGroupsChange(
                        groups.map(item =>
                          item.id === group.id ? { ...item, rules: [...item.rules, createRule(fields[0])] } : item
                        )
                      )
                    }
                  >
                    <IconPlaceholder
                      lucide='PlusIcon'
                      tabler='IconPlus'
                      hugeicons='PlusSignIcon'
                      phosphor='PlusIcon'
                      remixicon='RiAddLine'
                      className='size-3.5'
                    />
                    Add rule
                  </Button>
                </div>
              ))}
            </div>
          )}

          {activeCount > 0 && (
            <div className='flex flex-wrap items-center gap-2 border-t pt-3'>
              <Button variant='outline' size='sm' className='gap-1.5' onClick={addRule}>
                <IconPlaceholder
                  lucide='PlusIcon'
                  tabler='IconPlus'
                  hugeicons='PlusSignIcon'
                  phosphor='PlusIcon'
                  remixicon='RiAddLine'
                  className='size-3.5'
                />
                Rule
              </Button>
              <Button variant='outline' size='sm' className='gap-1.5' onClick={addGroup}>
                <IconPlaceholder
                  lucide='FolderPlusIcon'
                  tabler='IconFolderPlus'
                  hugeicons='FolderAddIcon'
                  phosphor='FolderPlusIcon'
                  remixicon='RiFolderAddLine'
                  className='size-3.5'
                />
                Group
              </Button>
              <Button
                variant='secondary'
                size='sm'
                className='ml-auto'
                onClick={() => {
                  onRootRulesChange([])
                  onGroupsChange([])
                }}
              >
                Clear all
              </Button>
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}

/**
 * Three distinct hues for the KPI tiles' own status (not the shared primary/destructive pair used
 * elsewhere in this block) — cyan/orange/destructive, deliberately not emerald/amber/destructive like
 * datatable-advanced-06's tiles, so the two blocks don't read as the same widget.
 */
const STAT_TILE_CHIP_CLASSES = {
  primary: 'bg-cyan-600/10 text-cyan-600 dark:bg-cyan-400/10 dark:text-cyan-400',
  muted: 'bg-orange-600/10 text-orange-600 dark:bg-orange-400/10 dark:text-orange-400',
  destructive: 'border-destructive/20 bg-destructive/10 text-destructive'
}

const STAT_TILE_WASH_CLASSES = {
  primary: 'bg-gradient-to-br from-cyan-600/5 to-transparent dark:from-cyan-400/5',
  muted: 'bg-gradient-to-br from-orange-600/5 to-transparent dark:from-orange-400/5',
  destructive: 'bg-gradient-to-br from-destructive/5 to-transparent'
}

const STAT_TILE_HOVER_WASH_CLASSES = {
  primary: 'hover:from-cyan-600/10 dark:hover:from-cyan-400/10',
  muted: 'hover:from-orange-600/10 dark:hover:from-orange-400/10',
  destructive: 'hover:from-destructive/10'
}

const STAT_TILE_ACTIVE_WASH_CLASSES = {
  primary: 'from-cyan-600/15 dark:from-cyan-400/15',
  muted: 'from-orange-600/15 dark:from-orange-400/15',
  destructive: 'from-destructive/15'
}

const STAT_TILE_ACTIVE_BORDER_CLASSES = {
  primary: 'border-cyan-600/30 dark:border-cyan-400/30',
  muted: 'border-orange-600/30 dark:border-orange-400/30',
  destructive: 'border-destructive/30'
}

const STAT_TILE_DOT_CLASSES = {
  primary: 'bg-cyan-600 dark:bg-cyan-400',
  muted: 'bg-orange-600 dark:bg-orange-400',
  destructive: 'bg-destructive'
}

const StatTile = ({
  label,
  icon,
  tone,
  count,
  sharePercent,
  avgAttainment,
  aboveTarget,
  belowTarget,
  trendDelta,
  actualSum,
  reps,
  onClick,
  active
}: {
  label: string
  icon: ReactElement<{ className?: string }>
  tone: 'primary' | 'muted' | 'destructive'
  count: number
  sharePercent: number
  avgAttainment: number
  aboveTarget: number
  belowTarget: number
  trendDelta: number
  actualSum: number
  reps: Rep[]
  onClick?: () => void
  active?: boolean
}) => {
  const trendPositive = trendDelta >= 0
  const visibleReps = reps.slice(0, 4)
  const repOverflow = reps.length - visibleReps.length

  const content = (
    <>
      <div className='flex items-center justify-between gap-2'>
        <span className='flex min-w-0 items-center gap-1.5 text-sm font-medium'>
          <span
            className={cn('flex size-6 shrink-0 items-center justify-center rounded-md', STAT_TILE_CHIP_CLASSES[tone])}
          >
            {cloneElement(icon, { className: 'size-3.5' })}
          </span>
          <span className='truncate'>{label}</span>
        </span>
        <span className='text-muted-foreground shrink-0 text-xs whitespace-nowrap'>
          {count} reps · {Math.round(sharePercent)}%
        </span>
      </div>
      <div className='mt-1.5 flex items-baseline gap-1.5'>
        <span className='text-xl font-semibold tracking-tight tabular-nums'>{avgAttainment}%</span>
        <span
          className={cn(
            'flex items-center gap-0.5 text-xs font-medium whitespace-nowrap',
            trendPositive ? 'text-primary' : 'text-destructive'
          )}
        >
          {trendPositive ? (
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
          {trendPositive ? '+' : ''}
          {trendDelta}pp
        </span>
      </div>
      <div className='mt-2 flex flex-wrap items-center gap-1' aria-hidden>
        {Array.from({ length: aboveTarget }).map((_, index) => (
          <span key={`hit-${index}`} className={cn('size-1.5 rounded-full', STAT_TILE_DOT_CLASSES[tone])} />
        ))}
        {Array.from({ length: belowTarget }).map((_, index) => (
          <span key={`miss-${index}`} className='bg-muted-foreground/25 size-1.5 rounded-full' />
        ))}
      </div>
      <div className='border-border/70 mt-2 flex items-center justify-between gap-3 border-t pt-2'>
        <div className='flex items-center gap-1.5'>
          <IconPlaceholder
            lucide='CircleCheckIcon'
            tabler='IconCircleCheck'
            hugeicons='CheckmarkCircle02Icon'
            phosphor='CheckCircleIcon'
            remixicon='RiCheckboxCircleLine'
            className='text-muted-foreground size-3 shrink-0'
          />
          <span className='text-muted-foreground text-xs whitespace-nowrap'>
            <span className='text-foreground font-semibold tabular-nums'>{aboveTarget}</span> at goal
          </span>
        </div>
        <div className='flex items-center gap-1.5'>
          <IconPlaceholder
            lucide='CircleXIcon'
            tabler='IconCircleX'
            hugeicons='CancelCircleIcon'
            phosphor='XCircleIcon'
            remixicon='RiCloseCircleLine'
            className='text-muted-foreground size-3 shrink-0'
          />
          <span className='text-muted-foreground text-xs whitespace-nowrap'>
            <span className='text-foreground font-semibold tabular-nums'>{belowTarget}</span> below
          </span>
        </div>
      </div>
      {reps.length > 0 && (
        <div className='mt-2 flex items-center justify-between gap-2'>
          <div className='flex items-center -space-x-1.5'>
            {visibleReps.map(rep => (
              <Avatar key={rep.id} className='border-background size-5 border-2'>
                <AvatarImage src={rep.avatar} alt={rep.name} loading='lazy' />
                <AvatarFallback className='text-[9px]'>{rep.avatarFallback}</AvatarFallback>
              </Avatar>
            ))}
            {repOverflow > 0 && (
              <div className='border-background bg-muted text-muted-foreground flex size-5 items-center justify-center rounded-full border-2 text-[9px] font-medium'>
                +{repOverflow}
              </div>
            )}
          </div>
          <span className='text-muted-foreground shrink-0 text-xs whitespace-nowrap'>
            {formatCurrency(actualSum)} total
          </span>
        </div>
      )}
    </>
  )

  if (onClick) {
    return (
      <button
        type='button'
        onClick={onClick}
        aria-pressed={active}
        className={cn(
          'relative min-w-56 flex-1 shrink-0 cursor-pointer overflow-hidden rounded-lg border p-3 text-left transition-colors',
          STAT_TILE_WASH_CLASSES[tone],
          STAT_TILE_HOVER_WASH_CLASSES[tone],
          active ? cn(STAT_TILE_ACTIVE_WASH_CLASSES[tone], STAT_TILE_ACTIVE_BORDER_CLASSES[tone]) : 'border-border'
        )}
      >
        {content}
      </button>
    )
  }

  return (
    <div
      className={cn(
        'relative min-w-56 flex-1 shrink-0 overflow-hidden rounded-lg border p-3',
        STAT_TILE_WASH_CLASSES[tone]
      )}
    >
      {content}
    </div>
  )
}

const SUB_FACTOR_LABEL: Record<'volume' | 'price' | 'mix', string> = {
  volume: 'Volume',
  price: 'Price',
  mix: 'Mix'
}

const SUB_FACTOR_DOT_CLASSES: Record<'volume' | 'price' | 'mix', string> = {
  volume: 'bg-primary',
  price: 'bg-primary/70',
  mix: 'bg-primary/45'
}

const SubFactorBars = ({
  breakdown,
  attainmentPct
}: {
  breakdown: { volume: number; price: number; mix: number }
  attainmentPct?: number
}) => {
  const entries = (['volume', 'price', 'mix'] as const).map(key => ({ key, value: breakdown[key] }))
  const maxAbs = Math.max(...entries.map(entry => Math.abs(entry.value)), 1)

  const isYellowTier = attainmentPct !== undefined && attainmentPct >= 80 && attainmentPct < 100
  const negText = isYellowTier ? 'text-amber-600 dark:text-amber-400' : 'text-destructive'
  const negBar = isYellowTier ? 'bg-amber-500/80 dark:bg-amber-400/80' : 'bg-destructive'

  return (
    <div className='flex flex-col gap-2.5'>
      {entries.map(entry => {
        const positive = entry.value >= 0
        const pct = Math.min((Math.abs(entry.value) / maxAbs) * 50, 50)

        return (
          <div key={entry.key} className='flex flex-col gap-1'>
            <div className='flex items-center justify-between gap-2 text-xs'>
              <span className='flex items-center gap-1.5'>
                <span className={cn('size-1.5 shrink-0 rounded-full', SUB_FACTOR_DOT_CLASSES[entry.key])} />
                {SUB_FACTOR_LABEL[entry.key]}
              </span>
              <span
                className={cn(
                  'font-medium tabular-nums',
                  positive ? 'text-emerald-600 dark:text-emerald-400' : negText
                )}
              >
                {positive ? '+' : ''}
                {formatCurrency(entry.value)}
              </span>
            </div>
            <div className='bg-muted/70 dark:bg-muted/40 relative h-1.5 w-full overflow-hidden rounded-full'>
              <div className='bg-border absolute inset-y-0 left-1/2 w-px' />
              <div
                className={cn(
                  'absolute inset-y-0 rounded-full',
                  positive ? 'bg-emerald-500/80 dark:bg-emerald-400/80' : negBar
                )}
                style={positive ? { left: '50%', width: `${pct}%` } : { right: '50%', width: `${pct}%` }}
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}

/**
 * Waveform Sparkline — Full-Width Bezier Wave with Peak, Trough & Current Markers
 *
 * A wide, silky bezier curve spanning the full cell width with a soft ambient
 * gradient fill underneath. Only three accent micro-dots are rendered:
 *   • Peak   — the highest attainment period (emerald)
 *   • Trough — the lowest attainment period (rose)
 *   • Current — the most recent period (primary, with a soft halo ring)
 * A faint dashed reference line sits at 100% quota.
 * The line colour is determined by overall direction (first → last).
 */
// Step Line Chart — staircase connecting 6 period attainment values.
// Grounded with a subtle background container panel, floor baseline, and gentle top-to-bottom gradient fills.
// Taller vertical steps with dynamic local scaling for clear momentum visibility.
const StepLineChart = ({ history, label }: { history: number[]; label: string }) => {
  const n = history.length
  const id = useId()

  const W = 120
  const H = 42
  const PAD_X = 6
  const PAD_Y = 5
  const BASE_Y = H - 5

  // Dynamic local Y-scale anchored to rep's attainment range + target
  // so vertical step transitions are tall, bold, and clearly visible
  const dataMin = Math.min(...history)
  const dataMax = Math.max(...history)
  const domainMin = Math.min(dataMin, 0.98)
  const domainMax = Math.max(dataMax, 1.02)
  const spread = domainMax - domainMin
  const pad = Math.max(spread * 0.12, 0.02)
  const yMin = domainMin - pad
  const yMax = domainMax + pad
  const yRange = yMax - yMin || 0.1

  const usableH = BASE_Y - PAD_Y
  const getY = (v: number) => PAD_Y + ((yMax - v) / yRange) * usableH
  const targetY = getY(1.0)

  // Each period gets an equal-width horizontal slot
  const slotW = (W - PAD_X * 2) / n
  const xLeft = (i: number) => PAD_X + i * slotW
  const xRight = (i: number) => PAD_X + (i + 1) * slotW

  const ys = history.map(v => getY(v))

  // Color by attainment bracket:
  // >= 100%: vibrant emerald
  // 90-99%: warm amber/yellow
  // < 90%: destructive for shortfalls
  const segColor = (v: number) => (v >= 1.0 ? '#10b981' : v >= 0.9 ? '#f59e0b' : 'var(--destructive)')
  const segGradId = (v: number) => (v >= 1.0 ? `${id}-emerald` : v >= 0.9 ? `${id}-amber` : `${id}-destructive`)

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className='h-9 w-full shrink-0'
      role='img'
      aria-label={`${label} attainment step chart`}
    >
      <defs>
        <linearGradient id={`${id}-emerald`} x1='0' y1='0' x2='0' y2='1'>
          <stop offset='0%' stopColor='#10b981' stopOpacity='0.14' />
          <stop offset='100%' stopColor='#10b981' stopOpacity='0.02' />
        </linearGradient>
        <linearGradient id={`${id}-amber`} x1='0' y1='0' x2='0' y2='1'>
          <stop offset='0%' stopColor='#f59e0b' stopOpacity='0.14' />
          <stop offset='100%' stopColor='#f59e0b' stopOpacity='0.02' />
        </linearGradient>
        <linearGradient id={`${id}-destructive`} x1='0' y1='0' x2='0' y2='1'>
          <stop offset='0%' stopColor='var(--destructive)' stopOpacity='0.14' />
          <stop offset='100%' stopColor='var(--destructive)' stopOpacity='0.02' />
        </linearGradient>
      </defs>

      {/* Background card panel to ground the chart */}
      <rect
        x='0.5'
        y='0.5'
        width={W - 1}
        height={H - 1}
        rx='5'
        className='fill-muted/25 dark:fill-muted/15 stroke-border/40 dark:stroke-border/25'
        strokeWidth='1'
      />

      {/* Dashed 100% quota reference line */}
      <line
        x1={PAD_X}
        y1={targetY}
        x2={W - PAD_X}
        y2={targetY}
        stroke='currentColor'
        strokeOpacity='0.22'
        strokeDasharray='2.5 2.5'
        strokeWidth='0.8'
        className='text-muted-foreground'
      />

      {/* Floor baseline */}
      <line
        x1={PAD_X}
        y1={BASE_Y}
        x2={W - PAD_X}
        y2={BASE_Y}
        stroke='currentColor'
        strokeOpacity='0.12'
        strokeWidth='1'
        className='text-muted-foreground'
      />

      {/* Per-period step segments with grounded gradient area fills */}
      {history.map((v, i) => {
        const color = segColor(v)
        const gradId = segGradId(v)
        const y = ys[i]
        const x1 = xLeft(i)
        const x2 = xRight(i)

        return (
          <g key={i}>
            {/* Gentle top-to-bottom gradient fill */}
            <rect x={x1} y={y} width={slotW} height={Math.max(1, BASE_Y - y)} fill={`url(#${gradId})`} />
            {/* Horizontal step segment */}
            <line x1={x1} y1={y} x2={x2} y2={y} stroke={color} strokeWidth='2' strokeLinecap='round' opacity='0.9' />
            {/* Taller vertical connector to next period */}
            {i < n - 1 && (
              <line
                x1={x2}
                y1={y}
                x2={x2}
                y2={ys[i + 1]}
                stroke={color}
                strokeWidth='2'
                strokeLinecap='round'
                opacity='0.9'
              />
            )}
          </g>
        )
      })}
    </svg>
  )
}

const PAGE_SIZE_ITEMS = [
  { label: '8', value: '8' },
  { label: '10', value: '10' },
  { label: '25', value: '25' }
]

const DEFAULT_COLUMN_VISIBILITY: VisibilityState = {
  rank: false,
  repId: false,
  target: false,
  variance: false
}

type ColumnGroup = {
  label: string
  icon: ReactElement<{ className?: string }>
  columnIds: string[]
}

const COLUMN_GROUPS: ColumnGroup[] = [
  {
    label: 'Rep Details',
    icon: (
      <IconPlaceholder
        lucide='UserIcon'
        tabler='IconUser'
        hugeicons='UserIcon'
        phosphor='UserIcon'
        remixicon='RiUserLine'
      />
    ),
    columnIds: ['region', 'rank', 'repId']
  },
  {
    label: 'Performance',
    icon: (
      <IconPlaceholder
        lucide='TrendingUpIcon'
        tabler='IconTrendingUp'
        hugeicons='TradeUpIcon'
        phosphor='TrendUpIcon'
        remixicon='RiLineChartLine'
      />
    ),
    columnIds: ['target', 'actual', 'variance', 'trend', 'trendDelta', 'pace']
  }
]

const COLUMN_LABELS: Record<string, string> = {
  region: 'Region',
  rank: 'Rank',
  repId: 'Rep ID',
  target: 'Target',
  actual: 'Performance',
  variance: 'Variance',
  trend: 'Trend',
  trendDelta: 'Growth',
  pace: 'Pace'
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
            hugeicons='LayoutThreeColumnIcon'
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
        className={cn('w-52', isMobile && 'max-w-[calc(100vw-2rem)]')}
      >
        <DropdownMenuGroup>
          {COLUMN_GROUPS.map((group, index) => {
            const columns = group.columnIds.map(id => table.getColumn(id)).filter(Boolean)
            const visibleCount = columns.filter(column => column!.getIsVisible()).length

            const items = columns.map(column => (
              <DropdownMenuCheckboxItem
                key={column!.id}
                checked={column!.getIsVisible()}
                onCheckedChange={value => column!.toggleVisibility(!!value)}
                onSelect={e => e.preventDefault()}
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
                    <span className='text-muted-foreground shasdow-xs bg-card mr-auto flex size-5 items-center justify-center rounded-sm border text-xs'>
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
                  <span className='text-muted-foreground shasdow-xs bg-card mr-auto flex size-5 items-center justify-center rounded-sm border text-xs'>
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
  )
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
        <Select
          value={density}
          onValueChange={(value: string) => onDensityChange((value ?? 'comfortable') as 'compact' | 'comfortable')}
        >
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

const DAY_OPTIONS = [15, 30, 60, 90, 180]

const PRESET_CONFIDENCES = [
  { label: 'Conservative', value: 75 },
  { label: 'Baseline', value: 100 },
  { label: 'Aggressive', value: 125 }
]

/**
 * The block's headline feature: a non-destructive "what if" lens over the forecast math that's
 * already there (days remaining in cycle, trend velocity). Unlike a scenario that mutates real data,
 * nothing here is stored — every rep's projection and the KPI buckets just re-derive live, so
 * there's no Apply, only Reset back to the baseline assumptions.
 */
const ForecastMenu = ({
  open,
  onOpenChange,
  daysRemaining,
  onDaysRemainingChange,
  trendConfidence,
  onTrendConfidenceChange,
  active,
  repCount
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  daysRemaining: number
  onDaysRemainingChange: (value: number) => void
  trendConfidence: number
  onTrendConfidenceChange: (value: number) => void
  active: boolean
  repCount: number
}) => (
  <Popover open={open} onOpenChange={onOpenChange}>
    <PopoverTrigger asChild>
      <Button variant={active ? 'secondary' : 'outline'} className='gap-1.5'>
        <IconPlaceholder
          lucide='TrendingUpIcon'
          tabler='IconTrendingUp'
          hugeicons='TradeUpIcon'
          phosphor='TrendUpIcon'
          remixicon='RiLineChartLine'
          className='size-3.5'
        />
        Re-forecast
        {active && (
          <Badge
            variant='secondary'
            className='bg-primary/10 text-primary h-5 rounded-full px-1.5 text-[11px] font-medium'
          >
            {daysRemaining}d · {trendConfidence}%
          </Badge>
        )}
      </Button>
    </PopoverTrigger>
    <PopoverContent collisionPadding={16} align='end' className='p-0 shadow-lg sm:w-84'>
      {/* Header */}
      <div className='flex items-start justify-between border-b p-3.5'>
        <div>
          <div className='flex items-center gap-1.5'>
            <IconPlaceholder
              lucide='TrendingUpIcon'
              tabler='IconTrendingUp'
              hugeicons='TradeUpIcon'
              phosphor='TrendUpIcon'
              remixicon='RiLineChartLine'
              className='text-primary size-4'
            />
            <span className='text-sm font-semibold'>Scenario Simulator</span>
          </div>
          <p className='text-muted-foreground mt-0.5 text-xs'>
            Live &ldquo;what-if&rdquo; projection across all {repCount} reps without modifying saved data.
          </p>
        </div>
        {active && (
          <Badge
            variant='outline'
            className='border-amber-500/30 bg-amber-500/10 text-[10px] font-medium text-amber-600 dark:text-amber-400'
          >
            Active
          </Badge>
        )}
      </div>

      <div className='space-y-4 p-3.5'>
        {/* Section 1: Days Remaining in Cycle */}
        <div>
          <div className='flex items-center justify-between text-xs'>
            <span className='text-foreground font-medium'>Days Remaining in Cycle</span>
            <span className='text-muted-foreground text-xs tabular-nums'>{daysRemaining} days left</span>
          </div>
          <div className='bg-muted/50 mt-2 grid grid-cols-5 gap-1 rounded-lg p-1'>
            {DAY_OPTIONS.map(days => {
              const isSelected = daysRemaining === days

              return (
                <button
                  key={days}
                  type='button'
                  onClick={() => onDaysRemainingChange(days)}
                  className={cn(
                    'flex flex-col items-center justify-center rounded-md py-1.5 text-xs transition-all',
                    isSelected
                      ? 'bg-background text-foreground font-semibold shadow-xs'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <span className='leading-none tabular-nums'>{days}d</span>
                  {days === DEFAULT_DAYS_REMAINING && (
                    <span className='text-muted-foreground mt-0.5 text-[9px] leading-tight font-normal'>default</span>
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* Section 2: Trend Confidence */}
        <div>
          <div className='flex items-center justify-between text-xs'>
            <span className='text-foreground font-medium'>Trend Velocity / Confidence</span>
            <Badge variant='secondary' className='h-5 px-1.5 font-mono text-xs'>
              {trendConfidence}%
            </Badge>
          </div>
          <p className='text-muted-foreground mt-1 text-[11px] leading-relaxed'>
            Scale historical momentum up or down to simulate acceleration or slowdown.
          </p>
          <Slider
            value={[trendConfidence]}
            min={25}
            max={175}
            step={5}
            onValueChange={nextValue => onTrendConfidenceChange(Array.isArray(nextValue) ? nextValue[0] : nextValue)}
            className='mt-3'
          />
          <div className='text-muted-foreground/70 mt-1 flex justify-between text-[10px]'>
            <span>25% (Low)</span>
            <span>100% (Baseline)</span>
            <span>175% (High)</span>
          </div>

          {/* Preset Buttons */}
          <div className='mt-2.5 flex flex-wrap items-center gap-1.5'>
            {PRESET_CONFIDENCES.map(preset => (
              <Button
                key={preset.value}
                variant={trendConfidence === preset.value ? 'secondary' : 'outline'}
                size='sm'
                className='flex-1 text-xs'
                onClick={() => onTrendConfidenceChange(preset.value)}
              >
                {preset.label}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className='bg-muted/30 flex items-center justify-between border-t px-3.5 py-2.5'>
        <Button
          type='button'
          variant='ghost'
          size='sm'
          className='text-muted-foreground hover:text-foreground h-7 gap-1 px-2 text-xs'
          onClick={() => {
            onDaysRemainingChange(DEFAULT_DAYS_REMAINING)
            onTrendConfidenceChange(DEFAULT_TREND_CONFIDENCE)
          }}
          disabled={!active}
        >
          <IconPlaceholder
            lucide='RotateCcwIcon'
            tabler='IconRotateDot'
            hugeicons='RotateLeft01Icon'
            phosphor='ArrowCounterClockwiseIcon'
            remixicon='RiRestartLine'
            className='size-3'
          />
          Reset baseline
        </Button>
        <Button type='button' size='sm' className='h-7 px-3 text-xs' onClick={() => onOpenChange(false)}>
          Done
        </Button>
      </div>
    </PopoverContent>
  </Popover>
)

const AVATAR_BASE = 'https://cdn.shadcnstudio.com/ss-assets/avatar'

const PRESET_AVATARS = [74, 75, 76, 77, 78, 79, 80, 81].map(id => `${AVATAR_BASE}/avatar-${id}.png`)

const RepFormDialog = ({
  open,
  onOpenChange,
  rep = null,
  teams,
  regions,
  segments,
  onSave
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  rep?: Rep | null
  teams: string[]
  regions: string[]
  segments: string[]
  onSave: (rep: Rep) => void
}) => {
  const isEdit = Boolean(rep)
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [avatar, setAvatar] = useState('')
  const [name, setName] = useState('')
  const [team, setTeam] = useState('')
  const [region, setRegion] = useState('')
  const [segment, setSegment] = useState('')
  const [target, setTarget] = useState('')
  const [actual, setActual] = useState('')

  useEffect(() => {
    if (open) {
      if (rep) {
        setName(rep.name)
        setAvatar(rep.avatar || '')
        setTeam(rep.team)
        setRegion(rep.region)
        setSegment(rep.segment)
        setTarget(String(rep.target))
        setActual(String(rep.actual))
      } else {
        setName('')
        setAvatar('')
        setTeam(teams[0] ?? '')
        setRegion(regions[0] ?? '')
        setSegment(segments[0] ?? '')
        setTarget('100000')
        setActual('0')
      }
    }
  }, [open, rep, teams, regions, segments])

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]

    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file')
      event.currentTarget.value = ''

      return
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image must be smaller than 2MB')
      event.currentTarget.value = ''

      return
    }

    const reader = new FileReader()

    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        setAvatar(reader.result)
        toast.success('Avatar image uploaded')
      }
    }

    reader.readAsDataURL(file)
    event.currentTarget.value = ''
  }

  const targetNumber = Number(target)
  const actualNumber = Number(actual) || 0
  const isValid = name.trim().length > 0 && Boolean(team) && Boolean(region) && Boolean(segment) && targetNumber > 0
  const attainmentPreview = targetNumber > 0 ? Math.round((actualNumber / targetNumber) * 100) : null
  const previewDomainMax = Math.max(actualNumber, targetNumber, 1) * 1.15
  const previewActualPct = Math.min((actualNumber / previewDomainMax) * 100, 100)
  const previewTargetTickPct = targetNumber > 0 ? Math.min((targetNumber / previewDomainMax) * 100, 100) : 0

  const previewToneClasses =
    (attainmentPreview ?? 0) >= 100
      ? {
          text: 'text-emerald-600 dark:text-emerald-400',
          bar: 'bg-emerald-500/85 dark:bg-emerald-400/90',
          chip: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400'
        }
      : (attainmentPreview ?? 0) >= 80
        ? {
            text: 'text-amber-600 dark:text-amber-400',
            bar: 'bg-amber-500/80 dark:bg-amber-400/80',
            chip: 'border-amber-500/20 bg-amber-500/10 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400'
          }
        : {
            text: 'text-destructive',
            bar: 'bg-destructive',
            chip: 'border-destructive/20 bg-destructive/10 text-destructive'
          }

  const varianceAmount = actualNumber - targetNumber

  const handleSubmit = () => {
    if (!isValid) return

    const ratio = targetNumber > 0 ? actualNumber / targetNumber : 0

    if (rep) {
      onSave({
        ...rep,
        name: name.trim(),
        avatar,
        avatarFallback: getInitials(name) || 'NA',
        team,
        region,
        segment,
        target: targetNumber,
        actual: actualNumber,
        history: generateHistory(rep.id, ratio)
      })
      toast.success(`Saved changes to ${name.trim()}`)
    } else {
      const id = `rep-${slugify(name)}-${Math.random().toString(36).slice(2, 7)}`

      const newRep: Rep = {
        id,
        name: name.trim(),
        avatar,
        avatarFallback: getInitials(name) || 'NA',
        team,
        region,
        segment,
        target: targetNumber,
        actual: actualNumber,
        history: generateHistory(id, ratio)
      }

      onSave(newRep)
      toast.success(`Added ${newRep.name} to the tracker`)
    }

    onOpenChange(false)
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className='flex w-full flex-col gap-0 sm:max-w-lg!'>
        <SheetHeader className='border-b pb-4'>
          <div className='flex items-center gap-3'>
            <div className='border-primary/20 bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl border shadow-xs'>
              {isEdit ? (
                <IconPlaceholder
                  lucide='PencilLineIcon'
                  tabler='IconPencil'
                  hugeicons='PencilEdit02Icon'
                  phosphor='PencilSimpleLineIcon'
                  remixicon='RiPencilLine'
                  className='size-5'
                />
              ) : (
                <IconPlaceholder
                  lucide='UserPlusIcon'
                  tabler='IconUserPlus'
                  hugeicons='UserAdd01Icon'
                  phosphor='UserPlusIcon'
                  remixicon='RiUserAddLine'
                  className='size-5'
                />
              )}
            </div>
            <div className='min-w-0 flex-1'>
              <div className='flex items-center gap-2'>
                <SheetTitle className='text-base font-semibold'>
                  {isEdit ? `Edit ${rep?.name ?? 'Representative'}` : 'Add Representative'}
                </SheetTitle>
                {isEdit ? (
                  <Badge
                    variant='outline'
                    className='border-border/70 text-muted-foreground font-mono text-[10px] font-medium'
                  >
                    {rep?.id}
                  </Badge>
                ) : (
                  <Badge
                    variant='outline'
                    className='border-primary/20 bg-primary/5 text-primary text-[10px] font-medium'
                  >
                    Active Cycle
                  </Badge>
                )}
              </div>
              <SheetDescription className='text-muted-foreground mt-0.5 text-xs'>
                {isEdit
                  ? 'Modify territory assignment, sales segment, and active quota targets.'
                  : 'Assign territory, division, and establish baseline performance quota targets.'}
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <div className='flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-6 py-4'>
          {/* Executive Representative ID Card Preview */}
          <div className='border-border/70 from-card via-muted/20 to-muted/40 relative min-h-20 overflow-hidden rounded-xl border bg-linear-to-br p-3.5 shadow-xs max-sm:min-h-30'>
            <div className='flex flex-wrap items-center justify-between gap-3'>
              <div className='flex min-w-0 items-center gap-3'>
                <div className='group relative shrink-0'>
                  <Avatar className='border-background ring-border size-12 shrink-0 border-2 shadow-xs ring-1'>
                    {avatar ? <AvatarImage src={avatar} alt={name} loading='lazy' /> : null}
                    <AvatarFallback className='bg-primary text-primary-foreground text-xs font-semibold'>
                      {getInitials(name) || (isEdit ? '—' : 'NR')}
                    </AvatarFallback>
                  </Avatar>
                  <button
                    type='button'
                    onClick={() => fileInputRef.current?.click()}
                    className='absolute inset-0 flex cursor-pointer items-center justify-center rounded-full bg-black/50 text-white transition-opacity hover:bg-black/60'
                    title='Upload or change photo'
                  >
                    <IconPlaceholder
                      lucide='CameraIcon'
                      tabler='IconCamera'
                      hugeicons='Camera01Icon'
                      phosphor='CameraIcon'
                      remixicon='RiCameraLine'
                      className='size-4'
                    />
                  </button>
                </div>
                <div className='min-w-0'>
                  <p className='truncate text-sm font-semibold tracking-tight'>
                    {name.trim() || (isEdit ? 'Representative' : 'New Representative')}
                  </p>
                  <div className='mt-0.5 flex flex-wrap items-center gap-1.5'>
                    <Badge variant='secondary' className='h-4.5 gap-1 px-1.5 text-[10px] font-normal'>
                      <span className={cn('size-1.5 shrink-0 rounded-full', categoryTone(team || 'General'))} />
                      {team || (isEdit ? 'No team' : 'Unassigned team')}
                    </Badge>
                    <span className='text-muted-foreground/60 text-[10px]'>•</span>
                    <span className='text-muted-foreground flex items-center gap-1 text-xs'>
                      <IconPlaceholder
                        lucide='GlobeIcon'
                        tabler='IconWorld'
                        hugeicons='Globe02Icon'
                        phosphor='GlobeIcon'
                        remixicon='RiGlobalLine'
                        className='text-muted-foreground size-3'
                      />
                      {region || 'Global'}
                    </span>
                    {segment && (
                      <>
                        <span className='text-muted-foreground/60 text-[10px]'>•</span>
                        <span className='text-muted-foreground text-xs'>{segment}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {targetNumber > 0 && (
                <div className='shrink-0 text-right'>
                  <p className='text-muted-foreground text-[10px] font-medium tracking-wider uppercase'>Target</p>
                  <p className='text-foreground text-sm font-semibold tabular-nums'>{formatCurrency(targetNumber)}</p>
                </div>
              )}
            </div>
          </div>

          {/* Representative Avatar Selection / Upload */}
          <div className='border-border/60 bg-muted/20 space-y-2 rounded-xl border p-2.5'>
            <div className='flex items-center justify-between'>
              <Label className='flex items-center gap-1.5 text-xs font-medium'>
                <IconPlaceholder
                  lucide='CameraIcon'
                  tabler='IconCamera'
                  hugeicons='Camera01Icon'
                  phosphor='CameraIcon'
                  remixicon='RiCameraLine'
                  className='text-muted-foreground size-3.5'
                />
                Representative Photo
              </Label>
              {avatar ? (
                <button
                  type='button'
                  onClick={() => setAvatar('')}
                  className='text-destructive hover:text-destructive/80 flex cursor-pointer items-center gap-1 text-[11px] font-medium transition-colors'
                >
                  <IconPlaceholder
                    lucide='Trash2Icon'
                    tabler='IconTrash'
                    hugeicons='Delete02Icon'
                    phosphor='TrashIcon'
                    remixicon='RiDeleteBinLine'
                    className='size-3'
                  />
                  Remove photo
                </button>
              ) : (
                <span className='text-muted-foreground text-[10px]'>Pick preset or upload</span>
              )}
            </div>

            <div className='flex items-center gap-2'>
              <input ref={fileInputRef} type='file' accept='image/*' className='hidden' onChange={handleFileSelect} />
              <Button
                type='button'
                variant='outline'
                size='sm'
                onClick={() => fileInputRef.current?.click()}
                className='h-7.5 shrink-0 cursor-pointer gap-1.5 px-2.5 text-xs'
              >
                <IconPlaceholder
                  lucide='UploadIcon'
                  tabler='IconUpload'
                  hugeicons='Upload01Icon'
                  phosphor='UploadSimpleIcon'
                  remixicon='RiUpload2Line'
                  className='size-3.5'
                />
                Upload
              </Button>

              <div className='bg-border/60 h-5 w-px shrink-0' />

              {/* Quick Preset Avatars Row */}
              <div className='scrollbar-none flex flex-1 flex-wrap items-center gap-1.5 py-0.5'>
                {PRESET_AVATARS.map((url, idx) => {
                  const isSelected = avatar === url

                  return (
                    <button
                      key={url}
                      type='button'
                      onClick={() => setAvatar(url)}
                      className={cn(
                        'size-7.5 shrink-0 cursor-pointer overflow-hidden rounded-full border-2 p-0.5 transition-all',
                        isSelected ? 'border-primary/30' : 'border-transparent opacity-75'
                      )}
                      title={`Preset avatar ${idx}`}
                    >
                      <img src={url} alt={`Preset ${idx}`} className='size-full rounded-full object-cover' />
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Custom Image URL Input */}
            <div className='relative'>
              <span className='text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2'>
                <IconPlaceholder
                  lucide='LinkIcon'
                  tabler='IconLink'
                  hugeicons='Link01Icon'
                  phosphor='LinkIcon'
                  remixicon='RiLinksLine'
                  className='size-3'
                />
              </span>
              <Input
                value={avatar}
                onChange={event => setAvatar(event.target.value)}
                placeholder='Or paste image URL (https://...)'
                className='bg-background h-7.5 pl-7 font-mono text-xs'
              />
            </div>
          </div>

          {/* Name Field with User Icon */}
          <div className='flex flex-col gap-1.5'>
            <Label htmlFor='rep-form-name' className='text-xs font-medium'>
              Representative Name
            </Label>
            <div className='relative'>
              <span className='text-muted-foreground pointer-events-none absolute top-1/2 left-3 -translate-y-1/2'>
                <IconPlaceholder
                  lucide='UserIcon'
                  tabler='IconUser'
                  hugeicons='UserIcon'
                  phosphor='UserIcon'
                  remixicon='RiUserLine'
                  className='size-3.5'
                />
              </span>
              <Input
                id='rep-form-name'
                value={name}
                onChange={event => setName(event.target.value)}
                placeholder='e.g. Jordan Blake'
                className='pl-8.5 text-sm'
              />
            </div>
          </div>

          {/* Interactive Team Segmented Card Selection */}
          <div className='flex flex-col gap-1.5'>
            <div className='flex items-center justify-between'>
              <Label className='text-xs font-medium'>Team Alignment</Label>
              <span className='text-muted-foreground text-[10px]'>Select active division</span>
            </div>
            <div className='grid grid-cols-2 gap-1.5 sm:grid-cols-4'>
              {teams.map(t => {
                const active = team === t

                return (
                  <button
                    key={t}
                    type='button'
                    onClick={() => setTeam(t)}
                    className={cn(
                      'flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-2 text-left text-xs font-medium transition-all',
                      active
                        ? 'border-primary bg-primary/10 text-primary ring-primary/30 shadow-xs ring-1'
                        : 'border-border/60 hover:bg-muted/50 text-muted-foreground hover:text-foreground'
                    )}
                  >
                    <span className={cn('size-1.5 shrink-0 rounded-full', categoryTone(t))} />
                    <span className='truncate'>{t}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Territory & Segment 2-column Grid */}
          <div className='grid grid-cols-2 gap-3'>
            <div className='flex flex-col gap-1.5'>
              <Label htmlFor='rep-form-region' className='flex items-center gap-1.5 text-xs font-medium'>
                <IconPlaceholder
                  lucide='GlobeIcon'
                  tabler='IconWorld'
                  hugeicons='Globe02Icon'
                  phosphor='GlobeIcon'
                  remixicon='RiGlobalLine'
                  className='text-muted-foreground size-3'
                />
                Region
              </Label>
              <Select value={region} onValueChange={value => setRegion(value)}>
                <SelectTrigger id='rep-form-region' className='w-full text-xs'>
                  <SelectValue placeholder='Select region' />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {regions.map(value => (
                      <SelectItem key={value} value={value}>
                        {value}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
            <div className='flex flex-col gap-1.5'>
              <Label htmlFor='rep-form-segment' className='flex items-center gap-1.5 text-xs font-medium'>
                <IconPlaceholder
                  lucide='BriefcaseIcon'
                  tabler='IconBriefcase'
                  hugeicons='Briefcase06Icon'
                  phosphor='BriefcaseIcon'
                  remixicon='RiBriefcaseLine'
                  className='text-muted-foreground size-3'
                />
                Market Segment
              </Label>
              <Select value={segment} onValueChange={value => setSegment(value)}>
                <SelectTrigger id='rep-form-segment' className='w-full text-xs'>
                  <SelectValue placeholder='Select segment' />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {segments.map(value => (
                      <SelectItem key={value} value={value}>
                        {value}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Quotas & Financials with Dollar Adornments */}
          <div className='flex flex-col gap-2'>
            <div className='grid grid-cols-2 gap-3'>
              <div className='flex flex-col gap-1.5'>
                <div className='flex items-center justify-between'>
                  <Label htmlFor='rep-form-target' className='text-xs font-medium'>
                    Target Quota
                  </Label>
                  <span className='text-muted-foreground font-mono text-[10px]'>USD</span>
                </div>
                <div className='relative'>
                  <span className='text-muted-foreground pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-xs font-medium'>
                    $
                  </span>
                  <Input
                    id='rep-form-target'
                    type='number'
                    min='0'
                    inputMode='numeric'
                    value={target}
                    onChange={event => setTarget(event.target.value)}
                    placeholder='100000'
                    className='pl-6.5 font-mono text-sm tabular-nums'
                  />
                </div>
              </div>

              <div className='flex flex-col gap-1.5'>
                <div className='flex items-center justify-between'>
                  <Label htmlFor='rep-form-actual' className='text-xs font-medium'>
                    Actual Closed
                  </Label>
                  <span className='text-muted-foreground font-mono text-[10px]'>USD</span>
                </div>
                <div className='relative'>
                  <span className='text-muted-foreground pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-xs font-medium'>
                    $
                  </span>
                  <Input
                    id='rep-form-actual'
                    type='number'
                    min='0'
                    inputMode='numeric'
                    value={actual}
                    onChange={event => setActual(event.target.value)}
                    placeholder='0'
                    className='pl-6.5 font-mono text-sm tabular-nums'
                  />
                </div>
              </div>
            </div>

            {/* Quick Quota Preset Buttons */}
            <div className='flex items-center gap-1.5 pt-0.5'>
              <span className='text-muted-foreground mr-0.5 text-[10px] font-medium'>Presets:</span>
              {[50000, 75000, 100000, 125000, 150000].map(val => (
                <button
                  key={val}
                  type='button'
                  onClick={() => setTarget(String(val))}
                  className={cn(
                    'cursor-pointer rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors',
                    targetNumber === val
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border/60 bg-muted/40 hover:bg-muted text-muted-foreground hover:text-foreground'
                  )}
                >
                  ${val / 1000}k
                </button>
              ))}
            </div>
          </div>

          {/* Attainment Diagnostics & Quota Gauge Card */}
          {targetNumber > 0 && (
            <div className='border-border/70 bg-muted/30 space-y-2 rounded-xl border p-3'>
              <div className='flex items-center justify-between text-xs'>
                <div className='flex items-center gap-2'>
                  <span className='text-foreground font-medium'>Attainment Gauge</span>
                  <Badge
                    variant='secondary'
                    className={cn('h-4.5 border px-1.5 text-[10px] font-semibold', previewToneClasses.chip)}
                  >
                    {attainmentPreview ?? 0}%
                  </Badge>
                </div>
                <span className='text-muted-foreground text-xs tabular-nums'>
                  {varianceAmount >= 0
                    ? `+${formatCurrency(varianceAmount)}`
                    : `-${formatCurrency(Math.abs(varianceAmount))}`}{' '}
                  vs target
                </span>
              </div>

              <div className='space-y-1'>
                <div className='bg-muted relative h-2 w-full overflow-visible rounded-full'>
                  <div
                    className={cn('h-full rounded-full transition-all duration-300', previewToneClasses.bar)}
                    style={{ width: `${previewActualPct}%` }}
                  />
                  <span
                    className='bg-foreground/70 absolute -top-0.5 -bottom-0.5 z-10 w-0.5 rounded-full'
                    style={{ left: `${previewTargetTickPct}%` }}
                    title='100% Target'
                  />
                </div>
                <div className='text-muted-foreground flex justify-between text-[10px] tabular-nums'>
                  <span>$0</span>
                  <span className='text-foreground/80 font-medium'>Quota: {formatCurrency(targetNumber)}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        <SheetFooter className='flex-row justify-end gap-2 border-t px-6 py-4'>
          {isEdit ? (
            <>
              <SheetClose asChild>
                <Button variant='outline' size='sm'>
                  Cancel
                </Button>
              </SheetClose>
              <Button size='sm' onClick={handleSubmit} disabled={!isValid} className='gap-1.5'>
                <IconPlaceholder
                  lucide='CheckIcon'
                  tabler='IconCheck'
                  hugeicons='Tick01Icon'
                  phosphor='CheckIcon'
                  remixicon='RiCheckLine'
                  className='size-3.5'
                />
                Save changes
              </Button>
            </>
          ) : (
            <>
              <SheetClose asChild>
                <Button variant='outline'>Cancel</Button>
              </SheetClose>
              <Button onClick={handleSubmit} disabled={!isValid} className='gap-1.5'>
                <IconPlaceholder
                  lucide='CheckIcon'
                  tabler='IconCheck'
                  hugeicons='Tick01Icon'
                  phosphor='CheckIcon'
                  remixicon='RiCheckLine'
                  className='size-3.5'
                />
                Add Representative
              </Button>
            </>
          )}
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

const BulkAdjustQuotaDialog = ({
  open,
  onOpenChange,
  selectedCount,
  onApply
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  selectedCount: number
  onApply: (mode: 'percentage' | 'fixed', value: number) => void
}) => {
  const [mode, setMode] = useState<'percentage' | 'fixed'>('percentage')
  const [pctValue, setPctValue] = useState<number>(10)
  const [fixedValue, setFixedValue] = useState<string>('80000')

  const presets = [5, 10, 15, -5, -10]

  const handleApply = () => {
    const val = mode === 'percentage' ? pctValue : Number(fixedValue) || 0

    onApply(mode, val)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle>Adjust Quota for {selectedCount} Rep(s)</DialogTitle>
          <DialogDescription>
            Update target quotas simultaneously across all selected representatives.
          </DialogDescription>
        </DialogHeader>

        <div className='flex flex-col gap-4 py-2'>
          <div className='bg-muted/60 grid grid-cols-2 rounded-lg p-1 text-xs font-medium'>
            <button
              type='button'
              onClick={() => setMode('percentage')}
              className={cn(
                'rounded-md py-1.5 transition-colors',
                mode === 'percentage'
                  ? 'bg-background text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              Percentage Scale
            </button>
            <button
              type='button'
              onClick={() => setMode('fixed')}
              className={cn(
                'rounded-md py-1.5 transition-colors',
                mode === 'fixed'
                  ? 'bg-background text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              Fixed Target Amount
            </button>
          </div>

          {mode === 'percentage' ? (
            <div className='flex flex-col gap-3'>
              <div>
                <Label className='text-xs'>Quick Presets</Label>
                <div className='mt-1.5 flex flex-wrap gap-1.5'>
                  {presets.map(p => (
                    <Button
                      key={p}
                      type='button'
                      variant={pctValue === p ? 'default' : 'outline'}
                      size='sm'
                      className='h-7 text-xs'
                      onClick={() => setPctValue(p)}
                    >
                      {p > 0 ? `+${p}%` : `${p}%`}
                    </Button>
                  ))}
                </div>
              </div>

              <div>
                <Label htmlFor='bulk-adjust-pct' className='text-xs'>
                  Custom Percentage (%)
                </Label>
                <div className='relative mt-1.5'>
                  <Input
                    id='bulk-adjust-pct'
                    type='number'
                    value={pctValue}
                    onChange={e => setPctValue(Number(e.target.value) || 0)}
                    placeholder='10'
                    className='pr-7 text-sm'
                  />
                  <span className='text-muted-foreground pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs'>
                    %
                  </span>
                </div>
              </div>

              <p className='text-muted-foreground bg-muted/40 rounded-md p-2 text-xs'>
                Selected reps will have their target scaled by{' '}
                <strong className='text-foreground'>{pctValue > 0 ? `+${pctValue}%` : `${pctValue}%`}</strong>.
              </p>
            </div>
          ) : (
            <div className='flex flex-col gap-3'>
              <div>
                <Label htmlFor='bulk-adjust-fixed' className='text-xs'>
                  Target Amount ($)
                </Label>
                <div className='relative mt-1.5'>
                  <span className='text-muted-foreground pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-xs'>
                    $
                  </span>
                  <Input
                    id='bulk-adjust-fixed'
                    type='number'
                    value={fixedValue}
                    onChange={e => setFixedValue(e.target.value)}
                    placeholder='80000'
                    className='pl-7 text-sm'
                  />
                </div>
              </div>

              <p className='text-muted-foreground bg-muted/40 rounded-md p-2 text-xs'>
                Selected reps will each have their target set to{' '}
                <strong className='text-foreground'>{formatCurrency(Number(fixedValue) || 0)}</strong>.
              </p>
            </div>
          )}
        </div>

        <DialogFooter className='gap-2'>
          <Button variant='outline' type='button' onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type='button' onClick={handleApply}>
            Apply to {selectedCount} Reps
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

const BulkReassignDialog = ({
  open,
  onOpenChange,
  selectedCount,
  teamOptions,
  regionOptions,
  onApply
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  selectedCount: number
  teamOptions: string[]
  regionOptions: string[]
  onApply: (team?: string, region?: string) => void
}) => {
  const [selectedTeam, setSelectedTeam] = useState<string>('keep')
  const [selectedRegion, setSelectedRegion] = useState<string>('keep')

  const handleApply = () => {
    onApply(selectedTeam !== 'keep' ? selectedTeam : undefined, selectedRegion !== 'keep' ? selectedRegion : undefined)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle>Reassign {selectedCount} Rep(s)</DialogTitle>
          <DialogDescription>
            Update team or region assignment simultaneously for all selected representatives.
          </DialogDescription>
        </DialogHeader>

        <div className='flex flex-col gap-4 py-2'>
          <div className='flex flex-col gap-1.5'>
            <Label className='text-xs'>Team Assignment</Label>
            <Select value={selectedTeam} onValueChange={(val: string | null) => val && setSelectedTeam(val)}>
              <SelectTrigger className='w-full text-sm'>
                <SelectValue placeholder='Select team...' />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value='keep'>Keep current teams</SelectItem>
                  {teamOptions.map(t => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className='flex flex-col gap-1.5'>
            <Label className='text-xs'>Region Assignment</Label>
            <Select value={selectedRegion} onValueChange={(val: string | null) => val && setSelectedRegion(val)}>
              <SelectTrigger className='w-full text-sm'>
                <SelectValue placeholder='Select region...' />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value='keep'>Keep current regions</SelectItem>
                  {regionOptions.map(r => (
                    <SelectItem key={r} value={r}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter className='gap-2'>
          <Button variant='outline' type='button' onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type='button' disabled={selectedTeam === 'keep' && selectedRegion === 'keep'} onClick={handleApply}>
            Reassign {selectedCount} Reps
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

const BulkDeleteDialog = ({
  open,
  onOpenChange,
  selectedCount,
  onConfirm
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  selectedCount: number
  onConfirm: () => void
}) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className='sm:max-w-md'>
      <DialogHeader>
        <DialogTitle>Delete {selectedCount} Selected Rep(s)?</DialogTitle>
        <DialogDescription>
          This will remove {selectedCount} representative(s) from the current performance tracker roster. You can
          restore them at any time by clicking the Clear or Reset button.
        </DialogDescription>
      </DialogHeader>

      <DialogFooter className='gap-2'>
        <Button variant='outline' type='button' onClick={() => onOpenChange(false)}>
          Cancel
        </Button>
        <Button
          variant='destructive'
          type='button'
          onClick={() => {
            onConfirm()
            onOpenChange(false)
          }}
        >
          Delete {selectedCount} Rep(s)
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
)

const TargetActualTracker = ({ data }: { data: Rep[] }) => {
  const isMobile = useIsMobile()
  const [rows, setRows] = useState<Rep[]>(data)
  const [repDialogOpen, setRepDialogOpen] = useState(false)
  const [selectedRep, setSelectedRep] = useState<Rep | null>(null)
  const [search, setSearch] = useState('')
  const [filterOpen, setFilterOpen] = useState(false)
  const [rootCombinator, setRootCombinator] = useState<'and' | 'or'>('and')
  const [rootRules, setRootRules] = useState<FilterRule[]>([])
  const [groups, setGroups] = useState<FilterGroup[]>([])
  const [paceToggle, setPaceToggle] = useState<PaceStatus | null>(null)
  const [columnOrder, setColumnOrder] = useState<ColumnOrderState>([])
  const [columnPinning, setColumnPinning] = useState<ColumnPinningState>({})
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(DEFAULT_COLUMN_VISIBILITY)
  const [sorting, setSorting] = useState<SortingState>([])
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 8 })
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const [density, setDensity] = useState<'compact' | 'comfortable'>('compact')
  const [columnLines, setColumnLines] = useState(false)
  const [rowStripes, setRowStripes] = useState(false)
  const [movableColumns, setMovableColumns] = useState(true)
  const [forecastOpen, setForecastOpen] = useState(false)
  const [daysRemaining, setDaysRemaining] = useState(DEFAULT_DAYS_REMAINING)
  const [trendConfidence, setTrendConfidence] = useState(DEFAULT_TREND_CONFIDENCE)
  const forecastActive = daysRemaining !== DEFAULT_DAYS_REMAINING || trendConfidence !== DEFAULT_TREND_CONFIDENCE

  useEffect(() => {
    setPagination(previous => ({ ...previous, pageIndex: 0 }))
  }, [search, rootRules, groups, rootCombinator, paceToggle])

  const filterableFields = useMemo<FilterFieldConfig[]>(() => {
    const teamOptions = [...new Set(rows.map(rep => rep.team))].map(value => ({ label: value, value }))
    const regionOptions = [...new Set(rows.map(rep => rep.region))].map(value => ({ label: value, value }))
    const segmentOptions = [...new Set(rows.map(rep => rep.segment))].map(value => ({ label: value, value }))

    return BASE_FILTER_FIELDS.map(field => {
      if (field.id === 'team') return { ...field, options: teamOptions }
      if (field.id === 'region') return { ...field, options: regionOptions }
      if (field.id === 'segment') return { ...field, options: segmentOptions }

      return field
    })
  }, [rows])

  const addRepTeamOptions = filterableFields.find(field => field.id === 'team')?.options?.map(o => o.value) ?? []
  const addRepRegionOptions = filterableFields.find(field => field.id === 'region')?.options?.map(o => o.value) ?? []
  const addRepSegmentOptions = filterableFields.find(field => field.id === 'segment')?.options?.map(o => o.value) ?? []

  const handleSaveRep = (rep: Rep) => {
    if (selectedRep) {
      setRows(previous => previous.map(item => (item.id === rep.id ? rep : item)))
    } else {
      setRows(previous => [rep, ...previous])
    }
  }

  const duplicateRep = useCallback(
    (rep: Rep) => {
      /** Strips any existing "(copy)"/"(copy N)" suffix first, so duplicating a duplicate renumbers flatly instead of stacking. */
      const baseName = rep.name.replace(/ \(copy(?: \d+)?\)$/, '')
      const copyCount = rows.filter(item => item.name.startsWith(`${baseName} (copy`)).length
      const name = copyCount === 0 ? `${baseName} (copy)` : `${baseName} (copy ${copyCount + 1})`
      const id = `${rep.id}-copy-${Math.random().toString(36).slice(2, 6)}`

      const copy: Rep = { ...rep, id, name, avatarFallback: getInitials(name) || rep.avatarFallback }

      setRows(previous => {
        const index = previous.findIndex(item => item.id === rep.id)

        return [...previous.slice(0, index + 1), copy, ...previous.slice(index + 1)]
      })
      toast.success(`Duplicated ${rep.name}`)
    },
    [rows]
  )

  const resetRep = useCallback(
    (rep: Rep) => {
      const original = data.find(item => item.id === rep.id)

      if (!original) return

      setRows(previous => previous.map(item => (item.id === rep.id ? { ...original } : item)))
      toast.success(`Reset ${original.name} to its original values`)
    },
    [data]
  )

  const handleDeleteRep = useCallback((rep: Rep) => {
    setRows(previous => previous.filter(item => item.id !== rep.id))
    toast.success(`Removed ${rep.name} from roster`)
  }, [])

  const filteredReps = useMemo(() => {
    const normalizedQuery = search.trim().toLowerCase()

    return rows.filter(rep => {
      const matchesQuery =
        !normalizedQuery ||
        rep.name.toLowerCase().includes(normalizedQuery) ||
        rep.team.toLowerCase().includes(normalizedQuery) ||
        rep.region.toLowerCase().includes(normalizedQuery)

      if (!matchesQuery) return false

      const topRuleResults = rootRules.map(rule => matchesRule(rep, rule, filterableFields))
      const groupResults = groups.map(group => matchesGroup(rep, group, filterableFields))
      const allResults = [...topRuleResults, ...groupResults]

      return !allResults.length || (rootCombinator === 'and' ? allResults.every(Boolean) : allResults.some(Boolean))
    })
  }, [rows, search, rootRules, groups, rootCombinator, filterableFields])

  const forecastByRep = useMemo(() => {
    const map = new Map<string, { current: number; projected: number; status: PaceStatus }>()

    filteredReps.forEach(rep => map.set(rep.id, getForecast(rep, daysRemaining, trendConfidence)))

    return map
  }, [filteredReps, daysRemaining, trendConfidence])

  const stats = useMemo(() => {
    const buckets: Record<
      PaceStatus,
      {
        count: number
        attainmentSum: number
        aboveTarget: number
        belowTarget: number
        trendSum: number
        actualSum: number
        reps: Rep[]
      }
    > = {
      'on-track': { count: 0, attainmentSum: 0, aboveTarget: 0, belowTarget: 0, trendSum: 0, actualSum: 0, reps: [] },
      'at-risk': { count: 0, attainmentSum: 0, aboveTarget: 0, belowTarget: 0, trendSum: 0, actualSum: 0, reps: [] },
      'will-miss': { count: 0, attainmentSum: 0, aboveTarget: 0, belowTarget: 0, trendSum: 0, actualSum: 0, reps: [] }
    }

    filteredReps.forEach(rep => {
      const forecast = forecastByRep.get(rep.id)

      if (!forecast) return

      const bucket = buckets[forecast.status]

      bucket.count++
      bucket.attainmentSum += forecast.current * 100
      bucket.trendSum += getTrendDelta(rep.history) * 100
      bucket.actualSum += rep.actual
      bucket.reps.push(rep)
      if (forecast.current >= 1) bucket.aboveTarget++
      else bucket.belowTarget++
    })

    const total = forecastByRep.size || 1

    const toTileStats = (status: PaceStatus) => {
      const bucket = buckets[status]

      return {
        count: bucket.count,
        sharePercent: (bucket.count / total) * 100,
        avgAttainment: bucket.count ? Math.round(bucket.attainmentSum / bucket.count) : 0,
        aboveTarget: bucket.aboveTarget,
        belowTarget: bucket.belowTarget,
        trendDelta: bucket.count ? Math.round(bucket.trendSum / bucket.count) : 0,
        actualSum: bucket.actualSum,
        reps: bucket.reps
      }
    }

    return {
      onTrack: toTileStats('on-track'),
      atRisk: toTileStats('at-risk'),
      willMiss: toTileStats('will-miss')
    }
  }, [filteredReps, forecastByRep])

  const tableData = useMemo(() => {
    if (!paceToggle) return filteredReps

    return filteredReps.filter(rep => forecastByRep.get(rep.id)?.status === paceToggle)
  }, [filteredReps, paceToggle, forecastByRep])

  const footerTotals = useMemo(() => {
    const targetSum = tableData.reduce((sum, rep) => sum + rep.target, 0)
    const actualSum = tableData.reduce((sum, rep) => sum + rep.actual, 0)
    const pct = targetSum ? Math.round((actualSum / targetSum) * 100) : 0
    const avgTarget = tableData.length ? targetSum / tableData.length : 0

    return { targetSum, actualSum, pct, tone: attainmentTone(pct), avgTarget }
  }, [tableData])

  const rankByRep = useMemo(() => {
    const ranked = [...tableData].sort(
      (a, b) => (b.target ? b.actual / b.target : 0) - (a.target ? a.actual / a.target : 0)
    )

    return Object.fromEntries(ranked.map((rep, index) => [rep.id, index + 1]))
  }, [tableData])

  const exportRepRow = useCallback(
    (rep: Rep) => {
      const forecast = forecastByRep.get(rep.id)
      const attainment = rep.target ? Math.round((rep.actual / rep.target) * 100) : 0

      const row = [
        ['Rep', 'Team', 'Region', 'Segment', 'Target', 'Actual', 'Variance', 'Attainment', 'Pace'],
        [
          rep.name,
          rep.team,
          rep.region,
          rep.segment,
          rep.target,
          rep.actual,
          rep.actual - rep.target,
          `${attainment}%`,
          forecast ? PACE_META[forecast.status].label : ''
        ]
      ]

      const csv = row.map(line => line.map(value => `"${String(value).replace(/"/g, '""')}"`).join(',')).join('\n')

      downloadFile(csv, `${rep.name.toLowerCase().replace(/\s+/g, '-')}.csv`, 'text/csv;charset=utf-8;')
      toast.success(`Exported ${rep.name}'s row as CSV`)
    },
    [forecastByRep]
  )

  const columns = useMemo<ColumnDef<Rep>[]>(
    () => [
      {
        id: 'select',
        header: ({ table }) => (
          <Checkbox
            checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && 'indeterminate')}
            onCheckedChange={value => table.toggleAllPageRowsSelected(!!value)}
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
        accessorKey: 'name',
        header: ({ column, table }) => (
          <ColumnHeader
            column={column}
            table={table}
            title='Rep'
            headerIcon={
              <IconPlaceholder
                lucide='UserIcon'
                tabler='IconUser'
                hugeicons='UserIcon'
                phosphor='UserIcon'
                remixicon='RiUserLine'
                className='size-3.5 shrink-0'
              />
            }
          />
        ),
        cell: ({ row }) => {
          const rep = row.original
          const rank = rankByRep[rep.id]

          return (
            <div className='flex min-w-0 items-center gap-2'>
              <Avatar className='size-8 shrink-0'>
                <AvatarImage src={rep.avatar} alt={rep.name} loading='lazy' />
                <AvatarFallback className='text-xs'>{rep.avatarFallback}</AvatarFallback>
              </Avatar>
              <div className='min-w-0'>
                <p className='truncate text-sm font-medium'>{rep.name}</p>
                <p className='text-muted-foreground flex items-center gap-1.5 truncate text-xs'>
                  <span className={cn('size-1.5 shrink-0 rounded-full', categoryTone(rep.team))} />
                  {rep.team}
                  {rank && <span className='text-muted-foreground/70 shrink-0'>· Rank #{rank}</span>}
                </p>
              </div>
            </div>
          )
        },
        size: 220
      },
      {
        id: 'region',
        accessorFn: row => row.region,
        header: ({ column, table }) => (
          <ColumnHeader
            column={column}
            table={table}
            title='Region'
            headerIcon={
              <IconPlaceholder
                lucide='GlobeIcon'
                tabler='IconWorld'
                hugeicons='Globe02Icon'
                phosphor='GlobeIcon'
                remixicon='RiGlobalLine'
                className='size-3.5 shrink-0'
              />
            }
          />
        ),
        cell: ({ row }) => {
          const rep = row.original
          const streak = getHitStreak(rep.history)

          return (
            <div className='flex flex-col items-start gap-1'>
              <span className='text-sm'>{rep.region}</span>
              {streak > 0 ? (
                <Badge variant='secondary' className='h-4.5 gap-1 px-1.5 text-[10px] font-normal'>
                  <IconPlaceholder
                    lucide='TrophyIcon'
                    tabler='IconTrophy'
                    hugeicons='Trophy'
                    phosphor='TrophyIcon'
                    remixicon='RiTrophyLine'
                    className='size-2.5'
                  />
                  {streak}-period streak
                </Badge>
              ) : (
                <span className='text-muted-foreground text-[10px]'>No active streak</span>
              )}
            </div>
          )
        },
        size: 130
      },
      {
        id: 'rank',
        accessorFn: row => rankByRep[row.id] ?? 0,
        header: ({ column, table }) => (
          <ColumnHeader
            column={column}
            table={table}
            title='Rank'
            headerIcon={
              <IconPlaceholder
                lucide='MedalIcon'
                tabler='IconMedal'
                hugeicons='Medal01Icon'
                phosphor='MedalIcon'
                remixicon='RiMedalLine'
                className='size-3.5 shrink-0'
              />
            }
          />
        ),
        cell: ({ row }) => {
          const rank = rankByRep[row.original.id]

          return <span className='text-muted-foreground text-sm tabular-nums'>{rank ? `#${rank}` : '—'}</span>
        },
        size: 80
      },
      {
        id: 'target',
        accessorFn: row => row.target,
        header: ({ column, table }) => (
          <ColumnHeader
            column={column}
            table={table}
            title='Target'
            headerIcon={
              <IconPlaceholder
                lucide='TargetIcon'
                tabler='IconTarget'
                hugeicons='Target01Icon'
                phosphor='TargetIcon'
                remixicon='RiFocus2Line'
                className='size-3.5 shrink-0'
              />
            }
          />
        ),
        cell: ({ row }) => {
          const target = row.original.target

          const diffPct = footerTotals.avgTarget
            ? Math.round(((target - footerTotals.avgTarget) / footerTotals.avgTarget) * 100)
            : 0

          return (
            <div className='flex flex-col'>
              <span className='tabular-nums'>{formatCurrency(target)}</span>
              <span className='text-muted-foreground text-xs tabular-nums'>
                {diffPct === 0 ? 'At team average' : `${diffPct > 0 ? '+' : ''}${diffPct}% vs avg`}
              </span>
            </div>
          )
        },
        size: 130
      },
      {
        id: 'actual',
        accessorFn: row => (row.target ? row.actual / row.target : 0),
        header: ({ column, table }) => (
          <ColumnHeader
            column={column}
            table={table}
            title='Performance'
            headerIcon={
              <IconPlaceholder
                lucide='CircleDollarSignIcon'
                tabler='IconCurrencyDollar'
                hugeicons='DollarCircleIcon'
                phosphor='CurrencyDollarIcon'
                remixicon='RiMoneyDollarCircleLine'
                className='size-3.5 shrink-0'
              />
            }
          />
        ),
        cell: ({ row }) => {
          const rep = row.original
          const variance = rep.actual - rep.target
          const pct = rep.target ? Math.round((rep.actual / rep.target) * 100) : 0
          const positive = variance >= 0

          const tone = attainmentTone(pct)

          const breakdown = splitVariance(rep.id, variance)
          const visualScale = Math.max(pct, 110)
          const actualWidth = Math.min((pct / visualScale) * 100, 100)
          const targetPosition = (100 / visualScale) * 100

          return (
            <Popover>
              <PopoverTrigger asChild>
                <button
                  type='button'
                  className='hover:bg-muted/60 -mx-1.5 inline-flex w-38 flex-col gap-1.5 rounded-md p-1.5 text-left transition-colors'
                  aria-label={`View actual vs target breakdown for ${rep.name}`}
                >
                  <span className='flex items-center gap-1.5'>
                    <span className='text-sm font-semibold tabular-nums'>{formatCurrency(rep.actual)}</span>
                    <Badge
                      variant='secondary'
                      className={cn('h-4.5 gap-0.5 border px-1 text-[10px] font-medium', tone.chip)}
                    >
                      {positive ? (
                        <IconPlaceholder
                          lucide='ArrowUpIcon'
                          tabler='IconArrowUp'
                          hugeicons='ArrowUp01Icon'
                          phosphor='ArrowUpIcon'
                          remixicon='RiArrowUpLine'
                          className='size-2.5'
                        />
                      ) : (
                        <IconPlaceholder
                          lucide='ArrowDownIcon'
                          tabler='IconArrowDown'
                          hugeicons='ArrowDown01Icon'
                          phosphor='ArrowDownIcon'
                          remixicon='RiArrowDownLine'
                          className='size-2.5'
                        />
                      )}
                      {pct}%
                    </Badge>
                  </span>
                  <span className='text-muted-foreground text-xs tabular-nums'>of {formatCurrency(rep.target)}</span>
                  <span
                    className='bg-primary/10 dark:bg-muted/40 relative h-1.5 w-full overflow-hidden rounded-full'
                    aria-hidden
                  >
                    <span
                      className={cn('absolute inset-y-0 left-0 rounded-full transition-all', tone.bar)}
                      style={{ width: `${actualWidth}%` }}
                    />
                    <span
                      className='bg-foreground/50 dark:bg-foreground/60 absolute -top-0.5 -bottom-0.5 z-10 w-0.5 rounded-full'
                      style={{ left: `${targetPosition}%` }}
                      title='100% Target'
                    />
                  </span>
                </button>
              </PopoverTrigger>
              <PopoverContent collisionPadding={16} align='start' className='w-72 p-0'>
                <div className='border-b px-3.5 py-3'>
                  <p className='text-muted-foreground text-xs'>{rep.name}</p>
                  <div className='mt-2 grid grid-cols-2 gap-3'>
                    <div>
                      <p className='text-muted-foreground text-[10px] uppercase'>Actual</p>
                      <p className={cn('text-lg font-semibold tabular-nums', tone.text)}>
                        {formatCurrency(rep.actual)}
                      </p>
                    </div>
                    <div>
                      <p className='text-muted-foreground text-[10px] uppercase'>Target</p>
                      <p className='text-lg font-semibold tabular-nums'>{formatCurrency(rep.target)}</p>
                    </div>
                  </div>
                  <p className={cn('mt-2.5 flex items-center gap-1 text-xs font-medium', tone.text)}>
                    {positive ? (
                      <IconPlaceholder
                        lucide='ArrowUpIcon'
                        tabler='IconArrowUp'
                        hugeicons='ArrowUp01Icon'
                        phosphor='ArrowUpIcon'
                        remixicon='RiArrowUpLine'
                        className='size-3'
                      />
                    ) : (
                      <IconPlaceholder
                        lucide='ArrowDownIcon'
                        tabler='IconArrowDown'
                        hugeicons='ArrowDown01Icon'
                        phosphor='ArrowDownIcon'
                        remixicon='RiArrowDownLine'
                        className='size-3'
                      />
                    )}
                    {positive ? '+' : ''}
                    {formatCurrency(variance)} ({pct}%) vs target
                  </p>
                </div>
                <div className='p-3.5'>
                  <p className='text-muted-foreground mb-2.5 text-xs font-medium'>What drove this gap</p>
                  <SubFactorBars breakdown={breakdown} attainmentPct={pct} />
                </div>
              </PopoverContent>
            </Popover>
          )
        },
        size: 165
      },
      {
        id: 'variance',
        accessorFn: row => row.actual - row.target,
        header: ({ column, table }) => (
          <ColumnHeader
            column={column}
            table={table}
            title='Variance'
            headerIcon={
              <IconPlaceholder
                lucide='ArrowRightLeftIcon'
                tabler='IconArrowsRightLeft'
                hugeicons='ArrowLeftRightIcon'
                phosphor='ArrowsLeftRightIcon'
                remixicon='RiArrowLeftRightLine'
                className='size-3.5 shrink-0'
              />
            }
          />
        ),
        cell: ({ row }) => {
          const variance = row.original.actual - row.original.target
          const positive = variance >= 0

          return (
            <span
              className={cn(
                'flex items-center gap-1 text-sm font-medium tabular-nums',
                positive ? 'text-emerald-600 dark:text-emerald-400' : 'text-destructive'
              )}
            >
              {positive ? (
                <IconPlaceholder
                  lucide='ArrowUpIcon'
                  tabler='IconArrowUp'
                  hugeicons='ArrowUp01Icon'
                  phosphor='ArrowUpIcon'
                  remixicon='RiArrowUpLine'
                  className='size-3'
                />
              ) : (
                <IconPlaceholder
                  lucide='ArrowDownIcon'
                  tabler='IconArrowDown'
                  hugeicons='ArrowDown01Icon'
                  phosphor='ArrowDownIcon'
                  remixicon='RiArrowDownLine'
                  className='size-3'
                />
              )}
              {positive ? '+' : ''}
              {formatCurrency(variance)}
            </span>
          )
        },
        size: 110
      },
      {
        id: 'trend',
        header: () => (
          <div className='flex items-center justify-center'>
            <Tooltip>
              <TooltipTrigger asChild>
                <span className='text-muted-foreground inline-flex cursor-help items-center gap-1 font-medium'>
                  Trend
                  <IconPlaceholder
                    lucide='InfoIcon'
                    tabler='IconInfoCircle'
                    hugeicons='InformationCircleIcon'
                    phosphor='InfoIcon'
                    remixicon='RiInformationLine'
                    className='size-3.5'
                  />
                </span>
              </TooltipTrigger>
              <TooltipContent>A read on recent momentum, derived from the period-over-period trend</TooltipContent>
            </Tooltip>
          </div>
        ),
        cell: ({ row }) => {
          const { history } = row.original
          const momentum = getMomentum(history)
          const meta = MOMENTUM_META[momentum]
          const first = Math.round(history[0] * 100)
          const last = Math.round(history[history.length - 1] * 100)

          return (
            <Tooltip>
              <TooltipTrigger asChild>
                <div className='w-full cursor-help'>
                  <StepLineChart history={history} label={row.original.name} />
                </div>
              </TooltipTrigger>
              <TooltipContent>
                {meta.label}: {first}% → {last}% over {history.length} periods, vs the 100% target
              </TooltipContent>
            </Tooltip>
          )
        },
        enableSorting: false,
        size: 160
      },
      {
        id: 'trendDelta',
        accessorFn: row => getTrendDelta(row.history) * 100,
        header: ({ column, table }) => (
          <ColumnHeader
            column={column}
            table={table}
            title='Growth'
            headerIcon={
              <IconPlaceholder
                lucide='ActivityIcon'
                tabler='IconActivity'
                hugeicons='Activity03Icon'
                phosphor='PulseIcon'
                remixicon='RiPulseLine'
                className='size-3.5 shrink-0'
              />
            }
          />
        ),
        cell: ({ row }) => {
          const { history } = row.original
          const delta = Math.round(getTrendDelta(history) * 100)
          const positive = delta >= 0

          return (
            <Badge
              variant='secondary'
              className={cn(
                'h-5 gap-1 border px-1.5 text-[11px]',
                positive
                  ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400'
                  : 'border-destructive/20 bg-destructive/10 text-destructive'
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
              {positive ? '+' : ''}
              {delta}%
            </Badge>
          )
        },
        size: 100
      },
      {
        id: 'pace',
        accessorFn: row => forecastByRep.get(row.id)?.status ?? 'at-risk',
        header: ({ column, table }) => (
          <ColumnHeader
            column={column}
            table={table}
            title='Pace'
            headerIcon={
              <IconPlaceholder
                lucide='TrendingUpIcon'
                tabler='IconTrendingUp'
                hugeicons='TradeUpIcon'
                phosphor='TrendUpIcon'
                remixicon='RiLineChartLine'
                className='size-3.5 shrink-0'
              />
            }
          />
        ),
        cell: ({ row }) => {
          const rep = row.original
          const forecast = forecastByRep.get(rep.id)

          if (!forecast) return null

          const meta = PACE_META[forecast.status]
          const checks = getStatusChecks(rep, forecast)
          const projectedPct = Math.round(forecast.projected * 100)

          const chipClass = PRIMARY_SHADE_CHIP.light

          return (
            <Tooltip>
              <TooltipTrigger asChild>
                <div className='flex items-center gap-2'>
                  <span className={cn('flex size-7 shrink-0 items-center justify-center rounded-md', chipClass)}>
                    {cloneElement(meta.icon, { className: 'size-3.5' })}
                  </span>
                  <div className='flex min-w-0 flex-col'>
                    <span className='truncate text-sm font-semibold'>{meta.label}</span>
                    <span className='text-muted-foreground truncate text-xs tabular-nums'>
                      Projected {projectedPct}% final
                    </span>
                  </div>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                {PACE_CHECK_LABELS.map((label, index) => `${checks[index] ? '✓' : '✗'} ${label}`).join(' · ')}
              </TooltipContent>
            </Tooltip>
          )
        },
        size: 150
      },
      {
        id: 'repId',
        accessorFn: row => row.id,
        header: ({ column, table }) => (
          <ColumnHeader
            column={column}
            table={table}
            title='Rep ID'
            headerIcon={
              <IconPlaceholder
                lucide='HashIcon'
                tabler='IconHash'
                hugeicons='HashtagIcon'
                phosphor='HashIcon'
                remixicon='RiHashtag'
                className='size-3.5 shrink-0'
              />
            }
          />
        ),
        cell: ({ row }) => (
          <span className='text-muted-foreground block truncate font-mono text-xs'>{row.original.id}</span>
        ),
        size: 140
      },
      {
        id: 'actions',
        header: () => null,
        cell: ({ row }) => {
          const rep = row.original

          return (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant='ghost' size='icon-sm' aria-label={`Row actions for ${rep.name}`}>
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
              <DropdownMenuContent collisionPadding={16} align='end' className='w-40'>
                <DropdownMenuItem
                  onClick={() => {
                    setSelectedRep(rep)
                    setRepDialogOpen(true)
                  }}
                >
                  <IconPlaceholder
                    lucide='PencilLineIcon'
                    tabler='IconPencil'
                    hugeicons='PencilEdit02Icon'
                    phosphor='PencilSimpleLineIcon'
                    remixicon='RiPencilLine'
                    className='size-4'
                  />
                  Edit rep
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => duplicateRep(rep)}>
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
                <DropdownMenuItem onClick={() => resetRep(rep)}>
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
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => exportRepRow(rep)}>
                  <IconPlaceholder
                    lucide='DownloadIcon'
                    tabler='IconDownload'
                    hugeicons='Download01Icon'
                    phosphor='DownloadSimpleIcon'
                    remixicon='RiDownload2Line'
                    className='size-4'
                  />
                  Export this row
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => handleDeleteRep(rep)} variant='destructive'>
                  <IconPlaceholder
                    lucide='Trash2Icon'
                    tabler='IconTrash'
                    hugeicons='Delete02Icon'
                    phosphor='TrashIcon'
                    remixicon='RiDeleteBinLine'
                    className='size-4'
                  />
                  Delete rep
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )
        },
        enableSorting: false,
        enableHiding: false,
        size: 50
      }
    ],
    [forecastByRep, rankByRep, exportRepRow, duplicateRep, resetRep, handleDeleteRep, footerTotals]
  )

  const table = useReactTable({
    data: tableData,
    columns,
    getRowId: row => row.id,
    enableColumnPinning: true,
    enableRowSelection: true,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onColumnOrderChange: setColumnOrder,
    onColumnPinningChange: setColumnPinning,
    onColumnVisibilityChange: setColumnVisibility,
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    onRowSelectionChange: setRowSelection,
    state: { columnOrder, columnPinning, columnVisibility, sorting, pagination, rowSelection }
  })

  const selectedRows = table.getSelectedRowModel().rows.map(row => row.original)

  const handleBulkExport = () => {
    const header = ['Rep', 'Team', 'Region', 'Segment', 'Target', 'Actual', 'Variance', 'Attainment', 'Pace']

    const rows = selectedRows.map(rep => {
      const forecast = forecastByRep.get(rep.id)
      const attainment = rep.target ? Math.round((rep.actual / rep.target) * 100) : 0

      return [
        rep.name,
        rep.team,
        rep.region,
        rep.segment,
        rep.target,
        rep.actual,
        rep.actual - rep.target,
        `${attainment}%`,
        forecast ? PACE_META[forecast.status].label : ''
      ]
    })

    const csv = [header, ...rows]
      .map(line => line.map(value => `"${String(value).replace(/"/g, '""')}"`).join(','))
      .join('\n')

    downloadFile(csv, 'target-vs-actual-selected.csv', 'text/csv;charset=utf-8;')
    toast.success(`Exported ${selectedRows.length} selected rep(s) as CSV`)
  }

  const [bulkAdjustOpen, setBulkAdjustOpen] = useState(false)
  const [bulkReassignOpen, setBulkReassignOpen] = useState(false)
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false)

  const handleBulkAdjustQuota = (mode: 'percentage' | 'fixed', value: number) => {
    const selectedIds = new Set(selectedRows.map(r => r.id))

    setRows(previous =>
      previous.map(rep => {
        if (!selectedIds.has(rep.id)) return rep

        const newTarget =
          mode === 'percentage'
            ? Math.max(1000, Math.round(rep.target * (1 + value / 100)))
            : Math.max(1000, Math.round(value))

        return { ...rep, target: newTarget }
      })
    )
    toast.success(`Updated quotas for ${selectedRows.length} rep(s)`)
  }

  const handleBulkReassign = (team?: string, region?: string) => {
    const selectedIds = new Set(selectedRows.map(r => r.id))

    setRows(previous =>
      previous.map(rep => {
        if (!selectedIds.has(rep.id)) return rep

        return {
          ...rep,
          ...(team ? { team } : {}),
          ...(region ? { region } : {})
        }
      })
    )
    const parts = [team && `team to ${team}`, region && `region to ${region}`].filter(Boolean).join(' and ')

    toast.success(`Reassigned ${selectedRows.length} rep(s) (${parts})`)
  }

  const handleBulkDelete = () => {
    const selectedIds = new Set(selectedRows.map(r => r.id))

    setRows(previous => previous.filter(rep => !selectedIds.has(rep.id)))
    table.resetRowSelection()
    toast.success(`Removed ${selectedRows.length} rep(s) from roster`)
  }

  const buildExportTable = () => [
    ['Rep', 'Team', 'Region', 'Segment', 'Target', 'Actual', 'Variance', 'Attainment', 'Pace'],
    ...filteredReps.map(rep => {
      const forecast = forecastByRep.get(rep.id)
      const attainment = rep.target ? Math.round((rep.actual / rep.target) * 100) : 0

      return [
        rep.name,
        rep.team,
        rep.region,
        rep.segment,
        rep.target,
        rep.actual,
        rep.actual - rep.target,
        `${attainment}%`,
        forecast ? PACE_META[forecast.status].label : ''
      ]
    })
  ]

  const exportCsv = () => {
    const exportTable = buildExportTable()
    const csv = exportTable.map(row => row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(',')).join('\n')

    downloadFile(csv, 'target-vs-actual.csv', 'text/csv;charset=utf-8;')
    toast.success(`Exported ${exportTable.length - 1} rows as CSV`)
  }

  const exportExcel = () => {
    const exportTable = buildExportTable()
    const tsv = exportTable.map(row => row.join('\t')).join('\n')

    downloadFile(tsv, 'target-vs-actual.xls', 'application/vnd.ms-excel')
    toast.success(`Exported ${exportTable.length - 1} rows as Excel`)
  }

  const exportJson = () => {
    const [headers, ...body] = buildExportTable()
    const records = body.map(row => Object.fromEntries(headers.map((header, index) => [header, row[index]])))

    downloadFile(JSON.stringify(records, null, 2), 'target-vs-actual.json', 'application/json')
    toast.success(`Exported ${records.length} rows as JSON`)
  }

  const exportPdf = () => {
    const exportTable = buildExportTable()

    printHtml(buildPrintHtml('Target vs Actual', exportTable))
  }

  const { pages, showLeftEllipsis, showRightEllipsis } = usePagination({
    currentPage: table.getState().pagination.pageIndex + 1,
    totalPages: table.getPageCount(),
    paginationItemsToDisplay: 5
  })

  const pageIndex = table.getState().pagination.pageIndex
  const pageSize = table.getState().pagination.pageSize
  const rangeStart = tableData.length === 0 ? 0 : pageIndex * pageSize + 1
  const rangeEnd = Math.min((pageIndex + 1) * pageSize, tableData.length)

  return (
    <div className='w-full'>
      <div className='flex flex-wrap items-center justify-between gap-3 border-b p-4'>
        <div>
          <p className='text-sm font-semibold'>Target vs Actual</p>
          <p className='text-muted-foreground text-xs'>
            {forecastByRep.size} reps tracked · {addRepTeamOptions.length} teams · this period
          </p>
        </div>
        <Button
          className='gap-1.5'
          onClick={() => {
            setSelectedRep(null)
            setRepDialogOpen(true)
          }}
        >
          <IconPlaceholder
            lucide='PlusIcon'
            tabler='IconPlus'
            hugeicons='PlusSignIcon'
            phosphor='PlusIcon'
            remixicon='RiAddLine'
            className='size-3.5'
          />
          Add rep
        </Button>
      </div>
      <div className='border-b p-4'>
        <div className='flex gap-3 max-md:flex-wrap'>
          <StatTile
            label='On track'
            tone='primary'
            count={stats.onTrack.count}
            sharePercent={stats.onTrack.sharePercent}
            avgAttainment={stats.onTrack.avgAttainment}
            aboveTarget={stats.onTrack.aboveTarget}
            belowTarget={stats.onTrack.belowTarget}
            trendDelta={stats.onTrack.trendDelta}
            actualSum={stats.onTrack.actualSum}
            reps={stats.onTrack.reps}
            active={paceToggle === 'on-track'}
            onClick={() => setPaceToggle(previous => (previous === 'on-track' ? null : 'on-track'))}
            icon={
              <IconPlaceholder
                lucide='CircleCheckIcon'
                tabler='IconCircleCheck'
                hugeicons='CheckmarkCircle02Icon'
                phosphor='CheckCircleIcon'
                remixicon='RiCheckboxCircleLine'
              />
            }
          />
          <StatTile
            label='At risk'
            tone='muted'
            count={stats.atRisk.count}
            sharePercent={stats.atRisk.sharePercent}
            avgAttainment={stats.atRisk.avgAttainment}
            aboveTarget={stats.atRisk.aboveTarget}
            belowTarget={stats.atRisk.belowTarget}
            trendDelta={stats.atRisk.trendDelta}
            actualSum={stats.atRisk.actualSum}
            reps={stats.atRisk.reps}
            active={paceToggle === 'at-risk'}
            onClick={() => setPaceToggle(previous => (previous === 'at-risk' ? null : 'at-risk'))}
            icon={
              <IconPlaceholder
                lucide='TriangleAlertIcon'
                tabler='IconAlertTriangle'
                hugeicons='Alert02Icon'
                phosphor='WarningIcon'
                remixicon='RiErrorWarningLine'
              />
            }
          />
          <StatTile
            label='Will miss'
            tone='destructive'
            count={stats.willMiss.count}
            sharePercent={stats.willMiss.sharePercent}
            avgAttainment={stats.willMiss.avgAttainment}
            aboveTarget={stats.willMiss.aboveTarget}
            belowTarget={stats.willMiss.belowTarget}
            trendDelta={stats.willMiss.trendDelta}
            actualSum={stats.willMiss.actualSum}
            reps={stats.willMiss.reps}
            active={paceToggle === 'will-miss'}
            onClick={() => setPaceToggle(previous => (previous === 'will-miss' ? null : 'will-miss'))}
            icon={
              <IconPlaceholder
                lucide='CircleXIcon'
                tabler='IconCircleX'
                hugeicons='CancelCircleIcon'
                phosphor='XCircleIcon'
                remixicon='RiCloseCircleLine'
              />
            }
          />
        </div>
      </div>
      <div className='flex flex-col gap-3 border-b p-4'>
        <div className='flex flex-wrap items-center gap-2'>
          <div className='relative min-w-55 flex-1 sm:max-w-60'>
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
              placeholder='Search reps, team, or region...'
              className='pl-9'
            />
          </div>
          <FilterBuilder
            fields={filterableFields}
            open={filterOpen}
            onOpenChange={setFilterOpen}
            rootCombinator={rootCombinator}
            onRootCombinatorChange={setRootCombinator}
            rootRules={rootRules}
            onRootRulesChange={setRootRules}
            groups={groups}
            onGroupsChange={setGroups}
          />
          {(rootRules.length > 0 || groups.length > 0) && (
            <p className='text-muted-foreground min-w-0 basis-full truncate text-xs sm:max-w-80 sm:basis-auto'>
              {describeFilters(rootRules, groups, rootCombinator, filterableFields)}
            </p>
          )}
          <div className='ml-auto flex items-center gap-2 max-sm:flex-wrap'>
            <ForecastMenu
              open={forecastOpen}
              onOpenChange={setForecastOpen}
              daysRemaining={daysRemaining}
              onDaysRemainingChange={setDaysRemaining}
              trendConfidence={trendConfidence}
              onTrendConfidenceChange={setTrendConfidence}
              active={forecastActive}
              repCount={filteredReps.length}
            />
            <ColumnVisibilityMenu table={table} />
            <CustomizeMenu
              density={density}
              onDensityChange={setDensity}
              columnLines={columnLines}
              onColumnLinesChange={setColumnLines}
              rowStripes={rowStripes}
              onRowStripesChange={setRowStripes}
              movableColumns={movableColumns}
              onMovableColumnsChange={setMovableColumns}
              onReset={() => {
                setDensity('comfortable')
                setColumnLines(false)
                setRowStripes(false)
                setMovableColumns(true)
              }}
            />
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
              <DropdownMenuContent
                align={isMobile ? 'center' : 'end'}
                collisionPadding={isMobile ? 16 : undefined}
                className='w-44'
              >
                <DropdownMenuItem onClick={exportCsv}>Export CSV</DropdownMenuItem>
                <DropdownMenuItem onClick={exportExcel}>Export for Excel</DropdownMenuItem>
                <DropdownMenuItem onClick={exportJson}>Export JSON</DropdownMenuItem>
                <DropdownMenuItem onClick={exportPdf}>Export PDF</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button
              variant='outline'
              onClick={() => {
                setSearch('')
                setRootRules([])
                setGroups([])
                setRootCombinator('and')
                setPaceToggle(null)
                setSorting([])
                setColumnOrder([])
                setColumnPinning({})
                setColumnVisibility(DEFAULT_COLUMN_VISIBILITY)
                setPagination({ pageIndex: 0, pageSize: 8 })
                setRowSelection({})
              }}
            >
              Clear
            </Button>
          </div>
        </div>
      </div>
      {forecastActive && (
        <div className='bg-muted/50 flex flex-wrap items-center justify-between gap-3 border-b px-4 py-2 text-sm'>
          <span className='flex items-center gap-2'>
            <IconPlaceholder
              lucide='TrendingUpIcon'
              tabler='IconTrendingUp'
              hugeicons='TradeUpIcon'
              phosphor='TrendUpIcon'
              remixicon='RiLineChartLine'
              className='size-4'
            />
            <span className='font-medium'>
              Previewing {daysRemaining} days left at {trendConfidence}% trend velocity
            </span>
            <span className='text-muted-foreground'>not saved — a lens on the data</span>
          </span>
          <Button
            variant='outline'
            size='sm'
            onClick={() => {
              setDaysRemaining(DEFAULT_DAYS_REMAINING)
              setTrendConfidence(DEFAULT_TREND_CONFIDENCE)
            }}
          >
            Reset
          </Button>
        </div>
      )}
      {selectedRows.length > 0 && (
        <div className='bg-muted/50 flex flex-wrap items-center justify-between gap-3 border-b px-4 py-2 text-sm'>
          <div className='flex items-center gap-2'>
            <Badge variant='secondary' className='bg-primary/15 h-6 px-2 text-xs font-semibold'>
              {selectedRows.length} selected
            </Badge>
            <span className='text-muted-foreground hidden text-xs sm:inline'>of {tableData.length} reps</span>
          </div>
          <div className='flex flex-wrap items-center gap-1.5'>
            <Button variant='outline' size='sm' className='h-8 gap-1.5 text-xs' onClick={() => setBulkAdjustOpen(true)}>
              <IconPlaceholder
                lucide='SlidersHorizontalIcon'
                tabler='IconAdjustmentsHorizontal'
                hugeicons='SlidersHorizontalIcon'
                phosphor='SlidersHorizontalIcon'
                remixicon='RiEqualizerLine'
                className='size-3.5'
              />
              Adjust Quota
            </Button>
            <Button
              variant='outline'
              size='sm'
              className='h-8 gap-1.5 text-xs'
              onClick={() => setBulkReassignOpen(true)}
            >
              <IconPlaceholder
                lucide='UsersIcon'
                tabler='IconUsers'
                hugeicons='UserGroupIcon'
                phosphor='UsersIcon'
                remixicon='RiGroupLine'
                className='size-3.5'
              />
              Reassign
            </Button>
            <Button variant='outline' size='sm' className='h-8 gap-1.5 text-xs' onClick={handleBulkExport}>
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
            <Button
              variant='outline'
              size='sm'
              className='text-destructive hover:bg-destructive/10 hover:text-destructive h-8 gap-1.5 text-xs'
              onClick={() => setBulkDeleteOpen(true)}
            >
              <IconPlaceholder
                lucide='Trash2Icon'
                tabler='IconTrash'
                hugeicons='Delete02Icon'
                phosphor='TrashIcon'
                remixicon='RiDeleteBinLine'
                className='size-3.5'
              />
              Delete
            </Button>
            <Button variant='outline' size='sm' className='h-8 gap-1 text-xs' onClick={() => table.resetRowSelection()}>
              <IconPlaceholder
                lucide='XIcon'
                tabler='IconX'
                hugeicons='Cancel01Icon'
                phosphor='XIcon'
                remixicon='RiCloseLine'
                className='size-3.5'
              />
              Clear
            </Button>
          </div>
        </div>
      )}
      <div className='overflow-x-auto'>
        <MovableColumnsContext.Provider value={movableColumns}>
          <Table className='min-w-[900px]'>
            <TableHeader>
              {table.getHeaderGroups().map(group => (
                <TableRow key={group.id} className='hover:bg-card'>
                  {group.headers.map(header => (
                    <TableHead
                      key={header.id}
                      style={{ width: `${header.getSize()}px`, ...pinStyles(header.column) }}
                      className={cn(
                        'bg-background first:pl-4',
                        density === 'compact' ? 'h-8' : 'h-10',
                        columnLines && 'border-r last:border-r-0'
                      )}
                    >
                      {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows.length ? (
                table.getRowModel().rows.map((row, rowIndex) => {
                  const isStriped = rowStripes && rowIndex % 2 === 1

                  return (
                    <TableRow
                      key={row.id}
                      data-state={row.getIsSelected() && 'selected'}
                      className={cn(isStriped && 'bg-muted/40')}
                    >
                      {row.getVisibleCells().map(cell => (
                        <TableCell
                          key={cell.id}
                          style={{
                            width: `${cell.column.getSize()}px`,
                            ...pinStyles(cell.column, isStriped ? 'var(--muted)' : undefined)
                          }}
                          className={cn(
                            'first:pl-4',
                            density === 'compact' ? 'py-1.5' : 'py-2.5',
                            columnLines && 'border-r last:border-r-0',
                            cell.column.getIsPinned() && !isStriped && 'bg-background'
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
                    <p className='font-medium'>No reps found</p>
                    <p className='text-muted-foreground mt-1 text-sm'>
                      Try removing a search term, filter rule, or pace filter.
                    </p>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
            <TableFooter>
              <TableRow className='bg-muted/40 hover:bg-muted/40'>
                {table.getFlatHeaders().map(header => {
                  const columnId = header.column.id
                  const cellStyle = { width: `${header.getSize()}px`, ...pinStyles(header.column, 'var(--muted)') }

                  const cellClassName = cn(
                    'first:pl-4',
                    density === 'compact' ? 'py-1.5' : 'py-2.5',
                    columnLines && 'border-r last:border-r-0'
                  )

                  if (columnId === 'name') {
                    return (
                      <TableCell key={header.id} style={cellStyle} className={cn(cellClassName, 'font-semibold')}>
                        {`Total · ${tableData.length} reps`}
                      </TableCell>
                    )
                  }

                  if (columnId === 'target') {
                    return (
                      <TableCell key={header.id} style={cellStyle} className={cellClassName}>
                        <span className='block font-semibold tabular-nums'>
                          {formatCurrency(footerTotals.targetSum)}
                        </span>
                      </TableCell>
                    )
                  }

                  if (columnId === 'actual') {
                    return (
                      <TableCell key={header.id} style={cellStyle} className={cellClassName}>
                        <span className={cn('block font-semibold tabular-nums', footerTotals.tone.text)}>
                          {formatCurrency(footerTotals.actualSum)} · {footerTotals.pct}%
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
      <div className='flex items-center justify-between gap-3 border-t px-4 py-3 max-sm:flex-col'>
        <div className='flex items-center gap-2'>
          <span className='text-muted-foreground text-sm whitespace-nowrap'>Rows per page</span>
          <Select value={`${pageSize}`} onValueChange={value => table.setPageSize(Number(value))}>
            <SelectTrigger className='w-17.5'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent position='popper' className='min-w-17.5'>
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
            {rangeStart}-{rangeEnd} of {tableData.length}
          </p>
          <div className='flex items-center gap-1.5'>
            <Button
              className='disabled:pointer-events-none disabled:opacity-50'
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
                aria-hidden='true'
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
              className='disabled:pointer-events-none disabled:opacity-50'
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
                aria-hidden='true'
              />
            </Button>
          </div>
        </div>
      </div>
      <RepFormDialog
        open={repDialogOpen}
        onOpenChange={open => {
          setRepDialogOpen(open)
          if (!open) setSelectedRep(null)
        }}
        rep={selectedRep}
        teams={addRepTeamOptions}
        regions={addRepRegionOptions}
        segments={addRepSegmentOptions}
        onSave={handleSaveRep}
      />
      <BulkAdjustQuotaDialog
        open={bulkAdjustOpen}
        onOpenChange={setBulkAdjustOpen}
        selectedCount={selectedRows.length}
        onApply={handleBulkAdjustQuota}
      />
      <BulkReassignDialog
        open={bulkReassignOpen}
        onOpenChange={setBulkReassignOpen}
        selectedCount={selectedRows.length}
        teamOptions={addRepTeamOptions}
        regionOptions={addRepRegionOptions}
        onApply={handleBulkReassign}
      />
      <BulkDeleteDialog
        open={bulkDeleteOpen}
        onOpenChange={setBulkDeleteOpen}
        selectedCount={selectedRows.length}
        onConfirm={handleBulkDelete}
      />
    </div>
  )
}

export default TargetActualTracker
