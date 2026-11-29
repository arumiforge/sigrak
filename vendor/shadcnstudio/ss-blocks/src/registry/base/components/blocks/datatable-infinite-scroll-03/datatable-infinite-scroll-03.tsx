'use client'

import type { ReactElement } from 'react'
import { cloneElement, useEffect, useMemo, useRef, useState } from 'react'

import { useVirtualizer } from '@tanstack/react-virtual'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

import { useInfiniteRows } from '@/hooks/use-infinite-rows'

import { cn } from '@/lib/utils'

export type PlanName = 'starter' | 'pro' | 'business' | 'enterprise'
export type TransactionStatus = 'paid' | 'pending' | 'failed' | 'refunded'
export type MethodType = 'visa' | 'mastercard' | 'amex' | 'paypal' | 'apple-pay' | 'bank-transfer'

export type Item = {
  id: string
  subscriber: { name: string; email: string; avatar: string }
  plan: { name: PlanName; cycle: 'monthly' | 'yearly' }
  amount: number
  status: TransactionStatus
  method: { type: MethodType; last4?: string }
  date: string
  renewalDate: string | null
}

type FilterFieldType = 'text' | 'number' | 'select' | 'date'

type FilterFieldConfig = {
  id: string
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

type SortField = 'date' | 'amount' | 'renewal'

type TransactionsDatatableProps = {
  endpoint?: string
  pageSize?: number
}

const ROW_HEIGHT = 60
const OVERSCAN = 8
const PREFETCH_ROWS = 10
const FILTER_DEBOUNCE_MS = 300
const SKELETON_ROWS = 10
const DEFAULT_SORT = 'date-desc'
const AVATAR_PARAMS = '?width=64&format=auto'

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

const DATE_OPERATORS = [
  { label: 'Is', value: 'is' },
  { label: 'Is before', value: 'isBefore' },
  { label: 'Is after', value: 'isAfter' }
]

const OPERATORS_BY_TYPE: Record<FilterFieldType, { label: string; value: string }[]> = {
  text: TEXT_OPERATORS,
  number: NUMBER_OPERATORS,
  select: SELECT_OPERATORS,
  date: DATE_OPERATORS
}

const DEFAULT_OPERATOR: Record<FilterFieldType, string> = {
  text: 'contains',
  number: 'is',
  select: 'is',
  date: 'is'
}

const NEGATE_OPERATOR: Record<string, string> = {
  contains: 'doesNotContain',
  doesNotContain: 'contains',
  is: 'isNot',
  isNot: 'is',
  isEmpty: 'isNotEmpty',
  isNotEmpty: 'isEmpty',
  gt: 'lt',
  lt: 'gt',
  isBefore: 'isAfter',
  isAfter: 'isBefore'
}

const FILTERABLE_FIELDS: FilterFieldConfig[] = [
  {
    id: 'subscriber',
    label: 'Subscriber',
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
    id: 'transactionId',
    label: 'Transaction ID',
    type: 'text',
    icon: (
      <IconPlaceholder
        lucide='HashIcon'
        tabler='IconHash'
        hugeicons='HashtagIcon'
        phosphor='HashIcon'
        remixicon='RiHashtag'
      />
    )
  },
  {
    id: 'plan',
    label: 'Plan',
    type: 'select',
    icon: (
      <IconPlaceholder
        lucide='LayersIcon'
        tabler='IconStack2'
        hugeicons='Layers01Icon'
        phosphor='StackIcon'
        remixicon='RiStackLine'
      />
    ),
    options: [
      { label: 'Starter', value: 'starter' },
      { label: 'Pro', value: 'pro' },
      { label: 'Business', value: 'business' },
      { label: 'Enterprise', value: 'enterprise' }
    ]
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
    icon: (
      <IconPlaceholder
        lucide='ActivityIcon'
        tabler='IconActivity'
        hugeicons='Activity03Icon'
        phosphor='PulseIcon'
        remixicon='RiPulseLine'
      />
    ),
    options: [
      { label: 'Paid', value: 'paid' },
      { label: 'Pending', value: 'pending' },
      { label: 'Failed', value: 'failed' },
      { label: 'Refunded', value: 'refunded' }
    ]
  },
  {
    id: 'method',
    label: 'Method',
    type: 'select',
    icon: (
      <IconPlaceholder
        lucide='CreditCardIcon'
        tabler='IconCreditCard'
        hugeicons='CreditCardIcon'
        phosphor='CreditCardIcon'
        remixicon='RiBankCardLine'
      />
    ),
    options: [
      { label: 'Visa', value: 'visa' },
      { label: 'Mastercard', value: 'mastercard' },
      { label: 'Amex', value: 'amex' },
      { label: 'PayPal', value: 'paypal' },
      { label: 'Apple Pay', value: 'apple-pay' },
      { label: 'Bank transfer', value: 'bank-transfer' }
    ]
  },
  {
    id: 'date',
    label: 'Date',
    type: 'date',
    icon: (
      <IconPlaceholder
        lucide='CalendarIcon'
        tabler='IconCalendar'
        hugeicons='Calendar04Icon'
        phosphor='CalendarBlankIcon'
        remixicon='RiCalendarLine'
      />
    )
  },
  {
    id: 'renewalDate',
    label: 'Renewal Date',
    type: 'date',
    icon: (
      <IconPlaceholder
        lucide='CalendarClockIcon'
        tabler='IconCalendarClock'
        hugeicons='Calendar03Icon'
        phosphor='CalendarCheckIcon'
        remixicon='RiCalendarScheduleLine'
      />
    )
  }
]

const DEFAULT_FILTER_FIELD_ID = 'subscriber'

const STATUS_STYLES: Record<TransactionStatus, { label: string; className: string }> = {
  paid: { label: 'Paid', className: 'bg-green-600/10 text-green-600 dark:text-green-400' },
  pending: { label: 'Pending', className: 'bg-amber-600/10 text-amber-600 dark:text-amber-400' },
  failed: { label: 'Failed', className: 'bg-destructive/10 text-destructive' },
  refunded: { label: 'Refunded', className: 'bg-violet-600/10 text-violet-600 dark:text-violet-400' }
}

const PLAN_STYLES: Record<PlanName, { label: string; dot: string }> = {
  starter: { label: 'Starter', dot: 'bg-slate-400' },
  pro: { label: 'Pro', dot: 'bg-sky-600 dark:bg-sky-400' },
  business: { label: 'Business', dot: 'bg-violet-600 dark:bg-violet-400' },
  enterprise: { label: 'Enterprise', dot: 'bg-amber-600 dark:bg-amber-400' }
}

const METHOD_LABELS: Record<MethodType, string> = {
  visa: 'Visa',
  mastercard: 'Mastercard',
  amex: 'Amex',
  paypal: 'PayPal',
  'apple-pay': 'Apple Pay',
  'bank-transfer': 'Bank transfer'
}

const BRAND_LOGO_BASE_URL = 'https://cdn.shadcnstudio.com/ss-assets/brand-logo'

const METHOD_LOGOS: Partial<Record<MethodType, string>> = {
  visa: 'visa.png',
  mastercard: 'master.png',
  amex: 'american-express.png',
  paypal: 'paypal-icon.png',
  'apple-pay': 'apple-icon.png'
}

const currencyFormatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

const getInitials = (name: string) =>
  name
    .split(' ')
    .map(part => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

const createDefaultFilters = (): ActiveFilter[] => [
  { id: DEFAULT_FILTER_FIELD_ID, fieldId: DEFAULT_FILTER_FIELD_ID, operator: DEFAULT_OPERATOR.text, value: '' }
]

const FilterDivider = ({ className }: { className?: string } = {}) => (
  <div className={cn('bg-border h-5 w-px shrink-0', className)} />
)

const formatFilterDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric', timeZone: 'UTC' })

const formatCellDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })

const parseIsoFilterDate = (iso: string) => {
  const [year, month, day] = iso.split('-').map(Number)

  return new Date(year, month - 1, day)
}

const toIsoFilterDate = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

const DateFilterInput = ({ value, onChange }: { value: string; onChange: (value: string) => void }) => {
  const [open, setOpen] = useState(false)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <button
            type='button'
            className={cn(
              'h-7 w-36 shrink-0 truncate px-0 text-left text-sm outline-none',
              !value && 'text-muted-foreground'
            )}
          />
        }
      >
        {value ? formatFilterDate(value) : 'Pick a date'}
      </PopoverTrigger>
      <PopoverContent align='start' className='w-auto p-0'>
        <Calendar
          mode='single'
          selected={value ? parseIsoFilterDate(value) : undefined}
          defaultMonth={value ? parseIsoFilterDate(value) : undefined}
          onSelect={date => {
            if (!date) return

            onChange(toIsoFilterDate(date))
            setOpen(false)
          }}
        />
      </PopoverContent>
    </Popover>
  )
}

const FilterChip = ({
  filter,
  onChange,
  onDuplicate,
  onNegate,
  onRemove
}: {
  filter: ActiveFilter
  onChange: (next: ActiveFilter) => void
  onDuplicate: () => void
  onNegate: () => void
  onRemove: () => void
}) => {
  const config = FILTERABLE_FIELDS.find(field => field.id === filter.fieldId)

  if (!config) return null

  const operators = OPERATORS_BY_TYPE[config.type]
  const hidesValue = filter.operator === 'isEmpty' || filter.operator === 'isNotEmpty'
  const canNegate = Boolean(NEGATE_OPERATOR[filter.operator])

  return (
    <div className='border-input has-[input:focus]:ring-ring/50 hover:border-ring/50 flex min-h-9 w-full flex-wrap items-center gap-2 rounded-md border px-2.5 py-1.5 transition-colors has-[input:focus]:ring-[3px] sm:h-9 sm:w-auto sm:flex-nowrap sm:overflow-x-auto sm:py-0'>
      <div className='flex shrink-0 items-center gap-1.5'>
        {cloneElement(config.icon, { className: 'text-muted-foreground size-3.5 shrink-0' })}
        <span className='text-sm font-medium whitespace-nowrap'>{config.label}</span>
      </div>
      <div className='basis-full sm:hidden' />
      <FilterDivider className='hidden sm:block' />
      <Select
        items={operators}
        value={filter.operator}
        onValueChange={(value: string | null) => value && onChange({ ...filter, operator: value, value: '' })}
      >
        <SelectTrigger className='text-muted-foreground h-7 w-auto shrink-0 gap-1 border-none bg-transparent! px-0 shadow-none focus-visible:ring-0'>
          <SelectValue />
        </SelectTrigger>
        <SelectContent align='start' alignItemWithTrigger={false}>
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
            <Select
              items={config.options}
              value={filter.value}
              onValueChange={(value: string | null) => onChange({ ...filter, value: value ?? '' })}
            >
              <SelectTrigger className='h-7 w-auto min-w-24 shrink-0 border-none bg-transparent! px-0 shadow-none focus-visible:ring-0'>
                <SelectValue placeholder='Select...' />
              </SelectTrigger>
              <SelectContent align='start' alignItemWithTrigger={false}>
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
          {config.type === 'date' && (
            <DateFilterInput value={filter.value} onChange={value => onChange({ ...filter, value })} />
          )}
          {config.type === 'number' && (
            <Input
              type='number'
              placeholder='Value...'
              value={filter.value}
              onChange={e => onChange({ ...filter, value: e.target.value })}
              className='h-7 w-24 shrink-0 border-none bg-transparent! px-0 shadow-none focus-visible:ring-0'
            />
          )}
          {config.type === 'text' && (
            <Input
              type='text'
              placeholder='Search...'
              value={filter.value}
              onChange={e => onChange({ ...filter, value: e.target.value })}
              className='h-7 w-32 shrink-0 border-none bg-transparent! px-0 shadow-none focus-visible:ring-0'
            />
          )}
        </>
      )}
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant='ghost'
              size='icon'
              className='size-6 shrink-0'
              aria-label={`More options for ${config.label} filter`}
            />
          }
        >
          <IconPlaceholder
            lucide='EllipsisVerticalIcon'
            tabler='IconDotsVertical'
            hugeicons='EllipsisVertical'
            phosphor='DotsThreeVerticalIcon'
            remixicon='RiMore2Line'
            className='size-3.5'
          />
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end' className='w-36'>
          <DropdownMenuGroup>
            <DropdownMenuItem onClick={onDuplicate}>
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
      <PopoverTrigger render={<Button variant='outline' className='shrink-0 gap-1.5' />}>
        <IconPlaceholder
          lucide='FilterIcon'
          tabler='IconFilter'
          hugeicons='FilterIcon'
          phosphor='FunnelIcon'
          remixicon='RiFilter3Line'
          className='size-3.5'
        />
        Filters
      </PopoverTrigger>
      <PopoverContent align='start' className='w-56 p-0'>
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

const isFilterActive = (filter: ActiveFilter) =>
  filter.operator === 'isEmpty' || filter.operator === 'isNotEmpty' || filter.value !== ''

const TransactionsDatatable = ({
  endpoint = '/api/datatable-infinite-scroll-transactions',
  pageSize = 30
}: TransactionsDatatableProps) => {
  const [activeFilters, setActiveFilters] = useState<ActiveFilter[]>(createDefaultFilters)
  const [appliedFilters, setAppliedFilters] = useState('')
  const [sort, setSort] = useState(DEFAULT_SORT)

  const scrollRef = useRef<HTMLDivElement>(null)

  const addFilter = (field: FilterFieldConfig) => {
    setActiveFilters(prev => [
      ...prev,
      { id: field.id, fieldId: field.id, operator: DEFAULT_OPERATOR[field.type], value: '' }
    ])
  }

  const duplicateFilter = (filter: ActiveFilter) => {
    setActiveFilters(prev => {
      const index = prev.findIndex(item => item.id === filter.id)
      const copy = { ...filter, id: `${filter.fieldId}-${Math.random().toString(36).slice(2)}` }

      return [...prev.slice(0, index + 1), copy, ...prev.slice(index + 1)]
    })
  }

  const negateFilter = (filter: ActiveFilter) => {
    const negated = NEGATE_OPERATOR[filter.operator]

    if (!negated) return

    setActiveFilters(prev => prev.map(item => (item.id === filter.id ? { ...item, operator: negated } : item)))
  }

  const removeFilter = (filter: ActiveFilter) => setActiveFilters(prev => prev.filter(item => item.id !== filter.id))

  const resetFilters = () => {
    setActiveFilters(createDefaultFilters())
    setSort(DEFAULT_SORT)
  }

  const availableFields = FILTERABLE_FIELDS.filter(field => !activeFilters.some(filter => filter.fieldId === field.id))

  const filtersKey = useMemo(
    () =>
      JSON.stringify(
        activeFilters.filter(isFilterActive).map(({ fieldId, operator, value }) => ({ fieldId, operator, value }))
      ),
    [activeFilters]
  )

  useEffect(() => {
    const timeout = setTimeout(() => setAppliedFilters(filtersKey), FILTER_DEBOUNCE_MS)

    return () => clearTimeout(timeout)
  }, [filtersKey])

  const params = useMemo(() => {
    const next: Record<string, string> = {}

    if (appliedFilters && appliedFilters !== '[]') next.filters = appliedFilters
    if (sort !== DEFAULT_SORT) next.sort = sort

    return next
  }, [appliedFilters, sort])

  const { rows, total, hasMore, isLoading, error, loadMore } = useInfiniteRows<Item>({
    endpoint,
    params,
    limit: pageSize
  })

  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: OVERSCAN
  })

  const virtualRows = virtualizer.getVirtualItems()
  const lastVisibleIndex = virtualRows[virtualRows.length - 1]?.index ?? -1

  useEffect(() => {
    if (error || isLoading || !hasMore) return

    if (rows.length - 1 - lastVisibleIndex <= PREFETCH_ROWS) void loadMore()
  }, [error, isLoading, hasMore, rows.length, lastVisibleIndex, loadMore])

  const paddingTop = virtualRows[0]?.start ?? 0
  const paddingBottom = virtualRows.length ? virtualizer.getTotalSize() - virtualRows[virtualRows.length - 1].end : 0

  const isInitialLoading = isLoading && rows.length === 0
  const isEmpty = !isLoading && !error && rows.length === 0
  const hasInitialError = Boolean(error) && rows.length === 0
  const hasActiveFilters = activeFilters.some(isFilterActive)

  const toggleSort = (field: SortField) =>
    setSort(previous => (previous === `${field}-desc` ? `${field}-asc` : `${field}-desc`))

  const renderSortHeader = (field: SortField, label: string) => {
    const direction = sort === `${field}-asc` ? '↑' : sort === `${field}-desc` ? '↓' : '↕'

    return (
      <button
        type='button'
        onClick={() => toggleSort(field)}
        className='hover:text-foreground flex items-center gap-1.5 transition-colors'
      >
        {label}
        <span aria-hidden className={cn('text-xs', direction === '↕' && 'opacity-40')}>
          {direction}
        </span>
      </button>
    )
  }

  const columns = [
    { label: 'Transaction ID', className: 'w-44' },
    { label: 'Subscriber', className: 'w-72' },
    { label: 'Plan', className: 'w-44' },
    { label: 'Amount', className: 'w-32', sortField: 'amount' as const },
    { label: 'Status', className: 'w-36' },
    { label: 'Method', className: 'w-52' },
    { label: 'Date', className: 'w-40', sortField: 'date' as const },
    { label: 'Renewal Date', className: 'w-44', sortField: 'renewal' as const }
  ]

  return (
    <div className='w-full'>
      <div className='flex flex-col gap-0.5 border-b p-4'>
        <span className='text-sm font-medium'>Subscription transactions</span>
        <span className='text-muted-foreground text-xs'>
          Payment activity · {rows.length.toLocaleString('en-US')} of {(total ?? 0).toLocaleString('en-US')}{' '}
          transactions loaded
        </span>
      </div>
      <div className='flex flex-col gap-2 border-b p-4 sm:flex-row sm:items-center sm:justify-between'>
        <div className='flex min-w-0 flex-wrap items-center gap-2'>
          {activeFilters.map(filter => (
            <FilterChip
              key={filter.id}
              filter={filter}
              onChange={next => setActiveFilters(prev => prev.map(item => (item.id === next.id ? next : item)))}
              onDuplicate={() => duplicateFilter(filter)}
              onNegate={() => negateFilter(filter)}
              onRemove={() => removeFilter(filter)}
            />
          ))}
        </div>
        <div className='flex shrink-0 items-center gap-2'>
          {availableFields.length > 0 && <AddFilterMenu availableFields={availableFields} onAdd={addFilter} />}
          <Button variant='outline' onClick={resetFilters}>
            Clear
          </Button>
        </div>
      </div>

      {/* The Table primitive wraps <table> in its own overflow container, which would swallow the sticky header. */}
      <div
        ref={scrollRef}
        tabIndex={0}
        aria-busy={isLoading}
        className='h-[32rem] overflow-auto border-b focus-visible:outline-none **:data-[slot=table-container]:overflow-visible'
      >
        <Table className='min-w-[1150px] table-fixed'>
          <TableHeader>
            <TableRow className='h-10 hover:bg-transparent!'>
              {columns.map((column, index) => (
                <TableHead
                  key={column.label}
                  className={cn(
                    'bg-background text-muted-foreground sticky top-0 z-10 shadow-[inset_0_-1px_0_var(--border)]',
                    index === 0 && 'pl-4',
                    index === columns.length - 1 && 'pr-4',
                    column.className
                  )}
                >
                  {column.sortField ? renderSortHeader(column.sortField, column.label) : column.label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {isInitialLoading &&
              Array.from({ length: SKELETON_ROWS }, (_, index) => (
                <TableRow key={index} className={cn(index % 2 === 1 && 'bg-muted/40')} style={{ height: ROW_HEIGHT }}>
                  <TableCell colSpan={columns.length} className='px-4'>
                    <Skeleton className='h-5 w-full' />
                  </TableCell>
                </TableRow>
              ))}

            {isEmpty && (
              <TableRow className='hover:bg-transparent!'>
                <TableCell colSpan={columns.length} className='h-64 text-center'>
                  <p className='font-medium'>No transactions found</p>
                  <p className='text-muted-foreground mb-3 text-sm'>
                    {hasActiveFilters
                      ? 'No transactions match these filters. Try adjusting or clearing them.'
                      : 'No payment activity yet.'}
                  </p>
                  {hasActiveFilters && (
                    <Button variant='outline' size='sm' onClick={resetFilters}>
                      Clear filters
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            )}

            {hasInitialError && (
              <TableRow className='hover:bg-transparent!'>
                <TableCell colSpan={columns.length} className='h-64 text-center'>
                  <p className='font-medium'>Couldn&apos;t load transactions</p>
                  <p className='text-muted-foreground mb-3 text-sm'>{error}</p>
                  <Button variant='outline' size='sm' onClick={() => void loadMore()}>
                    Try again
                  </Button>
                </TableCell>
              </TableRow>
            )}

            {rows.length > 0 && paddingTop > 0 && (
              <TableRow aria-hidden className='border-0 hover:bg-transparent!' style={{ height: paddingTop }}>
                <TableCell colSpan={columns.length} className='p-0' />
              </TableRow>
            )}

            {virtualRows.map(virtualRow => {
              const row = rows[virtualRow.index]
              const status = STATUS_STYLES[row.status]
              const plan = PLAN_STYLES[row.plan.name]
              const methodLogo = METHOD_LOGOS[row.method.type]

              return (
                <TableRow
                  key={row.id}
                  className={cn('hover:bg-muted transition-colors', virtualRow.index % 2 === 1 && 'bg-muted/40')}
                  style={{ height: ROW_HEIGHT }}
                >
                  <TableCell className='py-0 pl-4 font-mono text-sm'>{row.id}</TableCell>
                  <TableCell className='py-0'>
                    <div className='flex min-w-0 items-center gap-3'>
                      <Avatar className='size-8'>
                        <AvatarImage
                          src={`${row.subscriber.avatar}${AVATAR_PARAMS}`}
                          alt={row.subscriber.name}
                          loading='lazy'
                        />
                        <AvatarFallback className='text-xs'>{getInitials(row.subscriber.name)}</AvatarFallback>
                      </Avatar>
                      <div className='min-w-0'>
                        <p className='truncate text-sm font-medium'>{row.subscriber.name}</p>
                        <p className='text-muted-foreground truncate text-xs'>{row.subscriber.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className='py-0'>
                    <div className='flex items-center gap-2'>
                      <span className={cn('size-2 shrink-0 rounded-full', plan.dot)} aria-hidden />
                      <span className='text-sm font-medium'>{plan.label}</span>
                      <span className='text-muted-foreground text-xs capitalize'>{row.plan.cycle}</span>
                    </div>
                  </TableCell>
                  <TableCell className='py-0 text-sm font-medium tabular-nums'>
                    {currencyFormatter.format(row.amount)}
                  </TableCell>
                  <TableCell className='py-0'>
                    <Badge variant='secondary' className={status.className}>
                      {status.label}
                    </Badge>
                  </TableCell>
                  <TableCell className='py-0'>
                    <div className='flex min-w-0 items-center gap-2'>
                      <span className='flex h-6 w-9 shrink-0 items-center justify-center rounded-sm border bg-white'>
                        {methodLogo ? (
                          <img
                            src={`${BRAND_LOGO_BASE_URL}/${methodLogo}?width=48&format=auto`}
                            alt=''
                            loading='lazy'
                            className='h-3.5 w-auto max-w-7 object-contain'
                          />
                        ) : (
                          <IconPlaceholder
                            lucide='BuildingIcon'
                            tabler='IconBuilding'
                            hugeicons='Building02Icon'
                            phosphor='BuildingIcon'
                            remixicon='RiBuilding4Line'
                            className='size-4 text-neutral-600'
                          />
                        )}
                      </span>
                      <span className='truncate text-sm'>
                        {METHOD_LABELS[row.method.type]}
                        {row.method.last4 && <span className='text-muted-foreground'> •••• {row.method.last4}</span>}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className='text-muted-foreground py-0 text-sm'>{formatCellDate(row.date)}</TableCell>
                  <TableCell className='text-muted-foreground py-0 pr-4 text-sm'>
                    {row.renewalDate ? formatCellDate(row.renewalDate) : '—'}
                  </TableCell>
                </TableRow>
              )
            })}

            {rows.length > 0 && paddingBottom > 0 && (
              <TableRow aria-hidden className='border-0 hover:bg-transparent!' style={{ height: paddingBottom }}>
                <TableCell colSpan={columns.length} className='p-0' />
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className='text-muted-foreground flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm'>
        <span>
          Showing {rows.length.toLocaleString('en-US')}
          {total !== null && ` of ${total.toLocaleString('en-US')}`} transactions
        </span>
      </div>
    </div>
  )
}

export default TransactionsDatatable
