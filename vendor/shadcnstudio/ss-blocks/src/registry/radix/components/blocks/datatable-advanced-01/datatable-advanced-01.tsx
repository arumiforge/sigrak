'use client'

import type { CSSProperties, ReactElement } from 'react'
import { cloneElement, createContext, useContext, useMemo, useRef, useState } from 'react'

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
  getFilteredRowModel,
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
import { Calendar } from '@/components/ui/calendar'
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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

import { useIsMobile } from '@/hooks/use-mobile'
import { usePagination } from '@/hooks/use-pagination'
import { cn } from '@/lib/utils'

export type Item = {
  id: string
  payoutId: string
  avatar: string
  avatarFallback: string
  name: string
  email: string
  amount: number
  fee: number
  date: string
  status: 'scheduled' | 'paid' | 'failed' | 'on-hold'
  currency: 'USD' | 'EUR' | 'GBP'
  country: string
  category: 'freelancer' | 'agency' | 'contractor' | 'employee'
}

const COUNTRY_NAMES: Record<string, string> = {
  US: 'United States',
  GB: 'United Kingdom',
  DE: 'Germany',
  FR: 'France',
  IN: 'India',
  BR: 'Brazil',
  JP: 'Japan',
  CA: 'Canada',
  AU: 'Australia',
  NL: 'Netherlands',
  ES: 'Spain',
  MX: 'Mexico',
  SG: 'Singapore',
  ZA: 'South Africa'
}

const SETTLEMENT_METHODS: Record<
  string,
  { name: string; bank: string; rail: string; icon: ReactElement<{ className?: string }> }
> = {
  USD: {
    name: 'Direct Deposit',
    bank: 'Chase Treasury',
    rail: 'ACH Direct',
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
  EUR: {
    name: 'SEPA Instant',
    bank: 'Deutsche Bank',
    rail: 'SEPA Rail',
    icon: (
      <IconPlaceholder
        lucide='ZapIcon'
        tabler='IconBolt'
        hugeicons='FlashIcon'
        phosphor='LightningIcon'
        remixicon='RiFlashlightLine'
      />
    )
  },
  GBP: {
    name: 'Faster Payments',
    bank: 'Barclays UK',
    rail: 'FPS Rail',
    icon: (
      <IconPlaceholder
        lucide='CreditCardIcon'
        tabler='IconCreditCard'
        hugeicons='CreditCardIcon'
        phosphor='CreditCardIcon'
        remixicon='RiBankCardLine'
      />
    )
  }
}

const SETTLEMENT_RAILS: Record<string, { rail: string; cutoff: string; speed: string }> = {
  USD: { rail: 'FedNow / ACH Direct', cutoff: 'Same-day 5:00 PM EST', speed: 'Real-time rail' },
  EUR: { rail: 'SEPA Instant Credit', cutoff: 'Real-time 24/7', speed: 'Instant execution' },
  GBP: { rail: 'Faster Payments (FPS)', cutoff: 'Real-time 24/7', speed: 'Instant clearance' }
}

const AVATAR_PRESETS = [
  'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-74.png',
  'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-75.png',
  'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-76.png',
  'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-77.png',
  'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-78.png',
  'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-79.png',
  'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-80.png',
  'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-81.png'
]

const countryFlag = (code: string) =>
  String.fromCodePoint(...[...code.toUpperCase()].map(char => 127397 + char.charCodeAt(0)))

const relativeTimeFormatter = new Intl.RelativeTimeFormat('en-US', { numeric: 'auto' })

const formatRelativeDate = (dateLabel: string) => {
  const target = new Date(dateLabel)

  if (Number.isNaN(target.getTime())) return null

  const diffDays = Math.round((target.getTime() - Date.now()) / 86_400_000)

  if (Math.abs(diffDays) < 30) return relativeTimeFormatter.format(diffDays, 'day')
  const diffMonths = Math.round(diffDays / 30)

  if (Math.abs(diffMonths) < 12) return relativeTimeFormatter.format(diffMonths, 'month')

  return relativeTimeFormatter.format(Math.round(diffDays / 365), 'year')
}

const formatCurrency = (amount: number, currency: string = 'USD') =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 2 }).format(amount)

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

const getPayoutTrend = (item: Item) => {
  const seed = (parseInt(item.id, 10) || 1) * 19
  const base = item.amount
  const p1 = Math.round(base * (0.82 + ((seed * 7) % 25) / 100))
  const p2 = Math.round(base * (0.87 + ((seed * 11) % 20) / 100))
  const p3 = Math.round(base * (0.91 + ((seed * 13) % 22) / 100))
  const p4 = Math.round(base * (0.89 + ((seed * 17) % 18) / 100))
  const p5 = Math.round(base * (0.96 + ((seed * 23) % 12) / 100))
  const p6 = base
  const history = [p1, p2, p3, p4, p5, p6]
  const growthRate = Math.round(((p6 - p1) / p1) * 100)
  const cadenceType = parseInt(item.id, 10) % 2 === 0 ? 'Bi-weekly' : 'Monthly'

  return { history, growthRate, cadenceType }
}

const STATUS_CONFIG = {
  paid: {
    label: 'Paid',
    badgeClass:
      'bg-emerald-600/10 text-emerald-600 dark:bg-emerald-400/20 dark:text-emerald-400 border-emerald-600/20 dark:border-emerald-400/20',
    dotClass: 'bg-emerald-600 dark:bg-emerald-400',
    barClass: 'bg-emerald-600 dark:bg-emerald-400',
    icon: (
      <IconPlaceholder
        lucide='CheckCircle2Icon'
        tabler='IconCircleCheck'
        hugeicons='CheckmarkCircle02Icon'
        phosphor='CheckCircleIcon'
        remixicon='RiCheckboxCircleLine'
      />
    )
  },
  scheduled: {
    label: 'Scheduled',
    badgeClass:
      'bg-sky-600/10 text-sky-600 dark:bg-sky-400/20 dark:text-sky-400 border-sky-600/20 dark:border-sky-400/20',
    dotClass: 'bg-sky-600 dark:bg-sky-400',
    barClass: 'bg-sky-600 dark:bg-sky-400',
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
  'on-hold': {
    label: 'On-Hold',
    badgeClass:
      'bg-amber-600/10 text-amber-600 dark:bg-amber-400/20 dark:text-amber-400 border-amber-600/20 dark:border-amber-400/20',
    dotClass: 'bg-amber-600 dark:bg-amber-400',
    barClass: 'bg-amber-600 dark:bg-amber-400',
    icon: (
      <IconPlaceholder
        lucide='AlertCircleIcon'
        tabler='IconAlertCircle'
        hugeicons='AlertCircleIcon'
        phosphor='WarningCircleIcon'
        remixicon='RiAlertLine'
      />
    )
  },
  failed: {
    label: 'Failed',
    badgeClass: 'bg-destructive/10 text-destructive border-destructive/20',
    dotClass: 'bg-destructive',
    barClass: 'bg-destructive',
    icon: (
      <IconPlaceholder
        lucide='CircleXIcon'
        tabler='IconCircleX'
        hugeicons='CircleX'
        phosphor='XCircleIcon'
        remixicon='RiCloseCircleLine'
      />
    )
  }
} as const

const PAGE_SIZE_ITEMS = [
  { label: '7', value: '7' },
  { label: '10', value: '10' },
  { label: '20', value: '20' },
  { label: '50', value: '50' }
]

const MOVABLE_COLUMN_IDS = ['recipient', 'method', 'trend', 'status', 'date', 'amount', 'fee', 'country', 'payoutId']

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
    id: 'recipient',
    label: 'Recipient Name',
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
    id: 'email',
    label: 'Email',
    type: 'text',
    icon: (
      <IconPlaceholder
        lucide='MailIcon'
        tabler='IconMail'
        hugeicons='MailIcon'
        phosphor='EnvelopeIcon'
        remixicon='RiMailLine'
      />
    )
  },
  {
    id: 'payoutId',
    label: 'Payout ID',
    type: 'text',
    icon: (
      <IconPlaceholder
        lucide='HashIcon'
        tabler='IconHash'
        hugeicons='Tag01Icon'
        phosphor='HashIcon'
        remixicon='RiHashtag'
      />
    )
  },
  {
    id: 'amount',
    label: 'Amount',
    type: 'number',
    icon: (
      <IconPlaceholder
        lucide='DollarSignIcon'
        tabler='IconCurrencyDollar'
        hugeicons='DollarCircleIcon'
        phosphor='CurrencyDollarIcon'
        remixicon='RiMoneyDollarCircleLine'
      />
    )
  },
  {
    id: 'status',
    label: 'Status',
    type: 'select',
    options: [
      { label: 'Paid', value: 'paid' },
      { label: 'Scheduled', value: 'scheduled' },
      { label: 'On-Hold', value: 'on-hold' },
      { label: 'Failed', value: 'failed' }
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
    id: 'currency',
    label: 'Currency',
    type: 'select',
    options: [
      { label: 'USD ($)', value: 'USD' },
      { label: 'EUR (€)', value: 'EUR' },
      { label: 'GBP (£)', value: 'GBP' }
    ],
    icon: (
      <IconPlaceholder
        lucide='BanknoteIcon'
        tabler='IconCoins'
        hugeicons='Money01Icon'
        phosphor='CurrencyCircleDollarIcon'
        remixicon='RiExchange2Line'
      />
    )
  },
  {
    id: 'category',
    label: 'Category',
    type: 'select',
    options: [
      { label: 'Employee', value: 'employee' },
      { label: 'Contractor', value: 'contractor' },
      { label: 'Freelancer', value: 'freelancer' },
      { label: 'Agency', value: 'agency' }
    ],
    icon: (
      <IconPlaceholder
        lucide='BriefcaseIcon'
        tabler='IconBriefcase'
        hugeicons='Briefcase06Icon'
        phosphor='BriefcaseIcon'
        remixicon='RiBriefcaseLine'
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

const matchesFilterRules = (item: Item, rules: FilterRule[]) => {
  for (const rule of rules) {
    if (!rule.value) continue
    const val = rule.value.toLowerCase()

    if (rule.fieldId === 'recipient') {
      const itemVal = item.name.toLowerCase()

      if (rule.operator === 'contains' && !itemVal.includes(val)) return false
      if (rule.operator === 'equals' && itemVal !== val) return false
      if (rule.operator === 'startsWith' && !itemVal.startsWith(val)) return false
      if (rule.operator === 'endsWith' && !itemVal.endsWith(val)) return false
    } else if (rule.fieldId === 'email') {
      const itemVal = item.email.toLowerCase()

      if (rule.operator === 'contains' && !itemVal.includes(val)) return false
      if (rule.operator === 'equals' && itemVal !== val) return false
    } else if (rule.fieldId === 'payoutId') {
      const itemVal = item.payoutId.toLowerCase()

      if (rule.operator === 'contains' && !itemVal.includes(val)) return false
      if (rule.operator === 'equals' && itemVal !== val) return false
    } else if (rule.fieldId === 'amount') {
      const numVal = parseFloat(rule.value)

      if (!Number.isNaN(numVal)) {
        if (rule.operator === 'equals' && item.amount !== numVal) return false
        if (rule.operator === 'greaterThan' && item.amount <= numVal) return false
        if (rule.operator === 'lessThan' && item.amount >= numVal) return false
      }
    } else if (rule.fieldId === 'status') {
      if (rule.operator === 'is' && item.status !== rule.value) return false
      if (rule.operator === 'isNot' && item.status === rule.value) return false
    } else if (rule.fieldId === 'currency') {
      if (rule.operator === 'is' && item.currency !== rule.value) return false
      if (rule.operator === 'isNot' && item.currency === rule.value) return false
    } else if (rule.fieldId === 'category') {
      if (rule.operator === 'is' && item.category !== rule.value) return false
      if (rule.operator === 'isNot' && item.category === rule.value) return false
    }
  }

  return true
}

type SavedView = {
  id: string
  name: string
  searchQuery: string
  filterRules: FilterRule[]
}

const DEFAULT_SAVED_VIEWS: SavedView[] = [
  {
    id: 'view-high-value-agency',
    name: 'High-Value Agency',
    searchQuery: '',
    filterRules: [
      { id: 'v1-amount', fieldId: 'amount', operator: 'greaterThan', value: '5000' },
      { id: 'v1-category', fieldId: 'category', operator: 'is', value: 'agency' }
    ]
  },
  {
    id: 'view-failed-payouts',
    name: 'Failed Payouts',
    searchQuery: '',
    filterRules: [{ id: 'v2-status', fieldId: 'status', operator: 'is', value: 'failed' }]
  },
  {
    id: 'view-eur-transfers',
    name: 'EUR Transfers',
    searchQuery: '',
    filterRules: [{ id: 'v3-currency', fieldId: 'currency', operator: 'is', value: 'EUR' }]
  }
]

type ColumnGroup = {
  label: string
  icon: ReactElement<{ className?: string }>
  columnIds: string[]
}

const COLUMN_GROUPS: ColumnGroup[] = [
  {
    label: 'Profile & Status',
    icon: (
      <IconPlaceholder
        lucide='UserIcon'
        tabler='IconUser'
        hugeicons='UserIcon'
        phosphor='UserIcon'
        remixicon='RiUserLine'
      />
    ),
    columnIds: ['recipient', 'status', 'country']
  },
  {
    label: 'Settlement & Trend',
    icon: (
      <IconPlaceholder
        lucide='DollarSignIcon'
        tabler='IconCurrencyDollar'
        hugeicons='DollarCircleIcon'
        phosphor='CurrencyDollarIcon'
        remixicon='RiMoneyDollarCircleLine'
      />
    ),
    columnIds: ['amount', 'fee', 'trend', 'method', 'date']
  },
  {
    label: 'Reference',
    icon: (
      <IconPlaceholder
        lucide='HashIcon'
        tabler='IconHash'
        hugeicons='Tag01Icon'
        phosphor='HashIcon'
        remixicon='RiHashtag'
      />
    ),
    columnIds: ['payoutId']
  }
]

const COLUMN_LABELS: Record<string, string> = {
  recipient: 'Recipient',
  status: 'Status',
  amount: 'Amount',
  fee: 'Fee',
  country: 'Country',
  trend: 'Cadence',
  method: 'Method',
  date: 'Schedule',
  payoutId: 'Reference',
  actions: 'Actions'
}

const CATEGORY_CONFIG: Record<Item['category'], { label: string; icon: ReactElement<{ className?: string }> }> = {
  employee: {
    label: 'Employee',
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
  contractor: {
    label: 'Contractor',
    icon: (
      <IconPlaceholder
        lucide='WrenchIcon'
        tabler='IconTool'
        hugeicons='Wrench01Icon'
        phosphor='WrenchIcon'
        remixicon='RiWrenchLine'
      />
    )
  },
  freelancer: {
    label: 'Freelancer',
    icon: (
      <IconPlaceholder
        lucide='LaptopIcon'
        tabler='IconDeviceLaptop'
        hugeicons='LaptopIcon'
        phosphor='LaptopIcon'
        remixicon='RiMacbookLine'
      />
    )
  },
  agency: {
    label: 'Agency',
    icon: (
      <IconPlaceholder
        lucide='Building2Icon'
        tabler='IconBuilding'
        hugeicons='Building02Icon'
        phosphor='BuildingsIcon'
        remixicon='RiBuilding3Line'
      />
    )
  }
}

const STATUS_STEPS: Record<Item['status'], { label: string; current: number; tone: string }> = {
  paid: { label: '3/3 Settled', current: 3, tone: 'bg-emerald-600 dark:bg-emerald-400' },
  scheduled: { label: '2/3 Clearing', current: 2, tone: 'bg-sky-600 dark:bg-sky-400' },
  'on-hold': { label: '1/3 Paused', current: 1, tone: 'bg-amber-600 dark:bg-amber-400' },
  failed: { label: 'Failed', current: 1, tone: 'bg-destructive' }
}

const formatCompactCurrency = (amount: number, currency: string = 'USD') => {
  const symbol = { USD: '$', EUR: '€', GBP: '£' }[currency] ?? '$'

  if (amount >= 1000) {
    const k = (amount / 1000).toFixed(1).replace('.0', '')

    return `${symbol}${k}k`
  }

  return `${symbol}${amount}`
}

const getPeriodRange = (dateStr: string) => {
  if (dateStr.includes('Oct')) return 'May – Oct'
  if (dateStr.includes('Sep')) return 'Apr – Sep'
  if (dateStr.includes('Aug')) return 'Mar – Aug'

  return 'Apr – Sep'
}

const parseDateParts = (dateStr: string) => {
  const parts = dateStr.replace(',', '').split(' ')

  if (parts.length >= 2) {
    return { month: parts[0], day: parts[1], year: parts[2] || '' }
  }

  return { month: 'DATE', day: '--', year: '' }
}

const MovableColumnsContext = createContext(true)

const ColumnHeaderMenu = <TData,>({
  column,
  table,
  title,
  icon,
  movableColumnIds
}: {
  column: Column<TData, unknown>
  table: TanstackTable<TData>
  title: string
  icon: ReactElement<{ className?: string }>
  movableColumnIds: string[]
}) => {
  const isSorted = column.getIsSorted()
  const pinned = column.getIsPinned()
  const movable = useContext(MovableColumnsContext)

  const order = table.getState().columnOrder
  const effectiveOrder = order.length > 0 ? order : table.getAllLeafColumns().map(c => c.id)
  const movableOrder = effectiveOrder.filter(id => movableColumnIds.includes(id))
  const movableIndex = movableOrder.indexOf(column.id)
  const canMoveLeft = movable && movableIndex > 0
  const canMoveRight = movable && movableIndex >= 0 && movableIndex < movableOrder.length - 1

  const moveColumn = (direction: -1 | 1) => {
    const targetId = movableOrder[movableIndex + direction]

    if (!targetId) return

    table.setColumnOrder(current => {
      const base = current.length > 0 ? [...current] : table.getAllLeafColumns().map(c => c.id)
      const from = base.indexOf(column.id)
      const to = base.indexOf(targetId)

      if (from < 0 || to < 0) return base
      const next = [...base]
      const [item] = next.splice(from, 1)

      next.splice(to, 0, item)

      return next
    })
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant='ghost'
          size='sm'
          className='w-full min-w-0 justify-start gap-1.5 bg-transparent px-0! font-medium hover:bg-transparent aria-expanded:bg-transparent dark:hover:bg-transparent'
        >
          {cloneElement(icon, { className: 'size-3.5 shrink-0' })}
          <span className='min-w-0 truncate'>{title}</span>
          {isSorted === 'asc' && (
            <IconPlaceholder
              lucide='ArrowUpIcon'
              tabler='IconArrowUp'
              hugeicons='ArrowUp01Icon'
              phosphor='ArrowUpIcon'
              remixicon='RiArrowUpLine'
              className='size-3.5'
            />
          )}
          {isSorted === 'desc' && (
            <IconPlaceholder
              lucide='ArrowDownIcon'
              tabler='IconArrowDown'
              hugeicons='ArrowDown01Icon'
              phosphor='ArrowDownIcon'
              remixicon='RiArrowDownLine'
              className='size-3.5'
            />
          )}
          {pinned && (
            <IconPlaceholder
              lucide='PinIcon'
              tabler='IconPin'
              hugeicons='PinIcon'
              phosphor='PushPinIcon'
              remixicon='RiPushpinLine'
              className='text-primary size-3.5 shrink-0'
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
            <span>Sort Ascending</span>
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
            <span>Sort Descending</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          {pinned ? (
            <DropdownMenuItem onClick={() => column.pin(false)}>
              <IconPlaceholder
                lucide='PinOffIcon'
                tabler='IconPinnedOff'
                hugeicons='PinOffIcon'
                phosphor='PushPinSlashIcon'
                remixicon='RiUnpinLine'
                className='size-4'
              />
              <span>Unpin</span>
            </DropdownMenuItem>
          ) : (
            <>
              <DropdownMenuItem onClick={() => column.pin('left')}>
                <IconPlaceholder
                  lucide='ArrowLeftToLineIcon'
                  tabler='IconArrowBarToLeft'
                  hugeicons='ArrowLeft02Icon'
                  phosphor='ArrowLineLeftIcon'
                  remixicon='RiArrowLeftLine'
                  className='size-4'
                />
                <span>Pin to left</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => column.pin('right')}>
                <IconPlaceholder
                  lucide='ArrowRightToLineIcon'
                  tabler='IconArrowBarToRight'
                  hugeicons='ArrowRight02Icon'
                  phosphor='ArrowLineRightIcon'
                  remixicon='RiArrowRightLine'
                  className='size-4'
                />
                <span>Pin to right</span>
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuGroup>
        {movable && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem disabled={!canMoveLeft || !!pinned} onClick={() => moveColumn(-1)}>
                <IconPlaceholder
                  lucide='ChevronLeftIcon'
                  tabler='IconChevronLeft'
                  hugeicons='ArrowLeft01Icon'
                  phosphor='CaretLeftIcon'
                  remixicon='RiArrowLeftSLine'
                  className='size-4'
                />
                <span>Move to left</span>
              </DropdownMenuItem>
              <DropdownMenuItem disabled={!canMoveRight || !!pinned} onClick={() => moveColumn(1)}>
                <IconPlaceholder
                  lucide='ChevronRightIcon'
                  tabler='IconChevronRight'
                  hugeicons='ArrowRight01Icon'
                  phosphor='CaretRightIcon'
                  remixicon='RiArrowRightSLine'
                  className='size-4'
                />
                <span>Move to right</span>
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const MiniSparkline = ({ points, colorClass }: { points: number[]; colorClass: string }) => {
  const min = Math.min(...points)
  const max = Math.max(...points)
  const range = max - min || 1
  const w = 48
  const h = 18

  const polyPoints = points
    .map((v, i) => {
      const x = (i / (points.length - 1)) * w
      const y = h - ((v - min) / range) * (h - 4) - 2

      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')

  return (
    <svg width={w} height={h} className='shrink-0 overflow-visible' aria-hidden='true'>
      <polyline
        fill='none'
        stroke='currentColor'
        strokeWidth='2'
        strokeLinecap='round'
        strokeLinejoin='round'
        points={polyPoints}
        className={colorClass}
      />
    </svg>
  )
}

const StatCard = ({
  title,
  icon,
  iconChipClass,
  accentTextClass,
  value,
  subtitle,
  badgeText,
  progress,
  progressLabel,
  progressColor,
  sparkPoints,
  active,
  onClick
}: {
  title: string
  icon: ReactElement<{ className?: string }>
  iconChipClass: string
  accentTextClass: string
  value: string
  subtitle: string
  badgeText?: string
  progress?: number
  progressLabel?: string
  progressColor?: string
  sparkPoints?: number[]
  active?: boolean
  onClick?: () => void
}) => (
  <button
    type='button'
    onClick={onClick}
    className={cn(
      'group bg-background flex min-w-[170px] flex-1 shrink-0 cursor-pointer flex-col justify-between gap-2 rounded-xl border p-3 text-left shadow-xs transition-all',
      'hover:border-primary/40 hover:shadow-sm',
      active ? 'border-primary hover:border-primary' : 'border-border'
    )}
  >
    <div className='flex items-center justify-between gap-2'>
      <div className='flex items-center gap-2'>
        <span className={cn('flex size-7 shrink-0 items-center justify-center rounded-md', iconChipClass)}>
          {cloneElement(icon, { className: 'size-4' })}
        </span>
        <span className='text-muted-foreground text-xs font-medium'>{title}</span>
      </div>
      {badgeText && (
        <span className='text-muted-foreground bg-muted/60 rounded-sm px-1.5 py-0.5 text-[10px] font-medium'>
          {badgeText}
        </span>
      )}
    </div>
    <div className='flex items-baseline justify-between gap-2'>
      <div>
        <span className='text-foreground text-xl font-semibold tracking-tight tabular-nums'>{value}</span>
        <p className='text-muted-foreground mt-0.5 truncate text-xs'>{subtitle}</p>
      </div>
      {sparkPoints && (
        <div className='pb-1'>
          <MiniSparkline points={sparkPoints} colorClass={accentTextClass} />
        </div>
      )}
    </div>
    {progress !== undefined && (
      <div className='flex flex-col gap-1'>
        <div className='bg-muted h-1.5 w-full overflow-hidden rounded-full'>
          <div
            className={cn('h-full rounded-full transition-all duration-300', progressColor ?? 'bg-primary')}
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          />
        </div>
        {progressLabel && (
          <span className='text-muted-foreground text-[10px]'>
            {Math.round(progress)}% {progressLabel}
          </span>
        )}
      </div>
    )}
  </button>
)

const TotalStatCard = ({
  totalCount,
  totalVolume,
  segments,
  active,
  onClick
}: {
  totalCount: number
  totalVolume: string
  segments: { label: string; count: number; percent: number; colorClass: string; dotClass: string }[]
  active?: boolean
  onClick?: () => void
}) => (
  <button
    type='button'
    onClick={onClick}
    className={cn(
      'group bg-background flex min-w-[170px] flex-1 shrink-0 cursor-pointer flex-col justify-between gap-2 rounded-xl border p-3 text-left shadow-xs transition-all',
      'hover:border-primary/40 hover:shadow-sm',
      active ? 'border-primary hover:border-primary' : 'border-border'
    )}
  >
    <div className='flex items-center justify-between gap-2'>
      <div className='flex items-center gap-2'>
        <span className='bg-primary/10 text-primary flex size-7 shrink-0 items-center justify-center rounded-md'>
          <IconPlaceholder
            lucide='WalletIcon'
            tabler='IconWallet'
            hugeicons='WalletIcon'
            phosphor='WalletIcon'
            remixicon='RiWalletLine'
            className='size-4'
          />
        </span>
        <span className='text-muted-foreground text-xs font-medium'>Total Volume</span>
      </div>
      <Badge variant='outline' className='px-1.5 py-0 text-[10px] font-normal'>
        {totalCount} batches
      </Badge>
    </div>
    <div>
      <span className='text-foreground text-xl font-semibold tracking-tight tabular-nums'>{totalVolume}</span>
      <p className='text-muted-foreground mt-0.5 truncate text-xs'>Disbursed & pending liquidity</p>
    </div>
    <div className='bg-muted flex h-1.5 w-full gap-0.5 overflow-hidden rounded-full'>
      {segments.map(seg =>
        seg.percent > 0 ? (
          <div
            key={seg.label}
            className={cn('h-full first:rounded-l-full last:rounded-r-full', seg.colorClass)}
            style={{ width: `${seg.percent}%` }}
          />
        ) : null
      )}
    </div>
  </button>
)

const PayoutSparkline = ({
  id,
  history,
  growthRate,
  currency = 'USD',
  dateStr = 'Sep 04, 2026'
}: {
  id?: string
  history?: number[]
  growthRate: number
  currency?: string
  dateStr?: string
}) => {
  const positive = growthRate >= 0
  const vals = history && history.length >= 2 ? history : [1100, 1350, 1200, 1600, 1900, 2400]
  const minVal = vals[0]
  const maxVal = vals[vals.length - 1]
  const min = Math.min(...vals)
  const max = Math.max(...vals)
  const range = max - min || 1

  const width = 88
  const height = 24
  const padX = 3
  const padY = 3

  const pts: [number, number][] = vals.map((v, i) => [
    padX + (i / (vals.length - 1)) * (width - 2 * padX),
    padY + (1 - (v - min) / range) * (height - 2 * padY)
  ])

  // Generate smooth cubic bezier spline curve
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

  const gradId = `spark-ribbon-${id ?? 'default'}`
  const periodRange = getPeriodRange(dateStr)

  return (
    <div className='flex items-center gap-2'>
      {/* Chart Block with Min/Max markers below */}
      <div className='flex w-[88px] shrink-0 flex-col gap-1'>
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          className={cn('overflow-visible', positive ? 'text-primary' : 'text-muted-foreground')}
          aria-hidden='true'
        >
          <defs>
            <linearGradient id={gradId} x1='0' y1='0' x2='0' y2='1'>
              <stop offset='0%' stopColor='currentColor' stopOpacity='0.22' />
              <stop offset='100%' stopColor='currentColor' stopOpacity='0.0' />
            </linearGradient>
          </defs>
          <path d={areaPath} fill={`url(#${gradId})`} />
          <path
            d={linePath}
            fill='none'
            stroke='currentColor'
            strokeWidth='1.75'
            strokeLinecap='round'
            strokeLinejoin='round'
          />
        </svg>

        {/* Min / Max Range Markers */}
        <div className='text-muted-foreground flex w-full justify-between font-mono text-[10px] leading-none tabular-nums'>
          <span>{formatCompactCurrency(minVal, currency)}</span>
          <span>{formatCompactCurrency(maxVal, currency)}</span>
        </div>
      </div>

      {/* Directional Badge & Period Range */}
      <div className='flex min-w-0 flex-col gap-1'>
        <span
          className={cn(
            'inline-flex items-center gap-0.5 text-xs leading-tight font-semibold tabular-nums',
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
          {growthRate}%
        </span>
        <span className='text-muted-foreground text-[10px] leading-none whitespace-nowrap'>{periodRange}</span>
      </div>
    </div>
  )
}

const AmountReceiptPopover = ({ item, children }: { item: Item; children: ReactElement }) => {
  const [open, setOpen] = useState(false)
  const currencySymbol = { USD: '$', EUR: '€', GBP: '£' }[item.currency] ?? '$'
  const netAmount = item.amount - item.fee
  const feeRate = ((item.fee / item.amount) * 100).toFixed(1)

  const railInfo = SETTLEMENT_RAILS[item.currency] ?? {
    rail: 'Standard Domestic Wire',
    cutoff: 'Same-day 5:00 PM',
    speed: 'Standard clearing'
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent collisionPadding={16} align='start' className='w-80 p-4'>
        <div className='flex items-center justify-between border-b pb-3'>
          <div>
            <h4 className='text-sm font-semibold'>Settlement Receipt</h4>
            <p className='text-muted-foreground font-mono text-xs'>{item.payoutId}</p>
          </div>
          <Badge
            variant='outline'
            className={cn('text-xs font-medium capitalize', STATUS_CONFIG[item.status]?.badgeClass)}
          >
            {item.status}
          </Badge>
        </div>
        <div className='space-y-2 py-3 text-xs'>
          <div className='flex justify-between'>
            <span className='text-muted-foreground'>Gross Amount</span>
            <span className='font-mono font-medium'>{formatCurrency(item.amount, item.currency)}</span>
          </div>
          <div className='flex justify-between'>
            <span className='text-muted-foreground'>Platform & FX Fee ({feeRate}%)</span>
            <span className='text-destructive/80 font-mono'>-{formatCurrency(item.fee, item.currency)}</span>
          </div>
          <div className='flex justify-between border-t pt-2 font-semibold'>
            <span>Net Disbursed</span>
            <span className='text-foreground font-mono'>{formatCurrency(netAmount, item.currency)}</span>
          </div>
          <div className='text-muted-foreground space-y-1.5 border-t pt-2'>
            <div className='flex justify-between'>
              <span>Rail Protocol</span>
              <span className='text-foreground font-medium'>{railInfo.rail}</span>
            </div>
            <div className='flex justify-between'>
              <span>Settlement Window</span>
              <span>{railInfo.cutoff}</span>
            </div>
            <div className='flex justify-between'>
              <span>Tax Verification</span>
              <span>KYC Verified · W-8BEN valid</span>
            </div>
          </div>
        </div>
        <div className='flex gap-2 border-t pt-3'>
          <Button
            variant='outline'
            size='sm'
            className='h-7 w-full gap-1.5 text-xs'
            onClick={() => {
              navigator.clipboard.writeText(
                `Payout ${item.payoutId}: Gross ${currencySymbol}${item.amount}, Net ${currencySymbol}${netAmount}, Fee ${currencySymbol}${item.fee} to ${item.name}`
              )
              toast.success('Settlement breakdown copied')
            }}
          >
            <IconPlaceholder
              lucide='CopyIcon'
              tabler='IconCopy'
              hugeicons='CopyIcon'
              phosphor='CopyIcon'
              remixicon='RiFileCopyLine'
              className='size-3'
            />
            Copy Breakdown
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}

const AVAILABLE_LIQUIDITY = 250000

const TreasurySimulatorPopover = ({
  items,
  onExecuteScheduled,
  canUndo,
  onUndoExecute
}: {
  items: Item[]
  onExecuteScheduled: () => void
  canUndo: boolean
  onUndoExecute: () => void
}) => {
  const [open, setOpen] = useState(false)

  const scheduledItems = items.filter(i => i.status === 'scheduled')
  const scheduledCount = scheduledItems.length

  const simulatedItems = scheduledItems
  const simulatedVolume = simulatedItems.reduce((acc, i) => acc + i.amount, 0)
  const simulatedFees = simulatedItems.reduce((acc, i) => acc + i.fee, 0)
  const netOutflow = simulatedVolume - simulatedFees

  const remainingBuffer = AVAILABLE_LIQUIDITY - netOutflow
  const consumedPercent = Math.min(100, Math.round((netOutflow / AVAILABLE_LIQUIDITY) * 100))

  const health: 'healthy' | 'tight' | 'shortfall' =
    remainingBuffer < 0 ? 'shortfall' : remainingBuffer < AVAILABLE_LIQUIDITY * 0.3 ? 'tight' : 'healthy'

  const healthMeta = {
    healthy: {
      label: 'Healthy',
      textClass: 'text-emerald-600 dark:text-emerald-400',
      barClass: 'bg-emerald-600 dark:bg-emerald-400'
    },
    tight: {
      label: 'Tight',
      textClass: 'text-amber-600 dark:text-amber-400',
      barClass: 'bg-amber-600 dark:bg-amber-400'
    },
    shortfall: { label: 'Shortfall', textClass: 'text-destructive', barClass: 'bg-destructive' }
  }[health]

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant='outline' className='gap-1.5'>
          <IconPlaceholder
            lucide='TrendingUpIcon'
            tabler='IconTrendingUp'
            hugeicons='TradeUpIcon'
            phosphor='TrendUpIcon'
            remixicon='RiLineChartLine'
            className='size-3.5'
          />
          Treasury Simulator
          {scheduledCount > 0 && (
            <Badge variant='outline' className='bg-card h-5 rounded-sm px-1.5 text-sm font-medium'>
              {scheduledCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent collisionPadding={16} align='end' className='w-80 gap-0 p-0'>
        <div className='flex items-center justify-between gap-2.5 border-b p-2'>
          <div className='flex items-center gap-2.5'>
            <span className='bg-primary/10 text-primary flex size-8 shrink-0 items-center justify-center rounded-md'>
              <IconPlaceholder
                lucide='TrendingUpIcon'
                tabler='IconTrendingUp'
                hugeicons='TradeUpIcon'
                phosphor='TrendUpIcon'
                remixicon='RiLineChartLine'
                className='size-4'
              />
            </span>
            <h4 className='text-sm font-semibold'>Treasury Simulator</h4>
          </div>
        </div>

        <div className='grid grid-cols-2 gap-3 px-3.5 pt-2.5'>
          <div>
            <p className='text-muted-foreground text-[11px]'>Transfers</p>
            <p className='text-foreground text-xl font-semibold tabular-nums'>{simulatedItems.length}</p>
          </div>
          <div>
            <p className='text-muted-foreground text-[11px]'>Net Outflow</p>
            <p className='text-primary text-xl font-semibold tabular-nums'>{formatCurrency(netOutflow)}</p>
          </div>
        </div>
        <p className='text-muted-foreground px-3.5 pt-1 pb-2.5 text-[11px]'>
          {formatCurrency(simulatedVolume)} gross - {formatCurrency(simulatedFees)} fees
        </p>

        <div className='border-t px-3.5 py-2.5'>
          <div className='flex items-center justify-between gap-2'>
            <span className='text-xs font-medium'>Liquidity Health</span>
            <span className={cn('text-[11px] font-semibold', healthMeta.textClass)}>{healthMeta.label}</span>
          </div>
          <div className='bg-muted mt-2 h-1.5 w-full overflow-hidden rounded-full'>
            <div
              className={cn('h-full rounded-full transition-all duration-300', healthMeta.barClass)}
              style={{ width: `${consumedPercent}%` }}
            />
          </div>
          <p className='text-muted-foreground mt-1.5 text-[11px]'>
            {formatCurrency(Math.abs(remainingBuffer))} {remainingBuffer >= 0 ? 'left' : 'short'} of{' '}
            {formatCurrency(AVAILABLE_LIQUIDITY)}
          </p>
        </div>

        <div className='border-t p-3'>
          {scheduledCount > 0 ? (
            <Button
              size='sm'
              className='h-8 w-full gap-1.5 text-xs'
              onClick={event => {
                event.preventDefault()
                onExecuteScheduled()
              }}
            >
              <IconPlaceholder
                lucide='CheckCircle2Icon'
                tabler='IconCircleCheck'
                hugeicons='CheckmarkCircle02Icon'
                phosphor='CheckCircleIcon'
                remixicon='RiCheckboxCircleLine'
                className='size-3.5'
              />
              Execute All Scheduled ({scheduledCount})
            </Button>
          ) : (
            <div className='space-y-2'>
              <div className='text-muted-foreground bg-muted/40 flex items-center justify-center gap-1.5 rounded-md py-2 text-xs'>
                <IconPlaceholder
                  lucide='CheckCircle2Icon'
                  tabler='IconCircleCheck'
                  hugeicons='CheckmarkCircle02Icon'
                  phosphor='CheckCircleIcon'
                  remixicon='RiCheckboxCircleLine'
                  className='size-3.5'
                />
                All scheduled payouts processed
              </div>
              {canUndo && (
                <Button
                  variant='outline'
                  size='sm'
                  className='h-8 w-full gap-1.5 text-xs'
                  onClick={event => {
                    event.preventDefault()
                    onUndoExecute()
                  }}
                >
                  <IconPlaceholder
                    lucide='Undo2Icon'
                    tabler='IconArrowBackUp'
                    hugeicons='Undo02Icon'
                    phosphor='ArrowCounterClockwiseIcon'
                    remixicon='RiArrowGoBackLine'
                    className='size-3.5'
                  />
                  Undo Execution
                </Button>
              )}
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}

const ColumnVisibilityMenu = <TData,>({ table }: { table: TanstackTable<TData> }) => {
  const isMobile = useIsMobile()

  const groupsWithColumns = COLUMN_GROUPS.map(group => ({
    group,
    columns: group.columnIds.map(id => table.getColumn(id)).filter(Boolean)
  }))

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
      {isMobile ? (
        <DropdownMenuContent
          align='end'
          collisionPadding={16}
          className='max-h-[min(24rem,var(--radix-dropdown-menu-content-available-height))] w-56 max-w-[calc(100vw-2rem)] overflow-y-auto'
        >
          {groupsWithColumns.map(({ group, columns }, index) => {
            const visibleCount = columns.filter(col => col!.getIsVisible()).length

            return (
              <DropdownMenuGroup key={group.label}>
                {index > 0 && <DropdownMenuSeparator />}
                <DropdownMenuLabel className='text-muted-foreground flex items-center gap-1.5 text-xs font-medium'>
                  {cloneElement(group.icon, { className: 'size-3.5' })}
                  <span>{group.label}</span>
                  <span className='text-muted-foreground shasdow-xs bg-card ml-auto flex size-5 items-center justify-center rounded-sm border text-xs'>
                    {visibleCount}
                  </span>
                </DropdownMenuLabel>
                {columns.map(column => (
                  <DropdownMenuCheckboxItem
                    key={column!.id}
                    checked={column!.getIsVisible()}
                    onCheckedChange={value => column!.toggleVisibility(!!value)}
                    onSelect={e => e.preventDefault()}
                  >
                    {COLUMN_LABELS[column!.id] ?? column!.id}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuGroup>
            )
          })}
        </DropdownMenuContent>
      ) : (
        <DropdownMenuContent collisionPadding={16} align='end' className='w-56'>
          <DropdownMenuGroup>
            {groupsWithColumns.map(({ group, columns }) => {
              const visibleCount = columns.filter(col => col!.getIsVisible()).length

              return (
                <DropdownMenuSub key={group.label}>
                  <DropdownMenuSubTrigger>
                    {cloneElement(group.icon, { className: 'size-4' })}
                    <span>{group.label}</span>
                    <span className='text-muted-foreground shasdow-xs bg-card mr-auto flex size-5 items-center justify-center rounded-sm border text-xs'>
                      {visibleCount}
                    </span>
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent collisionPadding={16} className='w-52'>
                    {columns.map(column => (
                      <DropdownMenuCheckboxItem
                        key={column!.id}
                        checked={column!.getIsVisible()}
                        onCheckedChange={value => column!.toggleVisibility(!!value)}
                        onSelect={e => e.preventDefault()}
                      >
                        {COLUMN_LABELS[column!.id] ?? column!.id}
                      </DropdownMenuCheckboxItem>
                    ))}
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
              )
            })}
          </DropdownMenuGroup>
        </DropdownMenuContent>
      )}
    </DropdownMenu>
  )
}

const SavedViewsPopover = ({
  views,
  data,
  onApply,
  onSave,
  onDelete,
  canSave
}: {
  views: SavedView[]
  data: Item[]
  onApply: (view: SavedView) => void
  onSave: (name: string) => void
  onDelete: (id: string) => void
  canSave: boolean
}) => {
  const isMobile = useIsMobile()
  const [open, setOpen] = useState(false)
  const [isNaming, setIsNaming] = useState(false)
  const [name, setName] = useState('')

  const handleSave = () => {
    const trimmed = name.trim()

    if (!trimmed) return
    onSave(trimmed)
    setName('')
    setIsNaming(false)
  }

  return (
    <Popover
      open={open}
      onOpenChange={value => {
        setOpen(value)

        if (!value) {
          setIsNaming(false)
          setName('')
        }
      }}
    >
      <PopoverTrigger asChild>
        <Button variant='outline' className='gap-1.5 text-xs'>
          <IconPlaceholder
            lucide='BookmarkIcon'
            tabler='IconBookmark'
            hugeicons='Bookmark02Icon'
            phosphor='BookmarkSimpleIcon'
            remixicon='RiBookmarkLine'
            className='size-3.5'
          />
          Views
          {views.length > 0 && (
            <Badge variant='outline' className='bg-card ml-1 h-5 rounded-sm px-1.5 text-xs'>
              {views.length}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align='start'
        collisionPadding={isMobile ? 16 : undefined}
        className={cn('w-72 gap-0 p-0', isMobile && 'max-w-[calc(100vw-2rem)]')}
      >
        <div className='border-b p-3'>
          <h4 className='text-sm font-semibold'>Saved Views</h4>
          <p className='text-muted-foreground text-xs'>Jump to a saved filter combination</p>
        </div>
        <div className='flex max-h-64 flex-col gap-0.5 overflow-y-auto p-1.5'>
          {views.length === 0 ? (
            <p className='text-muted-foreground px-2 py-4 text-center text-xs'>No saved views yet</p>
          ) : (
            views.map(view => {
              const matchCount = data.filter(item => matchesFilterRules(item, view.filterRules)).length

              return (
                <div key={view.id} className='group hover:bg-muted flex items-center gap-1 rounded-md px-2 py-1.5'>
                  <button
                    type='button'
                    onClick={() => {
                      onApply(view)
                      setOpen(false)
                    }}
                    className='flex min-w-0 flex-1 flex-col items-start text-left'
                  >
                    <span className='text-foreground truncate text-sm font-medium'>{view.name}</span>
                    <span className='text-muted-foreground text-[11px]'>
                      {matchCount} payout{matchCount === 1 ? '' : 's'} · {view.filterRules.length} filter
                      {view.filterRules.length === 1 ? '' : 's'}
                    </span>
                  </button>
                  <button
                    type='button'
                    onClick={() => onDelete(view.id)}
                    className='text-muted-foreground hover:text-destructive flex size-6 shrink-0 items-center justify-center rounded-sm opacity-0 transition-opacity group-hover:opacity-100'
                    aria-label={`Delete ${view.name} view`}
                  >
                    <IconPlaceholder
                      lucide='Trash2Icon'
                      tabler='IconTrash'
                      hugeicons='Delete02Icon'
                      phosphor='TrashIcon'
                      remixicon='RiDeleteBinLine'
                      className='size-3.5'
                    />
                  </button>
                </div>
              )
            })
          )}
        </div>
        <div className='border-t p-2'>
          {isNaming ? (
            <div className='flex items-center gap-1.5'>
              <Input
                autoFocus
                placeholder='View name...'
                value={name}
                onChange={e => setName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSave()}
                className='h-8 text-xs'
              />
              <Button size='icon' className='size-8 shrink-0' disabled={!name.trim()} onClick={handleSave}>
                <IconPlaceholder
                  lucide='CheckIcon'
                  tabler='IconCheck'
                  hugeicons='Tick02Icon'
                  phosphor='CheckIcon'
                  remixicon='RiCheckLine'
                  className='size-4'
                />
              </Button>
              <Button
                size='icon'
                variant='ghost'
                className='size-8 shrink-0'
                onClick={() => {
                  setIsNaming(false)
                  setName('')
                }}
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
          ) : (
            <Button
              variant='outline'
              size='sm'
              className='h-8 w-full gap-1.5 text-xs'
              disabled={!canSave}
              onClick={() => setIsNaming(true)}
            >
              <IconPlaceholder
                lucide='PlusIcon'
                tabler='IconPlus'
                hugeicons='PlusSignIcon'
                phosphor='PlusIcon'
                remixicon='RiAddLine'
                className='size-3.5'
              />
              Save current filters as view
            </Button>
          )}
        </div>
      </PopoverContent>
    </Popover>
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
}) => {
  const isMobile = useIsMobile()

  return (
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
      <DropdownMenuContent
        align='end'
        collisionPadding={isMobile ? 16 : undefined}
        className={cn('w-64', isMobile && 'max-w-[calc(100vw-2rem)]')}
      >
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
          <span className='text-sm'>Column lines</span>
          <Switch checked={columnLines} onCheckedChange={onColumnLinesChange} onClick={e => e.stopPropagation()} />
        </div>
        <div className='flex items-center justify-between gap-2 px-2 py-1.5'>
          <span className='text-sm'>Row stripes</span>
          <Switch checked={rowStripes} onCheckedChange={onRowStripesChange} onClick={e => e.stopPropagation()} />
        </div>
        <DropdownMenuSeparator />
        <p className='text-muted-foreground px-2 pt-1.5 pb-1 text-xs font-medium'>Columns</p>
        <div className='flex items-center justify-between gap-2 px-2 py-1.5'>
          <span className='text-sm'>Movable columns</span>
          <Switch
            checked={movableColumns}
            onCheckedChange={onMovableColumnsChange}
            onClick={e => e.stopPropagation()}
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
}

const PaymentDatePicker = ({ value, onChange }: { value: string; onChange: (value: string) => void }) => {
  const [open, setOpen] = useState(false)
  const selectedDate = value ? new Date(value) : undefined

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant='outline' className='w-full justify-start gap-2 font-normal'>
          <IconPlaceholder
            lucide='CalendarIcon'
            tabler='IconCalendar'
            hugeicons='Calendar04Icon'
            phosphor='CalendarBlankIcon'
            remixicon='RiCalendarLine'
            className='size-4'
          />
          {value || <span className='text-muted-foreground'>Pick a date</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent collisionPadding={16} align='start' className='w-auto p-0'>
        <Calendar
          mode='single'
          selected={selectedDate && !Number.isNaN(selectedDate.getTime()) ? selectedDate : undefined}
          defaultMonth={selectedDate && !Number.isNaN(selectedDate.getTime()) ? selectedDate : undefined}
          onSelect={date => {
            if (!date) return

            onChange(date.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }))
            setOpen(false)
          }}
        />
      </PopoverContent>
    </Popover>
  )
}

const PayoutFormDialog = ({
  open,
  onOpenChange,
  initialData,
  onSave
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialData?: Item | null
  onSave: (data: Omit<Item, 'id'> & { id?: string }) => void
}) => {
  const isEditing = !!initialData?.id
  const [name, setName] = useState(initialData?.name ?? '')
  const [category, setCategory] = useState<Item['category']>(initialData?.category ?? 'employee')
  const [country, setCountry] = useState(initialData?.country ?? 'US')
  const [currency, setCurrency] = useState<Item['currency']>(initialData?.currency ?? 'USD')
  const [amountStr, setAmountStr] = useState(initialData?.amount ? String(initialData.amount) : '1000')

  const [date, setDate] = useState(
    initialData?.date ?? new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
  )

  const [status, setStatus] = useState<Item['status']>(initialData?.status ?? 'scheduled')
  const [avatar, setAvatar] = useState(initialData?.avatar ?? AVATAR_PRESETS[0])
  const fileInputRef = useRef<HTMLInputElement>(null)

  const numAmount = Math.max(0, parseFloat(amountStr) || 0)
  const calculatedFee = Number((numAmount * 0.015).toFixed(2))
  const calculatedNet = Math.max(0, numAmount - calculatedFee)

  const initials =
    (name.trim() || 'New Rep')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(p => p[0].toUpperCase())
      .join('') || 'NR'

  const handleAvatarFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]

    if (!file) return
    const reader = new FileReader()

    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatar(reader.result)
      }
    }

    reader.readAsDataURL(file)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!name.trim()) {
      toast.error('Recipient name is required')

      return
    }

    const payoutId = initialData?.payoutId ?? `PO-${Math.floor(51000 + Math.random() * 900)}`

    onSave({
      ...(initialData?.id ? { id: initialData.id } : {}),
      payoutId,
      name: name.trim(),
      email: initialData?.email ?? `${name.trim().toLowerCase().replace(/\s+/g, '.')}@shadcnstudio.com`,
      category,
      country,
      currency,
      amount: numAmount,
      fee: calculatedFee,
      date,
      status,
      avatar,
      avatarFallback: initials
    })
    onOpenChange(false)
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className='flex w-full flex-col gap-0 sm:max-w-lg!'>
        <SheetHeader className='border-b pb-4'>
          <SheetTitle>{isEditing ? 'Edit Payout' : 'Add a new payout'}</SheetTitle>
          <SheetDescription>
            Enter recipient settlement details — everything else can be configured later.
          </SheetDescription>
        </SheetHeader>

        <form onSubmit={handleSubmit} className='flex flex-1 flex-col overflow-y-auto'>
          <div className='flex flex-col gap-4 px-6 py-4'>
            {/* Live Preview Card */}
            <div className='bg-muted/40 flex items-center justify-between rounded-xl border p-3.5'>
              <div className='flex items-center gap-3'>
                <Avatar className='size-10 after:hidden'>
                  <AvatarImage src={avatar} alt={name || 'Preview'} />
                  <AvatarFallback>{initials}</AvatarFallback>
                </Avatar>
                <div className='flex flex-col'>
                  <span className='text-foreground text-sm font-medium'>{name.trim() || 'New recipient'}</span>
                  <span className='text-muted-foreground text-xs capitalize'>
                    {category} · {countryFlag(country)} {COUNTRY_NAMES[country] ?? country} · {currency}
                  </span>
                </div>
              </div>
              <div className='text-right'>
                <span className='text-foreground text-sm font-semibold'>{formatCurrency(numAmount, currency)}</span>
                <p className='text-muted-foreground text-[11px]'>Net {formatCurrency(calculatedNet, currency)}</p>
              </div>
            </div>

            {/* Avatar Selection - Clean and no clipping */}
            <div className='space-y-2'>
              <Label className='text-xs'>Recipient Avatar</Label>
              <div className='flex items-center gap-2.5 overflow-x-auto p-1 max-sm:flex-wrap'>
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
                            className='size-2.5 stroke-3'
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

            <div className='space-y-1.5'>
              <Label className='text-xs'>Recipient Name</Label>
              <Input placeholder='Jordan Blake' value={name} onChange={e => setName(e.target.value)} required />
            </div>

            <div className='grid grid-cols-2 gap-3'>
              <div className='space-y-1.5'>
                <Label className='text-xs'>Category</Label>
                <Select value={category} onValueChange={(val: string) => val && setCategory(val as Item['category'])}>
                  <SelectTrigger className='w-full'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value='employee'>Employee</SelectItem>
                      <SelectItem value='contractor'>Contractor</SelectItem>
                      <SelectItem value='freelancer'>Freelancer</SelectItem>
                      <SelectItem value='agency'>Agency</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
              <div className='space-y-1.5'>
                <Label className='text-xs'>Country</Label>
                <Select value={country} onValueChange={(val: string) => val && setCountry(val)}>
                  <SelectTrigger className='w-full'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {Object.entries(COUNTRY_NAMES).map(([code, cName]) => (
                        <SelectItem key={code} value={code}>
                          {cName}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className='grid grid-cols-2 gap-3'>
              <div className='space-y-1.5'>
                <Label className='text-xs'>Currency</Label>
                <Select value={currency} onValueChange={(val: string) => val && setCurrency(val as Item['currency'])}>
                  <SelectTrigger className='w-full'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value='USD'>USD ($)</SelectItem>
                      <SelectItem value='EUR'>EUR (€)</SelectItem>
                      <SelectItem value='GBP'>GBP (£)</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
              <div className='space-y-1.5'>
                <Label className='text-xs'>Gross Amount</Label>
                <Input
                  type='number'
                  step='0.01'
                  value={amountStr}
                  onChange={e => setAmountStr(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className='grid grid-cols-2 gap-3'>
              <div className='space-y-1.5'>
                <Label className='text-xs'>Payment Date</Label>
                <PaymentDatePicker value={date} onChange={setDate} />
              </div>
              <div className='space-y-1.5'>
                <Label className='text-xs'>Initial Status</Label>
                <Select value={status} onValueChange={(val: string) => val && setStatus(val as Item['status'])}>
                  <SelectTrigger className='w-full'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value='scheduled'>Scheduled</SelectItem>
                      <SelectItem value='paid'>Paid</SelectItem>
                      <SelectItem value='on-hold'>On-Hold</SelectItem>
                      <SelectItem value='failed'>Failed</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <SheetFooter className='flex-row justify-end gap-2 border-t px-6 py-4'>
            <SheetClose asChild>
              <Button type='button' variant='outline'>
                Cancel
              </Button>
            </SheetClose>
            <Button type='submit'>{isEditing ? 'Save changes' : 'Add payout'}</Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}

function RowActions({
  item,
  onEdit,
  onDelete,
  onStatusChange
}: {
  item: Item
  onEdit: () => void
  onDelete: () => void
  onStatusChange: (status: Item['status']) => void
}) {
  const [deleteOpen, setDeleteOpen] = useState(false)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant='ghost' size='icon' className='text-muted-foreground hover:text-foreground size-8'>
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
          <DropdownMenuItem onClick={onEdit}>
            <IconPlaceholder
              lucide='PencilIcon'
              tabler='IconPencil'
              hugeicons='PencilEdit02Icon'
              phosphor='PencilSimpleIcon'
              remixicon='RiPencilLine'
              className='size-4'
            />
            <span>Edit details</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          {item.status !== 'paid' && (
            <DropdownMenuItem onClick={() => onStatusChange('paid')}>
              <IconPlaceholder
                lucide='CheckCircle2Icon'
                tabler='IconCircleCheck'
                hugeicons='CheckmarkCircle02Icon'
                phosphor='CheckCircleIcon'
                remixicon='RiCheckboxCircleLine'
                className='size-4'
              />
              <span>Mark as paid</span>
            </DropdownMenuItem>
          )}
          {item.status !== 'on-hold' && (
            <DropdownMenuItem onClick={() => onStatusChange('on-hold')}>
              <IconPlaceholder
                lucide='AlertCircleIcon'
                tabler='IconAlertCircle'
                hugeicons='AlertCircleIcon'
                phosphor='WarningCircleIcon'
                remixicon='RiAlertLine'
              />
              <span>Put on-hold</span>
            </DropdownMenuItem>
          )}
          {item.status === 'failed' && (
            <DropdownMenuItem onClick={() => onStatusChange('scheduled')}>
              <IconPlaceholder
                lucide='RotateCcwIcon'
                tabler='IconRotateClockwise2'
                hugeicons='RefreshIcon'
                phosphor='ArrowCounterClockwiseIcon'
                remixicon='RiRefreshLine'
                className='size-4'
              />
              <span>Retry payout</span>
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem variant='destructive' onClick={() => setDeleteOpen(true)}>
            <IconPlaceholder
              lucide='Trash2Icon'
              tabler='IconTrash'
              hugeicons='Delete02Icon'
              phosphor='TrashIcon'
              remixicon='RiDeleteBinLine'
              className='size-4'
            />
            <span>Delete payout</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete payout {item.payoutId}?</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove the disbursement for <strong>{item.name}</strong> (
              {formatCurrency(item.amount, item.currency)}). This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className='bg-destructive text-destructive-foreground hover:bg-destructive/90'
              onClick={onDelete}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

const PayoutDatatable = ({ data: initialData }: { data: Item[] }) => {
  const [data, setData] = useState<Item[]>(initialData)
  const [sorting, setSorting] = useState<SortingState>([])
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 7 })
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({ fee: false, country: false })
  const [columnOrder, setColumnOrder] = useState<ColumnOrderState>([])

  const [columnPinning, setColumnPinning] = useState<ColumnPinningState>({})

  // Interactive status card filter
  const [statusCardFilter, setStatusCardFilter] = useState<Item['status'] | null>(null)

  // Appearance state
  const [density, setDensity] = useState<'compact' | 'comfortable'>('compact')
  const [columnLines, setColumnLines] = useState(false)
  const [rowStripes, setRowStripes] = useState(false)
  const [movableColumns, setMovableColumns] = useState(true)

  // Filter rules state
  const [filterRules, setFilterRules] = useState<FilterRule[]>([])
  const [searchQuery, setSearchQuery] = useState('')

  // Saved views state
  const [savedViews, setSavedViews] = useState<SavedView[]>(DEFAULT_SAVED_VIEWS)

  // Dialog state
  const [formDialogOpen, setFormDialogOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<Item | null>(null)
  const [bulkDeleteDialogOpen, setBulkDeleteDialogOpen] = useState(false)

  // Computed KPI metrics with micro-sparklines
  const kpiMetrics = useMemo(() => {
    const totalCount = data.length
    const totalVolume = data.reduce((acc, i) => acc + i.amount, 0)

    const paidItems = data.filter(i => i.status === 'paid')
    const paidVolume = paidItems.reduce((acc, i) => acc + i.amount, 0)

    const scheduledItems = data.filter(i => i.status === 'scheduled')
    const scheduledVolume = scheduledItems.reduce((acc, i) => acc + i.amount, 0)

    const holdItems = data.filter(i => i.status === 'on-hold')
    const holdCount = holdItems.length

    const failedItems = data.filter(i => i.status === 'failed')
    const failedCount = failedItems.length

    return {
      totalCount,
      totalVolume,
      paidCount: paidItems.length,
      paidVolume,
      scheduledCount: scheduledItems.length,
      scheduledVolume,
      holdCount,
      failedCount,
      paidPercent: totalVolume ? Math.round((paidVolume / totalVolume) * 100) : 0,
      scheduledPercent: totalVolume ? Math.round((scheduledVolume / totalVolume) * 100) : 0,
      paidSpark: [32000, 39000, 44000, 48000, 53000, Math.round(paidVolume)],
      scheduledSpark: [41000, 45000, 52000, 50000, 58000, Math.round(scheduledVolume)],
      holdSpark: [4, 7, 5, 8, 6, holdCount],
      failedSpark: [8, 6, 7, 5, 6, failedCount],
      segments: [
        {
          label: 'Paid',
          count: paidItems.length,
          percent: totalCount ? (paidItems.length / totalCount) * 100 : 0,
          colorClass: 'bg-emerald-600 dark:bg-emerald-400',
          dotClass: 'bg-emerald-600 dark:bg-emerald-400'
        },
        {
          label: 'Scheduled',
          count: scheduledItems.length,
          percent: totalCount ? (scheduledItems.length / totalCount) * 100 : 0,
          colorClass: 'bg-sky-600 dark:bg-sky-400',
          dotClass: 'bg-sky-600 dark:bg-sky-400'
        },
        {
          label: 'On-Hold',
          count: holdCount,
          percent: totalCount ? (holdCount / totalCount) * 100 : 0,
          colorClass: 'bg-amber-600 dark:bg-amber-400',
          dotClass: 'bg-amber-600 dark:bg-amber-400'
        },
        {
          label: 'Failed',
          count: failedCount,
          percent: totalCount ? (failedCount / totalCount) * 100 : 0,
          colorClass: 'bg-destructive',
          dotClass: 'bg-destructive'
        }
      ]
    }
  }, [data])

  // Filter application
  const filteredData = useMemo(() => {
    return data.filter(item => {
      // 1. Status Card Click Filter
      if (statusCardFilter && item.status !== statusCardFilter) return false

      // 2. Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase()
        const matchesName = item.name.toLowerCase().includes(q)
        const matchesEmail = item.email.toLowerCase().includes(q)
        const matchesId = item.payoutId.toLowerCase().includes(q)
        const matchesCountry = (COUNTRY_NAMES[item.country] ?? item.country).toLowerCase().includes(q)

        if (!matchesName && !matchesEmail && !matchesId && !matchesCountry) return false
      }

      // 4. Custom Filter Rules
      if (!matchesFilterRules(item, filterRules)) return false

      return true
    })
  }, [data, statusCardFilter, searchQuery, filterRules])

  // Row update handlers
  const handleItemSave = (saved: Omit<Item, 'id'> & { id?: string }) => {
    if (saved.id) {
      setData(prev => prev.map(i => (i.id === saved.id ? (saved as Item) : i)))
      toast.success('Payout updated')
    } else {
      const newItem: Item = { ...saved, id: String(Date.now()) }

      setData(prev => [newItem, ...prev])
      toast.success('New payout added')
    }
  }

  const handleDeleteItem = (id: string) => {
    setData(prev => prev.filter(i => i.id !== id))
    toast.success('Payout deleted')
  }

  const handleStatusChange = (id: string, status: Item['status']) => {
    setData(prev => prev.map(i => (i.id === id ? { ...i, status } : i)))
    toast.success(`Payout marked as ${status}`)
  }

  const [lastExecutedIds, setLastExecutedIds] = useState<string[] | null>(null)

  const handleExecuteAllScheduled = () => {
    const scheduledIds = data.filter(i => i.status === 'scheduled').map(i => i.id)

    setData(prev => prev.map(i => (i.status === 'scheduled' ? { ...i, status: 'paid' } : i)))
    setLastExecutedIds(scheduledIds)
    toast.success(`Executed ${scheduledIds.length} scheduled transfers`)
  }

  const handleUndoExecute = () => {
    if (!lastExecutedIds) return

    setData(prev => prev.map(i => (lastExecutedIds.includes(i.id) ? { ...i, status: 'scheduled' } : i)))
    toast.success(`Restored ${lastExecutedIds.length} transfers to scheduled`)
    setLastExecutedIds(null)
  }

  // Bulk actions
  const selectedRowIds = Object.keys(rowSelection).filter(k => rowSelection[k])

  const selectedItems = useMemo(
    () => selectedRowIds.map(idx => filteredData[parseInt(idx, 10)]).filter(Boolean),
    [selectedRowIds, filteredData]
  )

  const selectedGross = useMemo(() => selectedItems.reduce((acc, i) => acc + i.amount, 0), [selectedItems])

  const handleBulkMarkPaid = () => {
    const ids = new Set(selectedItems.map(i => i.id))

    setData(prev => prev.map(i => (ids.has(i.id) ? { ...i, status: 'paid' } : i)))
    setRowSelection({})
    toast.success(`Marked ${ids.size} payouts as paid`)
  }

  const handleBulkHold = () => {
    const ids = new Set(selectedItems.map(i => i.id))

    setData(prev => prev.map(i => (ids.has(i.id) ? { ...i, status: 'on-hold' } : i)))
    setRowSelection({})
    toast.success(`Put ${ids.size} payouts on hold`)
  }

  const handleBulkDelete = () => {
    const ids = new Set(selectedItems.map(i => i.id))

    setData(prev => prev.filter(i => !ids.has(i.id)))
    setRowSelection({})
    setBulkDeleteDialogOpen(false)
    toast.success(`Deleted ${ids.size} payouts`)
  }

  const buildExportTable = () => [
    ['Payout ID', 'Name', 'Email', 'Amount', 'Fee', 'Status', 'Currency', 'Country', 'Date'],
    ...filteredData.map(i => [i.payoutId, i.name, i.email, i.amount, i.fee, i.status, i.currency, i.country, i.date])
  ]

  const exportCsv = () => {
    const exportTable = buildExportTable()
    const csv = exportTable.map(row => row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(',')).join('\n')

    downloadFile(csv, 'payouts.csv', 'text/csv;charset=utf-8;')
    toast.success(`Exported ${exportTable.length - 1} rows as CSV`)
  }

  const exportExcel = () => {
    const exportTable = buildExportTable()
    const tsv = exportTable.map(row => row.join('\t')).join('\n')

    downloadFile(tsv, 'payouts.xls', 'application/vnd.ms-excel')
    toast.success(`Exported ${exportTable.length - 1} rows as Excel`)
  }

  const exportJson = () => {
    const [headers, ...body] = buildExportTable()
    const records = body.map(row => Object.fromEntries(headers.map((header, index) => [header, row[index]])))

    downloadFile(JSON.stringify(records, null, 2), 'payouts.json', 'application/json')
    toast.success(`Exported ${records.length} rows as JSON`)
  }

  const exportPdf = () => {
    printHtml(buildPrintHtml('Payouts', buildExportTable()))
  }

  const handleBulkExport = () => {
    const headers = ['Payout ID', 'Recipient', 'Email', 'Amount', 'Fee', 'Currency', 'Status', 'Date']

    const rows = selectedItems.map(i => [
      i.payoutId,
      i.name,
      i.email,
      i.amount.toFixed(2),
      i.fee.toFixed(2),
      i.currency,
      i.status,
      i.date
    ])

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.setAttribute('download', 'selected-payouts.csv')
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    toast.success(`Exported ${selectedItems.length} records to CSV`)
  }

  const maxAmount = useMemo(() => Math.max(...data.map(item => item.amount), 1), [data])

  // Columns definition: Status in 3rd place, Reference/Category in 4th place
  const columns = useMemo<ColumnDef<Item>[]>(
    () => [
      {
        id: 'select',
        header: ({ table }) => (
          <div className='flex items-center justify-center'>
            <Checkbox
              checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && 'indeterminate')}
              onCheckedChange={value => table.toggleAllPageRowsSelected(!!value)}
              aria-label='Select all'
            />
          </div>
        ),
        cell: ({ row }) => (
          <div className='flex items-center justify-center'>
            <Checkbox
              checked={row.getIsSelected()}
              onCheckedChange={value => row.toggleSelected(!!value)}
              aria-label='Select row'
            />
          </div>
        ),
        size: 38,
        enableSorting: false,
        enableHiding: false
      },
      {
        accessorFn: row => row.name,
        id: 'recipient',
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Recipient'
            movableColumnIds={MOVABLE_COLUMN_IDS}
            icon={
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
          const item = row.original

          return (
            <div className='flex items-center gap-2.5'>
              <Avatar className='size-9 shrink-0 after:hidden'>
                <AvatarImage src={item.avatar} alt={item.name} loading='lazy' />
                <AvatarFallback className='text-xs font-semibold'>{item.avatarFallback}</AvatarFallback>
              </Avatar>
              <div className='flex min-w-0 flex-col gap-0.5'>
                <div className='flex min-w-0 items-center gap-1.5'>
                  <span className='text-foreground truncate text-sm font-semibold tracking-tight'>{item.name}</span>
                  <span className='inline-flex shrink-0 items-center gap-0.5 rounded-full border border-emerald-600/20 bg-emerald-600/10 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-600 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-400'>
                    <IconPlaceholder
                      lucide='ShieldCheckIcon'
                      tabler='IconShieldCheck'
                      hugeicons='ShieldCheck'
                      phosphor='ShieldCheckIcon'
                      remixicon='RiShieldCheckLine'
                      className='size-2.5'
                    />
                    Verified
                  </span>
                </div>
                <div className='text-muted-foreground flex items-center gap-1 truncate text-xs'>
                  <IconPlaceholder
                    lucide='MailIcon'
                    tabler='IconMail'
                    hugeicons='MailIcon'
                    phosphor='EnvelopeIcon'
                    remixicon='RiMailLine'
                    className='size-3 shrink-0 opacity-70'
                  />
                  <span className='truncate'>{item.email}</span>
                </div>
              </div>
            </div>
          )
        },
        size: 210
      },
      {
        accessorKey: 'currency',
        id: 'method',
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Method'
            movableColumnIds={MOVABLE_COLUMN_IDS}
            icon={
              <IconPlaceholder
                lucide='CreditCardIcon'
                tabler='IconCreditCard'
                hugeicons='CreditCardIcon'
                phosphor='CreditCardIcon'
                remixicon='RiBankCardLine'
              />
            }
          />
        ),
        cell: ({ row }) => {
          const item = row.original
          const method = SETTLEMENT_METHODS[item.currency] ?? SETTLEMENT_METHODS.USD
          const bankLast4 = String(((parseInt(item.id, 10) * 1234 + 1000) % 9000) + 1000)

          return (
            <div className='flex flex-col gap-0.5'>
              <div className='flex items-center gap-1.5'>
                {cloneElement(method.icon, { className: 'size-3.5 text-muted-foreground shrink-0' })}
                <span className='text-foreground truncate text-sm font-medium'>{method.name}</span>
              </div>
              <div className='text-muted-foreground flex items-center gap-1.5 text-xs'>
                <span className='truncate'>{method.bank}</span>
                <span className='text-muted-foreground/40'>•</span>
                <span className='shrink-0 font-mono text-[11px]'>•••• {bankLast4}</span>
              </div>
            </div>
          )
        },
        size: 160
      },
      {
        id: 'trend',
        header: () => (
          <span className='flex items-center gap-1.5 text-sm font-medium'>
            <IconPlaceholder
              lucide='TrendingUpIcon'
              tabler='IconTrendingUp'
              hugeicons='TradeUpIcon'
              phosphor='TrendUpIcon'
              remixicon='RiLineChartLine'
              className='size-3.5 shrink-0'
            />
            Cadence
          </span>
        ),
        cell: ({ row }) => {
          const { history, growthRate } = getPayoutTrend(row.original)

          return (
            <PayoutSparkline
              id={row.original.id}
              history={history}
              growthRate={growthRate}
              currency={row.original.currency}
              dateStr={row.original.date}
            />
          )
        },
        size: 175
      },
      {
        accessorKey: 'status',
        id: 'status',
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Status'
            movableColumnIds={MOVABLE_COLUMN_IDS}
            icon={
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
          const item = row.original
          const cfg = STATUS_CONFIG[item.status]
          const stepInfo = STATUS_STEPS[item.status]

          return (
            <div className='flex flex-col gap-1'>
              <div className='flex items-center gap-1.5'>
                <Badge
                  variant='outline'
                  className={cn(
                    'gap-1.5 rounded-md px-2.5 py-0.5 text-xs font-semibold capitalize shadow-2xs',
                    cfg.badgeClass
                  )}
                >
                  <span className={cn('size-1.5 shrink-0 rounded-full', cfg.dotClass)} aria-hidden='true' />
                  {cfg.label}
                </Badge>
                {item.status === 'failed' && (
                  <Button
                    variant='outline'
                    size='sm'
                    className='text-destructive hover:bg-destructive/10 border-destructive/30 h-6 gap-1 px-2 text-[11px]'
                    onClick={() => handleStatusChange(item.id, 'scheduled')}
                  >
                    <IconPlaceholder
                      lucide='RotateCcwIcon'
                      tabler='IconRotateClockwise2'
                      hugeicons='RefreshIcon'
                      phosphor='ArrowCounterClockwiseIcon'
                      remixicon='RiRefreshLine'
                      className='size-3'
                    />
                    Retry
                  </Button>
                )}
                {item.status === 'on-hold' && (
                  <Button
                    variant='outline'
                    size='sm'
                    className='h-6 gap-1 border-amber-600/30 px-2 text-[11px] text-amber-600 hover:bg-amber-600/10 dark:border-amber-400/30 dark:text-amber-400 dark:hover:bg-amber-400/10'
                    onClick={() => handleStatusChange(item.id, 'scheduled')}
                  >
                    Resume
                  </Button>
                )}
              </div>
              <div className='flex h-1 w-12 items-center gap-1'>
                {[0, 1, 2].map(stepIdx => (
                  <span
                    key={stepIdx}
                    className={cn('h-1 flex-1 rounded-full', stepIdx < stepInfo.current ? stepInfo.tone : 'bg-muted')}
                  />
                ))}
              </div>
            </div>
          )
        },
        size: 185
      },
      {
        accessorKey: 'date',
        id: 'date',
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Schedule'
            movableColumnIds={MOVABLE_COLUMN_IDS}
            icon={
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
          const item = row.original
          const relative = formatRelativeDate(item.date)
          const { month, day } = parseDateParts(item.date)

          const scheduleBadgeClass = {
            paid: 'bg-emerald-600/10 text-emerald-600 dark:bg-emerald-400/10 dark:text-emerald-400 border-emerald-600/20 dark:border-emerald-400/20',
            scheduled:
              'bg-sky-600/10 text-sky-600 dark:bg-sky-400/10 dark:text-sky-400 border-sky-600/20 dark:border-sky-400/20',
            'on-hold':
              'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400 border-amber-600/20 dark:border-amber-400/20',
            failed: 'bg-destructive/10 text-destructive border-destructive/20'
          }[item.status]

          return (
            <div className='flex items-center gap-2'>
              <div className='bg-muted/30 flex size-9 shrink-0 flex-col items-center justify-center overflow-hidden rounded-lg border text-center shadow-2xs'>
                <span className='bg-muted/80 text-muted-foreground w-full border-b py-0.5 text-[9px] leading-none font-bold tracking-wider uppercase'>
                  {month}
                </span>
                <span className='text-foreground pt-1 pb-0.5 text-xs leading-none font-bold'>{day}</span>
              </div>
              <div className='flex min-w-0 flex-col gap-0.5'>
                <span className='text-foreground truncate text-xs font-semibold'>{item.date}</span>
                {relative && (
                  <Badge
                    variant='outline'
                    className={cn('h-5 w-fit max-w-full px-1.5 text-[10px] font-medium capitalize', scheduleBadgeClass)}
                  >
                    <span className='truncate'>
                      {item.status === 'paid' && '✓ Settled ' + relative}
                      {item.status === 'scheduled' && '⏱ Due ' + relative}
                      {item.status === 'on-hold' && '⚠ In review'}
                      {item.status === 'failed' && '✕ Failed'}
                    </span>
                  </Badge>
                )}
              </div>
            </div>
          )
        },
        size: 185
      },
      {
        accessorKey: 'amount',
        id: 'amount',
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Amount'
            movableColumnIds={MOVABLE_COLUMN_IDS}
            icon={
              <IconPlaceholder
                lucide='DollarSignIcon'
                tabler='IconCurrencyDollar'
                hugeicons='DollarCircleIcon'
                phosphor='CurrencyDollarIcon'
                remixicon='RiMoneyDollarCircleLine'
              />
            }
          />
        ),
        cell: ({ row }) => {
          const item = row.original
          const netAmount = item.amount - item.fee
          const barWidth = Math.max(4, Math.round((item.amount / maxAmount) * 100))

          return (
            <div className='flex flex-col gap-1'>
              <div className='flex items-center justify-between gap-1.5'>
                <span className='text-foreground text-sm font-semibold tracking-tight tabular-nums'>
                  {formatCurrency(item.amount, item.currency)}
                </span>
                <AmountReceiptPopover item={item}>
                  <button
                    type='button'
                    className='text-muted-foreground/70 hover:text-foreground inline-flex cursor-pointer items-center transition-colors'
                    title='View fee breakdown & receipt'
                  >
                    <IconPlaceholder
                      lucide='ReceiptIcon'
                      tabler='IconReceipt'
                      hugeicons='ReceiptTextIcon'
                      phosphor='ReceiptIcon'
                      remixicon='RiReceiptLine'
                      className='size-3'
                    />
                  </button>
                </AmountReceiptPopover>
              </div>
              <div className='bg-muted h-1 w-full overflow-hidden rounded-full'>
                <div className='bg-primary h-full rounded-full' style={{ width: `${barWidth}%` }} />
              </div>
              <span className='text-muted-foreground text-xs tabular-nums'>
                Net {formatCurrency(netAmount, item.currency)}
              </span>
            </div>
          )
        },
        size: 155
      },
      {
        accessorKey: 'fee',
        id: 'fee',
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Fee'
            movableColumnIds={MOVABLE_COLUMN_IDS}
            icon={
              <IconPlaceholder
                lucide='PercentIcon'
                tabler='IconCirclePercentage'
                hugeicons='PercentIcon'
                phosphor='PercentIcon'
                remixicon='RiDiscountPercentLine'
              />
            }
          />
        ),
        cell: ({ row }) => {
          const item = row.original
          const feePercent = item.amount ? (item.fee / item.amount) * 100 : 0

          return (
            <div className='flex flex-col gap-0.5'>
              <span className='text-foreground text-sm font-medium tabular-nums'>
                {formatCurrency(item.fee, item.currency)}
              </span>
              <span className='text-muted-foreground text-xs tabular-nums'>{feePercent.toFixed(1)}% of gross</span>
            </div>
          )
        },
        size: 120
      },
      {
        accessorKey: 'country',
        id: 'country',
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Country'
            movableColumnIds={MOVABLE_COLUMN_IDS}
            icon={
              <IconPlaceholder
                lucide='GlobeIcon'
                tabler='IconWorld'
                hugeicons='GlobalIcon'
                phosphor='GlobeIcon'
                remixicon='RiGlobalLine'
              />
            }
          />
        ),
        cell: ({ row }) => {
          const item = row.original

          return (
            <div className='flex items-center gap-1.5'>
              <span className='text-sm'>{countryFlag(item.country)}</span>
              <span className='text-foreground truncate text-sm'>{COUNTRY_NAMES[item.country] ?? item.country}</span>
            </div>
          )
        },
        size: 150
      },
      {
        accessorKey: 'payoutId',
        id: 'payoutId',
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Reference'
            movableColumnIds={MOVABLE_COLUMN_IDS}
            icon={
              <IconPlaceholder
                lucide='HashIcon'
                tabler='IconHash'
                hugeicons='Tag01Icon'
                phosphor='HashIcon'
                remixicon='RiHashtag'
              />
            }
          />
        ),
        cell: ({ row }) => {
          const item = row.original
          const cat = CATEGORY_CONFIG[item.category]

          return (
            <div className='flex flex-col gap-1'>
              <button
                type='button'
                className='group/copy bg-muted/50 hover:bg-muted text-foreground border-border/60 inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-xs shadow-2xs transition-colors'
                onClick={() => {
                  navigator.clipboard.writeText(item.payoutId)
                  toast.success(`Copied ${item.payoutId}`)
                }}
                title='Click to copy reference ID'
              >
                <span>{item.payoutId}</span>
                <IconPlaceholder
                  lucide='CopyIcon'
                  tabler='IconCopy'
                  hugeicons='CopyIcon'
                  phosphor='CopyIcon'
                  remixicon='RiFileCopyLine'
                  className='text-muted-foreground size-3 opacity-50 transition-opacity group-hover/copy:opacity-100'
                />
              </button>
              <Badge
                variant='secondary'
                className='text-muted-foreground bg-muted/60 border-border/40 h-5 w-fit gap-1 border px-1.5 text-[11px] font-medium capitalize'
              >
                {cloneElement(cat.icon, { className: 'size-3 text-muted-foreground' })}
                {cat.label}
              </Badge>
            </div>
          )
        },
        size: 140
      },
      {
        id: 'actions',
        header: () => (
          <span className='text-muted-foreground block text-center text-xs font-medium tracking-wider uppercase'>
            Actions
          </span>
        ),
        cell: ({ row }) => (
          <div className='flex items-center justify-center'>
            <RowActions
              item={row.original}
              onEdit={() => {
                setEditingItem(row.original)
                setFormDialogOpen(true)
              }}
              onDelete={() => handleDeleteItem(row.original.id)}
              onStatusChange={status => handleStatusChange(row.original.id, status)}
            />
          </div>
        ),
        size: 70,
        enableHiding: false,
        enableSorting: false
      }
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [movableColumns, maxAmount]
  )

  const table = useReactTable({
    data: filteredData,
    columns,
    getRowId: row => row.id,
    state: {
      sorting,
      pagination,
      rowSelection,
      columnVisibility,
      columnOrder,
      columnPinning
    },
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    onRowSelectionChange: setRowSelection,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnOrderChange: setColumnOrder,
    onColumnPinningChange: setColumnPinning,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel()
  })

  const { pages, showLeftEllipsis, showRightEllipsis } = usePagination({
    currentPage: table.getState().pagination.pageIndex + 1,
    totalPages: Math.max(1, table.getPageCount()),
    paginationItemsToDisplay: 5
  })

  const pageIndex = table.getState().pagination.pageIndex
  const pageSize = table.getState().pagination.pageSize
  const rangeStart = filteredData.length === 0 ? 0 : pageIndex * pageSize + 1
  const rangeEnd = Math.min((pageIndex + 1) * pageSize, filteredData.length)

  const getPinningStyles = (column: Column<Item>): CSSProperties => {
    const isPinned = column.getIsPinned()
    const isLastLeftPinned = isPinned === 'left' && column.getIsLastColumn('left')
    const isFirstRightPinned = isPinned === 'right' && column.getIsFirstColumn('right')

    return {
      left: isPinned === 'left' ? `${column.getStart('left')}px` : undefined,
      right: isPinned === 'right' ? `${column.getAfter('right')}px` : undefined,
      position: isPinned ? 'sticky' : 'relative',
      width: `${column.getSize()}px`,
      zIndex: isPinned ? 1 : 0,
      boxShadow: isLastLeftPinned
        ? 'inset -1px 0 0 0 var(--border)'
        : isFirstRightPinned
          ? 'inset 1px 0 0 0 var(--border)'
          : undefined
    }
  }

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

    if (!negated) return
    updateFilterRule(rule.id, { operator: negated })
  }

  const applyView = (view: SavedView) => {
    setSearchQuery(view.searchQuery)
    setFilterRules(view.filterRules.map(r => ({ ...r, id: `${r.id}-${Date.now()}` })))
    toast.success(`Applied "${view.name}" view`)
  }

  const saveCurrentAsView = (name: string) => {
    const newView: SavedView = {
      id: `view-${Date.now()}`,
      name,
      searchQuery,
      filterRules: filterRules.map(r => ({ ...r }))
    }

    setSavedViews(prev => [...prev, newView])
    toast.success(`Saved "${name}" view`)
  }

  const deleteView = (id: string) => {
    setSavedViews(prev => prev.filter(v => v.id !== id))
  }

  return (
    <MovableColumnsContext.Provider value={movableColumns}>
      <div className='flex w-full flex-col'>
        {/* Page Title Bar */}
        <div className='flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between'>
          <div>
            <h2 className='text-foreground text-lg font-semibold tracking-tight'>Payouts</h2>
            <p className='text-muted-foreground mt-0.5 text-xs'>
              {data.length} transfers · {kpiMetrics.paidCount} settled · {kpiMetrics.scheduledCount} queued ·{' '}
              {kpiMetrics.holdCount + kpiMetrics.failedCount} need attention
            </p>
          </div>
          <div className='flex flex-wrap items-center gap-2'>
            <TreasurySimulatorPopover
              items={data}
              onExecuteScheduled={handleExecuteAllScheduled}
              canUndo={Boolean(lastExecutedIds?.length)}
              onUndoExecute={handleUndoExecute}
            />
            <Button
              className='gap-1.5'
              onClick={() => {
                setEditingItem(null)
                setFormDialogOpen(true)
              }}
            >
              <IconPlaceholder
                lucide='PlusIcon'
                tabler='IconPlus'
                hugeicons='PlusSignIcon'
                phosphor='PlusIcon'
                remixicon='RiAddLine'
                className='size-4'
              />
              Add Payout
            </Button>
          </div>
        </div>

        {/* Top KPI Header Section with Rich Visual Indicators */}
        <div className='border-b p-4'>
          <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5'>
            <TotalStatCard
              totalCount={kpiMetrics.totalCount}
              totalVolume={formatCurrency(kpiMetrics.totalVolume)}
              segments={kpiMetrics.segments}
              active={statusCardFilter === null}
              onClick={() => setStatusCardFilter(null)}
            />
            <StatCard
              title='Paid'
              icon={STATUS_CONFIG.paid.icon}
              iconChipClass='bg-emerald-600/10 text-emerald-600 dark:bg-emerald-400/20 dark:text-emerald-400'
              accentTextClass='text-emerald-600 dark:text-emerald-400'
              value={formatCurrency(kpiMetrics.paidVolume)}
              subtitle={`${kpiMetrics.paidCount} settled disbursements`}
              badgeText='+14.8%'
              progress={kpiMetrics.paidPercent}
              progressLabel='of total volume'
              progressColor='bg-emerald-600 dark:bg-emerald-400'
              sparkPoints={kpiMetrics.paidSpark}
              active={statusCardFilter === 'paid'}
              onClick={() => setStatusCardFilter(prev => (prev === 'paid' ? null : 'paid'))}
            />
            <StatCard
              title='Scheduled'
              icon={STATUS_CONFIG.scheduled.icon}
              iconChipClass='bg-sky-600/10 text-sky-600 dark:bg-sky-400/20 dark:text-sky-400'
              accentTextClass='text-sky-600 dark:text-sky-400'
              value={formatCurrency(kpiMetrics.scheduledVolume)}
              subtitle={`${kpiMetrics.scheduledCount} upcoming transfers`}
              badgeText='Queued'
              progress={kpiMetrics.scheduledPercent}
              progressLabel='of total volume'
              progressColor='bg-sky-600 dark:bg-sky-400'
              sparkPoints={kpiMetrics.scheduledSpark}
              active={statusCardFilter === 'scheduled'}
              onClick={() => setStatusCardFilter(prev => (prev === 'scheduled' ? null : 'scheduled'))}
            />
            <StatCard
              title='On-Hold'
              icon={STATUS_CONFIG['on-hold'].icon}
              iconChipClass='bg-amber-600/10 text-amber-600 dark:bg-amber-400/20 dark:text-amber-400'
              accentTextClass='text-amber-600 dark:text-amber-400'
              value={String(kpiMetrics.holdCount)}
              subtitle='Needs compliance review'
              badgeText='KYC Check'
              progress={kpiMetrics.totalCount ? (kpiMetrics.holdCount / kpiMetrics.totalCount) * 100 : 0}
              progressLabel='of all batches'
              progressColor='bg-amber-600 dark:bg-amber-400'
              sparkPoints={kpiMetrics.holdSpark}
              active={statusCardFilter === 'on-hold'}
              onClick={() => setStatusCardFilter(prev => (prev === 'on-hold' ? null : 'on-hold'))}
            />
            <StatCard
              title='Failed'
              icon={STATUS_CONFIG.failed.icon}
              iconChipClass='bg-destructive/10 text-destructive'
              accentTextClass='text-destructive'
              value={String(kpiMetrics.failedCount)}
              subtitle='Requires immediate action'
              badgeText='Action req.'
              progress={kpiMetrics.totalCount ? (kpiMetrics.failedCount / kpiMetrics.totalCount) * 100 : 0}
              progressLabel='of all batches'
              progressColor='bg-destructive'
              sparkPoints={kpiMetrics.failedSpark}
              active={statusCardFilter === 'failed'}
              onClick={() => setStatusCardFilter(prev => (prev === 'failed' ? null : 'failed'))}
            />
          </div>
        </div>

        {/* Search, Filter Builder, and Customization Toolbar */}
        <div className='flex flex-wrap items-center justify-between gap-2.5 border-b px-4 py-3'>
          <div className='flex min-w-[280px] flex-1 flex-wrap items-center gap-2'>
            <div className='relative w-55'>
              <IconPlaceholder
                lucide='SearchIcon'
                tabler='IconSearch'
                hugeicons='SearchIcon'
                phosphor='MagnifyingGlassIcon'
                remixicon='RiSearchLine'
                className='text-muted-foreground absolute top-1/2 left-2.5 size-4 -translate-y-1/2'
              />
              <Input
                placeholder='Search recipient, email, ID...'
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className='pl-8 text-sm'
              />
              {searchQuery && (
                <button
                  type='button'
                  onClick={() => setSearchQuery('')}
                  className='text-muted-foreground hover:text-foreground absolute top-1/2 right-2.5 -translate-y-1/2 text-xs'
                >
                  ✕
                </button>
              )}
            </div>

            {/* Add Filter Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant='outline' className='gap-1.5 text-sm'>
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
                {FILTERABLE_FIELDS.map(f => (
                  <DropdownMenuItem key={f.id} onClick={() => addFilterRule(f.id)}>
                    {cloneElement(f.icon, { className: 'size-3.5' })}
                    <span>{f.label}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <SavedViewsPopover
              views={savedViews}
              data={data}
              onApply={applyView}
              onSave={saveCurrentAsView}
              onDelete={deleteView}
              canSave={filterRules.length > 0 || searchQuery.trim().length > 0}
            />

            {(filterRules.length > 0 || statusCardFilter || searchQuery) && (
              <Button
                variant='outline'
                className='text-sm'
                onClick={() => {
                  setFilterRules([])
                  setStatusCardFilter(null)
                  setSearchQuery('')
                }}
              >
                Clear all filters
              </Button>
            )}
          </div>

          <div className='flex items-center gap-2 max-sm:flex-wrap'>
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
                setDensity('compact')
                setColumnLines(true)
                setRowStripes(false)
                setMovableColumns(true)
                setColumnVisibility({})
                setColumnOrder([])
                setColumnPinning({})
              }}
            />
            <ColumnVisibilityMenu table={table} />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant='outline' className='gap-1.5 text-sm'>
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
              <DropdownMenuContent collisionPadding={16} align='end' className='w-44'>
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
          <div className='flex flex-wrap items-center gap-2 border-b px-4 py-3'>
            {filterRules.map(rule => {
              const field = FILTERABLE_FIELDS.find(f => f.id === rule.fieldId)

              if (!field) return null
              const operators = OPERATORS_BY_TYPE[field.type]

              return (
                <div
                  key={rule.id}
                  className='border-input has-[input:focus]:ring-ring/50 flex h-9 w-auto max-w-full flex-nowrap items-center gap-2 overflow-x-auto rounded-md border px-2.5 has-[input:focus]:ring-[3px]'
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
                    <SelectTrigger className='text-muted-foreground h-7 w-auto shrink-0 gap-1 border-none bg-transparent! px-0 shadow-none focus-visible:ring-0'>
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
                      <SelectTrigger className='h-7 w-auto min-w-24 shrink-0 border-none bg-transparent! px-0 shadow-none focus-visible:ring-0'>
                        <SelectValue placeholder='Select...' />
                      </SelectTrigger>
                      <SelectContent align='start'>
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
                      className='h-7 w-24 shrink-0 border-none bg-transparent! px-0 shadow-none focus-visible:ring-0'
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

        {/* Datatable Body */}
        <div className='max-h-[600px] overflow-auto'>
          <Table className='table-fixed' style={{ width: table.getTotalSize(), minWidth: '100%' }}>
            <colgroup>
              {table.getHeaderGroups()[0]?.headers.map(header => (
                <col key={header.id} style={{ width: header.getSize() }} />
              ))}
            </colgroup>
            <TableHeader className='bg-background sticky top-0 z-20'>
              {table.getHeaderGroups().map(headerGroup => (
                <TableRow key={headerGroup.id} className='hover:bg-transparent has-aria-expanded:bg-transparent'>
                  {headerGroup.headers.map(header => (
                    <TableHead
                      key={header.id}
                      style={{ ...getPinningStyles(header.column as Column<Item>) }}
                      className={cn(
                        'text-muted-foreground overflow-hidden font-semibold last:pr-4',
                        header.column.id === 'select' ? 'px-0' : 'px-3 first:pl-4',
                        header.column.getIsPinned() ? 'bg-muted' : 'bg-muted/20',
                        density === 'compact' ? 'h-8 py-1.5 text-xs' : 'h-10 py-2 text-xs',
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
              {table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map(row => (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() && 'selected'}
                    className={cn(
                      'hover:bg-muted/30 transition-colors',
                      rowStripes && 'even:bg-muted/40',
                      density === 'compact' ? 'py-1' : 'py-2'
                    )}
                  >
                    {row.getVisibleCells().map(cell => (
                      <TableCell
                        key={cell.id}
                        style={{ ...getPinningStyles(cell.column as Column<Item>) }}
                        className={cn(
                          'overflow-hidden last:pr-4',
                          cell.column.id === 'select' ? 'px-0' : 'px-3 first:pl-4',
                          density === 'compact' ? 'py-1.5 text-xs' : 'py-2.5 text-sm',
                          columnLines && 'border-r last:border-r-0',
                          cell.column.getIsPinned() && (row.getIsSelected() ? 'bg-muted' : 'bg-background')
                        )}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={columns.length} className='text-muted-foreground h-40 text-center'>
                    <div className='flex flex-col items-center justify-center gap-2'>
                      <IconPlaceholder
                        lucide='InboxIcon'
                        tabler='IconInbox'
                        hugeicons='InboxIcon'
                        phosphor='TrayIcon'
                        remixicon='RiInboxLine'
                        className='size-7 opacity-40'
                      />
                      <p className='text-sm font-medium'>No payouts match your criteria</p>
                      <p className='text-muted-foreground text-xs'>Try clearing your active filters or search terms</p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination Section */}
        <div className='flex items-center justify-between gap-3 border-t px-4 py-3 max-sm:flex-col'>
          <div className='flex items-center gap-2'>
            <span className='text-muted-foreground text-sm whitespace-nowrap'>Rows per page</span>
            <Select
              value={String(table.getState().pagination.pageSize)}
              onValueChange={(val: string) => val && table.setPageSize(Number(val))}
            >
              <SelectTrigger className='w-17.5'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className='min-w-17.5'>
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

          <div className='flex flex-wrap items-center gap-4 sm:gap-6'>
            <p className='text-muted-foreground text-sm whitespace-nowrap max-sm:hidden'>
              {rangeStart}-{rangeEnd} of {filteredData.length}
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

        {/* Floating Bulk Actions Bar */}
        {selectedItems.length > 0 && (
          <div className='bg-background/95 supports-backdrop-filter:bg-background/80 fixed bottom-6 left-1/2 z-30 flex max-w-[calc(100vw-2rem)] -translate-x-1/2 flex-wrap items-center justify-center gap-x-3 gap-y-2 rounded-xl border p-2 shadow-lg backdrop-blur-md'>
            <div className='flex items-center gap-2 pl-2'>
              <Badge variant='secondary' className='h-6 rounded-sm font-medium'>
                {selectedItems.length} selected
              </Badge>
              <span className='text-muted-foreground text-xs'>
                Gross: <strong className='text-foreground'>{formatCurrency(selectedGross)}</strong>
              </span>
            </div>
            <div className='bg-border hidden h-4 w-px sm:block' />
            <div className='grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap sm:items-center sm:justify-center'>
              <Button
                size='sm'
                variant='outline'
                className='h-7 w-full gap-1 text-xs sm:w-auto'
                onClick={handleBulkMarkPaid}
              >
                <IconPlaceholder
                  lucide='CheckCircle2Icon'
                  tabler='IconCircleCheck'
                  hugeicons='CheckmarkCircle02Icon'
                  phosphor='CheckCircleIcon'
                  remixicon='RiCheckboxCircleLine'
                  className='size-3.5'
                />
                Mark Paid
              </Button>
              <Button
                size='sm'
                variant='outline'
                className='h-7 w-full gap-1 text-xs sm:w-auto'
                onClick={handleBulkHold}
              >
                <IconPlaceholder
                  lucide='AlertCircleIcon'
                  tabler='IconAlertCircle'
                  hugeicons='AlertCircleIcon'
                  phosphor='WarningCircleIcon'
                  remixicon='RiAlertLine'
                  className='size-3.5'
                />
                Hold
              </Button>
              <Button
                size='sm'
                variant='outline'
                className='h-7 w-full gap-1 text-xs sm:w-auto'
                onClick={handleBulkExport}
              >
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
                size='sm'
                variant='destructive'
                className='h-7 w-full gap-1 text-xs sm:w-auto'
                onClick={() => setBulkDeleteDialogOpen(true)}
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
            </div>
            <Button
              size='sm'
              variant='ghost'
              className='text-muted-foreground h-7 px-2 text-xs'
              onClick={() => setRowSelection({})}
            >
              Deselect
            </Button>
          </div>
        )}

        {/* Add/Edit Modal Dialog */}
        {formDialogOpen && (
          <PayoutFormDialog
            open={formDialogOpen}
            onOpenChange={setFormDialogOpen}
            initialData={editingItem}
            onSave={handleItemSave}
          />
        )}

        {/* Bulk Delete Alert Dialog */}
        <AlertDialog open={bulkDeleteDialogOpen} onOpenChange={setBulkDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete {selectedItems.length} payouts?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently remove {selectedItems.length} selected disbursements totaling{' '}
                {formatCurrency(selectedGross)}. This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                className='bg-destructive text-destructive-foreground hover:bg-destructive/90'
                onClick={handleBulkDelete}
              >
                Delete Selected
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </MovableColumnsContext.Provider>
  )
}

export default PayoutDatatable
