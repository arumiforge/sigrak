'use client'

import type { FormEvent, KeyboardEvent, ReactElement, ReactNode } from 'react'
import { cloneElement, useEffect, useId, useMemo, useRef, useState } from 'react'

import type {
  ColumnDef,
  ColumnSizingState,
  PaginationState,
  Row,
  RowSelectionState,
  SortingState,
  VisibilityState
} from '@tanstack/react-table'
import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable
} from '@tanstack/react-table'

import { Area, AreaChart, XAxis, YAxis } from 'recharts'
import { toast } from 'sonner'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { CircularProgress } from '@/components/ui/circular-progress'
import { Checkbox } from '@/components/ui/checkbox'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Calendar } from '@/components/ui/calendar'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Spinner } from '@/components/ui/spinner'
import { Switch } from '@/components/ui/switch'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Pagination, PaginationContent, PaginationItem, PaginationLink } from '@/components/ui/pagination'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '@/components/ui/table'

import { usePagination } from '@/hooks/use-pagination'

import { cn } from '@/lib/utils'

export type Sector = 'Cloud' | 'SaaS' | 'Consumer'
export type AccountFormat = 'Enterprise' | 'Strategic' | 'Growth'
export type AccountStatus = 'Active' | 'Renewal' | 'Onboarding'

export type Department = {
  name: string
  share: number
  yoy: number
  margin: number
}

export type Account = {
  id: string
  code: string
  name: string
  logo?: string
  darkLogo?: string
  sector: Sector
  area: string
  format: AccountFormat
  status: AccountStatus
  manager: string
  managerRole?: string
  managerAvatar?: string
  opened: string
  sellingArea: number
  netSales: number
  plan: number
  priorYear: number
  priorProfit: number
  cogs: number
  labor: number
  occupancy: number
  otherOpex: number
  departments: Department[]
}

type AccountRow = Account & { salesRank: number }

const DEPARTMENT_NAMES = ['Apparel', 'Footwear', 'Accessories', 'Home & Living']

const createDepartments = (mix: [share: number, yoy: number, margin: number][]): Department[] =>
  mix.map(([share, yoy, margin], index) => ({ name: DEPARTMENT_NAMES[index], share, yoy, margin }))

type IconName =
  | 'chevronRight'
  | 'chevronLeft'
  | 'chevronDown'
  | 'chevronUp'
  | 'arrowUpDown'
  | 'arrowUp'
  | 'arrowDown'
  | 'filter'
  | 'columns'
  | 'settings'
  | 'download'
  | 'plus'
  | 'search'
  | 'searchOff'
  | 'account'
  | 'refresh'
  | 'globe'
  | 'more'
  | 'pencil'
  | 'copy'
  | 'trash'
  | 'trendUp'
  | 'trendDown'
  | 'fileText'
  | 'fileSpreadsheet'
  | 'printer'

const ICONS: Record<IconName, ReactElement<{ className?: string }>> = {
  chevronRight: (
    <IconPlaceholder
      lucide='ChevronRightIcon'
      tabler='IconChevronRight'
      hugeicons='ArrowRight01Icon'
      phosphor='CaretRightIcon'
      remixicon='RiArrowRightSLine'
    />
  ),
  chevronLeft: (
    <IconPlaceholder
      lucide='ChevronLeftIcon'
      tabler='IconChevronLeft'
      hugeicons='ArrowLeft01Icon'
      phosphor='CaretLeftIcon'
      remixicon='RiArrowLeftSLine'
    />
  ),
  chevronDown: (
    <IconPlaceholder
      lucide='ChevronDownIcon'
      tabler='IconChevronDown'
      hugeicons='ArrowDown01Icon'
      phosphor='CaretDownIcon'
      remixicon='RiArrowDownSLine'
    />
  ),
  chevronUp: (
    <IconPlaceholder
      lucide='ChevronUpIcon'
      tabler='IconChevronUp'
      hugeicons='ArrowUp01Icon'
      phosphor='CaretUpIcon'
      remixicon='RiArrowUpSLine'
    />
  ),
  arrowUpDown: (
    <IconPlaceholder
      lucide='ChevronsUpDownIcon'
      tabler='IconSelector'
      hugeicons='UnfoldMoreIcon'
      phosphor='CaretUpDownIcon'
      remixicon='RiExpandUpDownLine'
    />
  ),
  arrowUp: (
    <IconPlaceholder
      lucide='ArrowUpIcon'
      tabler='IconArrowUp'
      hugeicons='ArrowUp01Icon'
      phosphor='ArrowUpIcon'
      remixicon='RiArrowUpLine'
    />
  ),
  arrowDown: (
    <IconPlaceholder
      lucide='ArrowDownIcon'
      tabler='IconArrowDown'
      hugeicons='ArrowDown01Icon'
      phosphor='ArrowDownIcon'
      remixicon='RiArrowDownLine'
    />
  ),
  filter: (
    <IconPlaceholder
      lucide='ListFilterIcon'
      tabler='IconFilter'
      hugeicons='FilterIcon'
      phosphor='FunnelIcon'
      remixicon='RiFilterLine'
    />
  ),
  columns: (
    <IconPlaceholder
      lucide='Columns3Icon'
      tabler='IconLayoutColumns'
      hugeicons='LayoutThreeColumnIcon'
      phosphor='ColumnsIcon'
      remixicon='RiLayoutColumnLine'
    />
  ),
  settings: (
    <IconPlaceholder
      lucide='Settings2Icon'
      tabler='IconAdjustmentsHorizontal'
      hugeicons='PreferenceHorizontalIcon'
      phosphor='SlidersHorizontalIcon'
      remixicon='RiEqualizerLine'
    />
  ),
  download: (
    <IconPlaceholder
      lucide='DownloadIcon'
      tabler='IconDownload'
      hugeicons='Download01Icon'
      phosphor='DownloadSimpleIcon'
      remixicon='RiDownload2Line'
    />
  ),
  plus: (
    <IconPlaceholder
      lucide='PlusIcon'
      tabler='IconPlus'
      hugeicons='PlusSignIcon'
      phosphor='PlusIcon'
      remixicon='RiAddLine'
    />
  ),
  search: (
    <IconPlaceholder
      lucide='SearchIcon'
      tabler='IconSearch'
      hugeicons='SearchIcon'
      phosphor='MagnifyingGlassIcon'
      remixicon='RiSearchLine'
    />
  ),
  searchOff: (
    <IconPlaceholder
      lucide='SearchXIcon'
      tabler='IconSearchOff'
      hugeicons='SearchRemoveIcon'
      phosphor='MagnifyingGlassIcon'
      remixicon='RiSearchLine'
    />
  ),
  account: (
    <IconPlaceholder
      lucide='Building2Icon'
      tabler='IconBuilding'
      hugeicons='Building03Icon'
      phosphor='BuildingsIcon'
      remixicon='RiBuilding2Line'
    />
  ),
  refresh: (
    <IconPlaceholder
      lucide='RotateCcwIcon'
      tabler='IconRotate'
      hugeicons='RefreshIcon'
      phosphor='ArrowCounterClockwiseIcon'
      remixicon='RiRefreshLine'
    />
  ),
  globe: (
    <IconPlaceholder
      lucide='GlobeIcon'
      tabler='IconWorld'
      hugeicons='Globe02Icon'
      phosphor='GlobeIcon'
      remixicon='RiMapPinLine'
    />
  ),
  more: (
    <IconPlaceholder
      lucide='EllipsisIcon'
      tabler='IconDots'
      hugeicons='MoreHorizontalIcon'
      phosphor='DotsThreeIcon'
      remixicon='RiMoreLine'
    />
  ),
  pencil: (
    <IconPlaceholder
      lucide='PencilIcon'
      tabler='IconPencil'
      hugeicons='PencilEdit02Icon'
      phosphor='PencilSimpleIcon'
      remixicon='RiPencilLine'
    />
  ),
  copy: (
    <IconPlaceholder
      lucide='CopyIcon'
      tabler='IconCopy'
      hugeicons='CopyIcon'
      phosphor='CopyIcon'
      remixicon='RiFileCopyLine'
    />
  ),
  trash: (
    <IconPlaceholder
      lucide='Trash2Icon'
      tabler='IconTrash'
      hugeicons='Delete02Icon'
      phosphor='TrashIcon'
      remixicon='RiDeleteBinLine'
    />
  ),
  trendUp: (
    <IconPlaceholder
      lucide='TrendingUpIcon'
      tabler='IconTrendingUp'
      hugeicons='TradeUpIcon'
      phosphor='TrendUpIcon'
      remixicon='RiArrowRightUpLongLine'
    />
  ),
  trendDown: (
    <IconPlaceholder
      lucide='TrendingDownIcon'
      tabler='IconTrendingDown'
      hugeicons='TradeDownIcon'
      phosphor='TrendDownIcon'
      remixicon='RiArrowRightDownLongLine'
    />
  ),
  fileText: (
    <IconPlaceholder
      lucide='FileTextIcon'
      tabler='IconFileText'
      hugeicons='File02Icon'
      phosphor='FileTextIcon'
      remixicon='RiFileTextLine'
    />
  ),
  fileSpreadsheet: (
    <IconPlaceholder
      lucide='FileSpreadsheetIcon'
      tabler='IconFileSpreadsheet'
      hugeicons='FileSpreadsheetIcon'
      phosphor='FileTextIcon'
      remixicon='RiFileTextLine'
    />
  ),
  printer: (
    <IconPlaceholder
      lucide='PrinterIcon'
      tabler='IconPrinter'
      hugeicons='PrinterIcon'
      phosphor='PrinterIcon'
      remixicon='RiPrinterLine'
    />
  )
}

const SECTORS: Sector[] = ['Cloud', 'SaaS', 'Consumer']
const FORMATS: AccountFormat[] = ['Enterprise', 'Strategic', 'Growth']
const STATUSES: AccountStatus[] = ['Active', 'Renewal', 'Onboarding']

const toOptions = (values: string[]) => values.map(value => ({ label: value, value }))

const getInitials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase())
    .join('')

const isFiniteNumber = (value: number | undefined): value is number =>
  typeof value === 'number' && Number.isFinite(value)

const clamp = (value: number, min = 0, max = 100) => Math.min(Math.max(value, min), max)

const formatMoney = (value: number | undefined, signed = false) => {
  if (!isFiniteNumber(value)) return '—'

  const abs = Math.abs(value)
  const sign = value < 0 ? '-' : signed ? '+' : ''

  if (abs >= 1_000_000) return `${sign}$${Number((abs / 1_000_000).toPrecision(3))}M`
  if (abs >= 1_000) return `${sign}$${Number((abs / 1_000).toPrecision(3))}K`

  return `${sign}$${Math.round(abs)}`
}

const formatCurrency = (value: number | undefined) =>
  isFiniteNumber(value)
    ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value)
    : '—'

/** Slim the browser's default (wide, non-overlay on Windows) scrollbar so a scrollable sheet pane doesn't read as stray empty space next to its content. */
const THIN_SCROLLBAR =
  '[scrollbar-width:thin] [scrollbar-color:var(--border)_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-border [&::-webkit-scrollbar-thumb]:rounded-full'

const formatPercent = (value: number | undefined, signed = false, digits = 1) => {
  if (!isFiniteNumber(value)) return '—'

  return `${signed && value > 0 ? '+' : ''}${value.toFixed(digits)}%`
}

const formatDate = (iso: string) => {
  const date = new Date(`${iso}T00:00:00`)

  return Number.isNaN(date.getTime())
    ? '—'
    : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

type FinancialSnapshot = Pick<
  Account,
  'netSales' | 'plan' | 'priorYear' | 'priorProfit' | 'cogs' | 'labor' | 'occupancy' | 'otherOpex' | 'sellingArea'
>

const getMetrics = (account: FinancialSnapshot) => {
  const grossProfit = account.netSales - account.cogs
  const profit = grossProfit - account.labor - account.occupancy - account.otherOpex
  const profitDelta = profit - account.priorProfit

  return {
    grossProfit,
    profit,
    profitDelta,
    profitPct: account.priorProfit !== 0 ? (profitDelta / Math.abs(account.priorProfit)) * 100 : undefined,
    margin: account.netSales > 0 ? (profit / account.netSales) * 100 : undefined,
    grossMargin: account.netSales > 0 ? (grossProfit / account.netSales) * 100 : undefined,
    yoy: account.priorYear > 0 ? ((account.netSales - account.priorYear) / account.priorYear) * 100 : undefined,
    planPct: account.plan > 0 ? Math.min((account.netSales / account.plan) * 100, 100) : undefined,
    salesPerM2: account.sellingArea > 0 ? account.netSales / account.sellingArea : undefined
  }
}

const sumAccounts = (accounts: Account[]): FinancialSnapshot => ({
  netSales: accounts.reduce((sum, account) => sum + account.netSales, 0),
  plan: accounts.reduce((sum, account) => sum + account.plan, 0),
  priorYear: accounts.reduce((sum, account) => sum + account.priorYear, 0),
  priorProfit: accounts.reduce((sum, account) => sum + account.priorProfit, 0),
  cogs: accounts.reduce((sum, account) => sum + account.cogs, 0),
  labor: accounts.reduce((sum, account) => sum + account.labor, 0),
  occupancy: accounts.reduce((sum, account) => sum + account.occupancy, 0),
  otherOpex: accounts.reduce((sum, account) => sum + account.otherOpex, 0),
  sellingArea: accounts.reduce((sum, account) => sum + account.sellingArea, 0)
})

const summarize = (accounts: Account[]) => {
  const totals = sumAccounts(accounts)
  const lossMaking = accounts.filter(account => getMetrics(account).profit < 0).length

  return {
    count: accounts.length,
    totals,
    metrics: getMetrics(totals),
    lossMaking,
    profitable: accounts.length - lossMaking
  }
}

const withRanks = (accounts: Account[]): AccountRow[] => {
  const bySales = [...accounts].sort((a, b) => b.netSales - a.netSales)

  return accounts.map(account => ({
    ...account,
    salesRank: bySales.indexOf(account) + 1
  }))
}

type DataColumnKey =
  | 'salesRank'
  | 'netSales'
  | 'plan'
  | 'yoy'
  | 'salesPerM2'
  | 'profit'
  | 'profitDelta'
  | 'margin'
  | 'grossProfit'
  | 'cogs'
  | 'labor'
  | 'occupancy'
  | 'otherOpex'
  | 'sector'
  | 'format'
  | 'status'
  | 'manager'
  | 'opened'
  | 'sellingArea'

type ColumnKind = 'money' | 'signedMoney' | 'currency' | 'percent' | 'signedPercent' | 'date' | 'area' | 'text' | 'rank'

type ColumnMeta = {
  label: string
  size: number
  kind: ColumnKind
  numeric: boolean
  value: (account: AccountRow) => string | number | undefined
}

const COLUMN_META: Record<DataColumnKey, ColumnMeta> = {
  salesRank: {
    label: 'Rank',
    size: 100,
    kind: 'rank',
    numeric: true,
    value: account => account.salesRank
  },
  netSales: {
    label: 'Revenue',
    size: 190,
    kind: 'money',
    numeric: true,
    value: account => account.netSales
  },
  plan: { label: 'FY26 plan', size: 120, kind: 'money', numeric: true, value: account => account.plan },
  yoy: {
    label: 'Growth',
    size: 190,
    kind: 'signedPercent',
    numeric: true,
    value: account => getMetrics(account).yoy
  },
  salesPerM2: {
    label: 'Revenue / seat',
    size: 120,
    kind: 'currency',
    numeric: true,
    value: account => getMetrics(account).salesPerM2
  },
  profit: {
    label: 'Contribution',
    size: 190,
    kind: 'money',
    numeric: true,
    value: account => getMetrics(account).profit
  },
  profitDelta: {
    label: 'Change',
    size: 230,
    kind: 'signedMoney',
    numeric: true,
    value: account => getMetrics(account).profitDelta
  },
  margin: {
    label: 'Margin',
    size: 120,
    kind: 'percent',
    numeric: true,
    value: account => getMetrics(account).margin
  },
  grossProfit: {
    label: 'Gross profit',
    size: 140,
    kind: 'money',
    numeric: true,
    value: account => getMetrics(account).grossProfit
  },
  cogs: { label: 'Delivery cost', size: 130, kind: 'money', numeric: true, value: account => account.cogs },
  labor: { label: 'Engineering', size: 110, kind: 'money', numeric: true, value: account => account.labor },
  occupancy: { label: 'Infrastructure', size: 120, kind: 'money', numeric: true, value: account => account.occupancy },
  otherOpex: { label: 'Other opex', size: 120, kind: 'money', numeric: true, value: account => account.otherOpex },
  sector: { label: 'Sector', size: 120, kind: 'text', numeric: false, value: account => account.sector },
  format: { label: 'Tier', size: 120, kind: 'text', numeric: false, value: account => account.format },
  status: { label: 'Status', size: 130, kind: 'text', numeric: false, value: account => account.status },
  manager: { label: 'Account lead', size: 200, kind: 'text', numeric: false, value: account => account.manager },
  opened: { label: 'Customer since', size: 130, kind: 'date', numeric: false, value: account => account.opened },
  sellingArea: { label: 'Seats', size: 130, kind: 'area', numeric: true, value: account => account.sellingArea }
}

const formatByKind = (kind: ColumnKind, value: string | number | undefined) => {
  if (value === undefined || value === '') return '—'
  if (kind === 'money') return formatMoney(Number(value))
  if (kind === 'signedMoney') return formatMoney(Number(value), true)
  if (kind === 'currency') return formatCurrency(Number(value))
  if (kind === 'percent') return formatPercent(Number(value))
  if (kind === 'signedPercent') return formatPercent(Number(value), true)
  if (kind === 'area') return `${Number(value).toLocaleString('en-US')} seats`
  if (kind === 'date') return formatDate(String(value))

  return String(value)
}

const displayColumn = (id: DataColumnKey, account: AccountRow) =>
  formatByKind(COLUMN_META[id].kind, COLUMN_META[id].value(account))

type ColumnNode = { id: string; label?: string; children?: ColumnNode[] }

const COLUMN_TREE: ColumnNode[] = [
  {
    id: 'group-sales',
    label: 'Sales performance',
    children: [{ id: 'salesRank' }, { id: 'netSales' }, { id: 'plan' }, { id: 'yoy' }, { id: 'salesPerM2' }]
  },
  {
    id: 'group-profitability',
    label: 'Profitability',
    children: [
      { id: 'profit' },
      { id: 'profitDelta' },
      { id: 'margin' },
      { id: 'grossProfit' },
      {
        id: 'group-costs',
        label: 'Operating costs',
        children: [{ id: 'cogs' }, { id: 'labor' }, { id: 'occupancy' }, { id: 'otherOpex' }]
      }
    ]
  },
  {
    id: 'group-details',
    label: 'Account details',
    children: [
      { id: 'sector' },
      { id: 'format' },
      { id: 'status' },
      { id: 'manager' },
      { id: 'opened' },
      { id: 'sellingArea' }
    ]
  }
]

const collectLeaves = (node: ColumnNode): DataColumnKey[] =>
  node.children ? node.children.flatMap(collectLeaves) : [node.id as DataColumnKey]

const ALL_DATA_COLUMNS = COLUMN_TREE.flatMap(collectLeaves)

const DEFAULT_HIDDEN_COLUMNS: DataColumnKey[] = [
  'plan',
  'salesPerM2',
  'grossProfit',
  'cogs',
  'labor',
  'occupancy',
  'otherOpex',
  'sector',
  'format',
  'status',
  'manager',
  'opened',
  'sellingArea'
]

const createDefaultVisibility = (): VisibilityState =>
  Object.fromEntries(ALL_DATA_COLUMNS.map(id => [id, !DEFAULT_HIDDEN_COLUMNS.includes(id)]))

type ViewMode = 'flat' | 'tree'

const VIEW_MODES: { value: ViewMode; label: string }[] = [
  { value: 'flat', label: 'Flat' },
  { value: 'tree', label: 'Tree' }
]

type Density = 'compact' | 'standard' | 'comfortable'

const DENSITY_OPTIONS: { value: Density; label: string }[] = [
  { value: 'compact', label: 'Compact' },
  { value: 'standard', label: 'Standard' },
  { value: 'comfortable', label: 'Comfortable' }
]

const DENSITY_CELL_CLASS: Record<Density, string> = {
  compact: 'py-1.5',
  standard: 'py-2.5',
  comfortable: 'py-4'
}

type ViewOptions = {
  showFilterRow: boolean
  showTotals: boolean
  showLogos: boolean
  showPlanBars: boolean
}

const DEFAULT_VIEW_OPTIONS: ViewOptions = {
  showFilterRow: false,
  showTotals: true,
  showLogos: true,
  showPlanBars: true
}

const VIEW_OPTION_LABELS: { key: keyof ViewOptions; label: string }[] = [
  { key: 'showFilterRow', label: 'Inline filter row' },
  { key: 'showTotals', label: 'Totals row' },
  { key: 'showLogos', label: 'Company logos' },
  { key: 'showPlanBars', label: 'Plan progress bars' }
]

type InlineFilters = {
  name: string
  manager: string
  format: string
  status: string
  sales: string
  plan: string
  yoy: string
  profit: string
}

const DEFAULT_FILTERS: InlineFilters = {
  name: '',
  manager: '',
  format: 'all',
  status: 'all',
  sales: 'all',
  plan: 'all',
  yoy: 'all',
  profit: 'all'
}

const ANY_OPTION = { label: 'Any', value: 'all' }

const FILTER_OPTIONS = {
  format: [ANY_OPTION, ...toOptions(FORMATS)],
  status: [ANY_OPTION, ...toOptions(STATUSES)],
  sales: [
    ANY_OPTION,
    { label: '$2M or more', value: 'high' },
    { label: '$800K – $2M', value: 'mid' },
    { label: 'Under $800K', value: 'low' }
  ],
  plan: [ANY_OPTION, { label: 'At or above plan', value: 'met' }, { label: 'Below plan', value: 'below' }],
  yoy: [ANY_OPTION, { label: 'Growing', value: 'up' }, { label: 'Declining', value: 'down' }],
  profit: [ANY_OPTION, { label: 'Profitable', value: 'profit' }, { label: 'Loss-making', value: 'loss' }]
}

const matchesSearch = (account: Account, search: string) => {
  const query = search.trim().toLowerCase()

  if (!query) return true

  return `${account.name} ${account.code} ${account.manager} ${account.area} ${account.sector}`
    .toLowerCase()
    .includes(query)
}

const matchesFilters = (account: Account, filters: InlineFilters) => {
  const metrics = getMetrics(account)

  if (
    filters.name &&
    !`${account.name} ${account.code} ${account.area}`.toLowerCase().includes(filters.name.toLowerCase())
  ) {
    return false
  }

  if (filters.manager && !account.manager.toLowerCase().includes(filters.manager.toLowerCase())) return false
  if (filters.format !== 'all' && account.format !== filters.format) return false
  if (filters.status !== 'all' && account.status !== filters.status) return false
  if (filters.sales === 'high' && account.netSales < 2_000_000) return false
  if (filters.sales === 'mid' && (account.netSales < 800_000 || account.netSales >= 2_000_000)) return false
  if (filters.sales === 'low' && account.netSales >= 800_000) return false
  if (filters.plan === 'met' && !((metrics.planPct ?? 0) >= 100)) return false
  if (filters.plan === 'below' && !((metrics.planPct ?? 100) < 100)) return false
  if (filters.yoy === 'up' && !((metrics.yoy ?? 0) > 0)) return false
  if (filters.yoy === 'down' && !((metrics.yoy ?? 0) < 0)) return false
  if (filters.profit === 'profit' && metrics.profit <= 0) return false
  if (filters.profit === 'loss' && metrics.profit > 0) return false

  return true
}

const countActiveFilters = (filters: InlineFilters) =>
  (Object.keys(filters) as (keyof InlineFilters)[]).filter(key => filters[key] !== DEFAULT_FILTERS[key]).length

const STATUS_STYLES: Record<AccountStatus, string> = {
  Active: 'bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400',
  Renewal: 'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400',
  Onboarding: 'bg-sky-600/10 text-sky-600 dark:bg-sky-400/10 dark:text-sky-400'
}

type Tone = 'good' | 'warn' | 'bad' | 'muted'

const TONE_STYLES: Record<Tone, { text: string; bar: string }> = {
  good: { text: 'text-green-600 dark:text-green-400', bar: 'bg-green-600 dark:bg-green-400' },
  warn: { text: 'text-amber-600 dark:text-amber-400', bar: 'bg-amber-500 dark:bg-amber-400' },
  bad: { text: 'text-destructive', bar: 'bg-destructive' },
  muted: { text: 'text-muted-foreground', bar: 'bg-muted-foreground/40' }
}

const planTone = (planPct: number | undefined): Tone => {
  if (!isFiniteNumber(planPct)) return 'muted'
  if (planPct >= 100) return 'good'
  if (planPct >= 95) return 'warn'

  return 'bad'
}

const planBarColor = (planPct: number | undefined) => TONE_STYLES[planTone(planPct)].bar

const planTextClass = (planPct: number | undefined) => TONE_STYLES[planTone(planPct)].text

const trendClass = (value: number | undefined) => {
  if (!isFiniteNumber(value)) return 'text-muted-foreground'

  return value < 0 ? 'text-destructive' : 'text-green-600 dark:text-green-400'
}

const TREND_MONTHS = 12

const seedFrom = (text: string) => [...text].reduce((hash, char) => (hash * 31 + char.charCodeAt(0)) >>> 0, 7)

const getTrend = (account: Pick<Account, 'id' | 'netSales' | 'priorYear'>) => {
  const growth = account.priorYear > 0 ? (account.netSales - account.priorYear) / account.priorYear : 0
  let seed = seedFrom(account.id)

  const raw = Array.from({ length: TREND_MONTHS }, (_, index) => {
    seed = (seed * 1664525 + 1013904223) >>> 0

    const noise = (seed / 0xffffffff - 0.5) * 0.14

    return Math.max(0.2, 1 + growth * (index / (TREND_MONTHS - 1) - 0.5) * 1.6 + noise)
  })

  const total = raw.reduce((sum, value) => sum + value, 0)

  return raw.map(value => (value / total) * account.netSales)
}

const sumTrends = (accounts: Account[]) =>
  Array.from({ length: TREND_MONTHS }, (_, index) =>
    accounts.reduce((sum, account) => sum + getTrend(account)[index], 0)
  )

const Sparkline = ({
  values,
  positive,
  width = 72,
  height = 28,
  className
}: {
  values: number[]
  positive: boolean
  width?: number
  height?: number
  className?: string
}) => {
  const gradientId = useId().replace(/:/g, '')
  const data = values.map((value, index) => ({ index, value }))

  return (
    <AreaChart
      width={width}
      height={height}
      data={data}
      margin={{ top: 2, right: 0, bottom: 2, left: 0 }}
      aria-hidden='true'
      className={cn('shrink-0', positive ? 'text-green-600 dark:text-green-400' : 'text-destructive', className)}
    >
      <defs>
        <linearGradient id={gradientId} x1='0' y1='0' x2='0' y2='1'>
          <stop offset='0%' stopColor='currentColor' stopOpacity={0.35} />
          <stop offset='100%' stopColor='currentColor' stopOpacity={0} />
        </linearGradient>
      </defs>
      <YAxis hide domain={['dataMin', 'dataMax']} />
      <Area
        type='monotone'
        dataKey='value'
        stroke='currentColor'
        strokeWidth={1.5}
        fill={`url(#${gradientId})`}
        dot={false}
        isAnimationActive={false}
      />
    </AreaChart>
  )
}

const HATCH = 'bg-[repeating-linear-gradient(135deg,transparent_0_4px,var(--border)_4px_5px)]'

const Icon = ({ name, className }: { name: IconName; className?: string }) => cloneElement(ICONS[name], { className })

const CompanyLogo = ({
  src,
  darkSrc,
  name,
  className
}: {
  src?: string
  darkSrc?: string
  name: string
  className?: string
}) =>
  src ? (
    <>
      <img
        src={src}
        alt=''
        width={32}
        height={32}
        loading='lazy'
        decoding='async'
        className={cn(
          'bg-background size-6 shrink-0 rounded-md border object-contain p-0.5',
          darkSrc && 'dark:hidden',
          className
        )}
      />
      {darkSrc && (
        <img
          src={darkSrc}
          alt=''
          width={32}
          height={32}
          loading='lazy'
          decoding='async'
          className={cn(
            'bg-background hidden size-6 shrink-0 rounded-md border object-contain p-0.5 dark:block',
            className
          )}
        />
      )}
    </>
  ) : (
    <span
      aria-hidden='true'
      className={cn(
        'bg-background text-muted-foreground flex size-6 shrink-0 items-center justify-center rounded-md border text-[10px] font-medium',
        className
      )}
    >
      {getInitials(name)}
    </span>
  )

const ProgressBar = ({ value, className }: { value: number | undefined; className: string }) => (
  <div className='bg-muted h-1.5 w-full overflow-hidden rounded-full' role='presentation'>
    <div className={cn('h-full rounded-full', className)} style={{ width: `${clamp(value ?? 0)}%` }} />
  </div>
)

const SimpleSelect = ({
  value,
  onChange,
  options,
  placeholder,
  className,
  contentClassName,
  ariaLabel
}: {
  value: string
  onChange: (value: string) => void
  options: { label: string; value: string }[]
  placeholder?: string
  className?: string
  contentClassName?: string
  ariaLabel?: string
}) => (
  <Select value={value} onValueChange={onChange}>
    <SelectTrigger aria-label={ariaLabel} className={className}>
      <SelectValue placeholder={placeholder} />
    </SelectTrigger>
    <SelectContent className={contentClassName}>
      <SelectGroup>
        {options.map(option => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectGroup>
    </SelectContent>
  </Select>
)

const SelectCheckbox = ({
  checked,
  indeterminate,
  onChange,
  ariaLabel
}: {
  checked: boolean
  indeterminate: boolean
  onChange: (checked: boolean) => void
  ariaLabel: string
}) => (
  <Checkbox
    checked={indeterminate ? 'indeterminate' : checked}
    onCheckedChange={value => onChange(value === true)}
    aria-label={ariaLabel}
    className='data-[state=indeterminate]:opacity-60'
  />
)

type FormKey =
  | 'name'
  | 'code'
  | 'logo'
  | 'sector'
  | 'area'
  | 'format'
  | 'status'
  | 'manager'
  | 'opened'
  | 'sellingArea'
  | 'netSales'
  | 'plan'
  | 'priorYear'
  | 'priorProfit'
  | 'cogs'
  | 'labor'
  | 'occupancy'
  | 'otherOpex'

type FormValues = Record<FormKey, string>
type FormErrors = Partial<Record<FormKey, string>>

const NUMBER_KEYS: FormKey[] = [
  'sellingArea',
  'netSales',
  'plan',
  'priorYear',
  'cogs',
  'labor',
  'occupancy',
  'otherOpex'
]

const toFormValues = (account: Account): FormValues => ({
  name: account.name,
  code: account.code,
  logo: account.logo ?? '',
  sector: account.sector,
  area: account.area,
  format: account.format,
  status: account.status,
  manager: account.manager,
  opened: account.opened,
  sellingArea: String(account.sellingArea),
  netSales: String(account.netSales),
  plan: String(account.plan),
  priorYear: String(account.priorYear),
  priorProfit: String(account.priorProfit),
  cogs: String(account.cogs),
  labor: String(account.labor),
  occupancy: String(account.occupancy),
  otherOpex: String(account.otherOpex)
})

const createBlankValues = (): FormValues => ({
  name: '',
  code: `chg_${Math.random().toString(36).slice(2, 8)}`,
  logo: '',
  sector: 'Cloud',
  area: '',
  format: 'Growth',
  status: 'Onboarding',
  manager: '',
  opened: '',
  sellingArea: '',
  netSales: '0',
  plan: '',
  priorYear: '0',
  priorProfit: '0',
  cogs: '0',
  labor: '0',
  occupancy: '0',
  otherOpex: '0'
})

const FIELD_LABELS: Record<FormKey, string> = {
  name: 'Account name',
  code: 'Account ID',
  logo: 'Logo URL (optional)',
  sector: 'Sector',
  area: 'Headquarters',
  format: 'Tier',
  status: 'Status',
  manager: 'Account lead',
  opened: 'Customer since',
  sellingArea: 'Seats',
  netSales: 'Revenue',
  plan: 'FY26 plan',
  priorYear: 'FY25 revenue',
  priorProfit: 'FY25 contribution',
  cogs: 'Delivery cost',
  labor: 'Engineering',
  occupancy: 'Infrastructure',
  otherOpex: 'Other opex'
}

const validateValues = (values: FormValues, otherNames: string[]): FormErrors => {
  const errors: FormErrors = {}
  const name = values.name.trim()

  if (name.length < 2) errors.name = 'Enter an account name of at least 2 characters.'
  else if (otherNames.includes(name.toLowerCase())) errors.name = 'A account with this name already exists.'

  if (!values.manager.trim()) errors.manager = 'Assign a site lead.'
  if (!values.area.trim()) errors.area = 'Enter a headquarters city.'

  if (!values.opened || Number.isNaN(new Date(`${values.opened}T00:00:00`).getTime())) {
    errors.opened = 'Pick a valid start date.'
  }

  for (const key of NUMBER_KEYS) {
    const raw = values[key].trim()

    if (raw === '' || Number.isNaN(Number(raw))) errors[key] = 'Enter a number.'
    else if (Number(raw) < 0) errors[key] = 'Must be 0 or more.'
  }

  if (values.priorProfit.trim() === '' || Number.isNaN(Number(values.priorProfit))) {
    errors.priorProfit = 'Enter a number.'
  }

  if (!errors.sellingArea && Number(values.sellingArea) <= 0) errors.sellingArea = 'Must be greater than 0.'
  if (!errors.plan && Number(values.plan) <= 0) errors.plan = 'Must be greater than 0.'

  if (!errors.cogs && !errors.netSales && Number(values.cogs) > Number(values.netSales)) {
    errors.cogs = 'Cannot exceed revenue.'
  }

  return errors
}

const fromFormValues = (values: FormValues, base?: Account): Account => ({
  id: base?.id ?? `account-${Date.now().toString(36)}`,
  code: values.code,
  name: values.name.trim(),
  logo: values.logo.trim() || undefined,
  sector: values.sector as Sector,
  area: values.area.trim(),
  format: values.format as AccountFormat,
  status: values.status as AccountStatus,
  manager: values.manager.trim(),
  managerRole: base?.managerRole,
  managerAvatar: base?.managerAvatar,
  opened: values.opened,
  sellingArea: Number(values.sellingArea),
  netSales: Number(values.netSales),
  plan: Number(values.plan),
  priorYear: Number(values.priorYear),
  priorProfit: Number(values.priorProfit),
  cogs: Number(values.cogs),
  labor: Number(values.labor),
  occupancy: Number(values.occupancy),
  otherOpex: Number(values.otherOpex),
  departments:
    base?.departments ??
    createDepartments([
      [42, 0, 55],
      [28, 0, 52],
      [18, 0, 61],
      [12, 0, 48]
    ])
})

const wait = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms))

const useAccountForm = (initial: FormValues | (() => FormValues)) => {
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState<FormErrors>({})
  const [saving, setSaving] = useState(false)

  const setField = (key: FormKey, value: string) => {
    setValues(prev => ({ ...prev, [key]: value }))
    setErrors(prev => ({ ...prev, [key]: undefined }))
  }

  return { values, setValues, errors, setErrors, saving, setSaving, setField }
}

const Field = ({
  fieldId,
  label,
  error,
  children,
  className
}: {
  fieldId: string
  label: string
  error?: string
  children: ReactNode
  className?: string
}) => (
  <div className={cn('flex flex-col gap-1.5', className)}>
    <Label htmlFor={fieldId}>{label}</Label>
    {children}
    {error && (
      <p id={`${fieldId}-error`} role='alert' className='text-destructive text-xs'>
        {error}
      </p>
    )}
  </div>
)

const AccountFormFields = ({
  values,
  errors,
  disabled,
  lockCode,
  onChange
}: {
  values: FormValues
  errors: FormErrors
  disabled: boolean
  lockCode: boolean
  onChange: (key: FormKey, value: string) => void
}) => {
  const baseId = useId()
  const [datePickerOpen, setDatePickerOpen] = useState(false)

  const textField = (key: FormKey, props: { type?: string; placeholder?: string; readOnly?: boolean } = {}) => (
    <Field key={key} fieldId={`${baseId}-${key}`} label={FIELD_LABELS[key]} error={errors[key]}>
      <Input
        id={`${baseId}-${key}`}
        type={props.type ?? 'text'}
        value={values[key]}
        placeholder={props.placeholder}
        readOnly={props.readOnly}
        disabled={disabled}
        aria-invalid={Boolean(errors[key])}
        aria-describedby={errors[key] ? `${baseId}-${key}-error` : undefined}
        onChange={event => onChange(key, event.target.value)}
        className={cn(props.readOnly && 'text-muted-foreground font-mono')}
      />
    </Field>
  )

  const numberField = (key: FormKey, placeholder = '0') => textField(key, { type: 'number', placeholder })

  const dateField = (key: FormKey) => {
    const selectedDate = values[key] ? new Date(`${values[key]}T00:00:00`) : undefined
    const validDate = selectedDate && !Number.isNaN(selectedDate.getTime()) ? selectedDate : undefined

    return (
      <Field key={key} fieldId={`${baseId}-${key}`} label={FIELD_LABELS[key]} error={errors[key]}>
        <Popover open={datePickerOpen} onOpenChange={setDatePickerOpen}>
          <PopoverTrigger asChild>
            <Button
              id={`${baseId}-${key}`}
              type='button'
              variant='outline'
              disabled={disabled}
              aria-invalid={Boolean(errors[key])}
              aria-describedby={errors[key] ? `${baseId}-${key}-error` : undefined}
              className='w-full justify-start gap-2 font-normal'
            >
              <IconPlaceholder
                lucide='CalendarIcon'
                tabler='IconCalendar'
                hugeicons='Calendar04Icon'
                phosphor='CalendarBlankIcon'
                remixicon='RiCalendarLine'
                className='size-4'
              />
              {validDate ? formatDate(values[key]) : <span className='text-muted-foreground'>Pick a date</span>}
            </Button>
          </PopoverTrigger>
          <PopoverContent collisionPadding={16} align='start' className='w-auto p-0'>
            <Calendar
              mode='single'
              selected={validDate}
              defaultMonth={validDate}
              onSelect={date => {
                if (!date) return

                const iso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

                onChange(key, iso)
                setDatePickerOpen(false)
              }}
            />
          </PopoverContent>
        </Popover>
      </Field>
    )
  }

  const selectField = (key: FormKey, options: { label: string; value: string }[]) => (
    <Field key={key} fieldId={`${baseId}-${key}`} label={FIELD_LABELS[key]} error={errors[key]}>
      <SimpleSelect
        value={values[key]}
        onChange={value => onChange(key, value)}
        options={options}
        ariaLabel={FIELD_LABELS[key]}
        className='w-full'
      />
    </Field>
  )

  return (
    <fieldset disabled={disabled} className='flex min-w-0 flex-col gap-6'>
      <section className='flex flex-col gap-3'>
        <h3 className='text-sm font-semibold'>Account details</h3>
        <div className='grid gap-4 sm:grid-cols-2'>
          {textField('name', { placeholder: 'e.g. Atlassian' })}
          {textField('code', { readOnly: lockCode })}
          {textField('logo', { placeholder: 'https://.../logo.png' })}
          {selectField('sector', toOptions(SECTORS))}
          {textField('area', { placeholder: 'e.g. Sydney' })}
          {selectField('format', toOptions(FORMATS))}
          {selectField('status', toOptions(STATUSES))}
          {textField('manager', { placeholder: 'e.g. Mira Stone' })}
          {dateField('opened')}
          {numberField('sellingArea', 'e.g. 12000')}
        </div>
      </section>
      <section className='flex flex-col gap-3'>
        <h3 className='text-sm font-semibold'>FY26 performance (USD)</h3>
        <div className='grid gap-4 sm:grid-cols-2'>
          {numberField('netSales')}
          {numberField('plan', 'e.g. 8000000')}
          {numberField('priorYear')}
          {numberField('priorProfit')}
        </div>
      </section>
      <section className='flex flex-col gap-3'>
        <h3 className='text-sm font-semibold'>Operating costs (USD)</h3>
        <div className='grid gap-4 sm:grid-cols-2'>
          {numberField('cogs')}
          {numberField('labor')}
          {numberField('occupancy')}
          {numberField('otherOpex')}
        </div>
      </section>
    </fieldset>
  )
}

const PnlSummary = ({ values }: { values: FormValues }) => {
  const num = (key: FormKey) => (Number.isFinite(Number(values[key])) ? Number(values[key]) : 0)

  const snapshot: FinancialSnapshot = {
    netSales: num('netSales'),
    plan: num('plan'),
    priorYear: num('priorYear'),
    priorProfit: num('priorProfit'),
    cogs: num('cogs'),
    labor: num('labor'),
    occupancy: num('occupancy'),
    otherOpex: num('otherOpex'),
    sellingArea: num('sellingArea')
  }

  const metrics = getMetrics(snapshot)

  const lines: { label: string; value: number; strong?: boolean; negative?: boolean; highlight?: boolean }[] = [
    { label: 'Revenue', value: snapshot.netSales, strong: true },
    { label: 'Delivery cost', value: snapshot.cogs, negative: true },
    { label: 'Gross profit', value: metrics.grossProfit, strong: true },
    { label: 'Engineering', value: snapshot.labor, negative: true },
    { label: 'Infrastructure', value: snapshot.occupancy, negative: true },
    { label: 'Other opex', value: snapshot.otherOpex, negative: true },
    { label: 'Contribution', value: metrics.profit, strong: true, highlight: true }
  ]

  return (
    <section className='flex flex-col gap-3 rounded-lg border p-4' aria-label='Unit economics summary'>
      <div>
        <h3 className='text-sm font-semibold'>Unit economics</h3>
        <p className='text-muted-foreground text-xs'>FY26 lines as a share of revenue — updates as you edit</p>
      </div>
      <dl className='flex flex-col gap-2'>
        {lines.map(line => {
          const share = snapshot.netSales > 0 ? (Math.abs(line.value) / snapshot.netSales) * 100 : 0

          const barColor = line.highlight
            ? line.value < 0
              ? 'bg-destructive'
              : 'bg-green-600 dark:bg-green-400'
            : line.strong
              ? 'bg-foreground'
              : 'bg-muted-foreground/50'

          return (
            <div key={line.label} className='grid grid-cols-[6.5rem_1fr_4.5rem_3rem] items-center gap-3 text-sm'>
              <dt className={cn(line.strong ? 'font-medium' : 'text-muted-foreground')}>{line.label}</dt>
              <dd className='m-0'>
                <ProgressBar value={share} className={barColor} />
              </dd>
              <dd className={cn('m-0 text-right tabular-nums', line.value < 0 && 'text-destructive')}>
                {line.negative ? '-' : ''}
                {formatMoney(line.value)}
              </dd>
              <dd className='text-muted-foreground m-0 text-right text-xs tabular-nums'>{share.toFixed(0)}%</dd>
            </div>
          )
        })}
      </dl>
    </section>
  )
}

const FISCAL_MONTHS = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep']

const PERIODS = [
  { value: 3, label: '3M' },
  { value: 6, label: '6M' },
  { value: 12, label: '12M' }
]

const getRevenueChartConfig = (positive: boolean) =>
  ({
    revenue: positive
      ? { label: 'FY26', theme: { light: 'oklch(0.627 0.194 149.214)', dark: 'oklch(0.792 0.209 151.711)' } }
      : { label: 'FY26', color: 'var(--destructive)' },
    prior: { label: 'FY25 pace', color: 'var(--muted-foreground)' }
  }) satisfies ChartConfig

const RevenueTrend = ({ account }: { account: Account }) => {
  const [period, setPeriod] = useState(12)
  const gradientId = useId().replace(/:/g, '')
  const metrics = getMetrics(account)
  const growth = account.priorYear > 0 ? account.netSales / account.priorYear : 1

  const data = getTrend(account)
    .map((value, index) => ({
      month: FISCAL_MONTHS[index],
      revenue: Math.round(value),
      prior: Math.round(value / growth)
    }))
    .slice(-period)

  const periodRevenue = data.reduce((sum, point) => sum + point.revenue, 0)
  const periodPrior = data.reduce((sum, point) => sum + point.prior, 0)
  const periodGrowth = periodPrior > 0 ? ((periodRevenue - periodPrior) / periodPrior) * 100 : undefined
  const positive = (periodGrowth ?? metrics.yoy ?? 0) >= 0
  const revenueChartConfig = getRevenueChartConfig(positive)

  return (
    <section className='flex flex-col gap-4 rounded-xl border p-4' aria-label='Revenue trend'>
      <div className='flex items-start justify-between gap-3'>
        <div className='flex flex-col gap-1'>
          <span className='text-muted-foreground text-xs'>Revenue · last {period} months</span>
          <span className='text-3xl leading-none font-semibold tracking-tight tabular-nums'>
            {formatMoney(periodRevenue)}
          </span>
          <TrendChange value={periodGrowth ?? metrics.yoy} />
        </div>
        <div role='group' aria-label='Time range' className='bg-muted flex rounded-lg p-0.5'>
          {PERIODS.map(item => (
            <button
              key={item.value}
              type='button'
              aria-pressed={period === item.value}
              onClick={() => setPeriod(item.value)}
              className={cn(
                'focus-visible:ring-ring/50 rounded-md px-2.5 py-1 text-xs font-medium outline-none focus-visible:ring-[3px]',
                period === item.value ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground'
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <ChartContainer config={revenueChartConfig} className='h-40 w-full'>
        <AreaChart data={data} margin={{ top: 8, right: 4, bottom: 0, left: 4 }}>
          <defs>
            <linearGradient id={gradientId} x1='0' y1='0' x2='0' y2='1'>
              <stop offset='0%' stopColor='var(--color-revenue)' stopOpacity={0.35} />
              <stop offset='100%' stopColor='var(--color-revenue)' stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis dataKey='month' tickLine={false} axisLine={false} tickMargin={8} />
          <YAxis hide domain={['dataMin', 'dataMax']} />
          <ChartTooltip
            cursor={false}
            content={
              <ChartTooltipContent
                indicator='line'
                formatter={(value, name) => (
                  <div className='flex w-full items-center justify-between gap-4'>
                    <span className='text-muted-foreground'>
                      {revenueChartConfig[name as keyof typeof revenueChartConfig]?.label ?? name}
                    </span>
                    <span className='font-medium tabular-nums'>{formatMoney(Number(value))}</span>
                  </div>
                )}
              />
            }
          />
          <Area
            dataKey='prior'
            type='monotone'
            stroke='var(--color-prior)'
            strokeDasharray='4 4'
            strokeWidth={1.5}
            fill='none'
            dot={false}
          />
          <Area
            dataKey='revenue'
            type='monotone'
            stroke='var(--color-revenue)'
            strokeWidth={2}
            fill={`url(#${gradientId})`}
            dot={false}
          />
        </AreaChart>
      </ChartContainer>
      <div className='text-muted-foreground flex items-center gap-4 text-xs'>
        <span className='flex items-center gap-1.5'>
          <span className={cn('h-0.5 w-4 rounded-full', positive ? TONE_STYLES.good.bar : TONE_STYLES.bad.bar)} />
          FY26
        </span>
        <span className='flex items-center gap-1.5'>
          <span className='border-muted-foreground h-0 w-4 border-t border-dashed' />
          FY25 pace
        </span>
      </div>
    </section>
  )
}

const PlanProgress = ({ value }: { value: number | undefined }) => {
  const tone = planTextClass(value)

  return (
    <CircularProgress
      value={clamp(value ?? 0)}
      size={64}
      strokeWidth={6}
      showLabel
      renderLabel={() => formatPercent(value, false, 0)}
      role='img'
      aria-label={`${formatPercent(value, false, 0)} of plan`}
      progressClassName={tone}
      progressBgClassName='text-muted'
      labelClassName={cn('text-xs font-semibold tabular-nums', tone)}
    />
  )
}

const AccountOverview = ({
  account,
  onDuplicate,
  onDelete
}: {
  account: Account
  onDuplicate: () => void
  onDelete: () => void
}) => {
  const metrics = getMetrics(account)

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(account.code)
      toast.success(`Copied ${account.code}`)
    } catch {
      toast.error('Clipboard is not available in this browser')
    }
  }

  return (
    <div className='flex flex-col gap-4'>
      <RevenueTrend account={account} />
      <div className='flex flex-col gap-3 rounded-xl border p-4'>
        <div className='flex items-start justify-between gap-3'>
          <div className='flex flex-col gap-1'>
            <span className='text-muted-foreground text-xs'>Contribution after costs</span>
            <span
              className={cn(
                'text-2xl leading-none font-semibold tracking-tight tabular-nums',
                metrics.profit < 0 && 'text-destructive'
              )}
            >
              {formatMoney(metrics.profit)}
            </span>
          </div>
          <MarginPill margin={metrics.margin} />
        </div>
        <CostBar snapshot={account} className='h-2.5' />
        <ul className='text-muted-foreground flex flex-wrap gap-x-4 gap-y-1 text-xs'>
          {COST_SEGMENTS.map(segment => (
            <li key={segment.key} className='flex items-center gap-1.5'>
              <span
                className={cn('size-2 rounded-full', metrics.profit < 0 ? 'bg-destructive/40' : segment.className)}
              />
              {segment.label} <span className='text-foreground tabular-nums'>{formatMoney(account[segment.key])}</span>
            </li>
          ))}
          {metrics.profit > 0 && (
            <li className='flex items-center gap-1.5'>
              <span className='size-2 rounded-full bg-green-600 dark:bg-green-400' />
              Contribution
            </li>
          )}
        </ul>
      </div>
      <div className='grid grid-cols-2 gap-3'>
        <div className='flex items-center gap-3 rounded-xl border p-4'>
          <PlanProgress value={metrics.planPct} />
          <div className='flex min-w-0 flex-col'>
            <span className='text-muted-foreground text-xs'>Plan attainment</span>
            <span className='truncate text-sm font-semibold tabular-nums'>of {formatMoney(account.plan)}</span>
          </div>
        </div>
        <div className='flex flex-col justify-center gap-1 rounded-xl border p-4'>
          <span className='text-muted-foreground text-xs'>Revenue / seat</span>
          <span className='text-lg font-semibold tabular-nums'>{formatCurrency(metrics.salesPerM2)}</span>
          <span className='text-muted-foreground text-xs tabular-nums'>
            {formatByKind('area', account.sellingArea)}
          </span>
        </div>
      </div>
      <div className='flex items-center gap-3 rounded-xl border p-3'>
        <Avatar className='size-10'>
          {account.managerAvatar && <AvatarImage src={account.managerAvatar} alt={account.manager} />}
          <AvatarFallback className='text-xs'>{getInitials(account.manager)}</AvatarFallback>
        </Avatar>
        <div className='flex min-w-0 flex-1 flex-col'>
          <span className='truncate text-sm font-medium'>{account.manager || '—'}</span>
          <span className='text-muted-foreground truncate text-xs'>{account.managerRole ?? 'Account lead'}</span>
        </div>
        <div className='text-muted-foreground flex flex-col items-end text-xs'>
          <span>Customer since</span>
          <span className='text-foreground font-medium'>{formatDate(account.opened)}</span>
        </div>
      </div>
      <div className='flex flex-wrap gap-2'>
        <Button type='button' variant='outline' size='sm' onClick={copyId}>
          <Icon name='copy' className='size-3.5' />
          Copy ID
        </Button>
        <Button type='button' variant='outline' size='sm' onClick={onDuplicate}>
          <Icon name='plus' className='size-3.5' />
          Duplicate
        </Button>
        <Button
          type='button'
          variant='outline'
          size='sm'
          className='text-destructive hover:text-destructive ml-auto'
          onClick={onDelete}
        >
          <Icon name='trash' className='size-3.5' />
          Delete
        </Button>
      </div>
    </div>
  )
}

const PRODUCT_COLORS = [
  'bg-green-600 dark:bg-green-400',
  'bg-green-600/70 dark:bg-green-400/70',
  'bg-green-600/45 dark:bg-green-400/45',
  'bg-green-600/25 dark:bg-green-400/25'
]

const ProductMix = ({ account }: { account: Account }) => {
  const [activeIndex, setActiveIndex] = useState(0)
  const products = account.departments
  const active = products[activeIndex] ?? products[0]

  if (!active) {
    return (
      <p className='text-muted-foreground rounded-xl border px-4 py-6 text-center text-sm'>
        No product data for this account.
      </p>
    )
  }

  const activeRevenue = (account.netSales * active.share) / 100

  return (
    <section className='flex flex-col gap-4 rounded-xl border p-4' aria-label='Product mix'>
      <div>
        <h3 className='text-sm font-semibold'>Product mix</h3>
        <p className='text-muted-foreground text-xs'>Hover or pick a product to see its performance</p>
      </div>
      <div className='flex h-3 gap-0.5 overflow-hidden rounded-full' role='group' aria-label='Revenue share by product'>
        {products.map((product, index) => (
          <button
            key={product.name}
            type='button'
            aria-label={`${product.name}, ${product.share}% of revenue`}
            aria-pressed={index === activeIndex}
            onClick={() => setActiveIndex(index)}
            onMouseEnter={() => setActiveIndex(index)}
            onFocus={() => setActiveIndex(index)}
            className={cn(
              'focus-visible:ring-ring/50 basis-0 transition-opacity outline-none focus-visible:ring-[3px]',
              PRODUCT_COLORS[index % PRODUCT_COLORS.length],
              index !== activeIndex && 'opacity-35'
            )}
            style={{ flexGrow: product.share }}
          />
        ))}
      </div>
      <div className='bg-muted/50 flex flex-col gap-3 rounded-lg p-3'>
        <div className='flex items-center justify-between gap-2'>
          <span className='flex items-center gap-2 text-sm font-medium'>
            <span className={cn('size-2.5 rounded-full', PRODUCT_COLORS[activeIndex % PRODUCT_COLORS.length])} />
            {active.name}
          </span>
          <span className='text-lg font-semibold tabular-nums'>{formatMoney(activeRevenue)}</span>
        </div>
        <dl className='grid grid-cols-3 gap-2 text-xs'>
          <div className='flex flex-col'>
            <dt className='text-muted-foreground'>Share</dt>
            <dd className='m-0 font-medium tabular-nums'>{active.share}%</dd>
          </div>
          <div className='flex flex-col'>
            <dt className='text-muted-foreground'>Growth</dt>
            <dd className={cn('m-0 font-medium tabular-nums', trendClass(active.yoy))}>
              {formatPercent(active.yoy, true)}
            </dd>
          </div>
          <div className='flex flex-col'>
            <dt className='text-muted-foreground'>Margin</dt>
            <dd className='m-0 font-medium tabular-nums'>{formatPercent(active.margin)}</dd>
          </div>
        </dl>
      </div>
      <ul className='flex flex-col'>
        {products.map((product, index) => (
          <li key={product.name}>
            <button
              type='button'
              onClick={() => setActiveIndex(index)}
              aria-pressed={index === activeIndex}
              className={cn(
                'hover:bg-muted/60 focus-visible:ring-ring/50 flex w-full items-center gap-3 rounded-md px-2 py-2 text-left text-sm outline-none focus-visible:ring-[3px]',
                index === activeIndex && 'bg-muted/60'
              )}
            >
              <span className={cn('size-2.5 shrink-0 rounded-full', PRODUCT_COLORS[index % PRODUCT_COLORS.length])} />
              <span className='flex-1 truncate'>{product.name}</span>
              <span className='text-muted-foreground text-xs tabular-nums'>{product.share}%</span>
              <span className={cn('w-14 text-right text-xs tabular-nums', trendClass(product.yoy))}>
                {formatPercent(product.yoy, true)}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

const EditAccountSheet = ({
  account,
  open,
  position,
  total,
  otherNames,
  onOpenChange,
  onNavigate,
  onSave,
  onDuplicate,
  onDelete
}: {
  account: Account | undefined
  open: boolean
  position: number
  total: number
  otherNames: string[]
  onOpenChange: (open: boolean) => void
  onNavigate: (direction: -1 | 1) => void
  onSave: (account: Account) => void
  onDuplicate: (id: string) => void
  onDelete: (id: string) => void
}) => (
  <Sheet open={open} onOpenChange={onOpenChange}>
    <SheetContent className='flex w-full flex-col gap-0 p-0 sm:max-w-xl!'>
      {account && (
        <EditAccountForm
          key={account.id}
          account={account}
          position={position}
          total={total}
          otherNames={otherNames}
          onCancel={() => onOpenChange(false)}
          onNavigate={onNavigate}
          onSave={onSave}
          onDuplicate={onDuplicate}
          onDelete={onDelete}
        />
      )}
    </SheetContent>
  </Sheet>
)

const SHEET_TABS = [
  { value: 'overview', label: 'Overview' },
  { value: 'financials', label: 'Financials' },
  { value: 'edit', label: 'Edit details' }
]

const EditAccountForm = ({
  account,
  position,
  total,
  otherNames,
  onCancel,
  onNavigate,
  onSave,
  onDuplicate,
  onDelete
}: {
  account: Account
  position: number
  total: number
  otherNames: string[]
  onCancel: () => void
  onNavigate: (direction: -1 | 1) => void
  onSave: (account: Account) => void
  onDuplicate: (id: string) => void
  onDelete: (id: string) => void
}) => {
  const { values, setValues, errors, setErrors, saving, setSaving, setField } = useAccountForm(toFormValues(account))
  const [tab, setTab] = useState('overview')

  const original = useMemo(() => toFormValues(account), [account])
  const dirty = (Object.keys(original) as FormKey[]).some(key => original[key] !== values[key])
  const canGoPrevious = !dirty && !saving && position > 1
  const canGoNext = !dirty && !saving && position > 0 && position < total

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()

    const nextErrors = validateValues(values, otherNames)
    const errorCount = Object.keys(nextErrors).length

    if (errorCount > 0) {
      setErrors(nextErrors)
      setTab('edit')
      toast.error(`Fix ${errorCount} field${errorCount > 1 ? 's' : ''} before saving`)

      return
    }

    setSaving(true)
    await wait(600)

    const saved = fromFormValues(values, account)

    onSave(saved)
    setValues(toFormValues(saved))
    setSaving(false)
  }

  return (
    <form onSubmit={handleSubmit} noValidate className='flex min-h-0 flex-1 flex-col'>
      <SheetHeader className='relative gap-4 overflow-hidden border-b p-4 pr-12'>
        <div className='relative flex items-center justify-between gap-2'>
          <span className='text-muted-foreground font-mono text-xs'>{account.code}</span>
          <Pagination className='mx-0 w-auto'>
            <PaginationContent>
              <PaginationItem>
                <PaginationLink
                  href='#'
                  aria-label='Go to previous account'
                  aria-disabled={!canGoPrevious}
                  tabIndex={canGoPrevious ? undefined : -1}
                  size='icon'
                  className={cn(!canGoPrevious && 'pointer-events-none opacity-50')}
                  onClick={event => {
                    event.preventDefault()
                    if (canGoPrevious) onNavigate(-1)
                  }}
                >
                  <Icon name='chevronLeft' className='size-4' />
                </PaginationLink>
              </PaginationItem>
              <PaginationItem>
                <p className='text-muted-foreground text-sm' aria-live='polite'>
                  Page <span className='text-foreground'>{position > 0 ? position : '–'}</span> of{' '}
                  <span className='text-foreground'>{total}</span>
                </p>
              </PaginationItem>
              <PaginationItem>
                <PaginationLink
                  href='#'
                  aria-label='Go to next account'
                  aria-disabled={!canGoNext}
                  tabIndex={canGoNext ? undefined : -1}
                  size='icon'
                  className={cn(!canGoNext && 'pointer-events-none opacity-50')}
                  onClick={event => {
                    event.preventDefault()
                    if (canGoNext) onNavigate(1)
                  }}
                >
                  <Icon name='chevronRight' className='size-4' />
                </PaginationLink>
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
        <div className='relative flex items-center gap-4'>
          <CompanyLogo
            src={account.logo}
            darkSrc={account.darkLogo}
            name={account.name}
            className='size-14 rounded-xl'
          />
          <div className='flex min-w-0 flex-col gap-1.5'>
            <SheetTitle className='truncate text-xl'>{account.name}</SheetTitle>
            <SheetDescription className='flex flex-wrap items-center gap-1.5'>
              <Badge className={cn('h-auto rounded-sm px-1.5', STATUS_STYLES[account.status])}>{account.status}</Badge>
              <Badge variant='outline' className='h-auto rounded-sm px-1.5'>
                {account.format}
              </Badge>
              <span>
                {account.sector} · {account.area}
              </span>
            </SheetDescription>
          </div>
        </div>
      </SheetHeader>
      <Tabs value={tab} onValueChange={value => setTab(String(value))} className='min-h-0 flex-1 gap-0'>
        <TabsList variant='line' className='h-auto w-full justify-start rounded-none border-b p-0 px-2'>
          {SHEET_TABS.map(item => (
            <TabsTrigger
              key={item.value}
              value={item.value}
              className='flex-none border-0 px-3 py-2.5 group-data-horizontal/tabs:after:-bottom-[0.5px]'
            >
              {item.label}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value='overview' className={cn('min-h-0 flex-1 overflow-y-auto p-4', THIN_SCROLLBAR)}>
          <AccountOverview
            account={account}
            onDuplicate={() => onDuplicate(account.id)}
            onDelete={() => onDelete(account.id)}
          />
        </TabsContent>
        <TabsContent
          value='financials'
          className={cn('flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4', THIN_SCROLLBAR)}
        >
          <ProductMix account={account} />
          <PnlSummary values={values} />
        </TabsContent>
        <TabsContent value='edit' className={cn('min-h-0 flex-1 overflow-y-auto p-4', THIN_SCROLLBAR)}>
          <AccountFormFields values={values} errors={errors} disabled={saving} lockCode onChange={setField} />
        </TabsContent>
      </Tabs>
      <div className='flex items-center justify-end gap-2 border-t p-4'>
        {dirty && <span className='text-muted-foreground mr-auto text-xs'>Unsaved changes</span>}
        <Button type='button' variant='outline' onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <Button type='submit' disabled={saving || !dirty}>
          {saving && <Spinner className='size-4' />}
          {saving ? 'Saving...' : 'Save changes'}
        </Button>
      </div>
    </form>
  )
}

const NewAccountDialog = ({
  open,
  otherNames,
  onOpenChange,
  onCreate
}: {
  open: boolean
  otherNames: string[]
  onOpenChange: (open: boolean) => void
  onCreate: (account: Account) => void
}) => (
  <Sheet open={open} onOpenChange={onOpenChange}>
    <SheetContent className='flex w-full flex-col gap-0 p-0 sm:max-w-xl!'>
      {open && <NewAccountForm otherNames={otherNames} onCancel={() => onOpenChange(false)} onCreate={onCreate} />}
    </SheetContent>
  </Sheet>
)

const NewAccountForm = ({
  otherNames,
  onCancel,
  onCreate
}: {
  otherNames: string[]
  onCancel: () => void
  onCreate: (account: Account) => void
}) => {
  const { values, errors, setErrors, saving, setSaving, setField } = useAccountForm(createBlankValues)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()

    const nextErrors = validateValues(values, otherNames)
    const errorCount = Object.keys(nextErrors).length

    if (errorCount > 0) {
      setErrors(nextErrors)
      toast.error(`Fix ${errorCount} field${errorCount > 1 ? 's' : ''} before saving`)

      return
    }

    setSaving(true)
    await wait(600)
    onCreate(fromFormValues(values))
    setSaving(false)
  }

  return (
    <form onSubmit={handleSubmit} noValidate className='flex min-h-0 flex-1 flex-col'>
      <SheetHeader className='border-b p-4'>
        <SheetTitle>New account</SheetTitle>
        <SheetDescription>
          Add an account to the portfolio. It appears in the table and in sectoral stats.
        </SheetDescription>
      </SheetHeader>
      <div className={cn('min-h-0 flex-1 overflow-y-auto p-4', THIN_SCROLLBAR)}>
        <AccountFormFields values={values} errors={errors} disabled={saving} lockCode={false} onChange={setField} />
      </div>
      <div className='flex items-center justify-end gap-2 border-t p-4'>
        <Button type='button' variant='outline' onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <Button type='submit' disabled={saving}>
          {saving && <Spinner className='size-4' />}
          {saving ? 'Creating...' : 'Create account'}
        </Button>
      </div>
    </form>
  )
}

type ColumnGroup = { id: string; label: string; icon: keyof typeof ICONS; columns: DataColumnKey[] }

const GROUP_ICONS: Record<string, keyof typeof ICONS> = {
  'group-sales': 'trendUp',
  'group-profitability': 'fileSpreadsheet',
  'group-details': 'account'
}

const COLUMN_GROUPS: ColumnGroup[] = COLUMN_TREE.map(node => ({
  id: node.id,
  label: node.label ?? node.id,
  icon: GROUP_ICONS[node.id] ?? 'columns',
  columns: collectLeaves(node)
}))

const ColumnCheckbox = ({
  id,
  checked,
  groupLabel,
  onToggle
}: {
  id: DataColumnKey
  checked: boolean
  groupLabel?: string
  onToggle: () => void
}) => {
  const inputId = useId()

  return (
    <label
      htmlFor={inputId}
      className='hover:bg-accent flex min-h-9 cursor-pointer items-center gap-2.5 rounded-md px-2 text-sm transition-colors'
    >
      <span className='flex-1 truncate'>{COLUMN_META[id].label}</span>
      {groupLabel && <span className='text-muted-foreground text-xs'>{groupLabel}</span>}
      <Checkbox id={inputId} checked={checked} onCheckedChange={() => onToggle()} />
    </label>
  )
}

const ColumnsMenu = ({
  visibility,
  onToggleColumns,
  onReset
}: {
  visibility: VisibilityState
  onToggleColumns: (ids: DataColumnKey[], visible: boolean) => void
  onReset: () => void
}) => {
  const [activeGroup, setActiveGroup] = useState<string | null>(null)
  const [query, setQuery] = useState('')

  const normalizedQuery = query.trim().toLowerCase()
  const isVisible = (id: DataColumnKey) => visibility[id] !== false
  const visibleCount = ALL_DATA_COLUMNS.filter(isVisible).length
  const group = COLUMN_GROUPS.find(item => item.id === activeGroup)

  const searchResults = ALL_DATA_COLUMNS.filter(id => COLUMN_META[id].label.toLowerCase().includes(normalizedQuery))

  const groupLabelOf = (id: DataColumnKey) => COLUMN_GROUPS.find(item => item.columns.includes(id))?.label

  return (
    <Popover
      onOpenChange={open => {
        if (!open) {
          setActiveGroup(null)
          setQuery('')
        }
      }}
    >
      <Tooltip>
        <TooltipTrigger asChild>
          <PopoverTrigger asChild>
            <ToggleGroupItem value='columns' aria-label='Choose columns'>
              <Icon name='columns' className='size-4' />
            </ToggleGroupItem>
          </PopoverTrigger>
        </TooltipTrigger>
        <TooltipContent>Columns</TooltipContent>
      </Tooltip>
      <PopoverContent collisionPadding={16} align='start' className='w-72 gap-0 p-0 max-sm:w-65'>
        <div className='border-b p-2'>
          {group && !normalizedQuery ? (
            <div className='flex items-center gap-1'>
              <Button
                type='button'
                variant='ghost'
                size='icon-sm'
                aria-label='Back to groups'
                onClick={() => setActiveGroup(null)}
              >
                <Icon name='chevronLeft' className='size-4' />
              </Button>
              <span className='text-sm font-medium'>{group.label}</span>
            </div>
          ) : (
            <InputGroup>
              <InputGroupAddon align='inline-start'>
                <Icon name='search' className='text-muted-foreground size-4' />
              </InputGroupAddon>
              <InputGroupInput
                value={query}
                onChange={event => setQuery(event.target.value)}
                placeholder='Search columns'
                aria-label='Search columns'
              />
            </InputGroup>
          )}
        </div>
        <div className='max-h-72 overflow-y-auto p-1'>
          {normalizedQuery ? (
            searchResults.length > 0 ? (
              searchResults.map(id => (
                <ColumnCheckbox
                  key={id}
                  id={id}
                  groupLabel={groupLabelOf(id)}
                  checked={isVisible(id)}
                  onToggle={() => onToggleColumns([id], !isVisible(id))}
                />
              ))
            ) : (
              <p className='text-muted-foreground px-2 py-6 text-center text-sm'>No columns found.</p>
            )
          ) : group ? (
            group.columns.map(id => (
              <ColumnCheckbox
                key={id}
                id={id}
                checked={isVisible(id)}
                onToggle={() => onToggleColumns([id], !isVisible(id))}
              />
            ))
          ) : (
            COLUMN_GROUPS.map(item => (
              <button
                key={item.id}
                type='button'
                onClick={() => setActiveGroup(item.id)}
                className='hover:bg-accent flex min-h-9 w-full items-center gap-2.5 rounded-md px-2 text-sm transition-colors'
              >
                <Icon name={item.icon} className='text-muted-foreground size-4 shrink-0' />
                <span className='flex-1 text-left'>{item.label}</span>
                <span className='text-muted-foreground text-xs tabular-nums'>
                  {item.columns.filter(isVisible).length}/{item.columns.length}
                </span>
                <Icon name='chevronRight' className='text-muted-foreground size-4' />
              </button>
            ))
          )}
        </div>
        <div className='flex items-center justify-between border-t px-3 py-2'>
          <span className='text-muted-foreground text-xs tabular-nums'>{visibleCount} columns shown</span>
          <Button type='button' variant='ghost' size='sm' onClick={onReset}>
            <Icon name='refresh' className='size-3.5' />
            Reset
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}

const SettingRow = ({
  id,
  label,
  checked,
  onChange,
  description
}: {
  id: string
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
  description?: string
}) => (
  <div className='flex items-center justify-between gap-3'>
    <div className='flex min-w-0 flex-col'>
      <Label htmlFor={id} className='font-normal'>
        {label}
      </Label>
      {description && <span className='text-muted-foreground text-xs'>{description}</span>}
    </div>
    <Switch id={id} checked={checked} onCheckedChange={onChange} />
  </div>
)

const SettingsMenu = ({
  density,
  onDensityChange,
  columnLines,
  onColumnLinesChange,
  rowStripes,
  onRowStripesChange,
  resizable,
  onResizableChange,
  viewOptions,
  onViewOptionChange,
  viewMode,
  onViewModeChange,
  onReset
}: {
  density: Density
  onDensityChange: (density: Density) => void
  columnLines: boolean
  onColumnLinesChange: (value: boolean) => void
  rowStripes: boolean
  onRowStripesChange: (value: boolean) => void
  resizable: boolean
  onResizableChange: (value: boolean) => void
  viewOptions: ViewOptions
  onViewOptionChange: (key: keyof ViewOptions, value: boolean) => void
  viewMode: ViewMode
  onViewModeChange: (mode: ViewMode) => void
  onReset: () => void
}) => {
  const baseId = useId()
  const [viewOpen, setViewOpen] = useState(true)

  return (
    <Popover>
      <Tooltip>
        <TooltipTrigger asChild>
          <PopoverTrigger asChild>
            <ToggleGroupItem value='settings' aria-label='Table settings'>
              <Icon name='settings' className='size-4' />
            </ToggleGroupItem>
          </PopoverTrigger>
        </TooltipTrigger>
        <TooltipContent>Table settings</TooltipContent>
      </Tooltip>
      <PopoverContent collisionPadding={16} align='end' className='w-72 gap-0 p-0'>
        <div className='flex items-center justify-between border-b px-3 py-2'>
          <p className='text-sm font-medium'>Table settings</p>
          <Button type='button' variant='ghost' size='sm' onClick={onReset}>
            Reset
          </Button>
        </div>
        <div className='flex flex-col gap-4 p-3'>
          <div className='flex flex-col gap-2'>
            <p className='text-sm font-medium' id={`${baseId}-view`}>
              View
            </p>
            <div
              role='radiogroup'
              aria-labelledby={`${baseId}-view`}
              className='bg-muted grid grid-cols-2 gap-1 rounded-lg p-1'
            >
              {VIEW_MODES.map(option => (
                <button
                  key={option.value}
                  type='button'
                  role='radio'
                  aria-checked={viewMode === option.value}
                  onClick={() => onViewModeChange(option.value)}
                  className={cn(
                    'focus-visible:ring-ring/50 rounded-md px-2 py-1 text-xs font-medium outline-none focus-visible:ring-[3px]',
                    viewMode === option.value
                      ? 'bg-background shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <p className='text-muted-foreground text-xs'>
              {viewMode === 'flat' ? 'One row per account.' : 'Sectors group accounts, which expand into products.'}
            </p>
          </div>
          <div className='flex flex-col gap-2'>
            <p className='text-sm font-medium' id={`${baseId}-density`}>
              Density
            </p>
            <div
              role='radiogroup'
              aria-labelledby={`${baseId}-density`}
              className='bg-muted grid grid-cols-3 gap-1 rounded-lg p-1'
            >
              {DENSITY_OPTIONS.map(option => (
                <button
                  key={option.value}
                  type='button'
                  role='radio'
                  aria-checked={density === option.value}
                  onClick={() => onDensityChange(option.value)}
                  className={cn(
                    'focus-visible:ring-ring/50 rounded-md px-2 py-1 text-xs font-medium outline-none focus-visible:ring-[3px]',
                    density === option.value ? 'bg-background shadow-sm' : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
          <SettingRow
            id={`${baseId}-lines`}
            label='Column lines'
            checked={columnLines}
            onChange={onColumnLinesChange}
          />
          <SettingRow id={`${baseId}-stripes`} label='Row stripes' checked={rowStripes} onChange={onRowStripesChange} />
          <SettingRow
            id={`${baseId}-resize`}
            label='Resizable columns'
            description='Drag header edges to resize'
            checked={resizable}
            onChange={onResizableChange}
          />
          <div className='flex flex-col gap-3 border-t pt-3'>
            <button
              type='button'
              aria-expanded={viewOpen}
              onClick={() => setViewOpen(prev => !prev)}
              className='focus-visible:ring-ring/50 flex items-center justify-between rounded-md text-left text-sm font-medium outline-none focus-visible:ring-[3px]'
            >
              View options
              <Icon name={viewOpen ? 'chevronUp' : 'chevronDown'} className='text-muted-foreground size-4' />
            </button>
            {viewOpen &&
              VIEW_OPTION_LABELS.map(option => (
                <SettingRow
                  key={option.key}
                  id={`${baseId}-${option.key}`}
                  label={option.label}
                  checked={viewOptions[option.key]}
                  onChange={value => onViewOptionChange(option.key, value)}
                />
              ))}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

const FilterCell = ({
  columnId,
  filters,
  onChange
}: {
  columnId: string
  filters: InlineFilters
  onChange: (key: keyof InlineFilters, value: string) => void
}) => {
  const selectClass = 'h-7 w-full gap-1 border-transparent bg-transparent px-2 text-xs shadow-none'

  const selectFor = (key: 'format' | 'status' | 'sales' | 'plan' | 'yoy' | 'profit', label: string) => (
    <SimpleSelect
      value={filters[key]}
      onChange={value => onChange(key, value)}
      options={FILTER_OPTIONS[key]}
      ariaLabel={`Filter by ${label}`}
      className={cn(selectClass, filters[key] === 'all' && 'text-muted-foreground')}
    />
  )

  const textFor = (key: 'name' | 'manager', label: string, placeholder: string) => (
    <div className='relative'>
      <Icon
        name='search'
        className='text-muted-foreground pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2'
      />
      <Input
        value={filters[key]}
        onChange={event => onChange(key, event.target.value)}
        placeholder={placeholder}
        aria-label={`Filter by ${label}`}
        className='h-7 border-transparent bg-transparent pl-7 text-xs shadow-none'
      />
    </div>
  )

  if (columnId === 'account') return textFor('name', 'account name', 'Filter names...')
  if (columnId === 'manager') return textFor('manager', 'manager', 'Filter site leads...')
  if (columnId === 'format') return selectFor('format', 'format')
  if (columnId === 'status') return selectFor('status', 'status')
  if (columnId === 'netSales') return selectFor('sales', 'revenue')
  if (columnId === 'plan') return selectFor('plan', 'plan attainment')
  if (columnId === 'yoy') return selectFor('yoy', 'year-over-year growth')
  if (columnId === 'profit') return selectFor('profit', 'contribution')

  return null
}

const SortHeader = ({
  title,
  sorted,
  numeric,
  onToggle
}: {
  title: string
  sorted: false | 'asc' | 'desc'
  numeric: boolean
  onToggle: ((event: unknown) => void) | undefined
}) => (
  <button
    type='button'
    onClick={onToggle}
    className={cn(
      'hover:text-foreground focus-visible:ring-ring/50 flex w-full min-w-0 items-center gap-1.5 rounded-sm text-left outline-none focus-visible:ring-[3px]',
      numeric && 'justify-end text-right',
      sorted && 'text-foreground'
    )}
  >
    <span className='truncate text-xs font-semibold tracking-wide uppercase'>{title}</span>
    <Icon
      name={sorted === 'asc' ? 'arrowUp' : sorted === 'desc' ? 'arrowDown' : 'arrowUpDown'}
      className={cn('size-3.5 shrink-0', !sorted && 'opacity-50')}
    />
  </button>
)

const AccountCell = ({
  account,
  showLogos,
  tree
}: {
  account: Account
  showLogos: boolean
  tree?: { open: boolean; onToggle: () => void }
}) => (
  <div className={cn('flex min-w-0 items-center gap-2.5', tree && 'pl-5')}>
    {tree && (
      <Button
        type='button'
        variant='ghost'
        size='icon-sm'
        className='-ml-1 size-6 shrink-0'
        aria-expanded={tree.open}
        aria-label={`${tree.open ? 'Collapse' : 'Expand'} ${account.name} products`}
        onClick={event => {
          event.stopPropagation()
          tree.onToggle()
        }}
      >
        <Icon name={tree.open ? 'chevronDown' : 'chevronRight'} className='size-4' />
      </Button>
    )}
    {showLogos && <CompanyLogo src={account.logo} darkSrc={account.darkLogo} name={account.name} className='size-8' />}
    <div className='flex min-w-0 flex-col'>
      <span className='text-card-foreground truncate text-sm font-medium'>{account.name}</span>
      <span className='text-muted-foreground truncate text-xs'>
        {account.sector} • {account.format}
      </span>
    </div>
  </div>
)

const RankPill = ({ value }: { value: number }) => (
  <Badge
    variant='outline'
    className='h-auto min-w-6 justify-center rounded-full px-1.5 text-xs font-normal tabular-nums'
  >
    {value}
  </Badge>
)

const NetSalesCell = ({
  netSales,
  planPct,
  showBar
}: {
  netSales: number
  planPct: number | undefined
  showBar: boolean
}) => (
  <div className='flex flex-col gap-1'>
    <div className='flex items-baseline justify-between gap-2'>
      <span className='text-muted-foreground text-xs whitespace-nowrap tabular-nums'>
        <span className={cn('text-sm font-medium', planTextClass(planPct))}>
          {isFiniteNumber(planPct) ? `${Math.round(planPct)}%` : '—'}
        </span>{' '}
        of plan
      </span>
      <span className='text-sm font-semibold tabular-nums'>{formatMoney(netSales)}</span>
    </div>
    {showBar && <ProgressBar value={planPct} className={planBarColor(planPct)} />}
  </div>
)

const YoyCell = ({ account, yoy }: { account: Account; yoy: number | undefined }) => (
  <div className='flex items-center justify-end gap-2'>
    <Sparkline values={getTrend(account)} positive={!isFiniteNumber(yoy) || yoy >= 0} width={64} height={26} />
    <div className='flex flex-col items-end'>
      <span className={cn('text-sm font-medium tabular-nums', trendClass(yoy))}>{formatPercent(yoy, true)}</span>
      <span className='text-muted-foreground text-xs tabular-nums'>FY25 {formatMoney(account.priorYear)}</span>
    </div>
  </div>
)

const ProfitDeltaCell = ({ delta, pct }: { delta: number; pct: number | undefined }) => {
  if (!isFiniteNumber(pct)) {
    return (
      <div className='grid grid-cols-2 items-center'>
        <span className='text-muted-foreground pr-3 text-right text-xs'>—</span>
        <span className='text-muted-foreground pl-3 text-xs tabular-nums'>{formatMoney(delta, true)}</span>
      </div>
    )
  }

  const positive = pct >= 0
  const mild = !positive && pct > -20
  const barWidth = clamp(Math.abs(pct) * 0.8, 6, 44)

  const bar = mild ? (
    <span className='size-1.5 shrink-0 rounded-full bg-amber-400' />
  ) : (
    <span
      className={cn('h-1.5 shrink-0 rounded-full', positive ? 'bg-green-600 dark:bg-green-400' : 'bg-destructive')}
      style={{ width: barWidth }}
    />
  )

  if (positive) {
    return (
      <div className='grid grid-cols-2 items-center'>
        <span className='text-muted-foreground pr-3 text-right text-xs tabular-nums'>{formatMoney(delta, true)}</span>
        <span className='flex items-center gap-1.5 pl-3 text-xs tabular-nums'>
          {bar}
          {formatPercent(pct, true, 0)}
        </span>
      </div>
    )
  }

  return (
    <div className='grid grid-cols-2 items-center'>
      <span
        className={cn(
          'flex items-center justify-end gap-1.5 pr-3 text-xs tabular-nums',
          mild ? 'text-amber-700 dark:text-amber-400' : 'text-destructive'
        )}
      >
        {formatPercent(pct, true, 0)}
        {bar}
      </span>
      <span className='text-muted-foreground pl-3 text-xs tabular-nums'>{formatMoney(delta, true)}</span>
    </div>
  )
}

const MarginPill = ({ margin }: { margin: number | undefined }) => (
  <Badge
    variant='outline'
    className={cn(
      'h-auto rounded-md px-1.5 text-xs font-normal tabular-nums',
      isFiniteNumber(margin) && margin < 0 && 'border-destructive/30 bg-destructive/10 text-destructive'
    )}
  >
    {formatPercent(margin)}
  </Badge>
)

const COST_SEGMENTS = [
  { key: 'cogs', label: 'Delivery cost', className: 'bg-muted-foreground/20' },
  { key: 'labor', label: 'Engineering', className: 'bg-muted-foreground/30' },
  { key: 'occupancy', label: 'Infrastructure', className: 'bg-muted-foreground/40' },
  { key: 'otherOpex', label: 'Other opex', className: 'bg-muted-foreground/50' }
] as const

const CostBar = ({ snapshot, className }: { snapshot: FinancialSnapshot; className?: string }) => {
  const { profit } = getMetrics(snapshot)
  const costs = COST_SEGMENTS.map(segment => snapshot[segment.key])

  const total = Math.max(
    snapshot.netSales,
    costs.reduce((sum, cost) => sum + cost, 0)
  )

  return (
    <div
      role='img'
      aria-label={`Contribution ${formatMoney(profit)} from ${formatMoney(snapshot.netSales)} revenue`}
      className={cn('flex h-2 w-full gap-px overflow-hidden rounded-full', className)}
    >
      {COST_SEGMENTS.map((segment, index) => (
        <span
          key={segment.key}
          className={cn('basis-0', profit < 0 ? 'bg-destructive/40' : segment.className)}
          style={{ flexGrow: total > 0 ? costs[index] / total : 0 }}
        />
      ))}
      {profit > 0 && (
        <span className='basis-0 bg-green-600 dark:bg-green-400' style={{ flexGrow: total > 0 ? profit / total : 0 }} />
      )}
    </div>
  )
}

const ContributionCell = ({ snapshot }: { snapshot: FinancialSnapshot }) => {
  const { profit } = getMetrics(snapshot)
  const costs = COST_SEGMENTS.reduce((sum, segment) => sum + snapshot[segment.key], 0)

  return (
    <div className='flex flex-col gap-1.5'>
      <div className='flex items-baseline justify-between gap-2'>
        <span className='text-muted-foreground text-xs whitespace-nowrap tabular-nums'>costs {formatMoney(costs)}</span>
        <span className={cn('text-sm font-semibold tabular-nums', profit < 0 && 'text-destructive')}>
          {formatMoney(profit)}
        </span>
      </div>
      <CostBar snapshot={snapshot} />
    </div>
  )
}

const createColumns = ({
  showLogos,
  showPlanBars,
  tree,
  onEdit,
  onDuplicate,
  onDelete
}: {
  showLogos: boolean
  showPlanBars: boolean
  tree?: { isOpen: (id: string) => boolean; onToggle: (id: string) => void }
  onEdit: (id: string) => void
  onDuplicate: (id: string) => void
  onDelete: (id: string) => void
}): ColumnDef<AccountRow>[] => {
  const dataColumn = (id: DataColumnKey, cell?: ColumnDef<AccountRow>['cell']): ColumnDef<AccountRow> => ({
    id,
    accessorFn: account => COLUMN_META[id].value(account),
    header: ({ column }) => (
      <SortHeader
        title={COLUMN_META[id].label}
        sorted={column.getIsSorted()}
        numeric={COLUMN_META[id].numeric}
        onToggle={column.getToggleSortingHandler()}
      />
    ),
    cell:
      cell ??
      (({ row }) => (
        <span className={cn('block truncate', COLUMN_META[id].numeric && 'text-right tabular-nums')}>
          {displayColumn(id, row.original)}
        </span>
      )),
    size: COLUMN_META[id].size,
    minSize: 80,
    sortUndefined: 'last'
  })

  return [
    {
      id: 'select',
      header: ({ table }) => (
        <SelectCheckbox
          checked={table.getIsAllPageRowsSelected()}
          indeterminate={table.getIsSomePageRowsSelected()}
          onChange={checked => table.toggleAllPageRowsSelected(checked)}
          ariaLabel='Select all rows on this page'
        />
      ),
      cell: ({ row }) => (
        <SelectCheckbox
          checked={row.getIsSelected()}
          indeterminate={false}
          onChange={checked => row.toggleSelected(checked)}
          ariaLabel={`Select ${row.original.name}`}
        />
      ),
      size: 48,
      enableHiding: false,
      enableSorting: false,
      enableResizing: false
    },
    dataColumn('salesRank', ({ row }) => (
      <div className='flex justify-end'>
        <RankPill value={row.original.salesRank} />
      </div>
    )),
    {
      id: 'account',
      accessorFn: account => account.name,
      header: ({ column }) => (
        <SortHeader
          title='Account'
          sorted={column.getIsSorted()}
          numeric={false}
          onToggle={column.getToggleSortingHandler()}
        />
      ),
      cell: ({ row }) => (
        <AccountCell
          account={row.original}
          showLogos={showLogos}
          tree={
            tree
              ? { open: tree.isOpen(`account:${row.id}`), onToggle: () => tree.onToggle(`account:${row.id}`) }
              : undefined
          }
        />
      ),
      size: 260,
      minSize: 180,
      enableHiding: false
    },
    dataColumn('netSales', ({ row }) => (
      <NetSalesCell
        netSales={row.original.netSales}
        planPct={getMetrics(row.original).planPct}
        showBar={showPlanBars}
      />
    )),
    dataColumn('plan'),
    dataColumn('yoy', ({ row }) => <YoyCell account={row.original} yoy={getMetrics(row.original).yoy} />),
    dataColumn('salesPerM2'),
    dataColumn('profit', ({ row }) => <ContributionCell snapshot={row.original} />),
    dataColumn('profitDelta', ({ row }) => {
      const metrics = getMetrics(row.original)

      return <ProfitDeltaCell delta={metrics.profitDelta} pct={metrics.profitPct} />
    }),
    dataColumn('margin', ({ row }) => (
      <div className='flex justify-end'>
        <MarginPill margin={getMetrics(row.original).margin} />
      </div>
    )),
    dataColumn('grossProfit'),
    dataColumn('cogs'),
    dataColumn('labor'),
    dataColumn('occupancy'),
    dataColumn('otherOpex'),
    dataColumn('sector', ({ row }) => <span className='text-muted-foreground'>{row.original.sector}</span>),
    dataColumn('format', ({ row }) => (
      <Badge variant='outline' className='h-auto rounded-sm px-1.5'>
        {row.original.format}
      </Badge>
    )),
    dataColumn('status', ({ row }) => (
      <Badge className={cn('h-auto rounded-sm px-1.5', STATUS_STYLES[row.original.status])}>
        {row.original.status}
      </Badge>
    )),
    dataColumn('manager', ({ row }) => (
      <div className='flex min-w-0 items-center gap-2'>
        <Avatar className='size-6 shrink-0'>
          {row.original.managerAvatar && <AvatarImage src={row.original.managerAvatar} alt={row.original.manager} />}
          <AvatarFallback className='text-[10px]'>{getInitials(row.original.manager)}</AvatarFallback>
        </Avatar>
        <span className='truncate'>{row.original.manager || '—'}</span>
      </div>
    )),
    dataColumn('opened', ({ row }) => (
      <span className='text-muted-foreground'>{displayColumn('opened', row.original)}</span>
    )),
    dataColumn('sellingArea'),
    {
      id: 'actions',
      header: () => <span className='sr-only'>Actions</span>,
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size='icon-sm' variant='ghost' aria-label={`Actions for ${row.original.name}`}>
              <Icon name='more' className='size-4' />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent collisionPadding={16} align='end' className='w-40'>
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={() => onEdit(row.original.id)}>
                <Icon name='pencil' className='size-4' />
                <span>Edit</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onDuplicate(row.original.id)}>
                <Icon name='copy' className='size-4' />
                <span>Duplicate</span>
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem variant='destructive' onClick={() => onDelete(row.original.id)}>
                <Icon name='trash' className='size-4' />
                <span>Delete</span>
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
      size: 56,
      enableHiding: false,
      enableSorting: false,
      enableResizing: false
    }
  ]
}

const TrendChange = ({ value }: { value: number | undefined }) => (
  <span className={cn('flex items-center gap-1 text-xs font-medium tabular-nums', trendClass(value))}>
    {isFiniteNumber(value) && <Icon name={value < 0 ? 'trendDown' : 'trendUp'} className='size-3.5' />}
    {formatPercent(value, true)}
  </span>
)

type Scope = 'all' | Sector

type ScopeTile = {
  key: string
  label: string
  scope: Scope
  selected: boolean
  logos: Account[]
  stats: ReturnType<typeof summarize>
  trend: number[]
}

const ScopeTiles = ({ tiles, onSelect }: { tiles: ScopeTile[]; onSelect: (scope: Scope) => void }) => {
  const baseId = useId()

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const keys = ['ArrowRight', 'ArrowLeft', 'Home', 'End']

    if (!keys.includes(event.key)) return

    event.preventDefault()

    const current = tiles.findIndex(tile => tile.selected)

    const next =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? tiles.length - 1
          : (current + (event.key === 'ArrowRight' ? 1 : -1) + tiles.length) % tiles.length

    onSelect(tiles[next].scope)
    document.getElementById(`${baseId}-${tiles[next].key}`)?.focus()
  }

  return (
    <div
      role='tablist'
      aria-label='Filter accounts by sector'
      onKeyDown={handleKeyDown}
      className='grid auto-cols-[minmax(15rem,1fr)] grid-flow-col gap-3 overflow-x-auto p-1 lg:grid-flow-row lg:grid-cols-4'
    >
      {tiles.map(tile => (
        <button
          key={tile.key}
          id={`${baseId}-${tile.key}`}
          type='button'
          role='tab'
          aria-selected={tile.selected}
          tabIndex={tile.selected ? 0 : -1}
          onClick={() => onSelect(tile.scope)}
          className={cn(
            'focus-visible:ring-ring/50 flex flex-col gap-3 overflow-hidden rounded-xl border p-3.5 text-left transition-colors outline-none focus-visible:ring-[3px]',
            tile.selected ? 'bg-muted border-border' : 'bg-background hover:bg-muted/50'
          )}
        >
          <span className='flex items-center justify-between gap-2'>
            <span className='flex min-w-0 items-center gap-2'>
              {tile.logos.length === 0 ? (
                <span className='bg-background flex size-6 items-center justify-center rounded-md border'>
                  <Icon name='account' className='size-3.5' />
                </span>
              ) : (
                <span className='flex -space-x-1.5'>
                  {tile.logos.map(logo => (
                    <CompanyLogo
                      key={logo.id}
                      src={logo.logo}
                      darkSrc={logo.darkLogo}
                      name={logo.name}
                      className='ring-background size-6 ring-2'
                    />
                  ))}
                </span>
              )}
              <span className='truncate text-sm font-medium'>{tile.label}</span>
            </span>
            <span className='text-muted-foreground shrink-0 text-xs tabular-nums'>
              {tile.stats.count} {tile.stats.count === 1 ? 'account' : 'accounts'}
            </span>
          </span>
          <span className='flex items-end justify-between gap-2'>
            <span className='flex flex-col'>
              <span className='text-2xl leading-none font-semibold tracking-tight tabular-nums'>
                {formatMoney(tile.stats.totals.netSales)}
              </span>
              <span className='mt-1.5'>
                <TrendChange value={tile.stats.metrics.yoy} />
              </span>
            </span>
            <Sparkline
              values={tile.trend}
              positive={!isFiniteNumber(tile.stats.metrics.yoy) || tile.stats.metrics.yoy >= 0}
              width={96}
              height={44}
            />
          </span>
          <span className='flex flex-col gap-1.5'>
            <span className='flex h-1.5 gap-0.5' role='presentation'>
              {tile.stats.count === 0 ? (
                <span className='bg-muted flex-1 rounded-full' />
              ) : (
                <>
                  {tile.stats.profitable > 0 && (
                    <span
                      className='rounded-full bg-green-600 dark:bg-green-400'
                      style={{ flexGrow: tile.stats.profitable }}
                    />
                  )}
                  {tile.stats.lossMaking > 0 && (
                    <span className='bg-destructive rounded-full' style={{ flexGrow: tile.stats.lossMaking }} />
                  )}
                </>
              )}
            </span>
            <span className='text-muted-foreground flex items-center justify-between gap-2 text-xs tabular-nums'>
              <span>{formatPercent(tile.stats.metrics.margin)} margin</span>
              <span>
                <span className={cn(tile.stats.lossMaking > 0 && 'text-destructive font-medium')}>
                  {tile.stats.lossMaking}
                </span>{' '}
                loss-making
              </span>
            </span>
          </span>
        </button>
      ))}
    </div>
  )
}

const escapeCsvValue = (value: string | number) => {
  const text = String(value)

  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

const escapeHtml = (value: string | number) =>
  String(value).replace(
    /[&<>"']/g,
    char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!
  )

const triggerDownload = (content: string, filename: string, type: string) => {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

const printHtml = (headers: string[], rows: (string | number)[][]) => {
  const iframe = document.createElement('iframe')

  const html = `<!doctype html>
<html>
  <head>
    <meta charset='utf-8' />
    <title>Enterprise accounts</title>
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
    <h1>Enterprise accounts</h1>
    <p>${rows.length} accounts</p>
    <table>
      <thead><tr>${headers.map(header => `<th>${escapeHtml(header)}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(row => `<tr>${row.map(value => `<td>${escapeHtml(value)}</td>`).join('')}</tr>`).join('')}</tbody>
    </table>
  </body>
</html>`

  iframe.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0'
  document.body.appendChild(iframe)

  iframe.onload = () => {
    iframe.contentWindow?.print()
    setTimeout(() => document.body.removeChild(iframe), 1000)
  }

  iframe.srcdoc = html
}

type TreeGroup = {
  sector: Sector
  rows: Row<AccountRow>[]
  stats: ReturnType<typeof summarize>
  trend: number[]
}

type QuickView = 'all' | 'belowPlan' | 'highGrowth' | 'lossMaking' | 'renewals'

const QUICK_VIEWS: { value: QuickView; label: string; match: (account: Account) => boolean }[] = [
  { value: 'all', label: 'All accounts', match: () => true },
  { value: 'belowPlan', label: 'Below plan', match: account => (getMetrics(account).planPct ?? 100) < 100 },
  { value: 'highGrowth', label: 'High growth', match: account => (getMetrics(account).yoy ?? 0) >= 10 },
  { value: 'lossMaking', label: 'Loss-making', match: account => getMetrics(account).profit < 0 },
  { value: 'renewals', label: 'Up for renewal', match: account => account.status === 'Renewal' }
]

const PAGE_SIZE_OPTIONS = [
  { label: '10', value: '10' },
  { label: '20', value: '20' },
  { label: '50', value: '50' }
]

const ALL_SCOPE: Scope = 'all'

const AccountDatatable = ({ data }: { data: Account[] }) => {
  const [rows, setRows] = useState(data)
  const [scope, setScope] = useState<Scope>(ALL_SCOPE)
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState<InlineFilters>(DEFAULT_FILTERS)
  const [sorting, setSorting] = useState<SortingState>([{ id: 'netSales', desc: true }])
  const searchRef = useRef<HTMLInputElement>(null)
  const [viewMode, setViewMode] = useState<ViewMode>('flat')
  const [treeState, setTreeState] = useState<Record<string, boolean>>({})
  const [quickView, setQuickView] = useState<QuickView>('all')
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(createDefaultVisibility)
  const [columnSizing, setColumnSizing] = useState<ColumnSizingState>({})
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 })

  const [density, setDensity] = useState<Density>('compact')
  const [columnLines, setColumnLines] = useState(true)
  const [rowStripes, setRowStripes] = useState(false)
  const [resizable, setResizable] = useState(true)
  const [viewOptions, setViewOptions] = useState<ViewOptions>(DEFAULT_VIEW_OPTIONS)

  const [editingId, setEditingId] = useState<string | null>(null)
  const [editOpen, setEditOpen] = useState(false)
  const [newOpen, setNewOpen] = useState(false)

  const goToFirstPage = () => setPagination(prev => ({ ...prev, pageIndex: 0 }))

  const updateFilter = (key: keyof InlineFilters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }))
    goToFirstPage()
  }

  const updateSearch = (value: string) => {
    setSearch(value)
    goToFirstPage()
  }

  const selectScope = (next: Scope) => {
    setScope(next)
    setRowSelection({})
    goToFirstPage()
  }

  const clearFilters = () => {
    setFilters(DEFAULT_FILTERS)
    setSearch('')
    setScope(ALL_SCOPE)
    setQuickView('all')
    setRowSelection({})
    goToFirstPage()
  }

  const toggleColumns = (ids: DataColumnKey[], visible: boolean) =>
    setColumnVisibility(prev => ({ ...prev, ...Object.fromEntries(ids.map(id => [id, visible])) }))

  const resetSettings = () => {
    setViewMode('flat')
    setDensity('compact')
    setColumnLines(true)
    setRowStripes(false)
    setResizable(true)
    setColumnSizing({})
    setViewOptions(DEFAULT_VIEW_OPTIONS)
  }

  const openEditor = (id: string) => {
    setEditingId(id)
    setEditOpen(true)
  }

  const saveAccount = (account: Account) => {
    setRows(prev => prev.map(item => (item.id === account.id ? account : item)))
    setEditOpen(false)
    toast.success(`${account.name} updated`)
  }

  const createAccount = (account: Account) => {
    setRows(prev => [account, ...prev])
    setNewOpen(false)
    goToFirstPage()

    const hiddenByScope = scope !== 'all' && account.sector !== scope

    toast.success(`${account.name} added to ${account.sector}`, {
      action: hiddenByScope ? { label: 'View', onClick: () => selectScope(account.sector) } : undefined
    })
  }

  const duplicateAccount = (id: string) => {
    const source = rows.find(item => item.id === id)

    if (!source) return

    const copy: Account = {
      ...source,
      id: `account-${Date.now().toString(36)}`,
      code: `chg_${Math.random().toString(36).slice(2, 8)}`,
      name: `${source.name.replace(/\s*\(copy\)$/, '')} (copy)`,
      status: 'Onboarding'
    }

    setRows(prev => {
      const index = prev.findIndex(item => item.id === id)

      return [...prev.slice(0, index + 1), copy, ...prev.slice(index + 1)]
    })
    toast.success(`${copy.name} created`)
  }

  const deleteAccount = (id: string) => {
    const index = rows.findIndex(item => item.id === id)
    const removed = rows[index]

    if (!removed) return

    setRows(prev => prev.filter(item => item.id !== id))
    setRowSelection(prev => Object.fromEntries(Object.entries(prev).filter(([key]) => key !== id)))
    if (editingId === id) setEditOpen(false)

    toast.success(`${removed.name} deleted`, {
      action: {
        label: 'Undo',
        onClick: () => setRows(prev => [...prev.slice(0, index), removed, ...prev.slice(index)])
      }
    })
  }

  const bulkSetStatus = (ids: string[], status: AccountStatus) => {
    const previous = rows
    const idSet = new Set(ids)

    setRows(prev => prev.map(account => (idSet.has(account.id) ? { ...account, status } : account)))
    toast.success(`${ids.length} ${ids.length === 1 ? 'account' : 'accounts'} set to ${status}`, {
      action: { label: 'Undo', onClick: () => setRows(previous) }
    })
  }

  const bulkDelete = (ids: string[]) => {
    const previous = rows
    const idSet = new Set(ids)

    setRows(prev => prev.filter(account => !idSet.has(account.id)))
    setRowSelection({})
    if (editingId && idSet.has(editingId)) setEditOpen(false)
    toast.success(`${ids.length} ${ids.length === 1 ? 'account' : 'accounts'} deleted`, {
      action: { label: 'Undo', onClick: () => setRows(previous) }
    })
  }

  const rankedRows = useMemo(() => withRanks(rows), [rows])

  const tiles = useMemo<ScopeTile[]>(() => {
    const logosOf = (accounts: Account[]) => [...accounts].sort((a, b) => b.netSales - a.netSales).slice(0, 3)

    return [
      {
        key: 'all',
        label: 'All Sectors',
        scope: ALL_SCOPE,
        selected: scope === 'all',
        logos: [],
        stats: summarize(rows),
        trend: sumTrends(rows)
      },
      ...SECTORS.map(sector => {
        const accounts = rows.filter(account => account.sector === sector)

        return {
          key: sector,
          label: sector,
          scope: sector,
          selected: scope === sector,
          logos: logosOf(accounts),
          stats: summarize(accounts),
          trend: sumTrends(accounts)
        }
      })
    ]
  }, [rows, scope])

  const filteredData = useMemo(
    () =>
      rankedRows.filter(
        account =>
          (scope === 'all' || account.sector === scope) &&
          QUICK_VIEWS.find(view => view.value === quickView)?.match(account) !== false &&
          matchesSearch(account, search) &&
          matchesFilters(account, filters)
      ),
    [rankedRows, scope, quickView, search, filters]
  )

  const quickViewCounts = useMemo(() => {
    const scoped = rows.filter(account => scope === 'all' || account.sector === scope)

    return Object.fromEntries(
      QUICK_VIEWS.map(view => [view.value, scoped.filter(account => view.match(account)).length])
    ) as Record<QuickView, number>
  }, [rows, scope])

  const isTreeOpen = (key: string) => treeState[key] ?? key.startsWith('sector:')

  const toggleTree = (key: string) =>
    setTreeState(prev => ({ ...prev, [key]: !(prev[key] ?? key.startsWith('sector:')) }))

  const setAllTree = (open: boolean) =>
    setTreeState(
      Object.fromEntries([
        ...SECTORS.map(sector => [`sector:${sector}`, open]),
        ...rows.map(account => [`account:${account.id}`, open])
      ])
    )

  const columns = createColumns({
    showLogos: viewOptions.showLogos,
    showPlanBars: viewOptions.showPlanBars,
    tree: viewMode === 'tree' ? { isOpen: isTreeOpen, onToggle: toggleTree } : undefined,
    onEdit: openEditor,
    onDuplicate: duplicateAccount,
    onDelete: deleteAccount
  })

  const table = useReactTable({
    data: filteredData,
    columns,
    getRowId: row => row.id,
    columnResizeMode: 'onChange',
    enableColumnResizing: resizable,
    autoResetPageIndex: false,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnSizingChange: setColumnSizing,
    onPaginationChange: setPagination,
    state: { sorting, rowSelection, columnVisibility, columnSizing, pagination }
  })

  const pageCount = table.getPageCount()

  useEffect(() => {
    if (pagination.pageIndex > 0 && pagination.pageIndex >= pageCount) {
      setPagination(prev => ({ ...prev, pageIndex: Math.max(pageCount - 1, 0) }))
    }
  }, [pageCount, pagination.pageIndex])

  const orderedRows = table.getPrePaginationRowModel().rows
  const pageRows = table.getRowModel().rows

  const treeGroups = useMemo<TreeGroup[]>(
    () =>
      SECTORS.map(sector => {
        const groupRows = orderedRows.filter(row => row.original.sector === sector)
        const groupAccounts = groupRows.map(row => row.original)

        return { sector, rows: groupRows, stats: summarize(groupAccounts), trend: sumTrends(groupAccounts) }
      })
        .filter(group => group.rows.length > 0)
        .sort((a, b) => b.stats.totals.netSales - a.stats.totals.netSales),
    [orderedRows]
  )

  const navigationRows = viewMode === 'tree' ? treeGroups.flatMap(group => group.rows) : orderedRows
  const visibleColumns = table.getVisibleLeafColumns()
  const activeFilterCount = countActiveFilters(filters)
  const hasActiveFilters = activeFilterCount > 0 || scope !== 'all' || quickView !== 'all' || search.trim() !== ''
  const selectedRows = table.getSelectedRowModel().rows
  const selectedCount = selectedRows.length
  const selectedAccounts = useMemo(() => selectedRows.map(row => row.original), [selectedRows])
  const selectedStats = useMemo(() => summarize(selectedAccounts), [selectedAccounts])
  const selectedTrend = useMemo(() => sumTrends(selectedAccounts), [selectedAccounts])
  const activeTile = tiles.find(tile => tile.selected)

  const selectedShare =
    activeTile && activeTile.stats.totals.netSales > 0
      ? (selectedStats.totals.netSales / activeTile.stats.totals.netSales) * 100
      : undefined

  const editingAccount = rows.find(item => item.id === editingId)
  const editingPosition = navigationRows.findIndex(row => row.id === editingId) + 1

  const otherNames = useMemo(
    () => rows.filter(item => item.id !== editingId).map(item => item.name.trim().toLowerCase()),
    [rows, editingId]
  )

  const allNames = useMemo(() => rows.map(item => item.name.trim().toLowerCase()), [rows])

  const navigateEditor = (direction: -1 | 1) => {
    const target = navigationRows[editingPosition - 1 + direction]

    if (target) setEditingId(target.id)
  }

  const copySelected = async () => {
    const lines = selectedRows.map(row => {
      const metrics = getMetrics(row.original)

      return [
        row.original.name,
        row.original.sector,
        formatMoney(row.original.netSales),
        formatMoney(metrics.profit),
        formatPercent(metrics.margin)
      ].join('\t')
    })

    try {
      await navigator.clipboard.writeText(
        [['Account', 'Sector', 'Revenue', 'Contribution', 'Margin'].join('\t'), ...lines].join('\n')
      )
      toast.success(`Copied ${lines.length} ${lines.length === 1 ? 'account' : 'accounts'} to clipboard`)
    } catch {
      toast.error('Clipboard is not available in this browser')
    }
  }

  const exportColumns = visibleColumns.map(column => column.id).filter((id): id is DataColumnKey => id in COLUMN_META)

  const exportData = (format: 'csv' | 'excel' | 'pdf') => {
    const exportRows = selectedCount > 0 ? selectedRows : orderedRows

    if (exportRows.length === 0) {
      toast.error('Nothing to export — no accounts match the current filters')

      return
    }

    const headers = ['Account', 'Account ID', 'Sector', ...exportColumns.map(id => COLUMN_META[id].label)]

    const body = exportRows.map(row => [
      row.original.name,
      row.original.code,
      row.original.sector,
      ...exportColumns.map(id => COLUMN_META[id].value(row.original) ?? '')
    ])

    if (format === 'pdf') {
      printHtml(headers, body)

      return
    }

    if (format === 'csv') {
      triggerDownload(
        [headers, ...body].map(line => line.map(escapeCsvValue).join(',')).join('\n'),
        'enterprise-accounts.csv',
        'text/csv;charset=utf-8;'
      )
    } else {
      triggerDownload(
        [headers, ...body].map(line => line.join('\t')).join('\n'),
        'enterprise-accounts.xls',
        'application/vnd.ms-excel'
      )
    }

    toast.success(`Exported ${body.length} accounts as ${format === 'csv' ? 'CSV' : 'Excel'}`)
  }

  const { pages, showLeftEllipsis, showRightEllipsis } = usePagination({
    currentPage: pagination.pageIndex + 1,
    totalPages: pageCount,
    paginationItemsToDisplay: 5
  })

  const totals = useMemo(
    () => summarize(selectedCount > 0 ? selectedAccounts : orderedRows.map(row => row.original)),
    [selectedCount, selectedAccounts, orderedRows]
  )

  const handleRowKeyDown = (event: KeyboardEvent<HTMLTableRowElement>, id: string) => {
    if (event.target !== event.currentTarget) return

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      openEditor(id)
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()

      const sibling =
        event.key === 'ArrowDown' ? event.currentTarget.nextElementSibling : event.currentTarget.previousElementSibling

      if (sibling instanceof HTMLElement) sibling.focus()
    } else if (event.key.toLowerCase() === 'x') {
      event.preventDefault()
      table.getRow(id).toggleSelected()
    }
  }

  const handleRootKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!(event.target instanceof HTMLElement) || !event.currentTarget.contains(event.target)) return

    const typing = event.target.closest('input, textarea, select, [contenteditable="true"]')

    if (event.key === '/' && !typing && !event.metaKey && !event.ctrlKey) {
      event.preventDefault()
      searchRef.current?.focus()
    }

    if (event.key === 'Escape' && !typing && selectedCount > 0) table.resetRowSelection()
  }

  const cellBorder = columnLines && 'border-r last:border-r-0'
  const sectorCount = new Set(rows.map(account => account.sector)).size

  const renderStatCell = (id: string, totals: ReturnType<typeof summarize>, trend?: number[]) => {
    if (id === 'netSales') {
      return <NetSalesCell netSales={totals.totals.netSales} planPct={totals.metrics.planPct} showBar />
    }

    if (id === 'yoy') {
      return (
        <div className='flex items-center justify-end gap-2'>
          {trend && (
            <Sparkline
              values={trend}
              positive={!isFiniteNumber(totals.metrics.yoy) || totals.metrics.yoy >= 0}
              width={64}
              height={26}
            />
          )}
          <TrendChange value={totals.metrics.yoy} />
        </div>
      )
    }

    if (id === 'profit') {
      return <ContributionCell snapshot={totals.totals} />
    }

    if (id === 'profitDelta') {
      return <ProfitDeltaCell delta={totals.metrics.profitDelta} pct={totals.metrics.profitPct} />
    }

    if (id === 'margin') {
      return (
        <span className='block text-right text-sm font-semibold tabular-nums'>
          {formatPercent(totals.metrics.margin)}
        </span>
      )
    }

    const numericTotals: Partial<Record<string, number | undefined>> = {
      plan: totals.totals.plan,
      salesPerM2: totals.metrics.salesPerM2,
      grossProfit: totals.metrics.grossProfit,
      cogs: totals.totals.cogs,
      labor: totals.totals.labor,
      occupancy: totals.totals.occupancy,
      otherOpex: totals.totals.otherOpex,
      sellingArea: totals.totals.sellingArea
    }

    if (id in numericTotals && id in COLUMN_META) {
      return (
        <span className='block text-right text-sm font-medium tabular-nums'>
          {formatByKind(COLUMN_META[id as DataColumnKey].kind, numericTotals[id])}
        </span>
      )
    }

    return null
  }

  const renderTotalCell = (id: string) => {
    if (id === 'account') {
      return (
        <span className='text-sm'>
          <span className='font-semibold'>{selectedCount > 0 ? 'Selected' : 'Total'}</span>{' '}
          <span className='text-muted-foreground'>{totals.count} accounts</span>
        </span>
      )
    }

    return renderStatCell(id, totals)
  }

  const renderGroupCell = (id: string, group: TreeGroup, open: boolean) => {
    if (id === 'select') {
      const selectedInGroup = group.rows.filter(row => row.getIsSelected()).length

      return (
        <SelectCheckbox
          checked={selectedInGroup === group.rows.length}
          indeterminate={selectedInGroup > 0 && selectedInGroup < group.rows.length}
          onChange={checked => group.rows.forEach(row => row.toggleSelected(checked))}
          ariaLabel={`Select all ${group.sector} accounts`}
        />
      )
    }

    if (id === 'account') {
      return (
        <div className='flex min-w-0 items-center gap-2'>
          <Icon name={open ? 'chevronDown' : 'chevronRight'} className='size-4 shrink-0' />
          <span className='truncate text-sm font-semibold'>{group.sector}</span>
          <span className='text-muted-foreground text-xs whitespace-nowrap'>
            {group.rows.length} {group.rows.length === 1 ? 'account' : 'accounts'}
          </span>
        </div>
      )
    }

    if (id === 'actions') return null

    return renderStatCell(id, group.stats, group.trend)
  }

  const renderProductCell = (id: string, account: Account, department: Department, index: number) => {
    const revenue = (account.netSales * department.share) / 100

    if (id === 'account') {
      return (
        <div className='flex min-w-0 items-center gap-2 pl-14'>
          <span className={cn('size-2 shrink-0 rounded-full', PRODUCT_COLORS[index % PRODUCT_COLORS.length])} />
          <span className='truncate text-sm'>{department.name}</span>
          <span className='text-muted-foreground text-xs tabular-nums'>{department.share}%</span>
        </div>
      )
    }

    if (id === 'netSales') {
      return (
        <div className='flex flex-col gap-1'>
          <span className='block text-right text-sm tabular-nums'>{formatMoney(revenue)}</span>
          <ProgressBar value={department.share} className={PRODUCT_COLORS[index % PRODUCT_COLORS.length]} />
        </div>
      )
    }

    if (id === 'yoy') {
      return (
        <span className={cn('block text-right text-sm tabular-nums', trendClass(department.yoy))}>
          {formatPercent(department.yoy, true)}
        </span>
      )
    }

    if (id === 'profit') {
      return (
        <span className='block text-right text-sm tabular-nums'>
          {formatMoney((revenue * department.margin) / 100)}
        </span>
      )
    }

    if (id === 'margin') {
      return (
        <div className='flex justify-end'>
          <MarginPill margin={department.margin} />
        </div>
      )
    }

    return null
  }

  const renderAccountRow = (row: Row<AccountRow>, index: number) => {
    const isEditing = editOpen && editingId === row.id

    return (
      <TableRow
        key={row.id}
        tabIndex={0}
        data-state={row.getIsSelected() || isEditing ? 'selected' : undefined}
        aria-label={`Edit ${row.original.name}`}
        onClick={() => openEditor(row.id)}
        onKeyDown={event => handleRowKeyDown(event, row.id)}
        className={cn(
          'focus-visible:ring-ring/50 cursor-pointer outline-none focus-visible:ring-[3px] focus-visible:ring-inset',
          rowStripes && index % 2 === 1 && 'bg-muted/40',
          (row.getIsSelected() || isEditing) && 'bg-primary/5 hover:bg-primary/5'
        )}
      >
        {row.getVisibleCells().map(cell => (
          <TableCell
            key={cell.id}
            style={{ width: cell.column.getSize() }}
            onClick={
              cell.column.id === 'select' || cell.column.id === 'actions' ? event => event.stopPropagation() : undefined
            }
            className={cn(
              DENSITY_CELL_CLASS[density],
              'align-middle',
              cell.column.id === 'profitDelta' &&
                'bg-[linear-gradient(to_right,transparent_50%,var(--border)_50%,var(--border)_calc(50%+1px),transparent_calc(50%+1px))]',
              cellBorder
            )}
          >
            {flexRender(cell.column.columnDef.cell, cell.getContext())}
          </TableCell>
        ))}
      </TableRow>
    )
  }

  const renderTreeGroup = (group: TreeGroup) => {
    const key = `sector:${group.sector}`
    const open = isTreeOpen(key)

    const elements: ReactNode[] = [
      <TableRow
        key={key}
        tabIndex={0}
        aria-expanded={open}
        aria-label={`${open ? 'Collapse' : 'Expand'} ${group.sector}`}
        onClick={() => toggleTree(key)}
        onKeyDown={event => {
          if (event.target !== event.currentTarget) return

          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            toggleTree(key)
          }
        }}
        className='bg-muted/40 hover:bg-muted/60 focus-visible:ring-ring/50 cursor-pointer outline-none focus-visible:ring-[3px] focus-visible:ring-inset'
      >
        {visibleColumns.map(column => (
          <TableCell
            key={column.id}
            style={{ width: column.getSize() }}
            onClick={column.id === 'select' ? event => event.stopPropagation() : undefined}
            className={cn(DENSITY_CELL_CLASS[density], 'align-middle', cellBorder)}
          >
            {renderGroupCell(column.id, group, open)}
          </TableCell>
        ))}
      </TableRow>
    ]

    if (!open) return elements

    group.rows.forEach((row, index) => {
      elements.push(renderAccountRow(row, index))

      if (isTreeOpen(`account:${row.id}`)) {
        row.original.departments.forEach((department, departmentIndex) => {
          elements.push(
            <TableRow key={`${row.id}:${department.name}`} className='bg-muted/20 hover:bg-muted/30'>
              {visibleColumns.map(column => (
                <TableCell
                  key={column.id}
                  style={{ width: column.getSize() }}
                  className={cn(DENSITY_CELL_CLASS[density], 'align-middle', cellBorder)}
                >
                  {renderProductCell(column.id, row.original, department, departmentIndex)}
                </TableCell>
              ))}
            </TableRow>
          )
        })
      }
    })

    return elements
  }

  return (
    <div className='w-full' onKeyDown={handleRootKeyDown}>
      <div className='bg-muted/30 rounded-t-[inherit] border-b'>
        <div className='flex flex-col gap-3 p-4 pb-3 lg:flex-row lg:items-center lg:justify-between'>
          <div className='flex flex-col'>
            <h2 className='text-sm leading-tight font-semibold'>Enterprise Accounts</h2>
            <p className='text-muted-foreground text-xs'>
              {rows.length} accounts • {sectorCount} sectors • FY26, Oct 2025 to Sep 2026
            </p>
          </div>
          <div className='flex flex-wrap items-center gap-2'>
            <div className='relative min-w-48 flex-1 lg:w-64 lg:flex-none'>
              <Icon
                name='search'
                className='text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2'
              />
              <Input
                ref={searchRef}
                value={search}
                onChange={event => updateSearch(event.target.value)}
                placeholder='Search accounts...'
                aria-label='Search accounts'
                aria-keyshortcuts='/'
                className='bg-background rounded-lg pr-8 pl-8'
              />
              {!search && (
                <kbd className='text-muted-foreground pointer-events-none absolute top-1/2 right-2 hidden -translate-y-1/2 rounded border px-1.5 font-mono text-[10px] sm:block'>
                  /
                </kbd>
              )}
            </div>
            <ToggleGroup
              type='multiple'
              variant='outline'
              spacing={0}
              aria-label='Table tools'
              value={viewOptions.showFilterRow ? ['filter'] : []}
              onValueChange={values => setViewOptions(prev => ({ ...prev, showFilterRow: values.includes('filter') }))}
              className='bg-background overflow-hidden shadow-xs'
            >
              <Tooltip>
                <TooltipTrigger asChild>
                  <ToggleGroupItem value='filter' aria-label='Toggle inline filters' className='relative'>
                    <Icon name='filter' className='size-4' />
                    {activeFilterCount > 0 && (
                      <span
                        className='bg-primary absolute top-1.5 right-1.5 size-1.5 rounded-full'
                        aria-hidden='true'
                      />
                    )}
                  </ToggleGroupItem>
                </TooltipTrigger>
                <TooltipContent>Inline filters</TooltipContent>
              </Tooltip>
              <ColumnsMenu
                visibility={columnVisibility}
                onToggleColumns={toggleColumns}
                onReset={() => setColumnVisibility(createDefaultVisibility())}
              />
              <SettingsMenu
                density={density}
                onDensityChange={setDensity}
                columnLines={columnLines}
                onColumnLinesChange={setColumnLines}
                rowStripes={rowStripes}
                onRowStripesChange={setRowStripes}
                resizable={resizable}
                onResizableChange={setResizable}
                viewOptions={viewOptions}
                onViewOptionChange={(key, value) => setViewOptions(prev => ({ ...prev, [key]: value }))}
                viewMode={viewMode}
                onViewModeChange={setViewMode}
                onReset={resetSettings}
              />
              <DropdownMenu>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <DropdownMenuTrigger asChild>
                      <ToggleGroupItem value='export' aria-label='Export data'>
                        <Icon name='download' className='size-4' />
                      </ToggleGroupItem>
                    </DropdownMenuTrigger>
                  </TooltipTrigger>
                  <TooltipContent>Export</TooltipContent>
                </Tooltip>
                <DropdownMenuContent collisionPadding={16} align='end' className='w-40'>
                  <DropdownMenuGroup>
                    <DropdownMenuItem onClick={() => exportData('csv')}>
                      <Icon name='fileText' className='size-4' />
                      <span>Export as CSV</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => exportData('excel')}>
                      <Icon name='fileSpreadsheet' className='size-4' />
                      <span>Export as Excel</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => exportData('pdf')}>
                      <Icon name='printer' className='size-4' />
                      <span>Export as PDF</span>
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </ToggleGroup>
            <Button className='gap-1.5 rounded-lg' onClick={() => setNewOpen(true)}>
              <Icon name='plus' className='size-4' />
              New Account
            </Button>
          </div>
        </div>
        <div className='px-3'>
          <ScopeTiles tiles={tiles} onSelect={selectScope} />
        </div>
        <div className='flex items-center gap-2 overflow-x-auto px-4 py-3' role='group' aria-label='Quick views'>
          <span className='text-muted-foreground shrink-0 text-xs font-medium'>Quick views</span>
          {QUICK_VIEWS.map(view => {
            const active = quickView === view.value

            return (
              <button
                key={view.value}
                type='button'
                aria-pressed={active}
                onClick={() => {
                  setQuickView(view.value)
                  setRowSelection({})
                  goToFirstPage()
                }}
                className={cn(
                  'focus-visible:ring-ring/50 inline-flex shrink-0 items-center gap-1.5 rounded-md border px-3 py-1 text-xs outline-none focus-visible:ring-[3px]',
                  active
                    ? 'bg-foreground text-background border-foreground'
                    : 'bg-background hover:bg-muted text-foreground'
                )}
              >
                {view.label}
                <span className={cn('tabular-nums', active ? 'text-background/70' : 'text-muted-foreground')}>
                  {quickViewCounts[view.value]}
                </span>
              </button>
            )
          })}
          {viewMode === 'tree' && (
            <div className='ml-auto flex shrink-0 items-center gap-1 pl-2'>
              <Button type='button' variant='ghost' size='sm' onClick={() => setAllTree(true)}>
                Expand all
              </Button>
              <Button type='button' variant='ghost' size='sm' onClick={() => setAllTree(false)}>
                Collapse all
              </Button>
            </div>
          )}
        </div>
      </div>

      {selectedCount > 0 && (
        <div
          role='status'
          aria-live='polite'
          className='bg-primary/5 flex items-center gap-x-6 overflow-x-auto border-b px-4 py-3'
        >
          <div className='flex shrink-0 items-center gap-3'>
            <Sparkline
              values={selectedTrend}
              positive={!isFiniteNumber(selectedStats.metrics.yoy) || selectedStats.metrics.yoy >= 0}
              width={72}
              height={32}
            />
            <div className='flex flex-col'>
              <span className='text-sm font-medium whitespace-nowrap'>
                {selectedCount} {selectedCount === 1 ? 'account' : 'accounts'} selected
              </span>
              <span className='text-muted-foreground text-xs whitespace-nowrap'>
                {isFiniteNumber(selectedShare) ? `${selectedShare.toFixed(0)}% of ${activeTile?.label}` : '—'}
              </span>
            </div>
          </div>
          <dl className='flex shrink-0 items-center gap-x-6'>
            {[
              { label: 'Revenue', value: formatMoney(selectedStats.totals.netSales) },
              { label: 'Contribution', value: formatMoney(selectedStats.metrics.profit) },
              { label: 'Margin', value: formatPercent(selectedStats.metrics.margin) },
              {
                label: 'YoY',
                value: formatPercent(selectedStats.metrics.yoy, true),
                className: trendClass(selectedStats.metrics.yoy)
              },
              {
                label: 'Of plan',
                value: formatPercent(selectedStats.metrics.planPct, false, 0),
                className: planTextClass(selectedStats.metrics.planPct)
              }
            ].map(item => (
              <div key={item.label} className='flex shrink-0 flex-col'>
                <dt className='text-muted-foreground text-xs whitespace-nowrap'>{item.label}</dt>
                <dd className={cn('m-0 text-sm font-semibold whitespace-nowrap tabular-nums', item.className)}>
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
          <div className='flex shrink-0 items-center gap-2'>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button type='button' variant='outline' size='sm'>
                  Set status
                  <Icon name='chevronDown' className='size-3.5' />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent collisionPadding={16} align='end'>
                <DropdownMenuGroup>
                  {STATUSES.map(status => (
                    <DropdownMenuItem
                      key={status}
                      onClick={() =>
                        bulkSetStatus(
                          selectedRows.map(row => row.id),
                          status
                        )
                      }
                    >
                      {status}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button type='button' variant='outline' size='sm' onClick={copySelected}>
              <Icon name='copy' className='size-3.5' />
              Copy
            </Button>
            <Button type='button' variant='outline' size='sm' onClick={() => exportData('csv')}>
              <Icon name='download' className='size-3.5' />
              Export
            </Button>
            <Button
              type='button'
              variant='outline'
              size='sm'
              className='text-destructive hover:text-destructive'
              onClick={() => bulkDelete(selectedRows.map(row => row.id))}
            >
              <Icon name='trash' className='size-3.5' />
              Delete
            </Button>
            <Button type='button' variant='ghost' size='sm' onClick={() => table.resetRowSelection()}>
              Clear
            </Button>
          </div>
        </div>
      )}

      <div>
        <Table className='table-fixed' style={{ width: table.getTotalSize(), minWidth: '100%' }}>
          <TableHeader>
            {table.getHeaderGroups().map(headerGroup => (
              <TableRow key={headerGroup.id} className='hover:bg-transparent'>
                {headerGroup.headers.map(header => {
                  const sorted = header.column.getIsSorted()

                  return (
                    <TableHead
                      key={header.id}
                      style={{ width: header.getSize() }}
                      aria-sort={sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : undefined}
                      className={cn('text-muted-foreground bg-background relative h-10 text-sm', cellBorder)}
                    >
                      {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                      {header.column.getCanResize() && (
                        <div
                          role='separator'
                          aria-orientation='vertical'
                          aria-label={`Resize ${COLUMN_META[header.column.id as DataColumnKey]?.label ?? 'account'} column`}
                          onMouseDown={header.getResizeHandler()}
                          onTouchStart={header.getResizeHandler()}
                          onDoubleClick={() => header.column.resetSize()}
                          className={cn(
                            'hover:bg-primary/40 absolute top-0 right-0 z-10 h-full w-1.5 cursor-col-resize touch-none select-none',
                            header.column.getIsResizing() && 'bg-primary'
                          )}
                        />
                      )}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
            {viewOptions.showFilterRow && (
              <TableRow className='bg-muted/20 hover:bg-muted/20'>
                {visibleColumns.map(column => (
                  <TableHead key={column.id} className={cn('h-10 px-1 py-1', cellBorder)}>
                    <FilterCell columnId={column.id} filters={filters} onChange={updateFilter} />
                  </TableHead>
                ))}
              </TableRow>
            )}
          </TableHeader>
          <TableBody>
            {(viewMode === 'tree' ? orderedRows.length : pageRows.length) > 0 ? (
              viewMode === 'tree' ? (
                treeGroups.flatMap(renderTreeGroup)
              ) : (
                pageRows.map(renderAccountRow)
              )
            ) : (
              <TableRow className='hover:bg-transparent'>
                <TableCell colSpan={visibleColumns.length} className='h-56'>
                  <div className='flex flex-col items-center justify-center gap-3 text-center'>
                    <div className='bg-muted flex size-12 items-center justify-center rounded-full'>
                      <Icon
                        name={rows.length === 0 ? 'account' : 'searchOff'}
                        className='text-muted-foreground size-6'
                      />
                    </div>
                    <div className='flex flex-col gap-1'>
                      <p className='font-medium'>
                        {rows.length === 0 ? 'No accounts yet' : 'No accounts match your filters'}
                      </p>
                      <p className='text-muted-foreground text-sm'>
                        {rows.length === 0
                          ? 'Add your first account to start tracking its economics.'
                          : 'Try a different sector or clear the search and filters.'}
                      </p>
                    </div>
                    {rows.length === 0 ? (
                      <Button size='sm' onClick={() => setNewOpen(true)}>
                        <Icon name='plus' className='size-4' />
                        New Account
                      </Button>
                    ) : (
                      hasActiveFilters && (
                        <Button size='sm' variant='outline' onClick={clearFilters}>
                          Clear filters
                        </Button>
                      )
                    )}
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
          {viewOptions.showTotals && orderedRows.length > 0 && (
            <TableFooter className='bg-background'>
              <TableRow className='hover:bg-transparent'>
                {visibleColumns.map(column => {
                  const content = renderTotalCell(column.id)

                  return (
                    <TableCell
                      key={column.id}
                      className={cn('py-2.5 align-middle', content === null && HATCH, cellBorder)}
                    >
                      {content}
                    </TableCell>
                  )
                })}
              </TableRow>
            </TableFooter>
          )}
        </Table>
      </div>

      {viewMode === 'flat' && (
        <div className='flex items-center justify-between gap-3 border-t px-4 py-3 max-sm:flex-col'>
          {viewMode === 'flat' ? (
            <div className='flex items-center gap-2'>
              <span className='text-muted-foreground text-sm whitespace-nowrap'>Rows per page</span>
              <SimpleSelect
                value={`${pagination.pageSize}`}
                onChange={value => setPagination({ pageIndex: 0, pageSize: Number(value) })}
                options={PAGE_SIZE_OPTIONS}
                ariaLabel='Rows per page'
                className='w-20'
                contentClassName='min-w-20'
              />
            </div>
          ) : null}

          <div className='flex items-center gap-4 sm:gap-6'>
            {viewMode === 'flat' && (
              <div className='flex items-center gap-1.5'>
                <Button
                  variant='ghost'
                  size='icon-sm'
                  onClick={() => table.previousPage()}
                  disabled={!table.getCanPreviousPage()}
                  aria-label='Go to previous page'
                >
                  <Icon name='chevronLeft' className='size-4' />
                </Button>

                {showLeftEllipsis && <span className='text-muted-foreground px-1 text-sm'>...</span>}

                {pages.map(page => {
                  const isActive = page === pagination.pageIndex + 1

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
                  <Icon name='chevronRight' className='size-4' />
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      <EditAccountSheet
        account={editingAccount}
        open={editOpen && Boolean(editingAccount)}
        position={editingPosition}
        total={navigationRows.length}
        otherNames={otherNames}
        onOpenChange={setEditOpen}
        onNavigate={navigateEditor}
        onSave={saveAccount}
        onDuplicate={duplicateAccount}
        onDelete={deleteAccount}
      />
      <NewAccountDialog open={newOpen} otherNames={allNames} onOpenChange={setNewOpen} onCreate={createAccount} />
    </div>
  )
}

export default AccountDatatable
