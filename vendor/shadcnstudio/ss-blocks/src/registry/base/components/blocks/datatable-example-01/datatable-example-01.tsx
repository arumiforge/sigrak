'use client'

import type { CSSProperties, ReactElement } from 'react'
import { cloneElement, useMemo, useState } from 'react'

import type {
  Column,
  ColumnDef,
  ColumnOrderState,
  ColumnPinningState,
  PaginationState,
  Table as TanstackTable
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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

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
  date: string
  status: 'scheduled' | 'paid' | 'failed' | 'on-hold'
  paymentMethod: 'bank-transfer' | 'paypal'
}

const PAGE_SIZE_ITEMS = [
  { label: '5', value: '5' },
  { label: '10', value: '10' },
  { label: '25', value: '25' },
  { label: '50', value: '50' }
]

const MOVABLE_COLUMN_IDS = ['name', 'payoutId', 'amount', 'date', 'status', 'paymentMethod']

type FilterFieldType = 'text' | 'number' | 'select' | 'date'

type FilterFieldConfig = {
  id: keyof Item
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
    id: 'name',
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
    id: 'payoutId',
    label: 'Payout ID',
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
    id: 'date',
    label: 'Payment Date',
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
      { label: 'Scheduled', value: 'scheduled' },
      { label: 'On-Hold', value: 'on-hold' },
      { label: 'Failed', value: 'failed' }
    ]
  },
  {
    id: 'paymentMethod',
    label: 'Payment Method',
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
      { label: 'Bank transfer', value: 'bank-transfer' },
      { label: 'PayPal', value: 'paypal' }
    ]
  }
]

const DEFAULT_FILTER_FIELD_ID = 'name'

const createDefaultFilters = (): ActiveFilter[] => [
  { id: DEFAULT_FILTER_FIELD_ID, fieldId: DEFAULT_FILTER_FIELD_ID, operator: DEFAULT_OPERATOR.text, value: '' }
]

const matchesFilter = (item: Item, filter: ActiveFilter): boolean => {
  const config = FILTERABLE_FIELDS.find(field => field.id === filter.fieldId)

  if (!config) return true

  const rawValue = item[config.id]

  if (config.type === 'date') {
    if (!filter.value) return true

    const itemTime = new Date(String(rawValue)).getTime()
    const filterTime = new Date(filter.value).getTime()

    if (Number.isNaN(itemTime) || Number.isNaN(filterTime)) return true
    if (filter.operator === 'isBefore') return itemTime < filterTime
    if (filter.operator === 'isAfter') return itemTime > filterTime

    return itemTime === filterTime
  }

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
  <div className={cn('bg-border h-5 w-px shrink-0', className)} />
)

const formatFilterDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric', timeZone: 'UTC' })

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
    <div className='border-input has-[input:focus]:ring-ring/50 flex min-h-9 w-full flex-wrap items-center gap-2 rounded-md border px-2.5 py-1.5 has-[input:focus]:ring-[3px] sm:h-9 sm:w-auto sm:flex-nowrap sm:overflow-x-auto sm:py-0'>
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
        <SelectTrigger className='text-muted-foreground h-7 w-auto shrink-0 gap-1 border-none bg-transparent px-0 shadow-none focus-visible:ring-0'>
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
              <SelectTrigger className='h-7 w-auto min-w-24 shrink-0 border-none bg-transparent px-0 shadow-none focus-visible:ring-0'>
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
              className='h-7 w-24 shrink-0 border-none bg-transparent px-0 shadow-none focus-visible:ring-0'
            />
          )}
          {config.type === 'text' && (
            <Input
              type='text'
              placeholder='Search...'
              value={filter.value}
              onChange={e => onChange({ ...filter, value: e.target.value })}
              className='h-7 w-32 shrink-0 border-none bg-transparent px-0 shadow-none focus-visible:ring-0'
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

const getPinningStyles = (column: Column<Item, unknown>): CSSProperties => {
  const pinned = column.getIsPinned()

  const sizeLock: CSSProperties = pinned ? { minWidth: `${column.getSize()}px`, maxWidth: `${column.getSize()}px` } : {}

  if (!pinned) return sizeLock

  const pinnedIndex = column.getPinnedIndex()

  let drawLeft = false
  let drawRight = false

  if (pinned === 'left') {
    drawRight = true
    drawLeft = pinnedIndex === 0
  } else if (pinned === 'right') {
    drawLeft = true
  }

  const shadows = [drawLeft && 'inset 1px 0 0 0 var(--border)', drawRight && 'inset -1px 0 0 0 var(--border)'].filter(
    Boolean
  )

  return {
    ...sizeLock,
    position: 'sticky',
    left: pinned === 'left' ? `${column.getStart('left')}px` : undefined,
    right: pinned === 'right' ? `${column.getAfter('right')}px` : undefined,
    zIndex: 1,
    boxShadow: shadows.length ? shadows.join(', ') : undefined
  }
}

const ColumnHeaderMenu = ({
  column,
  table,
  title,
  icon,
  movableColumnIds
}: {
  column: Column<Item, unknown>
  table: TanstackTable<Item>
  title: string
  icon: ReactElement<{ className?: string }>
  movableColumnIds: string[]
}) => {
  const isSorted = column.getIsSorted()
  const pinned = column.getIsPinned()

  const columnPinning = table.getState().columnPinning
  const leftPinned = columnPinning.left ?? []
  const rightPinned = columnPinning.right ?? []

  const liveOrder = table.getState().columnOrder.length
    ? table.getState().columnOrder
    : table.getAllLeafColumns().map(c => c.id)

  const unpinnedOrder = liveOrder.filter(
    id => movableColumnIds.includes(id) && !leftPinned.includes(id) && !rightPinned.includes(id)
  )

  const currentIndex = unpinnedOrder.indexOf(column.id)
  const canMoveLeft = !pinned && currentIndex > 0
  const canMoveRight = !pinned && currentIndex !== -1 && currentIndex < unpinnedOrder.length - 1

  const moveColumn = (direction: -1 | 1) => {
    const neighborId = unpinnedOrder[currentIndex + direction]

    if (!neighborId) return

    table.setColumnOrder(prev => {
      const order = prev.length ? [...prev] : table.getAllLeafColumns().map(c => c.id)
      const index = order.indexOf(column.id)
      const targetIndex = order.indexOf(neighborId)

      if (index === -1 || targetIndex === -1) return order
      ;[order[index], order[targetIndex]] = [order[targetIndex], order[index]]

      return order
    })
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant='ghost'
            size='sm'
            className='w-full min-w-0 justify-start gap-1.5 bg-transparent px-0! font-medium hover:bg-transparent aria-expanded:bg-transparent dark:hover:bg-transparent'
          />
        }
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
      </DropdownMenuTrigger>
      <DropdownMenuContent align='start' className='w-48'>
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
            <span>Asc</span>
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
            <span>Desc</span>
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
        <DropdownMenuSeparator />
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <IconPlaceholder
              lucide='Columns3Icon'
              tabler='IconLayoutColumns'
              hugeicons='LayoutColumnsIcon'
              phosphor='ColumnsIcon'
              remixicon='RiLayoutColumnLine'
              className='size-4'
            />
            <span>Columns</span>
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent className='w-44'>
            {table
              .getAllColumns()
              .filter(col => col.getCanHide())
              .map(col => (
                <DropdownMenuCheckboxItem
                  key={col.id}
                  checked={col.getIsVisible()}
                  onCheckedChange={value => col.toggleVisibility(!!value)}
                >
                  {typeof col.columnDef.header === 'string' ? col.columnDef.header : col.id}
                </DropdownMenuCheckboxItem>
              ))}
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const createColumns = (onDelete: (id: string) => void): ColumnDef<Item>[] => [
  {
    accessorKey: 'name',
    header: ({ column, table }) => (
      <ColumnHeaderMenu
        column={column}
        table={table}
        title='Recipient Name'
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
    cell: ({ row }) => (
      <div className='flex min-w-0 items-center gap-2'>
        <Avatar className='size-9 shrink-0'>
          <AvatarImage src={row.original.avatar} alt={row.getValue('name')} />
          <AvatarFallback className='text-xs'>{row.original.avatarFallback}</AvatarFallback>
        </Avatar>
        <div className='flex min-w-0 flex-col text-sm'>
          <span className='text-card-foreground min-w-0 truncate font-medium'>{row.getValue('name')}</span>
          <span className='text-muted-foreground min-w-0 truncate'>{row.original.email}</span>
        </div>
      </div>
    ),
    size: 280
  },
  {
    accessorKey: 'payoutId',
    header: ({ column, table }) => (
      <ColumnHeaderMenu
        column={column}
        table={table}
        title='Payout ID'
        movableColumnIds={MOVABLE_COLUMN_IDS}
        icon={
          <IconPlaceholder
            lucide='HashIcon'
            tabler='IconHash'
            hugeicons='HashtagIcon'
            phosphor='HashIcon'
            remixicon='RiHashtag'
          />
        }
      />
    ),
    cell: ({ row }) => (
      <span className='text-muted-foreground block truncate font-mono text-xs'>{row.getValue('payoutId')}</span>
    ),
    size: 140
  },
  {
    accessorKey: 'amount',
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
      const amount = parseFloat(row.getValue('amount'))

      const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
      }).format(amount)

      return <span>{formatted}</span>
    },
    size: 120
  },
  {
    accessorKey: 'date',
    header: ({ column, table }) => (
      <ColumnHeaderMenu
        column={column}
        table={table}
        title='Payment Date'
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
    cell: ({ row }) => <span className='text-muted-foreground'>{row.getValue('date')}</span>,
    size: 140
  },
  {
    accessorKey: 'status',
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
      const status = row.getValue('status') as string

      const styles = {
        paid: 'bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400',
        scheduled: 'bg-sky-600/10 text-sky-600 dark:bg-sky-400/10 dark:text-sky-400',
        'on-hold': 'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400',
        failed: 'bg-destructive/10 text-destructive'
      }[status]

      return <Badge className={`h-auto rounded-sm px-1.5 capitalize ${styles}`}>{row.getValue('status')}</Badge>
    },
    size: 120
  },
  {
    accessorKey: 'paymentMethod',
    header: ({ column, table }) => (
      <ColumnHeaderMenu
        column={column}
        table={table}
        title='Payment Method'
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
      const paymentMethod = row.getValue('paymentMethod') as string

      const icon =
        paymentMethod === 'bank-transfer' ? (
          <IconPlaceholder
            lucide='Building2Icon'
            tabler='IconBuilding'
            hugeicons='Building02Icon'
            phosphor='BuildingIcon'
            remixicon='RiBuilding2Line'
            className='text-muted-foreground size-4 shrink-0'
          />
        ) : (
          <IconPlaceholder
            lucide='WalletIcon'
            tabler='IconWallet'
            hugeicons='WalletIcon'
            phosphor='WalletIcon'
            remixicon='RiWalletLine'
            className='text-muted-foreground size-4 shrink-0'
          />
        )

      return (
        <div className='flex min-w-0 items-center gap-2'>
          {icon}
          <span className='text-muted-foreground min-w-0 truncate'>
            {paymentMethod === 'bank-transfer' ? 'Bank transfer' : 'PayPal'}
          </span>
        </div>
      )
    },
    size: 160
  },
  {
    id: 'actions',
    header: () => 'Actions',
    cell: ({ row }) => <RowActions item={row.original} onDelete={() => onDelete(row.original.id)} />,
    size: 60,
    enableHiding: false
  }
]

const PayoutDatatable = ({ data }: { data: Item[] }) => {
  const [rows, setRows] = useState(data)
  const [columnOrder, setColumnOrder] = useState<ColumnOrderState>([])
  const [columnPinning, setColumnPinning] = useState<ColumnPinningState>({})
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 })

  const [activeFilters, setActiveFilters] = useState<ActiveFilter[]>(createDefaultFilters)

  const updateFilters = (updater: (prev: ActiveFilter[]) => ActiveFilter[]) => {
    setActiveFilters(updater)
    setPagination(prev => ({ ...prev, pageIndex: 0 }))
  }

  const addFilter = (field: FilterFieldConfig) => {
    updateFilters(prev => [
      ...prev,
      { id: field.id, fieldId: field.id, operator: DEFAULT_OPERATOR[field.type], value: '' }
    ])
  }

  const duplicateFilter = (filter: ActiveFilter) => {
    updateFilters(prev => {
      const index = prev.findIndex(item => item.id === filter.id)
      const copy = { ...filter, id: `${filter.fieldId}-${Math.random().toString(36).slice(2)}` }

      return [...prev.slice(0, index + 1), copy, ...prev.slice(index + 1)]
    })
  }

  const negateFilter = (filter: ActiveFilter) => {
    const negated = NEGATE_OPERATOR[filter.operator]

    if (!negated) return

    updateFilters(prev => prev.map(item => (item.id === filter.id ? { ...item, operator: negated } : item)))
  }

  const removeFilter = (filter: ActiveFilter) => {
    updateFilters(prev => prev.filter(item => item.id !== filter.id))
  }

  const availableFields = FILTERABLE_FIELDS.filter(field => !activeFilters.some(filter => filter.fieldId === field.id))

  const filteredData = useMemo(
    () => rows.filter(item => activeFilters.every(filter => matchesFilter(item, filter))),
    [rows, activeFilters]
  )

  const columns = useMemo(() => createColumns(id => setRows(prev => prev.filter(item => item.id !== id))), [])

  const table = useReactTable({
    data: filteredData,
    columns,
    getRowId: row => row.id,
    enableColumnPinning: true,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onPaginationChange: setPagination,
    onColumnOrderChange: setColumnOrder,
    onColumnPinningChange: setColumnPinning,
    state: {
      columnOrder,
      columnPinning,
      pagination
    }
  })

  const resetFilters = () => {
    updateFilters(createDefaultFilters)
    setColumnOrder([])
    setColumnPinning({})
    table.resetSorting()
  }

  const { pages, showLeftEllipsis, showRightEllipsis } = usePagination({
    currentPage: table.getState().pagination.pageIndex + 1,
    totalPages: table.getPageCount(),
    paginationItemsToDisplay: 5
  })

  const filteredRows = table.getFilteredRowModel().rows
  const pageIndex = table.getState().pagination.pageIndex
  const pageSize = table.getState().pagination.pageSize
  const rangeStart = filteredRows.length === 0 ? 0 : pageIndex * pageSize + 1
  const rangeEnd = Math.min((pageIndex + 1) * pageSize, filteredRows.length)

  return (
    <div className='w-full'>
      <div className='flex flex-col gap-0.5 border-b p-4'>
        <span className='text-sm font-medium'>Payouts</span>
        <span className='text-muted-foreground text-xs'>
          Vendor payroll history · {filteredRows.length} of {rows.length} payouts
        </span>
      </div>
      <div className='flex flex-col gap-2 border-b p-4 sm:flex-row sm:items-center sm:justify-between'>
        <div className='flex min-w-0 flex-wrap items-center gap-2'>
          {activeFilters.map(filter => (
            <FilterChip
              key={filter.id}
              filter={filter}
              onChange={next => updateFilters(prev => prev.map(item => (item.id === next.id ? next : item)))}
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
      <div className='border-b'>
        <Table className='min-w-[1050px]'>
          <TableHeader>
            {table.getHeaderGroups().map(headerGroup => (
              <TableRow key={headerGroup.id} className='hover:bg-card'>
                {headerGroup.headers.map(header => {
                  return (
                    <TableHead
                      key={header.id}
                      style={{ width: `${header.getSize()}px`, ...getPinningStyles(header.column) }}
                      className='bg-background text-muted-foreground h-10 first:pl-4'
                    >
                      {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map(row => (
                <TableRow key={row.id} data-state={row.getIsSelected() && 'selected'}>
                  {row.getVisibleCells().map(cell => (
                    <TableCell
                      key={cell.id}
                      style={{ width: `${cell.column.getSize()}px`, ...getPinningStyles(cell.column) }}
                      className={cn('first:pl-4', cell.column.getIsPinned() && 'bg-background')}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className='h-24 text-center'>
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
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

export default PayoutDatatable

function RowActions({ item, onDelete }: { item: Item; onDelete: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button size='icon' variant='ghost' aria-label='Edit item' />}>
        <IconPlaceholder
          lucide='EllipsisVerticalIcon'
          tabler='IconDotsVertical'
          hugeicons='EllipsisVertical'
          phosphor='DotsThreeVerticalIcon'
          remixicon='RiMore2Line'
          className='size-5'
          aria-hidden='true'
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-35'>
        <DropdownMenuGroup>
          <DropdownMenuItem>
            <span>Edit</span>
          </DropdownMenuItem>
          {item.status === 'failed' && (
            <DropdownMenuItem onClick={() => toast.success(`Retrying payout ${item.payoutId}`)}>
              <span>Retry payout</span>
            </DropdownMenuItem>
          )}
          {item.status === 'paid' && (
            <DropdownMenuItem onClick={() => toast.success(`Downloading receipt for ${item.payoutId}`)}>
              <span>Download receipt</span>
            </DropdownMenuItem>
          )}
          {(item.status === 'scheduled' || item.status === 'on-hold') && (
            <DropdownMenuItem onClick={() => toast.success(`Payout ${item.payoutId} cancelled`)}>
              <span>Cancel payout</span>
            </DropdownMenuItem>
          )}
          <DropdownMenuItem variant='destructive' onClick={onDelete}>
            <span>Delete</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
