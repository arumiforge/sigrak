'use client'

import type { CSSProperties, KeyboardEvent, ReactNode } from 'react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import type {
  Column,
  ColumnDef,
  ColumnSizingState,
  PaginationState,
  SortingState,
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

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tracker } from '@/components/ui/tracker'

import { usePagination } from '@/hooks/use-pagination'

import { cn } from '@/lib/utils'

export type ProductCategory = 'Electronics' | 'Apparel' | 'Home' | 'Beauty' | 'Sports' | 'Toys'

export type Product = {
  id: string
  name: string
  category: ProductCategory
  price: number
  cost: number
  units: number
  stock: number
  active: boolean
  isDraft?: boolean
}

type Density = 'standard' | 'compact' | 'flexible'

type TableSettings = {
  density: Density
  columnLines: boolean
  rowStripes: boolean
  resizable: boolean
}

type FilterKey = 'name' | 'category' | 'price' | 'cost' | 'units' | 'revenue' | 'stock' | 'active'

type ColumnFilters = Record<FilterKey, string>

type History = {
  rows: Product[]
  past: Product[][]
  future: Product[][]
}

type SelectItemOption = { label: string; value: string }

const ALL = 'all'
const HISTORY_LIMIT = 50

const STAT_COLUMN_GROUPS = [
  ['name', 'category'],
  ['price', 'cost'],
  ['units', 'revenue'],
  ['stock', 'active']
]

const STOCK_MAX = 200
const STOCK_SEGMENTS = 19
const LOW_STOCK_LIMIT = STOCK_MAX * 0.2
const MARGIN_GOAL = 35
const SAVED_FLASH_MS = 1200

const DEFAULT_SETTINGS: TableSettings = {
  density: 'standard',
  columnLines: true,
  rowStripes: false,
  resizable: true
}

const DEFAULT_FILTERS: ColumnFilters = {
  name: '',
  category: ALL,
  price: '',
  cost: '',
  units: '',
  revenue: '',
  stock: '',
  active: ALL
}

const DENSITY_CLASSNAMES: Record<Density, string> = {
  compact: '[&_td]:py-px [&_th]:py-px',
  standard: '[&_td]:py-1 [&_th]:py-1',
  flexible: '[&_td]:py-2 [&_th]:py-1'
}

const DENSITY_OPTIONS: { label: string; value: Density }[] = [
  { label: 'Standard', value: 'standard' },
  { label: 'Compact', value: 'compact' },
  { label: 'Flexible', value: 'flexible' }
]

const CATEGORIES: ProductCategory[] = ['Electronics', 'Apparel', 'Home', 'Beauty', 'Sports', 'Toys']

const CATEGORY_OPTIONS = Object.fromEntries(CATEGORIES.map(category => [category, { label: category }])) as Record<
  ProductCategory,
  { label: string }
>

const CATEGORY_FILTER_ITEMS: SelectItemOption[] = [
  { label: 'Category', value: ALL },
  ...CATEGORIES.map(category => ({ label: category, value: category }))
]

const ACTIVE_FILTER_ITEMS: SelectItemOption[] = [
  { label: 'Status', value: ALL },
  { label: 'Active', value: 'true' },
  { label: 'Inactive', value: 'false' }
]

const NUMERIC_FILTER_PLACEHOLDERS: Partial<Record<FilterKey, string>> = {
  price: 'e.g. >100',
  cost: 'e.g. <50',
  units: 'e.g. >500',
  revenue: 'e.g. >1k',
  stock: 'e.g. <25'
}

const PAGE_SIZE_ITEMS = [
  { label: '5', value: '5' },
  { label: '10', value: '10' },
  { label: '25', value: '25' },
  { label: '50', value: '50' }
]

const COLUMN_LABELS: Record<string, string> = {
  name: 'Product',
  category: 'Category',
  price: 'Price',
  cost: 'Cost',
  units: 'Units',
  revenue: 'Revenue',
  stock: 'Stock',
  active: 'Active'
}

const currencyFormatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

const compactCurrencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 2
})

const formatCurrency = (value: number) => currencyFormatter.format(value)

const getRevenue = (product: Product) => product.price * product.units

const getProfit = (product: Product) => (product.price - product.cost) * product.units

const getNextProductNumber = (items: Product[]) =>
  items.reduce((max, item) => Math.max(max, Number(item.id.replace(/\D/g, '')) || 0), 1000) + 1

const isLowStock = (product: Product) => product.stock <= LOW_STOCK_LIMIT

const parseNumericFilter = (raw: string) => {
  const match = raw.trim().match(/^(<=|>=|<|>|=)?\s*(\d+(?:\.\d+)?)\s*([kKmM])?$/)

  if (!match) return undefined

  const multiplier = match[3] ? (match[3].toLowerCase() === 'k' ? 1_000 : 1_000_000) : 1

  return { operator: match[1] ?? '=', value: Number(match[2]) * multiplier }
}

const matchesNumericFilter = (value: number, raw: string) => {
  const parsed = parseNumericFilter(raw)

  if (!parsed) return true
  if (parsed.operator === '<') return value < parsed.value
  if (parsed.operator === '<=') return value <= parsed.value
  if (parsed.operator === '>') return value > parsed.value
  if (parsed.operator === '>=') return value >= parsed.value

  return value === parsed.value
}

const matchesFilters = (product: Product, filters: ColumnFilters) =>
  product.isDraft ||
  (product.name.toLowerCase().includes(filters.name.trim().toLowerCase()) &&
    (filters.category === ALL || product.category === filters.category) &&
    (filters.active === ALL || String(product.active) === filters.active) &&
    matchesNumericFilter(product.price, filters.price) &&
    matchesNumericFilter(product.cost, filters.cost) &&
    matchesNumericFilter(product.units, filters.units) &&
    matchesNumericFilter(getRevenue(product), filters.revenue) &&
    matchesNumericFilter(product.stock, filters.stock))

const getActiveFilterCount = (filters: ColumnFilters) =>
  (Object.keys(filters) as FilterKey[]).filter(key => filters[key].trim() !== '' && filters[key] !== ALL).length

const getCategoryTotals = (rows: Product[], reduce: (items: Product[]) => number) =>
  CATEGORIES.map(category => reduce(rows.filter(product => product.category === category)))

const sum = (items: Product[], pick: (product: Product) => number) =>
  items.reduce((total, product) => total + pick(product), 0)

const getMargin = (items: Product[]) => {
  const revenue = sum(items, getRevenue)

  return revenue === 0 ? 0 : (sum(items, getProfit) / revenue) * 100
}

type SparklineProps = { values: number[]; className?: string }

const Sparkline = ({ values, className }: SparklineProps) => {
  const width = 96
  const height = 32
  const padding = 2
  const min = Math.min(...values)
  const range = Math.max(...values) - min || 1

  const points = values
    .map((value, index) => {
      const x = (index / (values.length - 1)) * width
      const y = height - padding - ((value - min) / range) * (height - padding * 2)

      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={cn('h-8 w-24 shrink-0', className)}
      fill='none'
      aria-hidden='true'
    >
      <polyline
        points={points}
        stroke='currentColor'
        strokeWidth='1.5'
        strokeLinecap='round'
        strokeLinejoin='round'
        vectorEffect='non-scaling-stroke'
      />
    </svg>
  )
}

type StatTone = 'positive' | 'negative'

type StatProps = {
  label: string
  value: string
  caption: string
  tone: StatTone
  series: number[]
}

const Stat = ({ label, value, caption, tone, series }: StatProps) => (
  <div className='bg-background flex items-end justify-between gap-3 p-4'>
    <div className='flex min-w-0 flex-col gap-0.5'>
      <span className='text-muted-foreground truncate text-sm'>{label}</span>
      <span className='text-2xl font-medium tabular-nums'>{value}</span>
      <span
        className={cn(
          'truncate text-xs',
          tone === 'positive' ? 'text-green-600 dark:text-green-400' : 'text-destructive'
        )}
      >
        {caption}
      </span>
    </div>
    <Sparkline
      values={series}
      className={tone === 'positive' ? 'text-green-600 dark:text-green-400' : 'text-destructive'}
    />
  </div>
)

type FilterSelectProps = {
  value: string
  items: SelectItemOption[]
  onChange: (value: string) => void
  label: string
  className?: string
}

const FilterSelect = ({ value, items, onChange, className, label }: FilterSelectProps) => (
  <Select items={items} value={value} onValueChange={(next: string | null) => next && onChange(next)}>
    <SelectTrigger className={className} aria-label={label}>
      <SelectValue />
    </SelectTrigger>
    <SelectContent align='start' alignItemWithTrigger={false}>
      <SelectGroup>
        {items.map(item => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectGroup>
    </SelectContent>
  </Select>
)

const filterCellClassName =
  'text-muted-foreground h-8 w-full justify-between rounded-sm border-0 bg-transparent px-2 text-sm font-normal shadow-none focus-visible:ring-1 dark:bg-transparent dark:hover:bg-transparent'

type ColumnFilterCellProps = {
  columnId: string
  filters: ColumnFilters
  onChange: (key: FilterKey, value: string) => void
}

const ColumnFilterCell = ({ columnId, filters, onChange }: ColumnFilterCellProps) => {
  const key = columnId as FilterKey

  if (key === 'name') {
    return (
      <div className='relative'>
        <IconPlaceholder
          lucide='SearchIcon'
          tabler='IconSearch'
          hugeicons='SearchIcon'
          phosphor='MagnifyingGlassIcon'
          remixicon='RiSearchLine'
          className='text-muted-foreground pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2'
          aria-hidden='true'
        />
        <Input
          value={filters.name}
          onChange={event => onChange('name', event.target.value)}
          placeholder='Any product'
          aria-label='Filter by product'
          className='h-8 border-0 bg-transparent pl-7 text-sm shadow-none focus-visible:ring-1 dark:bg-transparent'
        />
      </div>
    )
  }

  if (key === 'category') {
    return (
      <FilterSelect
        value={filters.category}
        items={CATEGORY_FILTER_ITEMS}
        onChange={value => onChange('category', value)}
        label='Filter by category'
        className={filterCellClassName}
      />
    )
  }

  if (key === 'active') {
    return (
      <FilterSelect
        value={filters.active}
        items={ACTIVE_FILTER_ITEMS}
        onChange={value => onChange('active', value)}
        label='Filter by status'
        className={filterCellClassName}
      />
    )
  }

  const isInvalid = filters[key].trim() !== '' && !parseNumericFilter(filters[key])

  return (
    <Input
      value={filters[key]}
      onChange={event => onChange(key, event.target.value)}
      placeholder={NUMERIC_FILTER_PLACEHOLDERS[key]}
      aria-label={`Filter by ${COLUMN_LABELS[key].toLowerCase()}`}
      aria-invalid={isInvalid}
      className='aria-invalid:border-destructive/60 h-8 rounded-sm border-0 bg-transparent px-2 text-right text-sm shadow-none focus-visible:ring-1 aria-invalid:border aria-invalid:ring-0 dark:bg-transparent'
    />
  )
}

const hideDefaultTriggerIcon = '[&>svg:last-child]:hidden'

const cellFocusClassName = 'focus-visible:bg-muted focus-visible:border-transparent focus-visible:ring-0'

const ghostSelectTriggerClassName =
  'hover:bg-muted data-popup-open:bg-muted h-8 gap-2 rounded-sm border-transparent bg-transparent px-2 shadow-none dark:bg-transparent'

const TriggerIcon = () => (
  <IconPlaceholder
    lucide='ChevronDownIcon'
    tabler='IconChevronDown'
    hugeicons='ArrowDown01Icon'
    phosphor='CaretDownIcon'
    remixicon='RiArrowDownSLine'
    className='size-4 shrink-0 opacity-60'
    aria-hidden='true'
  />
)

type EditableCellProps = {
  value: string
  label: string
  validate: (raw: string) => string | undefined
  onCommit: (value: string) => void
  className?: string
  children?: ReactNode
  placeholder?: string
  autoEdit?: boolean
  onCancel?: () => void
}

const placeCaretAtEnd = (element: HTMLElement) => {
  const range = document.createRange()
  const selection = window.getSelection()

  range.selectNodeContents(element)
  range.collapse(false)
  selection?.removeAllRanges()
  selection?.addRange(range)
}

const EditableCell = ({
  value,
  label,
  validate,
  onCommit,
  className,
  children,
  placeholder,
  autoEdit = false,
  onCancel
}: EditableCellProps) => {
  const [isEditing, setIsEditing] = useState(autoEdit)
  const [error, setError] = useState<string>()
  const [isSaved, setIsSaved] = useState(false)

  const triggerRef = useRef<HTMLButtonElement>(null)
  const editorRef = useRef<HTMLSpanElement>(null)
  const initialValueRef = useRef(value)
  const isDoneRef = useRef(false)
  const shouldRestoreFocusRef = useRef(false)

  useEffect(() => {
    if (!isEditing) {
      if (shouldRestoreFocusRef.current) {
        shouldRestoreFocusRef.current = false
        triggerRef.current?.focus()
      }

      return
    }

    const editor = editorRef.current

    if (!editor) return

    editor.textContent = initialValueRef.current
    editor.focus()
    placeCaretAtEnd(editor)
  }, [isEditing])

  useEffect(() => {
    if (!isSaved) return

    const timeout = setTimeout(() => setIsSaved(false), SAVED_FLASH_MS)

    return () => clearTimeout(timeout)
  }, [isSaved])

  const readDraft = () => (editorRef.current?.textContent ?? '').replace(/\s+/g, ' ').trim()

  const startEditing = () => {
    isDoneRef.current = false
    initialValueRef.current = value
    setError(undefined)
    setIsEditing(true)
  }

  const cancel = (restoreFocus: boolean) => {
    isDoneRef.current = true
    shouldRestoreFocusRef.current = restoreFocus
    setError(undefined)
    setIsEditing(false)
    onCancel?.()
  }

  const commit = (restoreFocus: boolean) => {
    const draft = readDraft()
    const message = validate(draft)

    if (message) {
      if (restoreFocus) {
        setError(message)
      } else {
        cancel(false)
      }

      return
    }

    isDoneRef.current = true
    shouldRestoreFocusRef.current = restoreFocus
    setIsEditing(false)

    if (draft !== value) {
      onCommit(draft)
      setIsSaved(true)
    }
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLSpanElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      commit(true)
    } else if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      cancel(true)
    }
  }

  if (isEditing) {
    return (
      <div className={cn('relative flex h-8 w-full min-w-0 items-center rounded-sm px-2 text-sm', className)}>
        <span
          ref={editorRef}
          role='textbox'
          contentEditable='plaintext-only'
          suppressContentEditableWarning
          aria-label={label}
          aria-invalid={Boolean(error)}
          data-placeholder={placeholder}
          onInput={() => error && setError(undefined)}
          onKeyDown={handleKeyDown}
          onBlur={() => !isDoneRef.current && commit(false)}
          className={cn(
            'empty:before:text-muted-foreground min-w-4 cursor-text overflow-hidden whitespace-nowrap outline-none empty:before:content-[attr(data-placeholder)]',
            error && 'text-destructive'
          )}
        />
        {error && (
          <p role='alert' className='text-destructive absolute top-full left-2 z-20 mt-0.5 text-xs'>
            {error}
          </p>
        )}
      </div>
    )
  }

  return (
    <button
      ref={triggerRef}
      type='button'
      onDoubleClick={startEditing}
      onKeyDown={event => {
        if (event.key === 'Enter' || event.key === 'F2') {
          event.preventDefault()
          startEditing()
        }
      }}
      aria-label={`Edit ${label}: ${value}. Double-click or press Enter to edit`}
      className={cn(
        'hover:bg-muted focus-visible:bg-muted flex h-8 w-full min-w-0 cursor-text items-center gap-1.5 rounded-sm px-2 text-left text-sm transition-colors outline-none select-none',
        isSaved && 'bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400',
        className
      )}
    >
      {children ?? <span className='truncate'>{value}</span>}
    </button>
  )
}

type EnumSelectProps<T extends string> = {
  value: T
  label: string
  options: Record<T, { label: string }>
  onChange: (value: T) => void
  className: string
}

const EnumSelect = <T extends string>({ value, label, options, onChange, className }: EnumSelectProps<T>) => (
  <Select value={value} onValueChange={(next: string | null) => next && onChange(next as T)}>
    <SelectTrigger
      className={cn(ghostSelectTriggerClassName, hideDefaultTriggerIcon, cellFocusClassName, className)}
      aria-label={label}
    >
      <SelectValue>{options[value].label}</SelectValue>
      <TriggerIcon />
    </SelectTrigger>
    <SelectContent align='start' alignItemWithTrigger={false}>
      <SelectGroup>
        {(Object.keys(options) as T[]).map(option => (
          <SelectItem key={option} value={option}>
            {options[option].label}
          </SelectItem>
        ))}
      </SelectGroup>
    </SelectContent>
  </Select>
)

const validateName = (raw: string) => {
  if (!raw.trim()) return 'Product name is required'
  if (raw.trim().length > 80) return 'Keep it under 80 characters'

  return undefined
}

const validateAmount = (raw: string) => {
  if (raw.trim() === '' || Number.isNaN(Number(raw)) || Number(raw) < 0) return 'Enter a valid amount'

  return undefined
}

const validateUnits = (raw: string) => {
  if (!/^\d+$/.test(raw.trim())) return 'Enter a whole number'

  return undefined
}

const getStockTone = (ratio: number) => {
  if (ratio <= 0.2) return 'bg-destructive'
  if (ratio <= 0.5) return 'bg-amber-600 dark:bg-amber-400'

  return 'bg-green-600 dark:bg-green-400'
}

type StockCellProps = {
  value: number
  label: string
  onCommit: (value: number) => void
}

const StockCell = ({ value, label, onCommit }: StockCellProps) => {
  const [isEditing, setIsEditing] = useState(false)

  const editorRef = useRef<HTMLSpanElement>(null)
  const initialValueRef = useRef(value)
  const isDoneRef = useRef(false)

  const ratio = Math.min(1, value / STOCK_MAX)
  const filled = value <= 0 ? 0 : Math.max(1, Math.ceil(ratio * STOCK_SEGMENTS))

  useEffect(() => {
    if (!isEditing) return

    const editor = editorRef.current

    if (!editor) return

    editor.textContent = String(initialValueRef.current)
    editor.focus()
    placeCaretAtEnd(editor)
  }, [isEditing])

  const startEditing = () => {
    isDoneRef.current = false
    initialValueRef.current = value
    setIsEditing(true)
  }

  const finish = (shouldCommit: boolean) => {
    isDoneRef.current = true
    setIsEditing(false)

    if (!shouldCommit) return

    const text = (editorRef.current?.textContent ?? '').trim()
    const next = Number(text)

    if (/^\d+$/.test(text) && Number.isSafeInteger(next) && next !== value) onCommit(next)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLSpanElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      finish(true)
    } else if (event.key === 'Escape') {
      event.preventDefault()
      finish(false)
    }
  }

  if (isEditing) {
    return (
      <div className='flex h-8 items-center rounded-sm px-2 text-sm tabular-nums'>
        <span
          ref={editorRef}
          role='textbox'
          contentEditable='plaintext-only'
          suppressContentEditableWarning
          inputMode='numeric'
          aria-label={label}
          onKeyDown={handleKeyDown}
          onBlur={() => !isDoneRef.current && finish(true)}
          className='min-w-8 cursor-text overflow-hidden whitespace-nowrap outline-none'
        />
      </div>
    )
  }

  return (
    <button
      type='button'
      onClick={startEditing}
      aria-label={`${label}: ${value} in stock. Click to edit`}
      className='hover:bg-muted focus-visible:bg-muted flex h-8 items-center rounded-sm px-2 outline-none'
    >
      <Tracker
        className='h-5 w-28'
        data={Array.from({ length: STOCK_SEGMENTS }, (_, index) => ({
          id: index,
          color: index < filled ? getStockTone(ratio) : undefined
        }))}
      />
    </button>
  )
}

type SettingSwitchProps = {
  label: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}

const SettingSwitch = ({ label, checked, onCheckedChange }: SettingSwitchProps) => (
  <div className='flex items-center justify-between gap-6 px-2 py-1.5 text-sm'>
    <span>{label}</span>
    <Switch checked={checked} onCheckedChange={onCheckedChange} aria-label={label} />
  </div>
)

const triggerDownload = (content: string, filename: string, type: string) => {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')

  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}

const CSV_HEADERS = ['Product', 'Category', 'Price (USD)', 'Cost (USD)', 'Units', 'Revenue (USD)', 'Stock', 'Active']

const toCsvRow = (product: Product) =>
  [
    product.name,
    product.category,
    product.price,
    product.cost,
    product.units,
    getRevenue(product),
    product.stock,
    product.active ? 'Yes' : 'No'
  ]
    .map(value => `"${String(value).replace(/"/g, '""')}"`)
    .join(',')

const SortIcon = ({ sorted }: { sorted: false | 'asc' | 'desc' }) => {
  if (sorted === 'asc') {
    return (
      <IconPlaceholder
        lucide='ArrowUpIcon'
        tabler='IconArrowUp'
        hugeicons='ArrowUp01Icon'
        phosphor='ArrowUpIcon'
        remixicon='RiArrowUpLine'
        className='size-3.5'
        aria-hidden='true'
      />
    )
  }

  if (sorted === 'desc') {
    return (
      <IconPlaceholder
        lucide='ArrowDownIcon'
        tabler='IconArrowDown'
        hugeicons='ArrowDown01Icon'
        phosphor='ArrowDownIcon'
        remixicon='RiArrowDownLine'
        className='size-3.5'
        aria-hidden='true'
      />
    )
  }

  return (
    <IconPlaceholder
      lucide='ChevronsUpDownIcon'
      tabler='IconSelector'
      hugeicons='UnfoldMoreIcon'
      phosphor='CaretUpDownIcon'
      remixicon='RiExpandUpDownLine'
      className='size-3.5 opacity-60'
      aria-hidden='true'
    />
  )
}

const sortableHeader =
  (title: string) =>
  ({ column }: { column: Column<Product, unknown> }) => (
    <Button
      variant='ghost'
      size='sm'
      className='mx-auto flex gap-1.5 px-2 font-medium'
      onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
    >
      {title}
      <SortIcon sorted={column.getIsSorted()} />
    </Button>
  )

const ProductCatalogTable = ({ data }: { data: Product[] }) => {
  const [history, setHistory] = useState<History>({ rows: data, past: [], future: [] })
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [columnSizing, setColumnSizing] = useState<ColumnSizingState>({})
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 })
  const [settings, setSettings] = useState<TableSettings>(DEFAULT_SETTINGS)
  const [search, setSearch] = useState('')
  const [isFilterRowOpen, setIsFilterRowOpen] = useState(false)
  const [activeCellId, setActiveCellId] = useState<string | null>(null)
  const [columnFilters, setColumnFilters] = useState<ColumnFilters>(DEFAULT_FILTERS)

  const rows = history.rows

  const updateRows = useCallback(
    (updater: (previous: Product[]) => Product[]) =>
      setHistory(current => ({
        rows: updater(current.rows),
        past: [...current.past.slice(-(HISTORY_LIMIT - 1)), current.rows],
        future: []
      })),
    []
  )

  const undo = () =>
    setHistory(current =>
      current.past.length
        ? {
            rows: current.past[current.past.length - 1],
            past: current.past.slice(0, -1),
            future: [current.rows, ...current.future]
          }
        : current
    )

  const redo = () =>
    setHistory(current =>
      current.future.length
        ? {
            rows: current.future[0],
            past: [...current.past, current.rows],
            future: current.future.slice(1)
          }
        : current
    )

  const resetPage = () => setPagination(previous => ({ ...previous, pageIndex: 0 }))

  const updateSetting = <K extends keyof TableSettings>(key: K, value: TableSettings[K]) =>
    setSettings(previous => ({ ...previous, [key]: value }))

  const resetSettings = () => {
    setSettings(DEFAULT_SETTINGS)
    setColumnSizing({})
  }

  const updateColumnFilter = (key: FilterKey, value: string) => {
    setColumnFilters(previous => ({ ...previous, [key]: value }))
    resetPage()
  }

  const addProduct = () => {
    if (rows.some(product => product.isDraft)) return

    setHistory(current => ({
      ...current,
      rows: [
        {
          id: `PR-${getNextProductNumber(current.rows)}`,
          name: '',
          category: 'Electronics',
          price: 0,
          cost: 0,
          units: 0,
          stock: 0,
          active: true,
          isDraft: true
        },
        ...current.rows
      ]
    }))
    setSearch('')
    setColumnFilters(DEFAULT_FILTERS)
    setSorting([])
    resetPage()
  }

  const resetView = () => {
    setSearch('')
    setColumnFilters(DEFAULT_FILTERS)
    setSorting([])
    setColumnVisibility({})
    resetPage()
  }

  const filteredData = useMemo(() => {
    const query = search.trim().toLowerCase()

    return rows.filter(
      product =>
        (!query || product.name.toLowerCase().includes(query) || product.category.toLowerCase().includes(query)) &&
        matchesFilters(product, columnFilters)
    )
  }, [rows, search, columnFilters])

  const stats = useMemo(() => {
    const catalog = rows.filter(product => !product.isDraft)
    const revenue = sum(catalog, getRevenue)
    const units = sum(catalog, product => product.units)
    const margin = getMargin(catalog)
    const lowStock = catalog.filter(isLowStock).length

    return {
      revenue,
      units,
      margin,
      lowStock,
      total: catalog.length,
      activeCount: catalog.filter(product => product.active).length,
      inventoryValue: sum(catalog, product => product.cost * product.stock),
      revenueSeries: getCategoryTotals(catalog, items => sum(items, getRevenue)),
      unitsSeries: getCategoryTotals(catalog, items => sum(items, product => product.units)),
      marginSeries: getCategoryTotals(catalog, getMargin),
      lowStockSeries: getCategoryTotals(catalog, items => items.filter(isLowStock).length)
    }
  }, [rows])

  const columns = useMemo<ColumnDef<Product>[]>(() => {
    const updateProduct = (id: string, patch: Partial<Product>) =>
      updateRows(previous => previous.map(item => (item.id === id ? { ...item, ...patch } : item)))

    const removeProduct = (id: string) =>
      setHistory(current => ({ ...current, rows: current.rows.filter(item => item.id !== id) }))

    return [
      {
        accessorKey: 'name',
        header: sortableHeader('Product'),
        cell: ({ row }) => (
          <EditableCell
            autoEdit={row.original.isDraft}
            placeholder='Product name'
            label={`${row.original.id} name`}
            value={row.original.name}
            validate={validateName}
            onCommit={value => updateProduct(row.original.id, { name: value, isDraft: false })}
            onCancel={row.original.isDraft ? () => removeProduct(row.original.id) : undefined}
            className='font-medium'
          />
        ),
        size: 220,
        minSize: 160,
        maxSize: 480
      },
      {
        accessorKey: 'category',
        header: sortableHeader('Category'),
        cell: ({ row }) => (
          <EnumSelect
            value={row.original.category}
            label={`${row.original.name} category`}
            options={CATEGORY_OPTIONS}
            onChange={value => updateProduct(row.original.id, { category: value })}
            className='w-36'
          />
        ),
        size: 150,
        minSize: 130,
        maxSize: 480
      },
      {
        accessorKey: 'price',
        header: sortableHeader('Price'),
        cell: ({ row }) => (
          <EditableCell
            label={`${row.original.name} price`}
            value={String(row.original.price)}
            validate={validateAmount}
            onCommit={value => updateProduct(row.original.id, { price: Number(value) })}
            className='justify-end tabular-nums'
          >
            <span className='truncate'>{formatCurrency(row.original.price)}</span>
          </EditableCell>
        ),
        size: 110,
        minSize: 100,
        maxSize: 480
      },
      {
        accessorKey: 'cost',
        header: sortableHeader('Cost'),
        cell: ({ row }) => (
          <EditableCell
            label={`${row.original.name} cost`}
            value={String(row.original.cost)}
            validate={validateAmount}
            onCommit={value => updateProduct(row.original.id, { cost: Number(value) })}
            className='justify-end tabular-nums'
          >
            <span className='truncate'>{formatCurrency(row.original.cost)}</span>
          </EditableCell>
        ),
        size: 110,
        minSize: 100,
        maxSize: 480
      },
      {
        accessorKey: 'units',
        header: sortableHeader('Units'),
        cell: ({ row }) => (
          <EditableCell
            label={`${row.original.name} units`}
            value={String(row.original.units)}
            validate={validateUnits}
            onCommit={value => updateProduct(row.original.id, { units: Number(value) })}
            className='justify-end tabular-nums'
          >
            <span className='truncate'>{row.original.units.toLocaleString('en-US')}</span>
          </EditableCell>
        ),
        size: 100,
        minSize: 90,
        maxSize: 480
      },
      {
        id: 'revenue',
        accessorFn: row => getRevenue(row),
        header: sortableHeader('Revenue'),
        cell: ({ row }) => (
          <span className='block truncate px-2 text-right font-medium tabular-nums'>
            {formatCurrency(getRevenue(row.original))}
          </span>
        ),
        size: 130,
        minSize: 120,
        maxSize: 480
      },
      {
        accessorKey: 'stock',
        header: sortableHeader('Stock'),
        cell: ({ row }) => (
          <StockCell
            value={row.original.stock}
            label={`${row.original.name} stock`}
            onCommit={value => updateProduct(row.original.id, { stock: value })}
          />
        ),
        size: 140,
        minSize: 130,
        maxSize: 480
      },
      {
        accessorKey: 'active',
        header: () => <span className='block text-center'>Active</span>,
        cell: ({ row }) => (
          <Switch
            checked={row.original.active}
            onCheckedChange={checked => updateProduct(row.original.id, { active: checked })}
            aria-label={`${row.original.name} active`}
          />
        ),
        size: 90,
        minSize: 80,
        maxSize: 480,
        enableSorting: false
      }
    ]
  }, [updateRows])

  const table = useReactTable({
    data: filteredData,
    columns,
    getRowId: row => row.id,
    columnResizeMode: 'onChange',
    enableColumnResizing: settings.resizable,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnSizingChange: setColumnSizing,
    autoResetPageIndex: false,
    state: { sorting, columnVisibility, columnSizing, pagination }
  })

  const handleDownload = () => {
    const exportRows = table.getSortedRowModel().rows.map(row => toCsvRow(row.original))

    triggerDownload(
      [CSV_HEADERS.map(header => `"${header}"`).join(','), ...exportRows].join('\n'),
      'product-catalog.csv',
      'text/csv'
    )
  }

  const { pages, showLeftEllipsis, showRightEllipsis } = usePagination({
    currentPage: table.getState().pagination.pageIndex + 1,
    totalPages: table.getPageCount(),
    paginationItemsToDisplay: 5
  })

  const filteredRows = table.getFilteredRowModel().rows
  const pageIndex = table.getState().pagination.pageIndex
  const pageSize = table.getState().pagination.pageSize
  const pageCount = table.getPageCount()
  const rangeStart = filteredRows.length === 0 ? 0 : pageIndex * pageSize + 1
  const rangeEnd = Math.min((pageIndex + 1) * pageSize, filteredRows.length)
  const activeFilterCount = getActiveFilterCount(columnFilters)

  useEffect(() => {
    if (pageCount > 0 && pageIndex >= pageCount) table.setPageIndex(pageCount - 1)
  }, [pageCount, pageIndex, table])

  const cellLineClassName = settings.columnLines && 'border-r last:border-r-0'

  const marginOnGoal = stats.margin >= MARGIN_GOAL

  const statsGridTemplate = STAT_COLUMN_GROUPS.map(ids => {
    const width = table
      .getVisibleLeafColumns()
      .filter(column => ids.includes(column.id))
      .reduce((total, column) => total + column.getSize(), 0)

    return `minmax(0, ${width || 120}fr)`
  }).join(' ')

  return (
    <div className='bg-sidebar w-full rounded-lg'>
      <div className='flex flex-wrap items-center justify-between gap-3 px-4 py-4'>
        <div className='flex min-w-0 flex-col gap-1'>
          <span className='text-base font-semibold'>Product Catalog</span>
          <span className='text-muted-foreground flex flex-wrap items-center gap-x-2 text-xs'>
            <span className={cn(stats.lowStock > 0 && 'text-destructive font-medium')}>{stats.lowStock} low stock</span>
            <span aria-hidden='true'>•</span>
            <span>{stats.total - stats.activeCount} inactive</span>
            <span aria-hidden='true'>•</span>
            <span>{compactCurrencyFormatter.format(stats.inventoryValue)} inventory value</span>
          </span>
        </div>
        <div className='flex items-center gap-2'>
          <Button variant='ghost' size='sm' className='text-muted-foreground' onClick={resetView}>
            <IconPlaceholder
              lucide='RotateCcwIcon'
              tabler='IconRotate'
              hugeicons='RefreshIcon'
              phosphor='ArrowCounterClockwiseIcon'
              remixicon='RiResetLeftLine'
              className='size-4'
              aria-hidden='true'
            />
            Reset view
          </Button>
          <Button onClick={addProduct}>
            <IconPlaceholder
              lucide='PlusIcon'
              tabler='IconPlus'
              hugeicons='PlusSignIcon'
              phosphor='PlusIcon'
              remixicon='RiAddLine'
              className='size-4'
              aria-hidden='true'
            />
            Add product
          </Button>
        </div>
      </div>
      <div className='bg-background mx-1 overflow-hidden rounded-md border'>
        <div className='flex flex-wrap items-center gap-2 border-b p-4'>
          <div className='relative w-full sm:max-w-64'>
            <IconPlaceholder
              lucide='SearchIcon'
              tabler='IconSearch'
              hugeicons='SearchIcon'
              phosphor='MagnifyingGlassIcon'
              remixicon='RiSearchLine'
              className='text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2'
              aria-hidden='true'
            />
            <Input
              value={search}
              onChange={event => {
                setSearch(event.target.value)
                resetPage()
              }}
              placeholder='Search product or category'
              aria-label='Search products'
              className='pl-9'
            />
          </div>
          <span className='text-muted-foreground text-xs whitespace-nowrap'>{filteredRows.length} products</span>
          <div className='flex flex-wrap items-center gap-2 sm:ml-auto'>
            <Button
              variant='ghost'
              size='icon'
              onClick={undo}
              disabled={history.past.length === 0}
              aria-label='Undo last edit'
            >
              <IconPlaceholder
                lucide='Undo2Icon'
                tabler='IconArrowBackUp'
                hugeicons='Undo03Icon'
                phosphor='ArrowUUpLeftIcon'
                remixicon='RiArrowGoBackLine'
                className='size-4'
                aria-hidden='true'
              />
            </Button>
            <Button
              variant='ghost'
              size='icon'
              onClick={redo}
              disabled={history.future.length === 0}
              aria-label='Redo last edit'
            >
              <IconPlaceholder
                lucide='Redo2Icon'
                tabler='IconArrowForwardUp'
                hugeicons='Redo03Icon'
                phosphor='ArrowUUpRightIcon'
                remixicon='RiArrowGoForwardLine'
                className='size-4'
                aria-hidden='true'
              />
            </Button>
            <Button
              variant='outline'
              aria-pressed={isFilterRowOpen}
              onClick={() => setIsFilterRowOpen(previous => !previous)}
              className={cn(isFilterRowOpen && 'bg-muted')}
            >
              <IconPlaceholder
                lucide='FilterIcon'
                tabler='IconFilter'
                hugeicons='FilterIcon'
                phosphor='FunnelIcon'
                remixicon='RiFilter3Line'
                className='size-4'
                aria-hidden='true'
              />
              Filters
              {activeFilterCount > 0 && (
                <span className='bg-primary text-primary-foreground flex size-5 items-center justify-center rounded-full text-xs'>
                  {activeFilterCount}
                </span>
              )}
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant='outline' />}>
                <IconPlaceholder
                  lucide='Columns3Icon'
                  tabler='IconLayoutColumns'
                  hugeicons='Layout3ColumnIcon'
                  phosphor='ColumnsIcon'
                  remixicon='RiLayoutColumnLine'
                  className='size-4'
                  aria-hidden='true'
                />
                View
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end' className='w-44'>
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Toggle columns</DropdownMenuLabel>
                  {table
                    .getAllColumns()
                    .filter(column => column.getCanHide())
                    .map(column => (
                      <DropdownMenuCheckboxItem
                        key={column.id}
                        checked={column.getIsVisible()}
                        onCheckedChange={value => column.toggleVisibility(!!value)}
                      >
                        {COLUMN_LABELS[column.id] ?? column.id}
                      </DropdownMenuCheckboxItem>
                    ))}
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant='outline' />}>
                <IconPlaceholder
                  lucide='Settings2Icon'
                  tabler='IconAdjustmentsHorizontal'
                  hugeicons='PreferenceHorizontalIcon'
                  phosphor='SlidersIcon'
                  remixicon='RiEqualizerLine'
                  className='size-4'
                  aria-hidden='true'
                />
                Settings
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end' className='w-60'>
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Density</DropdownMenuLabel>
                  <DropdownMenuRadioGroup
                    value={settings.density}
                    onValueChange={value => updateSetting('density', value as Density)}
                  >
                    {DENSITY_OPTIONS.map(option => (
                      <DropdownMenuRadioItem key={option.value} value={option.value}>
                        {option.label}
                      </DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Appearance</DropdownMenuLabel>
                  <SettingSwitch
                    label='Column lines'
                    checked={settings.columnLines}
                    onCheckedChange={checked => updateSetting('columnLines', checked)}
                  />
                  <SettingSwitch
                    label='Row stripes'
                    checked={settings.rowStripes}
                    onCheckedChange={checked => updateSetting('rowStripes', checked)}
                  />
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Columns</DropdownMenuLabel>
                  <SettingSwitch
                    label='Resizable columns'
                    checked={settings.resizable}
                    onCheckedChange={checked => updateSetting('resizable', checked)}
                  />
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem onClick={resetSettings}>
                    <IconPlaceholder
                      lucide='RotateCcwIcon'
                      tabler='IconRotate'
                      hugeicons='RefreshIcon'
                      phosphor='ArrowCounterClockwiseIcon'
                      remixicon='RiResetLeftLine'
                      className='size-4'
                      aria-hidden='true'
                    />
                    <span>Reset to defaults</span>
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button variant='outline' size='icon' onClick={handleDownload} aria-label='Download CSV'>
              <IconPlaceholder
                lucide='DownloadIcon'
                tabler='IconDownload'
                hugeicons='Download01Icon'
                phosphor='DownloadSimpleIcon'
                remixicon='RiDownload2Line'
                className='size-4'
                aria-hidden='true'
              />
            </Button>
          </div>
        </div>
        <div
          className='bg-border grid grid-cols-1 gap-px border-b sm:grid-cols-2 lg:grid-cols-(--stats-columns)'
          style={{ '--stats-columns': statsGridTemplate } as CSSProperties}
        >
          <Stat
            label='Revenue'
            value={compactCurrencyFormatter.format(stats.revenue)}
            caption={`${stats.activeCount} active products`}
            tone='positive'
            series={stats.revenueSeries}
          />
          <Stat
            label='Units sold'
            value={stats.units.toLocaleString('en-US')}
            caption={`across ${stats.total} SKUs`}
            tone='positive'
            series={stats.unitsSeries}
          />
          <Stat
            label='Blended margin'
            value={`${stats.margin.toFixed(1)}%`}
            caption={marginOnGoal ? `above ${MARGIN_GOAL}% goal` : `below ${MARGIN_GOAL}% goal`}
            tone={marginOnGoal ? 'positive' : 'negative'}
            series={stats.marginSeries}
          />
          <Stat
            label='Low stock SKUs'
            value={String(stats.lowStock)}
            caption={`under ${Math.round((LOW_STOCK_LIMIT / STOCK_MAX) * 100)}% of capacity`}
            tone={stats.lowStock > 0 ? 'negative' : 'positive'}
            series={stats.lowStockSeries}
          />
        </div>
        <div
          className={DENSITY_CLASSNAMES[settings.density]}
          onPointerDown={event => !(event.target as HTMLElement).closest('td') && setActiveCellId(null)}
        >
          <Table className='table-fixed' style={{ minWidth: '100%', width: table.getTotalSize() }}>
            <TableHeader>
              {table.getHeaderGroups().map(headerGroup => (
                <TableRow key={headerGroup.id} className='hover:bg-card'>
                  {headerGroup.headers.map(header => (
                    <TableHead
                      key={header.id}
                      style={{ width: header.getSize() }}
                      className={cn(
                        'group/head text-muted-foreground relative h-10 select-none first:pl-4',
                        cellLineClassName
                      )}
                    >
                      {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                      {settings.resizable && header.column.getCanResize() && (
                        <div
                          role='separator'
                          aria-orientation='vertical'
                          aria-label={`Resize ${COLUMN_LABELS[header.column.id] ?? header.column.id} column`}
                          onDoubleClick={() => header.column.resetSize()}
                          onMouseDown={header.getResizeHandler()}
                          onTouchStart={header.getResizeHandler()}
                          className={cn(
                            'user-select-none absolute top-0 -right-2 z-10 flex h-full w-4 cursor-col-resize touch-none justify-center group-last/head:hidden before:absolute before:inset-y-0 before:w-px before:translate-x-px',
                            settings.columnLines
                              ? 'hover:before:bg-primary/50'
                              : 'before:bg-border hover:before:bg-primary/50',
                            header.column.getIsResizing() && 'before:bg-primary'
                          )}
                        />
                      )}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
              {isFilterRowOpen && (
                <TableRow className='bg-muted/30 hover:bg-muted/30'>
                  {table.getVisibleLeafColumns().map(column => (
                    <TableHead key={column.id} className={cn('first:pl-4', cellLineClassName)}>
                      <ColumnFilterCell columnId={column.id} filters={columnFilters} onChange={updateColumnFilter} />
                    </TableHead>
                  ))}
                </TableRow>
              )}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows.length ? (
                table.getRowModel().rows.map(row => (
                  <TableRow key={row.id} className={cn(settings.rowStripes && 'even:bg-muted/40')}>
                    {row.getVisibleCells().map(cell => (
                      <TableCell
                        key={cell.id}
                        style={{ width: `${cell.column.getSize()}px` }}
                        onPointerDown={() => setActiveCellId(cell.id)}
                        className={cn(
                          'before:border-foreground relative before:pointer-events-none before:absolute before:inset-0 before:z-10 first:pl-4',
                          activeCellId === cell.id && 'before:border',
                          cellLineClassName
                        )}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={table.getVisibleLeafColumns().length} className='h-24 text-center'>
                    No results.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
      <div className='flex items-center justify-between gap-3 px-4 py-3 max-sm:flex-col'>
        <div className='flex items-center gap-2'>
          <span className='text-muted-foreground text-sm whitespace-nowrap'>Rows per page</span>
          <Select
            items={PAGE_SIZE_ITEMS}
            value={`${pageSize}`}
            onValueChange={(value: string | null) => value && table.setPageSize(Number(value))}
          >
            <SelectTrigger className='w-17.5'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false} className='min-w-17.5'>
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
            {rangeStart}-{rangeEnd} of {filteredRows.length}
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
    </div>
  )
}

export default ProductCatalogTable
