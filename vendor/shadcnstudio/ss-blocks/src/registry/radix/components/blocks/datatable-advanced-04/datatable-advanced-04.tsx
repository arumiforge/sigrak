'use client'

import type { CSSProperties, ReactElement } from 'react'
import { cloneElement, createContext, useContext, useMemo, useState } from 'react'

import type {
  Column,
  ColumnDef,
  ColumnOrderState,
  ColumnPinningState,
  ExpandedState,
  SortingState,
  Table as TanstackTable,
  VisibilityState
} from '@tanstack/react-table'
import {
  flexRender,
  getCoreRowModel,
  getExpandedRowModel,
  getSortedRowModel,
  useReactTable
} from '@tanstack/react-table'
import { toast } from 'sonner'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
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
import { Switch } from '@/components/ui/switch'
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { useIsMobile } from '@/hooks/use-mobile'
import { cn } from '@/lib/utils'

export type StoreManager = {
  name: string
  avatar: string
  avatarFallback: string
}

export type StoreNode = {
  id: string
  name: string
  city: string
  revenue: number
  units: number
  target: number
  manager: StoreManager
}

export type StateNode = {
  id: string
  name: string
  stores: StoreNode[]
}

export type RegionNode = {
  id: string
  name: string
  states: StateNode[]
}

type Level = 'region' | 'state' | 'store'

type TreeRow = {
  id: string
  name: string
  level: Level
  city?: string
  revenue: number
  units: number
  target: number
  parentTotal: number
  storeCount: number
  manager?: StoreManager
  isAnomaly?: boolean
  anomalyDirection?: 'up' | 'down'
  anomalyDeviation?: number
  subRows?: TreeRow[]
}

type CompareSelection = { id: string; level: Level }

const LEVEL_LABEL: Record<Level, string> = { region: 'Region', state: 'State', store: 'Store' }
const ANOMALY_THRESHOLD = 0.25

const MOVABLE_COLUMN_IDS = ['name', 'city', 'revenue', 'trend', 'units', 'target', 'storeCount', 'storeHealth']

const COLUMN_LABEL: Record<string, string> = {
  storeHealth: 'Store Health',
  storeCount: 'Stores',
  trend: 'Trend'
}

const DENSITY_ITEMS = [
  { label: 'Comfortable', value: 'comfortable' },
  { label: 'Compact', value: 'compact' }
]

const VIEW_LEVEL_ITEMS: { label: string; value: 'all' | Level }[] = [
  { label: 'All levels', value: 'all' },
  { label: 'Regions only', value: 'region' },
  { label: 'States only', value: 'state' },
  { label: 'Stores only', value: 'store' }
]

type FilterFieldType = 'text' | 'number' | 'select'
type FilterableFieldId = 'region' | 'state' | 'city' | 'manager' | 'revenue' | 'units' | 'target'

type FilterFieldConfig = {
  id: FilterableFieldId
  label: string
  type: FilterFieldType
  icon: ReactElement<{ className?: string }>
  options?: { label: string; value: string }[]
}

type ActiveFilter = {
  id: string
  fieldId: string
  operator: string
  value: string
}

type FilterableStore = StoreNode & { region: string; state: string }

const TEXT_OPERATORS = [
  { label: 'Contains', value: 'contains' },
  { label: 'Does not contain', value: 'doesNotContain' },
  { label: 'Starts with', value: 'startsWith' },
  { label: 'Ends with', value: 'endsWith' },
  { label: 'Is', value: 'is' },
  { label: 'Is not', value: 'isNot' },
  { label: 'Is empty', value: 'isEmpty' },
  { label: 'Is not empty', value: 'isNotEmpty' }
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

const NEGATE_OPERATOR: Record<string, string> = {
  contains: 'doesNotContain',
  doesNotContain: 'contains',
  is: 'isNot',
  isNot: 'is',
  isEmpty: 'isNotEmpty',
  isNotEmpty: 'isEmpty',
  gt: 'lt',
  lt: 'gt'
}

const BASE_FILTERABLE_FIELDS: FilterFieldConfig[] = [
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
    id: 'state',
    label: 'State',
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
    id: 'city',
    label: 'City',
    type: 'text',
    icon: (
      <IconPlaceholder
        lucide='MapPinIcon'
        tabler='IconMapPin'
        hugeicons='MapPinIcon'
        phosphor='MapPinIcon'
        remixicon='RiMapPinLine'
      />
    )
  },
  {
    id: 'manager',
    label: 'Manager',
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
    id: 'revenue',
    label: 'Revenue',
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
    id: 'units',
    label: 'Units',
    type: 'number',
    icon: (
      <IconPlaceholder
        lucide='PackageIcon'
        tabler='IconPackage'
        hugeicons='PackageIcon'
        phosphor='PackageIcon'
        remixicon='RiBox3Line'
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
  }
]

const getFilterFieldValue = (item: FilterableStore, fieldId: string): string | number => {
  if (fieldId === 'manager') return item.manager.name
  if (fieldId === 'city') return item.city
  if (fieldId === 'region') return item.region
  if (fieldId === 'state') return item.state
  if (fieldId === 'revenue') return item.revenue
  if (fieldId === 'units') return item.units
  if (fieldId === 'target') return item.target

  return ''
}

const matchesFilter = (item: FilterableStore, filter: ActiveFilter, fields: FilterFieldConfig[]): boolean => {
  const config = fields.find(field => field.id === filter.fieldId)

  if (!config) return true

  const rawValue = getFilterFieldValue(item, filter.fieldId)

  if (config.type === 'number') {
    if (!filter.value) return true

    const itemNumber = Number(rawValue)
    const filterNumber = Number(filter.value)

    if (Number.isNaN(filterNumber)) return true
    if (filter.operator === 'isNot') return itemNumber !== filterNumber
    if (filter.operator === 'gt') return itemNumber > filterNumber
    if (filter.operator === 'lt') return itemNumber < filterNumber

    return itemNumber === filterNumber
  }

  if (config.type === 'select') {
    if (!filter.value) return true
    if (filter.operator === 'isNot') return String(rawValue) !== filter.value

    return String(rawValue) === filter.value
  }

  const text = String(rawValue).toLowerCase()

  if (filter.operator === 'isEmpty') return text.trim().length === 0
  if (filter.operator === 'isNotEmpty') return text.trim().length > 0

  const query = filter.value.toLowerCase()

  if (!query) return true

  if (filter.operator === 'doesNotContain') return !text.includes(query)
  if (filter.operator === 'startsWith') return text.startsWith(query)
  if (filter.operator === 'endsWith') return text.endsWith(query)
  if (filter.operator === 'is') return text === query
  if (filter.operator === 'isNot') return text !== query

  return text.includes(query)
}

const FilterDivider = ({ className }: { className?: string } = {}) => (
  <div className={cn('bg-primary/20 h-6 w-px shrink-0', className)} />
)

const numberFormatter = new Intl.NumberFormat('en-US')

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0
})

const compactCurrencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 1
})

const formatCurrency = (value: number) => currencyFormatter.format(value)
const formatCurrencyCompact = (value: number) => compactCurrencyFormatter.format(value)
const formatNumber = (value: number) => numberFormatter.format(value)

/**
 * Deterministic 6-point trend derived from the node's id + revenue so the sparkline is stable
 * across renders without storing a history array in the demo data.
 */
const getNodeTrend = (id: string, revenue: number) => {
  let seed = 0

  for (let i = 0; i < id.length; i++) seed = (seed * 31 + id.charCodeAt(i)) % 97

  const base = Math.max(revenue, 1)

  return [0.78, 0.85, 0.93, 0.88, 0.97, 1].map((factor, index) => {
    const wobble = 1 + (((seed + index * 13) % 17) - 8) / 100

    return Math.round(base * factor * wobble)
  })
}

const getInitials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase())
    .join('')

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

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

const annotateAnomalies = (nodes: TreeRow[]) => {
  if (nodes.length < 2) return

  const avg = nodes.reduce((sum, node) => sum + node.revenue, 0) / nodes.length

  if (avg <= 0) return

  nodes.forEach(node => {
    const deviation = (node.revenue - avg) / avg

    if (Math.abs(deviation) >= ANOMALY_THRESHOLD) {
      node.isAnomaly = true
      node.anomalyDirection = deviation > 0 ? 'up' : 'down'
      node.anomalyDeviation = deviation
    }
  })
}

const buildTree = (
  regions: RegionNode[],
  query: string,
  activeFilters: ActiveFilter[],
  fields: FilterFieldConfig[]
): { tree: TreeRow[]; grandTotal: number } => {
  const normalizedQuery = query.trim().toLowerCase()

  const matchesStore = (store: StoreNode, regionName: string, stateName: string) => {
    const matchesQuery =
      !normalizedQuery ||
      store.name.toLowerCase().includes(normalizedQuery) ||
      store.city.toLowerCase().includes(normalizedQuery)

    if (!matchesQuery) return false

    const annotated: FilterableStore = { ...store, region: regionName, state: stateName }

    return activeFilters.every(filter => matchesFilter(annotated, filter, fields))
  }

  const filteredRegions = regions
    .map(region => ({
      ...region,
      states: region.states
        .map(state => ({
          ...state,
          stores: state.stores.filter(store => matchesStore(store, region.name, state.name))
        }))
        .filter(state => state.stores.length > 0)
    }))
    .filter(region => region.states.length > 0)

  const tree: TreeRow[] = filteredRegions.map(region => {
    const stateRows: TreeRow[] = region.states.map(state => {
      const storeRows: TreeRow[] = state.stores.map(store => ({
        id: store.id,
        name: store.name,
        level: 'store',
        city: store.city,
        revenue: store.revenue,
        units: store.units,
        target: store.target,
        parentTotal: 0,
        storeCount: 1,
        manager: store.manager
      }))

      annotateAnomalies(storeRows)

      const stateRevenue = storeRows.reduce((sum, row) => sum + row.revenue, 0)
      const stateUnits = storeRows.reduce((sum, row) => sum + row.units, 0)
      const stateTarget = storeRows.reduce((sum, row) => sum + row.target, 0)
      const stateStoreCount = storeRows.reduce((sum, row) => sum + row.storeCount, 0)

      storeRows.forEach(row => {
        row.parentTotal = stateRevenue
      })

      return {
        id: state.id,
        name: state.name,
        level: 'state' as Level,
        revenue: stateRevenue,
        units: stateUnits,
        target: stateTarget,
        parentTotal: 0,
        storeCount: stateStoreCount,
        subRows: storeRows
      }
    })

    annotateAnomalies(stateRows)

    const regionRevenue = stateRows.reduce((sum, row) => sum + row.revenue, 0)
    const regionUnits = stateRows.reduce((sum, row) => sum + row.units, 0)
    const regionTarget = stateRows.reduce((sum, row) => sum + row.target, 0)
    const regionStoreCount = stateRows.reduce((sum, row) => sum + row.storeCount, 0)

    stateRows.forEach(row => {
      row.parentTotal = regionRevenue
    })

    return {
      id: region.id,
      name: region.name,
      level: 'region' as Level,
      revenue: regionRevenue,
      units: regionUnits,
      target: regionTarget,
      parentTotal: 0,
      storeCount: regionStoreCount,
      subRows: stateRows
    }
  })

  annotateAnomalies(tree)

  const grandTotal = tree.reduce((sum, row) => sum + row.revenue, 0)

  tree.forEach(row => {
    row.parentTotal = grandTotal
  })

  return { tree, grandTotal }
}

const findNode = (nodes: TreeRow[], id: string): TreeRow | null => {
  for (const node of nodes) {
    if (node.id === id) return node

    if (node.subRows) {
      const found = findNode(node.subRows, id)

      if (found) return found
    }
  }

  return null
}

const countLeaves = (nodes: TreeRow[]): number =>
  nodes.reduce((sum, node) => sum + (node.subRows ? countLeaves(node.subRows) : 1), 0)

const countAnomalies = (nodes: TreeRow[]): number =>
  nodes.reduce((sum, node) => sum + (node.isAnomaly ? 1 : 0) + (node.subRows ? countAnomalies(node.subRows) : 0), 0)

const sumLeafAttainment = (nodes: TreeRow[]): { sum: number; count: number } =>
  nodes.reduce(
    (acc, node) => {
      if (node.subRows) {
        const child = sumLeafAttainment(node.subRows)

        return { sum: acc.sum + child.sum, count: acc.count + child.count }
      }

      return { sum: acc.sum + (node.target ? node.revenue / node.target : 0), count: acc.count + 1 }
    },
    { sum: 0, count: 0 }
  )

const flattenForExport = (nodes: TreeRow[]): TreeRow[] =>
  nodes.flatMap(node => [node, ...(node.subRows ? flattenForExport(node.subRows) : [])])

const flattenLevel = (nodes: TreeRow[], level: Level): TreeRow[] =>
  nodes.flatMap(node => (node.level === level ? [node] : node.subRows ? flattenLevel(node.subRows, level) : []))

const collectAnomalies = (nodes: TreeRow[]): TreeRow[] =>
  nodes.flatMap(node => [
    ...(node.isAnomaly ? [{ ...node, subRows: undefined }] : []),
    ...(node.subRows ? collectAnomalies(node.subRows) : [])
  ])

const countLeafAttainmentTiers = (nodes: TreeRow[]): { onTrack: number; atRisk: number; behind: number } =>
  nodes.reduce(
    (acc, node) => {
      if (node.subRows) {
        const child = countLeafAttainmentTiers(node.subRows)

        return {
          onTrack: acc.onTrack + child.onTrack,
          atRisk: acc.atRisk + child.atRisk,
          behind: acc.behind + child.behind
        }
      }

      const attainment = node.target ? (node.revenue / node.target) * 100 : 0

      if (attainment >= 100) return { ...acc, onTrack: acc.onTrack + 1 }
      if (attainment >= 80) return { ...acc, atRisk: acc.atRisk + 1 }

      return { ...acc, behind: acc.behind + 1 }
    },
    { onTrack: 0, atRisk: 0, behind: 0 }
  )

const pinStyles = (column: Column<TreeRow, unknown>, stripeBackground?: string): CSSProperties => {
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
  column: Column<TreeRow, unknown>
  table: TanstackTable<TreeRow>
  title: string
  headerIcon: ReactElement<{ className?: string }>
}) => {
  const movableColumns = useContext(MovableColumnsContext)
  const pinned = column.getIsPinned()
  const isMobile = useIsMobile()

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
      <DropdownMenuContent
        collisionPadding={16}
        align='start'
        className={cn('w-48', isMobile && 'max-w-[calc(100vw-2rem)]')}
      >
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
          {pinned ? (
            <DropdownMenuItem onClick={() => column.pin(false)}>
              {cloneElement(
                <IconPlaceholder
                  lucide='ArrowLeftRightIcon'
                  tabler='IconArrowsLeftRight'
                  hugeicons='ArrowLeftRightIcon'
                  phosphor='ArrowsLeftRightIcon'
                  remixicon='RiArrowLeftRightLine'
                />,
                { className: 'size-4' }
              )}
              Unpin column
            </DropdownMenuItem>
          ) : (
            <>
              <DropdownMenuItem onClick={() => column.pin('left')}>
                {cloneElement(
                  <IconPlaceholder
                    lucide='ArrowLeftToLineIcon'
                    tabler='IconArrowBarLeft'
                    hugeicons='ArrowLeft01Icon'
                    phosphor='ArrowLeftIcon'
                    remixicon='RiArrowLeftLine'
                  />,
                  { className: 'size-4' }
                )}
                Pin to left
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => column.pin('right')}>
                {cloneElement(
                  <IconPlaceholder
                    lucide='ArrowRightToLineIcon'
                    tabler='IconArrowBarRight'
                    hugeicons='ArrowRight01Icon'
                    phosphor='ArrowRightIcon'
                    remixicon='RiArrowRightLine'
                  />,
                  { className: 'size-4' }
                )}
                Pin to right
              </DropdownMenuItem>
            </>
          )}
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
        <DropdownMenuSeparator />
        {isMobile ? (
          <DropdownMenuGroup>
            <DropdownMenuLabel className='flex items-center gap-2'>
              {cloneElement(
                <IconPlaceholder
                  lucide='Columns3Icon'
                  tabler='IconColumns3'
                  hugeicons='Columns2'
                  phosphor='TableIcon'
                  remixicon='RiLayoutColumnLine'
                />,
                { className: 'size-4' }
              )}
              Columns
            </DropdownMenuLabel>
            {table
              .getAllColumns()
              .filter(item => item.getCanHide())
              .map(item => (
                <DropdownMenuCheckboxItem
                  key={item.id}
                  checked={item.getIsVisible()}
                  onCheckedChange={value => item.toggleVisibility(Boolean(value))}
                >
                  {COLUMN_LABEL[item.id] ?? item.id.charAt(0).toUpperCase() + item.id.slice(1)}
                </DropdownMenuCheckboxItem>
              ))}
          </DropdownMenuGroup>
        ) : (
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              {cloneElement(
                <IconPlaceholder
                  lucide='Columns3Icon'
                  tabler='IconColumns3'
                  hugeicons='Columns2'
                  phosphor='TableIcon'
                  remixicon='RiLayoutColumnLine'
                />,
                { className: 'size-4' }
              )}
              Columns
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent collisionPadding={16} className='w-44'>
              <DropdownMenuGroup>
                {table
                  .getAllColumns()
                  .filter(item => item.getCanHide())
                  .map(item => (
                    <DropdownMenuCheckboxItem
                      key={item.id}
                      checked={item.getIsVisible()}
                      onCheckedChange={value => item.toggleVisibility(Boolean(value))}
                    >
                      {COLUMN_LABEL[item.id] ?? item.id.charAt(0).toUpperCase() + item.id.slice(1)}
                    </DropdownMenuCheckboxItem>
                  ))}
              </DropdownMenuGroup>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const FilterChip = ({
  filter,
  config,
  onChange,
  onDuplicate,
  onNegate,
  onRemove
}: {
  filter: ActiveFilter
  config: FilterFieldConfig
  onChange: (next: ActiveFilter) => void
  onDuplicate: () => void
  onNegate: () => void
  onRemove: () => void
}) => {
  const operators = OPERATORS_BY_TYPE[config.type]
  const hidesValue = filter.operator === 'isEmpty' || filter.operator === 'isNotEmpty'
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
      {!hidesValue && (
        <>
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
              className='h-7 w-22 shrink-0 border-none bg-transparent px-0 shadow-none focus-visible:ring-0'
            />
          )}
        </>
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
  highlightAnomalies,
  onHighlightAnomaliesChange,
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
  highlightAnomalies: boolean
  onHighlightAnomaliesChange: (value: boolean) => void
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
        <span className='text-sm'>Highlight anomaly rows</span>
        <Switch
          checked={highlightAnomalies}
          onCheckedChange={onHighlightAnomaliesChange}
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

const TrendBars = ({ values, colorClassName }: { values: number[]; colorClassName: string }) => {
  const width = 64
  const height = 22
  const gap = 2
  const barWidth = (width - gap * (values.length - 1)) / values.length
  const max = Math.max(...values) || 1

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className={colorClassName} aria-hidden='true'>
      {values.map((value, index) => {
        const barHeight = Math.max(2, (value / max) * height)

        return (
          <rect
            key={index}
            x={index * (barWidth + gap)}
            y={height - barHeight}
            width={barWidth}
            height={barHeight}
            rx={1}
            fill='currentColor'
            fillOpacity={index === values.length - 1 ? '1' : '0.45'}
          />
        )
      })}
    </svg>
  )
}

const ContributionBars = ({
  parentRevenue,
  children,
  barClassName = 'bg-primary'
}: {
  parentRevenue: number
  children: TreeRow[]
  barClassName?: string
}) => {
  const sorted = [...children].sort((a, b) => b.revenue - a.revenue)

  return (
    <div className='flex flex-col gap-2'>
      {sorted.map(child => {
        const pct = parentRevenue ? Math.round((child.revenue / parentRevenue) * 100) : 0

        return (
          <div key={child.id} className='flex flex-col gap-1'>
            <div className='flex items-center justify-between gap-2 text-xs'>
              <span className='min-w-0 truncate'>{child.name}</span>
              <span className='text-muted-foreground shrink-0 tabular-nums'>
                {formatCurrency(child.revenue)} · {pct}%
              </span>
            </div>
            <div className='bg-primary/10 h-1.5 overflow-hidden rounded-full'>
              <div className={cn('h-full rounded-full', barClassName)} style={{ width: `${Math.min(pct, 100)}%` }} />
            </div>
          </div>
        )
      })}
    </div>
  )
}

type CompareAccent = 'lead' | 'trail' | 'even'

/**
 * Identity colors keyed by which side is actually ahead on revenue (not by pick order), so the
 * card's own color always agrees with its MetricDelta arrows/bars instead of clashing with them.
 */
const REGION_SHARE_COLORS = [
  'bg-blue-600 dark:bg-blue-400',
  'bg-fuchsia-600 dark:bg-fuchsia-400',
  'bg-orange-600 dark:bg-orange-400',
  'bg-teal-600 dark:bg-teal-400',
  'bg-indigo-600 dark:bg-indigo-400',
  'bg-pink-600 dark:bg-pink-400'
]

const regionColorClassName = (index: number, variant: 'bg' | 'text' = 'bg') => {
  const palette = REGION_SHARE_COLORS[index % REGION_SHARE_COLORS.length]

  return variant === 'bg' ? palette : palette.replaceAll('bg-', 'text-')
}

const COMPARE_ACCENT: Record<CompareAccent, { dot: string; border: string; bar: string; text: string; soft: string }> =
  {
    lead: {
      dot: 'bg-emerald-600 dark:bg-emerald-400',
      border: 'border-t-emerald-600 dark:border-t-emerald-400',
      bar: 'bg-emerald-600 dark:bg-emerald-400',
      text: 'text-emerald-600 dark:text-emerald-400',
      soft: 'bg-emerald-600/10 dark:bg-emerald-400/10'
    },
    trail: {
      dot: 'bg-destructive',
      border: 'border-t-destructive',
      bar: 'bg-destructive',
      text: 'text-destructive',
      soft: 'bg-destructive/10'
    },
    even: {
      dot: 'bg-muted-foreground',
      border: 'border-t-muted-foreground',
      bar: 'bg-muted-foreground',
      text: 'text-muted-foreground',
      soft: 'bg-muted'
    }
  }

const StoreExtremeRow = ({ label, store }: { label: string; store: { name: string; attainment: number } }) => (
  <div className='flex max-w-52 items-center justify-between gap-2 text-xs'>
    <span className='text-muted-foreground w-9 shrink-0'>{label}</span>
    <span className='min-w-0 flex-1 truncate'>{store.name}</span>
    <span
      className={cn(
        'shrink-0 font-semibold tabular-nums',
        store.attainment >= 100
          ? 'text-emerald-600 dark:text-emerald-400'
          : store.attainment >= 80
            ? 'text-amber-600 dark:text-amber-400'
            : 'text-destructive'
      )}
    >
      {store.attainment}%
    </span>
  </div>
)

const getStoreExtremes = (node: TreeRow) => {
  const stores = flattenLevel([node], 'store')

  if (stores.length < 2) return null

  const withAttainment = stores.map(store => ({
    name: store.name,
    attainment: store.target ? Math.round((store.revenue / store.target) * 100) : 0
  }))

  return {
    top: withAttainment.reduce((best, current) => (current.attainment > best.attainment ? current : best)),
    bottom: withAttainment.reduce((worst, current) => (current.attainment < worst.attainment ? current : worst))
  }
}

const CompareDiffPanel = ({
  nodeA,
  nodeB,
  accentA,
  accentB,
  onClear
}: {
  nodeA: TreeRow
  nodeB: TreeRow
  accentA: CompareAccent
  accentB: CompareAccent
  onClear: () => void
}) => {
  const attainmentA = nodeA.target ? Math.round((nodeA.revenue / nodeA.target) * 100) : 0
  const attainmentB = nodeB.target ? Math.round((nodeB.revenue / nodeB.target) * 100) : 0
  const pctParentA = nodeA.parentTotal ? Math.round((nodeA.revenue / nodeA.parentTotal) * 100) : 0
  const pctParentB = nodeB.parentTotal ? Math.round((nodeB.revenue / nodeB.parentTotal) * 100) : 0
  const childrenA = nodeA.subRows ?? []
  const childrenB = nodeB.subRows ?? []
  const barClassNameA = COMPARE_ACCENT[accentA].bar
  const barClassNameB = COMPARE_ACCENT[accentB].bar

  const storeExtremesA = getStoreExtremes(nodeA)
  const storeExtremesB = getStoreExtremes(nodeB)

  const metricPairs: [number, number][] = [
    [nodeA.revenue, nodeB.revenue],
    [nodeA.units, nodeB.units],
    [attainmentA, attainmentB],
    [pctParentA, pctParentB]
  ]

  const winsA = metricPairs.filter(([a, b]) => a > b).length
  const winsB = metricPairs.filter(([a, b]) => b > a).length

  const leader =
    winsA === winsB
      ? null
      : winsA > winsB
        ? { name: nodeA.name, accent: accentA, count: winsA }
        : { name: nodeB.name, accent: accentB, count: winsB }

  return (
    <div className='rounded-lg border p-4'>
      <div className='mb-2 flex flex-wrap items-center justify-between gap-3'>
        <div className='flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3 gap-y-1.5 sm:flex-nowrap'>
          <p className='flex min-w-0 shrink items-center gap-1.5 text-sm font-semibold sm:shrink-0'>
            <span className={cn('size-2 shrink-0 rounded-full', COMPARE_ACCENT[accentA].dot)} />
            <span className='truncate'>{nodeA.name}</span>
          </p>
          <div className='order-last flex basis-full flex-col items-center gap-0.5 text-center sm:order-none sm:min-w-0 sm:flex-1 sm:basis-auto'>
            <span className='text-muted-foreground text-xs'>
              {LEVEL_LABEL[nodeA.level]} vs {LEVEL_LABEL[nodeB.level]}
            </span>
            {leader && (
              <span className='text-[11px]'>
                <span className={cn('font-semibold', COMPARE_ACCENT[leader.accent].text)}>{leader.name}</span>
                <span className='text-muted-foreground'> leads {leader.count}/4 metrics</span>
              </span>
            )}
          </div>
          <p className='flex min-w-0 shrink items-center gap-1.5 text-sm font-semibold sm:shrink-0'>
            <span className='truncate'>{nodeB.name}</span>
            <span className={cn('size-2 shrink-0 rounded-full', COMPARE_ACCENT[accentB].dot)} />
          </p>
        </div>
        <Button variant='outline' size='sm' onClick={onClear} className='w-full sm:w-auto sm:shrink-0'>
          Clear comparison
        </Button>
      </div>
      {(storeExtremesA || storeExtremesB) && (
        <div className='bg-primary/5 ring-primary/20 sm:divide-border grid grid-cols-1 gap-3 rounded-md p-3 ring sm:grid-cols-2'>
          <div className='flex flex-col gap-1.5'>
            <p className='text-muted-foreground text-[11px] font-medium'>{nodeA.name} stores</p>
            {storeExtremesA ? (
              <>
                <StoreExtremeRow label='Top' store={storeExtremesA.top} />
                <StoreExtremeRow label='Low' store={storeExtremesA.bottom} />
              </>
            ) : (
              <p className='text-muted-foreground text-xs'>No store breakdown</p>
            )}
          </div>
          <div className='flex flex-col gap-1.5 sm:pl-3'>
            <p className='text-muted-foreground text-[11px] font-medium'>{nodeB.name} stores</p>
            {storeExtremesB ? (
              <>
                <StoreExtremeRow label='Top' store={storeExtremesB.top} />
                <StoreExtremeRow label='Low' store={storeExtremesB.bottom} />
              </>
            ) : (
              <p className='text-muted-foreground text-xs'>No store breakdown</p>
            )}
          </div>
        </div>
      )}
      {(childrenA.length > 0 || childrenB.length > 0) && (
        <div className='mt-3 grid grid-cols-1 gap-4 border-t pt-3 sm:grid-cols-2'>
          {childrenA.length > 0 && (
            <div className='flex flex-col gap-2'>
              <p className='text-muted-foreground text-xs font-medium'>{nodeA.name} children</p>
              <ContributionBars parentRevenue={nodeA.revenue} children={childrenA} barClassName={barClassNameA} />
            </div>
          )}
          {childrenB.length > 0 && (
            <div className='flex flex-col gap-2'>
              <p className='text-muted-foreground text-xs font-medium'>{nodeB.name} children</p>
              <ContributionBars parentRevenue={nodeB.revenue} children={childrenB} barClassName={barClassNameB} />
            </div>
          )}
        </div>
      )}
    </div>
  )
}

const NodePreview = ({ row }: { row: TreeRow }) => {
  const attainment = row.target ? Math.round((row.revenue / row.target) * 100) : 0
  const pctOfParent = row.parentTotal ? Math.round((row.revenue / row.parentTotal) * 100) : 0
  const topChild = row.subRows?.length ? [...row.subRows].sort((a, b) => b.revenue - a.revenue)[0] : null

  return (
    <HoverCard>
      <HoverCardTrigger asChild>
        <span className='inline-flex min-w-0 cursor-default items-center gap-2'>
          {row.level === 'store' && row.manager ? (
            <div className='flex min-w-0 items-center gap-2'>
              <Avatar className='size-6 shrink-0'>
                <AvatarImage src={row.manager.avatar} alt={row.manager.name} loading='lazy' />
                <AvatarFallback className='text-[10px]'>{row.manager.avatarFallback}</AvatarFallback>
              </Avatar>
              <div className='min-w-0'>
                <p className='truncate text-sm'>{row.name}</p>
                <p className='text-muted-foreground truncate text-xs'>{row.manager.name}</p>
              </div>
            </div>
          ) : (
            <span className='truncate font-medium'>{row.name}</span>
          )}
        </span>
      </HoverCardTrigger>
      <HoverCardContent className='w-64 p-3' side='right'>
        <div className='flex items-center justify-between gap-2'>
          <p className='text-muted-foreground text-xs'>{LEVEL_LABEL[row.level]}</p>
          {row.isAnomaly && (
            <Badge
              className={cn(
                'h-auto shrink-0 gap-1 rounded-sm px-1.5 text-xs',
                row.anomalyDirection === 'up'
                  ? 'bg-emerald-600/10 text-emerald-600 dark:bg-emerald-400/10 dark:text-emerald-400'
                  : 'bg-destructive/10 text-destructive'
              )}
            >
              {Math.round((row.anomalyDeviation ?? 0) * 100)}% vs siblings
            </Badge>
          )}
        </div>
        <p className='truncate font-medium'>{row.name}</p>
        {row.level === 'store' && row.manager && (
          <p className='text-muted-foreground truncate text-xs'>
            {row.city} · managed by {row.manager.name}
          </p>
        )}
        <div className='mt-3 grid grid-cols-2 gap-2 border-t pt-3 text-xs'>
          <div>
            <p className='text-muted-foreground'>Revenue</p>
            <p className='font-medium tabular-nums'>{formatCurrency(row.revenue)}</p>
          </div>
          <div>
            <p className='text-muted-foreground'>Attainment</p>
            <p
              className={cn(
                'font-medium tabular-nums',
                attainment >= 100
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : attainment >= 80
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-destructive'
              )}
            >
              {attainment}%
            </p>
          </div>
          <div>
            <p className='text-muted-foreground'>% of parent</p>
            <p className='font-medium tabular-nums'>{pctOfParent}%</p>
          </div>
          <div>
            {topChild ? (
              <>
                <p className='text-muted-foreground'>Top {LEVEL_LABEL[topChild.level].toLowerCase()}</p>
                <p className='truncate font-medium'>{topChild.name}</p>
              </>
            ) : (
              <>
                <p className='text-muted-foreground'>City</p>
                <p className='truncate font-medium'>{row.city ?? '—'}</p>
              </>
            )}
          </div>
        </div>
      </HoverCardContent>
    </HoverCard>
  )
}

type StoreSheetInitial = { region: string; state: string; store: StoreNode }

type StoreFormState = {
  region: string
  state: string
  name: string
  city: string
  manager: string
  revenue: string
  units: string
  target: string
}

const buildStoreForm = (regions: RegionNode[], initial?: StoreSheetInitial): StoreFormState => {
  const region = initial?.region ?? regions[0]?.name ?? ''
  const state = initial?.state ?? regions.find(item => item.name === region)?.states[0]?.name ?? ''

  return {
    region,
    state,
    name: initial?.store.name ?? '',
    city: initial?.store.city ?? '',
    manager: initial?.store.manager.name ?? '',
    revenue: initial ? String(initial.store.revenue) : '',
    units: initial ? String(initial.store.units) : '',
    target: initial ? String(initial.store.target) : ''
  }
}

const ManagerLabel = ({ manager }: { manager: StoreManager }) => (
  <span className='flex min-w-0 items-center gap-2'>
    <Avatar className='size-5 shrink-0'>
      {manager.avatar && <AvatarImage src={manager.avatar} alt={manager.name} />}
      <AvatarFallback className='text-[9px]'>{manager.avatarFallback}</AvatarFallback>
    </Avatar>
    <span className='truncate'>{manager.name}</span>
  </span>
)

const StoreSheet = ({
  open,
  onOpenChange,
  mode,
  initial,
  regions,
  onSave,
  onRemove
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  mode: 'add' | 'edit'
  initial?: StoreSheetInitial
  regions: RegionNode[]
  onSave: (payload: StoreSheetInitial) => void
  onRemove?: () => void
}) => {
  const [form, setForm] = useState<StoreFormState>(() => buildStoreForm(regions, initial))

  const managerOptions = useMemo(() => {
    const byName = new Map<string, StoreManager>()

    regions.forEach(region =>
      region.states.forEach(state =>
        state.stores.forEach(store => {
          if (store.manager.name && !byName.has(store.manager.name)) byName.set(store.manager.name, store.manager)
        })
      )
    )

    if (initial?.store.manager.name && !byName.has(initial.store.manager.name)) {
      byName.set(initial.store.manager.name, initial.store.manager)
    }

    return Array.from(byName.values()).sort((a, b) => a.name.localeCompare(b.name))
  }, [regions, initial])

  const selectedManager = managerOptions.find(item => item.name === form.manager)
  const regionOptions = regions.map(region => region.name)
  const stateOptions = regions.find(region => region.name === form.region)?.states.map(state => state.name) ?? []

  const isValid =
    form.name.trim().length > 0 &&
    form.city.trim().length > 0 &&
    form.manager.length > 0 &&
    form.region.length > 0 &&
    form.state.length > 0

  const revenuePreview = Number(form.revenue) || 0
  const targetPreview = Number(form.target) || 0
  const attainmentPreview = targetPreview ? Math.round((revenuePreview / targetPreview) * 100) : null

  const attainmentTone = !attainmentPreview
    ? 'text-muted-foreground'
    : attainmentPreview >= 100
      ? 'text-emerald-600 dark:text-emerald-400'
      : attainmentPreview >= 80
        ? 'text-amber-600 dark:text-amber-400'
        : 'text-destructive'

  const handleSubmit = () => {
    if (!isValid) return

    const revenue = Number(form.revenue) || 0
    const units = Number(form.units) || 0
    const target = Number(form.target) || 0

    const store: StoreNode = {
      id: initial?.store.id ?? `store-${slugify(form.name)}-${Math.random().toString(36).slice(2, 7)}`,
      name: form.name.trim(),
      city: form.city.trim(),
      revenue,
      units,
      target,
      manager: selectedManager ?? { name: form.manager, avatar: '', avatarFallback: getInitials(form.manager) || '—' }
    }

    onSave({ region: form.region, state: form.state, store })
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className='flex w-full flex-col gap-0 sm:max-w-lg!'>
        <SheetHeader className='border-b px-6 py-4'>
          <SheetTitle>{mode === 'add' ? 'Add a store' : `Edit ${initial?.store.name ?? 'store'}`}</SheetTitle>
          <SheetDescription>Set its location, manager, and revenue details.</SheetDescription>
        </SheetHeader>
        <div className='flex flex-1 flex-col gap-5 overflow-y-auto px-6 py-4'>
          <div className='border-primary/30 bg-primary/5 flex items-center gap-3 rounded-lg border p-3.5'>
            <div className='bg-primary/10 text-primary flex size-11 shrink-0 items-center justify-center rounded-lg'>
              <IconPlaceholder
                lucide='StoreIcon'
                tabler='IconBuildingStore'
                hugeicons='Store01Icon'
                phosphor='StorefrontIcon'
                remixicon='RiStore2Line'
                className='size-5'
              />
            </div>
            <div className='min-w-0 flex-1'>
              <p className='truncate text-sm font-semibold'>{form.name.trim() || 'New store'}</p>
              <p className='text-muted-foreground flex min-w-0 items-center gap-1 truncate text-xs'>
                <IconPlaceholder
                  lucide='MapPinIcon'
                  tabler='IconMapPin'
                  hugeicons='MapPinIcon'
                  phosphor='MapPinIcon'
                  remixicon='RiMapPinLine'
                  className='size-3 shrink-0'
                />
                <span className='truncate'>
                  {form.region || 'Region'} › {form.state || 'State'} › {form.city || 'City'}
                </span>
              </p>
              <p className='text-muted-foreground truncate text-xs'>Managed by {form.manager || 'no one yet'}</p>
            </div>
            {attainmentPreview !== null && (
              <div className='shrink-0 text-right'>
                <p className='text-muted-foreground text-[10px] uppercase'>Attainment</p>
                <p className={cn('text-sm font-semibold tabular-nums', attainmentTone)}>{attainmentPreview}%</p>
              </div>
            )}
          </div>
          <div className='flex flex-col gap-3'>
            <p className='text-muted-foreground flex items-center gap-1.5 text-xs font-medium tracking-wide uppercase'>
              <IconPlaceholder
                lucide='GlobeIcon'
                tabler='IconWorld'
                hugeicons='Globe02Icon'
                phosphor='GlobeIcon'
                remixicon='RiGlobalLine'
                className='size-3.5'
              />
              Location
            </p>
            <div className='grid grid-cols-2 gap-3'>
              <div className='flex flex-col gap-1.5'>
                <Label>Region</Label>
                <Select
                  value={form.region}
                  onValueChange={value => {
                    const nextStates = regions.find(region => region.name === value)?.states ?? []

                    setForm(previous => ({ ...previous, region: value, state: nextStates[0]?.name ?? '' }))
                  }}
                >
                  <SelectTrigger className='w-full'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {regionOptions.map(name => (
                        <SelectItem key={name} value={name}>
                          {name}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
              <div className='flex flex-col gap-1.5'>
                <Label>State</Label>
                <Select
                  value={form.state}
                  onValueChange={value => setForm(previous => ({ ...previous, state: value }))}
                >
                  <SelectTrigger className='w-full'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {stateOptions.map(name => (
                        <SelectItem key={name} value={name}>
                          {name}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className='flex flex-col gap-1.5'>
              <Label htmlFor='store-sheet-city'>City</Label>
              <Input
                id='store-sheet-city'
                value={form.city}
                onChange={event => setForm(previous => ({ ...previous, city: event.target.value }))}
                placeholder='Austin'
              />
            </div>
          </div>
          <div className='flex flex-col gap-3 border-t pt-4'>
            <p className='text-muted-foreground flex items-center gap-1.5 text-xs font-medium tracking-wide uppercase'>
              <IconPlaceholder
                lucide='StoreIcon'
                tabler='IconBuildingStore'
                hugeicons='Store01Icon'
                phosphor='StorefrontIcon'
                remixicon='RiStore2Line'
                className='size-3.5'
              />
              Store details
            </p>
            <div className='flex flex-col gap-1.5'>
              <Label htmlFor='store-sheet-name'>Store name</Label>
              <Input
                id='store-sheet-name'
                value={form.name}
                onChange={event => setForm(previous => ({ ...previous, name: event.target.value }))}
                placeholder='Downtown Store'
                autoFocus
              />
            </div>
            <div className='flex flex-col gap-1.5'>
              <Label htmlFor='store-sheet-manager'>Store manager</Label>
              <Select
                value={form.manager}
                onValueChange={(value: string) => setForm(previous => ({ ...previous, manager: value }))}
              >
                <SelectTrigger id='store-sheet-manager' className='w-full'>
                  <SelectValue placeholder='Select manager'>
                    {selectedManager && <ManagerLabel manager={selectedManager} />}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {managerOptions.map(item => (
                      <SelectItem key={item.name} value={item.name}>
                        <ManagerLabel manager={item} />
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className='flex flex-col gap-3 border-t pt-4'>
            <p className='text-muted-foreground flex items-center gap-1.5 text-xs font-medium tracking-wide uppercase'>
              <IconPlaceholder
                lucide='TargetIcon'
                tabler='IconTarget'
                hugeicons='Target01Icon'
                phosphor='TargetIcon'
                remixicon='RiFocus2Line'
                className='size-3.5'
              />
              Performance
            </p>
            <div className='grid grid-cols-1 gap-3 sm:grid-cols-3'>
              <div className='flex flex-col gap-1.5'>
                <Label htmlFor='store-sheet-revenue'>Revenue</Label>
                <Input
                  id='store-sheet-revenue'
                  type='number'
                  value={form.revenue}
                  onChange={event => setForm(previous => ({ ...previous, revenue: event.target.value }))}
                  placeholder='0'
                />
              </div>
              <div className='flex flex-col gap-1.5'>
                <Label htmlFor='store-sheet-units'>Units</Label>
                <Input
                  id='store-sheet-units'
                  type='number'
                  value={form.units}
                  onChange={event => setForm(previous => ({ ...previous, units: event.target.value }))}
                  placeholder='0'
                />
              </div>
              <div className='flex flex-col gap-1.5'>
                <Label htmlFor='store-sheet-target'>Target</Label>
                <Input
                  id='store-sheet-target'
                  type='number'
                  value={form.target}
                  onChange={event => setForm(previous => ({ ...previous, target: event.target.value }))}
                  placeholder='0'
                />
              </div>
            </div>
            {attainmentPreview !== null && (
              <p className={cn('flex items-center gap-1 text-xs', attainmentTone)}>
                {attainmentPreview >= 100 ? (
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
                {formatCurrency(revenuePreview)} is {attainmentPreview}% of the {formatCurrency(targetPreview)} target
              </p>
            )}
          </div>
        </div>
        <SheetFooter className='flex-row justify-between border-t px-6 py-4'>
          {mode === 'edit' && onRemove ? (
            <Button variant='outline' className='text-destructive hover:text-destructive' onClick={onRemove}>
              Remove store
            </Button>
          ) : (
            <span />
          )}
          <div className='flex items-center gap-2'>
            <SheetClose asChild>
              <Button variant='outline'>Cancel</Button>
            </SheetClose>
            <Button disabled={!isValid} onClick={handleSubmit}>
              {mode === 'add' ? 'Add store' : 'Save changes'}
            </Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

type NodeSheetTarget = { kind: 'region'; regionId: string } | { kind: 'state'; regionId: string; stateId: string }

type NodeSavePayload =
  | { kind: 'region'; regionId: string; name: string; states: StateNode[] }
  | { kind: 'state'; regionId: string; stateId: string; name: string; targetRegion: string; stores: StoreNode[] }

const NodeSheet = ({
  open,
  onOpenChange,
  target,
  regions,
  onSave,
  onRemove
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  target: NodeSheetTarget | null
  regions: RegionNode[]
  onSave: (payload: NodeSavePayload) => void
  onRemove: () => void
}) => {
  const region = target ? regions.find(item => item.id === target.regionId) : undefined
  const state = target?.kind === 'state' ? region?.states.find(item => item.id === target.stateId) : undefined

  const [name, setName] = useState(target?.kind === 'region' ? (region?.name ?? '') : (state?.name ?? ''))
  const [targetRegion, setTargetRegion] = useState(region?.name ?? '')
  const [editableStates, setEditableStates] = useState<StateNode[]>(region?.states ?? [])
  const [editableStores, setEditableStores] = useState<StoreNode[]>(state?.stores ?? [])

  const storeCount =
    target?.kind === 'region'
      ? editableStates.reduce((sum, item) => sum + item.stores.length, 0)
      : editableStores.length

  const stateCount = target?.kind === 'region' ? editableStates.length : 0

  const allChildStores = target?.kind === 'region' ? editableStates.flatMap(item => item.stores) : editableStores

  const revenue = allChildStores.reduce((sum, store) => sum + store.revenue, 0)
  const revenueTarget = allChildStores.reduce((sum, store) => sum + store.target, 0)
  const attainment = revenueTarget ? Math.round((revenue / revenueTarget) * 100) : 0
  const regionIndex = target ? regions.findIndex(item => item.id === target.regionId) : -1

  const isValid = name.trim().length > 0 && (target?.kind !== 'state' || targetRegion.length > 0)

  const renameState = (stateId: string, nextName: string) => {
    setEditableStates(previous => previous.map(item => (item.id === stateId ? { ...item, name: nextName } : item)))
  }

  const removeState = (stateId: string) => {
    setEditableStates(previous => previous.filter(item => item.id !== stateId))
  }

  const addState = () => {
    setEditableStates(previous => [
      ...previous,
      { id: `state-${Math.random().toString(36).slice(2, 7)}`, name: '', stores: [] }
    ])
  }

  const renameStore = (storeId: string, field: 'name' | 'city', value: string) => {
    setEditableStores(previous => previous.map(item => (item.id === storeId ? { ...item, [field]: value } : item)))
  }

  const removeStore = (storeId: string) => {
    setEditableStores(previous => previous.filter(item => item.id !== storeId))
  }

  const addStore = () => {
    setEditableStores(previous => [
      ...previous,
      {
        id: `store-${Math.random().toString(36).slice(2, 7)}`,
        name: '',
        city: '',
        revenue: 0,
        units: 0,
        target: 0,
        manager: { name: '', avatar: '', avatarFallback: '—' }
      }
    ])
  }

  const handleSubmit = () => {
    if (!target || !isValid) return

    if (target.kind === 'region') {
      const states = editableStates.filter(item => item.name.trim().length > 0)

      onSave({ kind: 'region', regionId: target.regionId, name: name.trim(), states })

      return
    }

    const stores = editableStores.filter(item => item.name.trim().length > 0)

    onSave({
      kind: 'state',
      regionId: target.regionId,
      stateId: target.stateId,
      name: name.trim(),
      targetRegion,
      stores
    })
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className='flex w-full flex-col gap-0 sm:max-w-md!'>
        <SheetHeader className='border-b px-6 py-4'>
          <SheetTitle>Edit {target?.kind === 'region' ? 'region' : 'state'}</SheetTitle>
          <SheetDescription>
            {target?.kind === 'region'
              ? `${stateCount} ${stateCount === 1 ? 'state' : 'states'} · ${storeCount} ${storeCount === 1 ? 'store' : 'stores'} roll up here.`
              : `${storeCount} ${storeCount === 1 ? 'store' : 'stores'} roll up here.`}
          </SheetDescription>
        </SheetHeader>
        <div className='flex flex-1 flex-col gap-4 px-6 py-4'>
          <div className='bg-muted/40 flex flex-col gap-3 rounded-lg border p-3.5'>
            <div className='flex items-center justify-between gap-2'>
              <p className='flex items-center gap-1.5 text-xs font-medium'>
                <span
                  className={cn(
                    'size-2 shrink-0 rounded-full',
                    regionIndex >= 0 ? regionColorClassName(regionIndex, 'bg') : 'bg-muted-foreground'
                  )}
                />
                {target?.kind === 'region' ? 'Region performance' : 'State performance'}
              </p>
              <span
                className={cn(
                  'text-xs font-semibold tabular-nums',
                  attainment >= 100
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : attainment >= 80
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-destructive'
                )}
              >
                {attainment}% of target
              </span>
            </div>
            <div className='grid grid-cols-2 gap-3 text-xs'>
              <div>
                <p className='text-muted-foreground'>Revenue</p>
                <p className='font-semibold tabular-nums'>{formatCurrency(revenue)}</p>
              </div>
              <div>
                <p className='text-muted-foreground'>{target?.kind === 'region' ? 'States · Stores' : 'Stores'}</p>
                <p className='font-semibold tabular-nums'>
                  {target?.kind === 'region' ? `${stateCount} · ${storeCount}` : storeCount}
                </p>
              </div>
            </div>
            <div className='bg-background h-1.5 overflow-hidden rounded-full'>
              <div
                className={cn(
                  'h-full rounded-full',
                  attainment >= 100
                    ? 'bg-emerald-600 dark:bg-emerald-400'
                    : attainment >= 80
                      ? 'bg-amber-600 dark:bg-amber-400'
                      : 'bg-destructive'
                )}
                style={{ width: `${Math.min(attainment, 100)}%` }}
              />
            </div>
          </div>
          <div className='flex flex-col gap-1.5'>
            <Label htmlFor='node-sheet-name'>{target?.kind === 'region' ? 'Region name' : 'State name'}</Label>
            <Input id='node-sheet-name' value={name} onChange={event => setName(event.target.value)} autoFocus />
          </div>
          {target?.kind === 'state' && (
            <div className='flex flex-col gap-1.5'>
              <Label>Region</Label>
              <Select value={targetRegion} onValueChange={value => setTargetRegion(value)}>
                <SelectTrigger className='w-full'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {regions.map(item => (
                      <SelectItem key={item.id} value={item.name}>
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              <p className='text-muted-foreground text-xs'>Moving this state carries its stores with it.</p>
            </div>
          )}
          <div className='flex flex-col gap-1.5'>
            <div className='flex items-center justify-between gap-2'>
              <Label>{target?.kind === 'region' ? 'States in this region' : 'Stores in this state'}</Label>
              <Button
                type='button'
                variant='ghost'
                size='sm'
                className='h-7 gap-1 text-xs'
                onClick={target?.kind === 'region' ? addState : addStore}
              >
                <IconPlaceholder
                  lucide='PlusIcon'
                  tabler='IconPlus'
                  hugeicons='PlusSignIcon'
                  phosphor='PlusIcon'
                  remixicon='RiAddLine'
                  className='size-3'
                />
                {target?.kind === 'region' ? 'Add state' : 'Add store'}
              </Button>
            </div>
            <div className='flex flex-col gap-1.5 rounded-lg border p-2'>
              {target?.kind === 'region' && editableStates.length === 0 && (
                <p className='text-muted-foreground px-1 py-1 text-xs'>No states yet.</p>
              )}
              {target?.kind === 'state' && editableStores.length === 0 && (
                <p className='text-muted-foreground px-1 py-1 text-xs'>No stores yet.</p>
              )}
              {target?.kind === 'region'
                ? editableStates.map(item => (
                    <div key={item.id} className='flex items-center gap-2'>
                      <Input
                        value={item.name}
                        onChange={event => renameState(item.id, event.target.value)}
                        placeholder='State name'
                        className='h-8 flex-1 text-xs'
                      />
                      <span className='text-muted-foreground w-14 shrink-0 text-right text-xs tabular-nums'>
                        {item.stores.length} {item.stores.length === 1 ? 'store' : 'stores'}
                      </span>
                      <Button
                        type='button'
                        variant='ghost'
                        size='icon-sm'
                        className='text-muted-foreground hover:text-destructive shrink-0'
                        onClick={() => removeState(item.id)}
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
                  ))
                : editableStores.map(item => (
                    <div key={item.id} className='flex items-center gap-2'>
                      <Input
                        value={item.name}
                        onChange={event => renameStore(item.id, 'name', event.target.value)}
                        placeholder='Store name'
                        className='h-8 flex-1 text-xs'
                      />
                      <Input
                        value={item.city}
                        onChange={event => renameStore(item.id, 'city', event.target.value)}
                        placeholder='City'
                        className='h-8 w-28 shrink-0 text-xs'
                      />
                      <Button
                        type='button'
                        variant='ghost'
                        size='icon-sm'
                        className='text-muted-foreground hover:text-destructive shrink-0'
                        onClick={() => removeStore(item.id)}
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
                  ))}
            </div>
            {target?.kind === 'state' && editableStores.length > 0 && (
              <p className='text-muted-foreground text-xs'>
                New stores start at $0 revenue/target — edit full details from the store&apos;s own row in the table.
              </p>
            )}
          </div>
        </div>
        <SheetFooter className='flex-row justify-between border-t px-6 py-4'>
          <Button variant='outline' className='text-destructive hover:text-destructive' onClick={onRemove}>
            Delete {target?.kind === 'region' ? 'region' : 'state'}
          </Button>
          <div className='flex items-center gap-2'>
            <SheetClose asChild>
              <Button variant='outline'>Cancel</Button>
            </SheetClose>
            <Button disabled={!isValid} onClick={handleSubmit}>
              Save changes
            </Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

const RegionalSalesDatatable = ({ data }: { data: RegionNode[] }) => {
  const [regions, setRegions] = useState<RegionNode[]>(data)
  const [search, setSearch] = useState('')
  const [expanded, setExpanded] = useState<ExpandedState>(() => (data[0] ? { [data[0].id]: true } : {}))

  // Pre-seeded with the first two regions so the comparison panel is visible by default — the
  // feature is otherwise easy to miss since it only appears once two items are selected.
  const [compareSelection, setCompareSelection] = useState<CompareSelection[]>(() =>
    data.length >= 2
      ? [
          { id: data[0].id, level: 'region' },
          { id: data[1].id, level: 'region' }
        ]
      : []
  )

  const [storeSheet, setStoreSheet] = useState<{ mode: 'add' } | { mode: 'edit'; storeId: string } | null>(null)
  const [nodeSheet, setNodeSheet] = useState<NodeSheetTarget | null>(null)
  const [columnOrder, setColumnOrder] = useState<ColumnOrderState>([])
  const [columnPinning, setColumnPinning] = useState<ColumnPinningState>({})
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [sorting, setSorting] = useState<SortingState>([])
  const [viewLevel, setViewLevel] = useState<'all' | Level>('all')
  const [activeFilters, setActiveFilters] = useState<ActiveFilter[]>([])
  const [showAnomaliesOnly, setShowAnomaliesOnly] = useState(false)
  const [density, setDensity] = useState<'compact' | 'comfortable'>('comfortable')
  const [columnLines, setColumnLines] = useState(false)
  const [rowStripes, setRowStripes] = useState(false)
  const [movableColumns, setMovableColumns] = useState(true)
  const [compactCurrency, setCompactCurrency] = useState(false)
  const [highlightAnomalies, setHighlightAnomalies] = useState(false)

  const formatMoney = compactCurrency ? formatCurrencyCompact : formatCurrency

  const filterableFields = useMemo<FilterFieldConfig[]>(() => {
    const regionNames = [...new Set(regions.map(region => region.name))]
    const stateNames = [...new Set(regions.flatMap(region => region.states.map(state => state.name)))]

    return BASE_FILTERABLE_FIELDS.map(field => {
      if (field.id === 'region') return { ...field, options: regionNames.map(name => ({ label: name, value: name })) }
      if (field.id === 'state') return { ...field, options: stateNames.map(name => ({ label: name, value: name })) }

      return field
    })
  }, [regions])

  const { tree, grandTotal } = useMemo(
    () => buildTree(regions, search, activeFilters, filterableFields),
    [regions, search, activeFilters, filterableFields]
  )

  const tableData = useMemo(() => {
    const levelData = viewLevel === 'all' ? tree : flattenLevel(tree, viewLevel)

    if (!showAnomaliesOnly) return levelData

    return viewLevel === 'all' ? collectAnomalies(tree) : levelData.filter(node => node.isAnomaly)
  }, [tree, viewLevel, showAnomaliesOnly])

  const updateFilters = (updater: (previous: ActiveFilter[]) => ActiveFilter[]) => {
    setActiveFilters(updater)
  }

  const addFilter = (field: FilterFieldConfig) => {
    updateFilters(previous => [
      ...previous,
      { id: field.id, fieldId: field.id, operator: DEFAULT_OPERATOR[field.type], value: '' }
    ])
  }

  const duplicateFilter = (filter: ActiveFilter) => {
    updateFilters(previous => {
      const index = previous.findIndex(item => item.id === filter.id)
      const copy = { ...filter, id: `${filter.fieldId}-${Math.random().toString(36).slice(2)}` }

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

  const availableFields = filterableFields.filter(field => !activeFilters.some(filter => filter.fieldId === field.id))

  const toggleCompare = (node: TreeRow) => {
    setCompareSelection(previous => {
      if (previous.some(item => item.id === node.id)) {
        return previous.filter(item => item.id !== node.id)
      }

      if (previous.length === 1 && previous[0].level !== node.level) {
        toast.error(
          `Pick two ${LEVEL_LABEL[previous[0].level].toLowerCase()}s to compare, not a ${LEVEL_LABEL[node.level].toLowerCase()}`
        )

        return previous
      }

      if (previous.length === 0 || previous[0].level !== node.level) return [{ id: node.id, level: node.level }]

      if (previous.length === 1) return [...previous, { id: node.id, level: node.level }]

      return [{ id: node.id, level: node.level }]
    })
  }

  const regionIndexById = useMemo(() => {
    const map = new Map<string, number>()

    regions.forEach((region, index) => {
      map.set(region.id, index)
      region.states.forEach(state => {
        map.set(state.id, index)
        state.stores.forEach(store => map.set(store.id, index))
      })
    })

    return map
  }, [regions])

  const columns = useMemo<ColumnDef<TreeRow>[]>(
    () => [
      {
        accessorKey: 'name',
        header: ({ column, table }) => (
          <ColumnHeader
            column={column}
            table={table}
            title='Name'
            headerIcon={
              <IconPlaceholder
                lucide='StoreIcon'
                tabler='IconBuildingStore'
                hugeicons='Store01Icon'
                phosphor='StorefrontIcon'
                remixicon='RiStore2Line'
              />
            }
          />
        ),
        cell: ({ row }) => {
          const treeRow = row.original

          return (
            <div className='flex min-w-0 items-stretch'>
              {Array.from({ length: row.depth }).map((_, level) => (
                <span key={level} className='relative w-5 shrink-0'>
                  <span className='bg-border absolute inset-y-0 left-1/2 w-px' />
                </span>
              ))}
              <div className='flex min-w-0 items-center gap-1.5 py-1'>
                {row.getCanExpand() && (
                  <button type='button' onClick={row.getToggleExpandedHandler()} className='shrink-0'>
                    <IconPlaceholder
                      lucide='ChevronRightIcon'
                      tabler='IconChevronRight'
                      hugeicons='ArrowRight01Icon'
                      phosphor='CaretRightIcon'
                      remixicon='RiArrowRightSLine'
                      className={cn('size-3.5 transition-transform', row.getIsExpanded() && 'rotate-90')}
                    />
                  </button>
                )}
                <NodePreview row={treeRow} />
                {treeRow.isAnomaly && (
                  <Badge
                    className={cn(
                      'h-auto shrink-0 gap-1 rounded-sm px-1.5 text-xs',
                      treeRow.anomalyDirection === 'up'
                        ? 'bg-emerald-600/10 text-emerald-600 dark:bg-emerald-400/10 dark:text-emerald-400'
                        : 'bg-destructive/10 text-destructive'
                    )}
                  >
                    {treeRow.anomalyDirection === 'up' ? (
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
                    {Math.round((treeRow.anomalyDeviation ?? 0) * 100)}%
                  </Badge>
                )}
              </div>
            </div>
          )
        },
        size: 290
      },
      {
        id: 'city',
        accessorFn: row => (row.level === 'store' ? (row.city ?? '') : row.storeCount),
        header: ({ column, table }) => (
          <ColumnHeader
            column={column}
            table={table}
            title='City'
            headerIcon={
              <IconPlaceholder
                lucide='MapPinIcon'
                tabler='IconMapPin'
                hugeicons='MapPinIcon'
                phosphor='MapPinIcon'
                remixicon='RiMapPinLine'
              />
            }
          />
        ),
        cell: ({ row }) => {
          const treeRow = row.original

          if (treeRow.level === 'store') {
            return <span className='text-muted-foreground'>{treeRow.city ?? '—'}</span>
          }

          return (
            <span className='text-muted-foreground text-xs'>
              {treeRow.storeCount} {treeRow.storeCount === 1 ? 'store' : 'stores'}
            </span>
          )
        },
        size: 130
      },
      {
        id: 'revenue',
        accessorFn: row => row.revenue,
        header: ({ column, table }) => (
          <ColumnHeader
            column={column}
            table={table}
            title='Revenue'
            headerIcon={
              <IconPlaceholder
                lucide='CircleDollarSignIcon'
                tabler='IconCurrencyDollar'
                hugeicons='DollarCircleIcon'
                phosphor='CurrencyDollarIcon'
                remixicon='RiMoneyDollarCircleLine'
              />
            }
          />
        ),
        cell: ({ row }) => {
          const treeRow = row.original
          const children = treeRow.subRows

          if (!children?.length) {
            return <span className='font-medium tabular-nums'>{formatMoney(treeRow.revenue)}</span>
          }

          return (
            <Popover>
              <PopoverTrigger asChild>
                <button
                  type='button'
                  className='hover:bg-muted inline-flex items-center gap-1 rounded-md px-1.5 py-1 font-medium tabular-nums'
                >
                  {formatMoney(treeRow.revenue)}
                  <IconPlaceholder
                    lucide='ChevronDownIcon'
                    tabler='IconChevronDown'
                    hugeicons='ArrowDown01Icon'
                    phosphor='CaretDownIcon'
                    remixicon='RiArrowDownSLine'
                    className='text-muted-foreground size-3'
                  />
                </button>
              </PopoverTrigger>
              <PopoverContent collisionPadding={16} align='start' className='w-72'>
                <p className='text-muted-foreground mb-2 text-xs font-medium'>Contribution to {treeRow.name}</p>
                <ContributionBars parentRevenue={treeRow.revenue} children={children} />
              </PopoverContent>
            </Popover>
          )
        },
        size: 130
      },
      {
        id: 'trend',
        accessorFn: row => row.revenue,
        enableSorting: false,
        header: ({ column, table }) => (
          <ColumnHeader
            column={column}
            table={table}
            title='Trend'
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
          const treeRow = row.original
          const values = getNodeTrend(treeRow.id, treeRow.revenue)

          return <TrendBars values={values} colorClassName='text-primary' />
        },
        size: 90
      },
      {
        id: 'units',
        accessorFn: row => row.units,
        header: ({ column, table }) => (
          <ColumnHeader
            column={column}
            table={table}
            title='Units'
            headerIcon={
              <IconPlaceholder
                lucide='PackageIcon'
                tabler='IconPackage'
                hugeicons='PackageIcon'
                phosphor='PackageIcon'
                remixicon='RiBox3Line'
              />
            }
          />
        ),
        cell: ({ row }) => {
          const { revenue, units } = row.original

          return (
            <div>
              <p className='tabular-nums'>{formatNumber(units)}</p>
              <p className='text-muted-foreground text-xs tabular-nums'>
                {formatMoney(units ? revenue / units : 0)}/unit
              </p>
            </div>
          )
        },
        size: 110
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
              />
            }
          />
        ),
        cell: ({ row }) => {
          const { revenue, target } = row.original
          const attainment = target ? Math.round((revenue / target) * 100) : 0
          const deviation = attainment - 100
          const onTrack = attainment >= 100
          const atRisk = attainment >= 80 && attainment < 100

          return (
            <div className='min-w-28'>
              <p className='tabular-nums'>{formatMoney(target)}</p>
              <p
                className={cn(
                  'flex items-center gap-0.5 text-xs',
                  onTrack
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : atRisk
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-destructive'
                )}
              >
                {deviation >= 0 ? (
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
                {Math.abs(deviation)}% vs target
              </p>
            </div>
          )
        },
        size: 150
      },
      {
        id: 'storeCount',
        accessorFn: row => row.storeCount,
        header: ({ column, table }) => (
          <ColumnHeader
            column={column}
            table={table}
            title='Stores'
            headerIcon={
              <IconPlaceholder
                lucide='LayersIcon'
                tabler='IconStack'
                hugeicons='Layers01Icon'
                phosphor='StackIcon'
                remixicon='RiStackLine'
              />
            }
          />
        ),
        cell: ({ row }) => {
          const count = row.original.storeCount
          const visibleDots = Math.min(count, 5)
          const regionIndex = regionIndexById.get(row.original.id) ?? 0
          const dotClassName = regionColorClassName(regionIndex, 'bg')

          return (
            <div className='flex flex-col items-center gap-1'>
              <span className='tabular-nums'>{formatNumber(count)}</span>
              <div className='flex items-center gap-0.5'>
                {Array.from({ length: visibleDots }).map((_, index) => (
                  <span key={index} className={cn('size-1 rounded-full', dotClassName)} />
                ))}
                {count > 5 && <span className='text-muted-foreground text-[9px] leading-none'>+{count - 5}</span>}
              </div>
            </div>
          )
        },
        size: 90
      },
      {
        id: 'storeHealth',
        accessorFn: row => (row.target ? row.revenue / row.target : 0),
        header: ({ column, table }) => (
          <ColumnHeader
            column={column}
            table={table}
            title='Store Health'
            headerIcon={
              <IconPlaceholder
                lucide='ShieldCheckIcon'
                tabler='IconShieldCheck'
                hugeicons='ShieldCheck'
                phosphor='ShieldCheckIcon'
                remixicon='RiShieldCheckLine'
              />
            }
          />
        ),
        cell: ({ row }) => {
          const tiers = countLeafAttainmentTiers([row.original])
          const total = tiers.onTrack + tiers.atRisk + tiers.behind
          const score = total > 0 ? Math.round(((tiers.onTrack + tiers.atRisk * 0.5) / total) * 100) : 0

          const health =
            total === 0
              ? { label: 'No data', bar: 'bg-muted-foreground/40', text: 'text-muted-foreground' }
              : score >= 70
                ? {
                    label: 'Healthy',
                    bar: 'bg-emerald-600 dark:bg-emerald-400',
                    text: 'text-emerald-600 dark:text-emerald-400'
                  }
                : score >= 40
                  ? {
                      label: 'Medium',
                      bar: 'bg-amber-600 dark:bg-amber-400',
                      text: 'text-amber-600 dark:text-amber-400'
                    }
                  : { label: 'Low', bar: 'bg-destructive', text: 'text-destructive' }

          return (
            <div className='flex w-full flex-col gap-1'>
              <div className='bg-muted h-1.5 w-full overflow-hidden rounded-full'>
                <div className={cn('h-full rounded-full', health.bar)} style={{ width: `${score}%` }} />
              </div>
              <span className={cn('text-[10px] font-medium', health.text)}>
                {health.label}
                {total > 0 && ` · ${tiers.onTrack}/${total}`}
              </span>
            </div>
          )
        },
        size: 150
      },
      {
        id: 'compare',
        header: () => <span className='text-muted-foreground font-medium'>Actions</span>,
        cell: ({ row }) => {
          const treeRow = row.original

          if (treeRow.level === 'store') {
            return (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size='icon-sm'
                    variant='outline'
                    aria-label={`Edit ${treeRow.name}`}
                    onClick={() => setStoreSheet({ mode: 'edit', storeId: treeRow.id })}
                  >
                    <IconPlaceholder
                      lucide='PencilIcon'
                      tabler='IconPencil'
                      hugeicons='PencilEdit02Icon'
                      phosphor='PencilSimpleIcon'
                      remixicon='RiPencilLine'
                    />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Edit store</TooltipContent>
              </Tooltip>
            )
          }

          const selected = compareSelection.some(item => item.id === treeRow.id)

          const openNodeSheet = () => {
            if (treeRow.level === 'region') {
              setNodeSheet({ kind: 'region', regionId: treeRow.id })

              return
            }

            const parentRegion = regions.find(region => region.states.some(state => state.id === treeRow.id))

            if (parentRegion) setNodeSheet({ kind: 'state', regionId: parentRegion.id, stateId: treeRow.id })
          }

          return (
            <div className='flex items-center gap-1'>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size='icon-sm'
                    variant={selected ? 'secondary' : 'outline'}
                    aria-label={
                      selected ? `Remove ${treeRow.name} from comparison` : `Add ${treeRow.name} to comparison`
                    }
                    onClick={() => toggleCompare(treeRow)}
                  >
                    <IconPlaceholder
                      lucide='GitCompareIcon'
                      tabler='IconGitCompare'
                      hugeicons='GitCompareIcon'
                      phosphor='GitDiffIcon'
                      remixicon='RiScalesLine'
                    />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{selected ? 'Remove from comparison' : 'Compare'}</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button size='icon-sm' variant='outline' aria-label={`Edit ${treeRow.name}`} onClick={openNodeSheet}>
                    <IconPlaceholder
                      lucide='PencilIcon'
                      tabler='IconPencil'
                      hugeicons='PencilEdit02Icon'
                      phosphor='PencilSimpleIcon'
                      remixicon='RiPencilLine'
                    />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Edit {LEVEL_LABEL[treeRow.level].toLowerCase()}</TooltipContent>
              </Tooltip>
            </div>
          )
        },
        size: 96,
        enableHiding: false
      }
    ],
    [compareSelection, formatMoney, regions, regionIndexById]
  )

  const table = useReactTable({
    data: tableData,
    columns,
    getRowId: row => row.id,
    getSubRows: viewLevel === 'all' && !showAnomaliesOnly ? row => row.subRows : undefined,
    enableColumnPinning: true,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    onExpandedChange: setExpanded,
    onColumnOrderChange: setColumnOrder,
    onColumnPinningChange: setColumnPinning,
    onColumnVisibilityChange: setColumnVisibility,
    onSortingChange: setSorting,
    state: { expanded, columnOrder, columnPinning, columnVisibility, sorting }
  })

  const stats = useMemo(() => {
    const attainment = sumLeafAttainment(tree)
    const totalTarget = tree.reduce((sum, region) => sum + region.target, 0)

    return {
      totalRevenue: grandTotal,
      totalUnits: tree.reduce((sum, region) => sum + region.units, 0),
      totalTarget,
      totalAttainmentPct: totalTarget ? Math.round((grandTotal / totalTarget) * 100) : 0,
      totalStores: countLeaves(tree),
      avgAttainment: attainment.count ? Math.round((attainment.sum / attainment.count) * 100) : 0,
      anomalies: countAnomalies(tree),
      attainmentTiers: countLeafAttainmentTiers(tree)
    }
  }, [tree, grandTotal])

  const compareNodes = compareSelection
    .map(selection => findNode(tree, selection.id))
    .filter((node): node is TreeRow => node !== null)

  const compareAccent = (index: 0 | 1): CompareAccent => {
    if (compareNodes.length !== 2) return 'even'

    const [first, second] = compareNodes

    if (first.revenue === second.revenue) return 'even'

    const leadIndex = first.revenue > second.revenue ? 0 : 1

    return leadIndex === index ? 'lead' : 'trail'
  }

  const editingStoreContext = useMemo<StoreSheetInitial | undefined>(() => {
    if (!storeSheet || storeSheet.mode !== 'edit') return undefined

    for (const region of regions) {
      for (const state of region.states) {
        const store = state.stores.find(item => item.id === storeSheet.storeId)

        if (store) return { region: region.name, state: state.name, store }
      }
    }

    return undefined
  }, [storeSheet, regions])

  const handleSaveStore = (payload: StoreSheetInitial) => {
    setRegions(previous =>
      previous
        .map(region => ({
          ...region,
          states: region.states.map(state => ({
            ...state,
            stores: state.stores.filter(store => store.id !== payload.store.id)
          }))
        }))
        .map(region =>
          region.name !== payload.region
            ? region
            : {
                ...region,
                states: region.states.map(state =>
                  state.name !== payload.state ? state : { ...state, stores: [...state.stores, payload.store] }
                )
              }
        )
    )

    const targetRegion = regions.find(region => region.name === payload.region)
    const targetState = targetRegion?.states.find(state => state.name === payload.state)

    if (targetRegion && targetState) {
      setExpanded(previous => ({
        ...(typeof previous === 'object' ? previous : {}),
        [targetRegion.id]: true,
        [targetState.id]: true
      }))
    }

    toast.success(
      storeSheet?.mode === 'edit'
        ? `Saved changes to ${payload.store.name}`
        : `Added ${payload.store.name} to ${payload.region}`
    )
    setStoreSheet(null)
  }

  const handleRemoveStore = () => {
    if (!editingStoreContext) return

    const { store } = editingStoreContext

    setRegions(previous =>
      previous.map(region => ({
        ...region,
        states: region.states.map(state => ({
          ...state,
          stores: state.stores.filter(item => item.id !== store.id)
        }))
      }))
    )

    toast.success(`Removed ${store.name}`)
    setStoreSheet(null)
  }

  const handleSaveNode = (payload: NodeSavePayload) => {
    if (payload.kind === 'region') {
      setRegions(previous =>
        previous.map(region =>
          region.id === payload.regionId ? { ...region, name: payload.name, states: payload.states } : region
        )
      )
      toast.success(`Saved changes to ${payload.name}`)
      setNodeSheet(null)

      return
    }

    setRegions(previous => {
      let movedState: StateNode | null = null

      const withoutState = previous.map(region => {
        if (region.id !== payload.regionId) return region

        const state = region.states.find(item => item.id === payload.stateId)

        if (state) movedState = { ...state, name: payload.name, stores: payload.stores }

        return { ...region, states: region.states.filter(item => item.id !== payload.stateId) }
      })

      if (!movedState) return previous

      return withoutState.map(region =>
        region.name === payload.targetRegion ? { ...region, states: [...region.states, movedState!] } : region
      )
    })

    toast.success(`Saved changes to ${payload.name}`)
    setNodeSheet(null)
  }

  const handleRemoveNode = () => {
    if (!nodeSheet) return

    setRegions(previous => {
      if (nodeSheet.kind === 'region') return previous.filter(region => region.id !== nodeSheet.regionId)

      return previous.map(region =>
        region.id !== nodeSheet.regionId
          ? region
          : { ...region, states: region.states.filter(state => state.id !== nodeSheet.stateId) }
      )
    })

    toast.success(nodeSheet.kind === 'region' ? 'Region removed' : 'State removed')
    setNodeSheet(null)
  }

  const buildExportTable = () => {
    const exportRows = flattenForExport(tree)

    return [
      ['Level', 'Name', 'City', 'Revenue', 'Units', 'Avg/Unit', 'Target', 'Attainment', 'Stores', '% of Parent'],
      ...exportRows.map(row => [
        LEVEL_LABEL[row.level],
        row.name,
        row.level === 'store' ? (row.city ?? '') : `${row.storeCount} stores`,
        row.revenue,
        row.units,
        row.units ? Math.round(row.revenue / row.units) : 0,
        row.target,
        `${row.target ? Math.round((row.revenue / row.target) * 100) : 0}%`,
        row.storeCount,
        `${row.parentTotal ? Math.round((row.revenue / row.parentTotal) * 100) : 0}%`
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

    downloadFile(csv, 'regional-sales.csv', 'text/csv;charset=utf-8;')
    toast.success(`Exported ${exportTable.length - 1} rows as CSV`)
  }

  const exportExcel = () => {
    const exportTable = buildExportTable()
    const tsv = exportTable.map(row => row.join('\t')).join('\n')

    downloadFile(tsv, 'regional-sales.xls', 'application/vnd.ms-excel')
    toast.success(`Exported ${exportTable.length - 1} rows as Excel`)
  }

  const exportJson = () => {
    const [headers, ...body] = buildExportTable()
    const records = body.map(row => Object.fromEntries(headers.map((header, index) => [header, row[index]])))

    downloadFile(JSON.stringify(records, null, 2), 'regional-sales.json', 'application/json')
    toast.success(`Exported ${records.length} rows as JSON`)
  }

  const exportPdf = () => {
    printHtml(buildPrintHtml('Regional Sales', buildExportTable()))
  }

  return (
    <div className='w-full'>
      <div className='flex flex-wrap items-center justify-between gap-3 border-b p-4'>
        <div>
          <p className='text-sm font-semibold'>Regional Sales</p>
          <p className='text-muted-foreground text-xs'>
            {stats.totalStores} stores across {tree.length} regions
          </p>
        </div>
        <div className='flex w-full flex-wrap items-center gap-x-4 gap-y-3 sm:w-auto'>
          <div className='divide-border text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:gap-0 sm:divide-x'>
            <span className='sm:pr-4'>
              <span className='text-foreground font-medium tabular-nums'>{formatMoney(stats.totalRevenue)}</span>{' '}
              revenue
            </span>
            <span className='sm:px-4'>
              <span
                className={cn(
                  'font-medium tabular-nums',
                  stats.avgAttainment >= 100
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : stats.avgAttainment >= 80
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-destructive'
                )}
              >
                {stats.avgAttainment}%
              </span>{' '}
              avg attainment
            </span>
            {stats.anomalies > 0 && (
              <button
                type='button'
                onClick={() => setShowAnomaliesOnly(previous => !previous)}
                className='hover:text-foreground sm:pl-4'
              >
                <span
                  className={cn(
                    'font-medium tabular-nums',
                    showAnomaliesOnly ? 'text-foreground underline' : 'text-amber-600 dark:text-amber-400'
                  )}
                >
                  {stats.anomalies}
                </span>{' '}
                anomalies
              </button>
            )}
          </div>
          <Button className='w-full gap-1.5 sm:w-auto' onClick={() => setStoreSheet({ mode: 'add' })}>
            <IconPlaceholder
              lucide='PlusIcon'
              tabler='IconPlus'
              hugeicons='PlusSignIcon'
              phosphor='PlusIcon'
              remixicon='RiAddLine'
              className='size-3.5'
            />
            Add store
          </Button>
        </div>
      </div>
      <div className='flex flex-col gap-3 border-b p-4'>
        <div className='flex flex-wrap items-center gap-2'>
          <div className='relative min-w-55 flex-1 sm:max-w-55'>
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
              placeholder='Search stores or cities...'
              className='pl-9'
            />
          </div>
          {availableFields.length > 0 && <AddFilterMenu availableFields={availableFields} onAdd={addFilter} />}
          <Popover>
            <PopoverTrigger asChild>
              <Button variant='outline' className='shrink-0 gap-1.5'>
                <IconPlaceholder
                  lucide='MapPinIcon'
                  tabler='IconMapPin'
                  hugeicons='MapPinIcon'
                  phosphor='MapPinIcon'
                  remixicon='RiMapPinLine'
                  className='size-3.5'
                />
                Regions
              </Button>
            </PopoverTrigger>
            <PopoverContent collisionPadding={16} align='start' className='w-72 p-2'>
              <p className='text-muted-foreground px-1 pb-1.5 text-xs font-medium'>Regions by attainment</p>
              <div className='flex flex-col gap-1.5'>
                {(() => {
                  const sortedRegions = [...tree].sort((a, b) => b.revenue - a.revenue)

                  const attainmentScale = Math.max(
                    150,
                    ...sortedRegions.map(region => (region.target ? (region.revenue / region.target) * 100 + 20 : 0))
                  )

                  return sortedRegions.map(region => {
                    const regionIndex = regionIndexById.get(region.id) ?? 0
                    const attainment = region.target ? Math.round((region.revenue / region.target) * 100) : 0
                    const barWidth = Math.min((attainment / attainmentScale) * 100, 100)
                    const targetTick = (100 / attainmentScale) * 100

                    const toneClassName =
                      attainment >= 100
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : attainment >= 80
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-destructive'

                    return (
                      <div key={region.id} className='flex flex-col gap-1 rounded-md px-1 py-1'>
                        <div className='flex items-center gap-2 text-xs'>
                          <span
                            className={cn('size-1.5 shrink-0 rounded-full', regionColorClassName(regionIndex, 'bg'))}
                          />
                          <span className='min-w-0 flex-1 truncate font-medium'>{region.name}</span>
                          <span className='text-muted-foreground shrink-0 tabular-nums'>
                            {region.storeCount} stores
                          </span>
                          <span className={cn('w-10 shrink-0 text-right font-semibold tabular-nums', toneClassName)}>
                            {attainment}%
                          </span>
                        </div>
                        <div className='bg-muted relative h-1.5 overflow-hidden rounded-full'>
                          <div
                            className={cn('h-full rounded-full', toneClassName.replaceAll('text-', 'bg-'))}
                            style={{ width: `${barWidth}%` }}
                          />
                          <div
                            className='bg-foreground/60 absolute top-0 h-full w-px'
                            style={{ left: `${targetTick}%` }}
                          />
                        </div>
                      </div>
                    )
                  })
                })()}
              </div>
            </PopoverContent>
          </Popover>
          <div className='flex w-full flex-wrap items-center gap-2 sm:ml-auto sm:w-auto'>
            <Select value={viewLevel} onValueChange={value => setViewLevel(value as 'all' | Level)}>
              <SelectTrigger className='w-40 font-medium'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {VIEW_LEVEL_ITEMS.map(item => (
                    <SelectItem key={item.value} value={item.value} className='font-medium'>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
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
              highlightAnomalies={highlightAnomalies}
              onHighlightAnomaliesChange={setHighlightAnomalies}
              onReset={() => {
                setDensity('comfortable')
                setColumnLines(false)
                setRowStripes(false)
                setMovableColumns(true)
                setCompactCurrency(false)
                setHighlightAnomalies(false)
              }}
            />
            <Button
              variant='outline'
              onClick={() => {
                setSearch('')
                setExpanded(regions[0] ? { [regions[0].id]: true } : {})
                setCompareSelection([])
                setSorting([])
                setColumnOrder([])
                setColumnPinning({})
                setColumnVisibility({})
                setViewLevel('all')
                setActiveFilters([])
                setShowAnomaliesOnly(false)
              }}
            >
              Clear
            </Button>
          </div>
        </div>
        {activeFilters.length > 0 && (
          <div className='flex flex-wrap items-center gap-2 border-t pt-3'>
            {activeFilters.map(filter => {
              const config = filterableFields.find(field => field.id === filter.fieldId)

              if (!config) return null

              return (
                <FilterChip
                  key={filter.id}
                  filter={filter}
                  config={config}
                  onChange={next =>
                    updateFilters(previous => previous.map(item => (item.id === next.id ? next : item)))
                  }
                  onDuplicate={() => duplicateFilter(filter)}
                  onNegate={() => negateFilter(filter)}
                  onRemove={() => removeFilter(filter)}
                />
              )
            })}
          </div>
        )}
      </div>
      {compareNodes.length === 2 && (
        <div className='border-b p-4'>
          <CompareDiffPanel
            nodeA={compareNodes[0]}
            nodeB={compareNodes[1]}
            accentA={compareAccent(0)}
            accentB={compareAccent(1)}
            onClear={() => setCompareSelection([])}
          />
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
                  const isAnomalyRow = highlightAnomalies && row.original.isAnomaly
                  const stripeBackground = isAnomalyRow ? undefined : isStriped ? 'var(--muted)' : undefined

                  return (
                    <TableRow key={row.id} className={cn(isStriped && 'bg-muted/40', isAnomalyRow && 'bg-amber-500/5')}>
                      {row.getVisibleCells().map(cell => (
                        <TableCell
                          key={cell.id}
                          style={{ width: `${cell.column.getSize()}px`, ...pinStyles(cell.column, stripeBackground) }}
                          className={cn(
                            'first:pl-4',
                            density === 'compact' ? 'py-1' : 'py-1.5',
                            columnLines && 'border-r last:border-r-0',
                            cell.column.getIsPinned() && !stripeBackground && 'bg-background'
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
                    <p className='font-medium'>No stores found</p>
                    <p className='text-muted-foreground mt-1 text-sm'>
                      {showAnomaliesOnly ? 'No anomalies in this view.' : 'Try removing a search term or filter.'}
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
                    density === 'compact' ? 'py-1' : 'py-1.5',
                    columnLines && 'border-r last:border-r-0'
                  )

                  if (columnId === 'name') {
                    return (
                      <TableCell key={header.id} style={cellStyle} className={cn(cellClassName, 'font-semibold')}>
                        {`Grand total · ${tree.length} regions`}
                      </TableCell>
                    )
                  }

                  if (columnId === 'revenue') {
                    return (
                      <TableCell key={header.id} style={cellStyle} className={cellClassName}>
                        <span className='font-semibold tabular-nums'>{formatMoney(stats.totalRevenue)}</span>
                      </TableCell>
                    )
                  }

                  if (columnId === 'units') {
                    return (
                      <TableCell key={header.id} style={cellStyle} className={cellClassName}>
                        <p className='font-semibold tabular-nums'>{formatNumber(stats.totalUnits)}</p>
                        <p className='text-muted-foreground text-xs font-normal tabular-nums'>
                          {formatMoney(stats.totalUnits ? stats.totalRevenue / stats.totalUnits : 0)}/unit
                        </p>
                      </TableCell>
                    )
                  }

                  if (columnId === 'target') {
                    return (
                      <TableCell key={header.id} style={cellStyle} className={cellClassName}>
                        <span className='font-semibold tabular-nums'>{formatMoney(stats.totalTarget)}</span>
                      </TableCell>
                    )
                  }

                  if (columnId === 'storeCount') {
                    return (
                      <TableCell key={header.id} style={cellStyle} className={cellClassName}>
                        <span className='block text-center font-semibold tabular-nums'>{stats.totalStores}</span>
                      </TableCell>
                    )
                  }

                  if (columnId === 'storeHealth') {
                    return (
                      <TableCell key={header.id} style={cellStyle} className={cellClassName}>
                        <span className='block text-center font-semibold tabular-nums'>
                          {stats.attainmentTiers.onTrack}/{stats.totalStores} on track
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
      <div className='border-t px-4 py-3'>
        <p className='text-muted-foreground text-sm'>
          Click a Revenue value to see its contribution breakdown. Use Compare to diff two regions or states
          side-by-side.
        </p>
      </div>
      <StoreSheet
        key={`store-${storeSheet ? (storeSheet.mode === 'edit' ? storeSheet.storeId : 'add') : 'closed'}`}
        open={storeSheet !== null}
        onOpenChange={open => !open && setStoreSheet(null)}
        mode={storeSheet?.mode ?? 'add'}
        initial={editingStoreContext}
        regions={regions}
        onSave={handleSaveStore}
        onRemove={storeSheet?.mode === 'edit' ? handleRemoveStore : undefined}
      />
      <NodeSheet
        key={`node-${nodeSheet ? `${nodeSheet.kind}-${nodeSheet.kind === 'region' ? nodeSheet.regionId : nodeSheet.stateId}` : 'closed'}`}
        open={nodeSheet !== null}
        onOpenChange={open => !open && setNodeSheet(null)}
        target={nodeSheet}
        regions={regions}
        onSave={handleSaveNode}
        onRemove={handleRemoveNode}
      />
    </div>
  )
}

export default RegionalSalesDatatable
