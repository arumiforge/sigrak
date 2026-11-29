'use client'

import type { CSSProperties, ReactElement } from 'react'
import { cloneElement, useId, useMemo, useState } from 'react'

import type {
  Column,
  ColumnDef,
  ColumnFiltersState,
  ColumnOrderState,
  ColumnPinningState,
  PaginationState,
  Table as TanstackTable
} from '@tanstack/react-table'
import {
  flexRender,
  getCoreRowModel,
  getFacetedMinMaxValues,
  getFacetedRowModel,
  getPaginationRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable
} from '@tanstack/react-table'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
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
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Input } from '@/components/ui/input'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Progress } from '@/components/ui/progress'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

import { usePagination } from '@/hooks/use-pagination'

import { cn } from '@/lib/utils'

export type Item = {
  id: string
  vehicle: number
  driver: string
  startingRoute: string
  endingRoute: string
  warning: 'No warning' | 'Fuel problems' | 'Temperature not optimal' | 'Ecu not responding' | 'Oil leakage'
  fuelLevel: number
  progress: number
  progressColor?: string
  lastUpdated: string
}

const PAGE_SIZE_ITEMS = [
  { label: '7', value: '7' },
  { label: '10', value: '10' },
  { label: '25', value: '25' },
  { label: '50', value: '50' }
]

const warningStyles: Record<Item['warning'], string> = {
  'No warning': 'bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400',
  'Fuel problems': 'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400',
  'Temperature not optimal': 'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400',
  'Ecu not responding': 'bg-destructive/10 text-destructive',
  'Oil leakage': 'bg-destructive/10 text-destructive'
}

const fuelColor = (level: number) =>
  level <= 20
    ? 'text-destructive'
    : level <= 50
      ? 'text-amber-600 dark:text-amber-400'
      : 'text-green-600 dark:text-green-400'

const MOVABLE_COLUMN_IDS = ['vehicle', 'route', 'warning', 'fuelLevel', 'progress', 'lastUpdated']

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
    id: 'driver',
    label: 'Driver',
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
    id: 'vehicle',
    label: 'Vehicle ID',
    type: 'number',
    icon: (
      <IconPlaceholder
        lucide='TruckIcon'
        tabler='IconTruck'
        hugeicons='TruckIcon'
        phosphor='TruckIcon'
        remixicon='RiTruckLine'
      />
    )
  },
  {
    id: 'startingRoute',
    label: 'Starting Route',
    type: 'text',
    icon: (
      <IconPlaceholder
        lucide='MapPinIcon'
        tabler='IconMapPin'
        hugeicons='Location01Icon'
        phosphor='MapPinIcon'
        remixicon='RiMapPinLine'
      />
    )
  },
  {
    id: 'endingRoute',
    label: 'Destination',
    type: 'text',
    icon: (
      <IconPlaceholder
        lucide='ArrowRightToLineIcon'
        tabler='IconArrowBarToRight'
        hugeicons='ArrowRight02Icon'
        phosphor='ArrowLineRightIcon'
        remixicon='RiArrowRightLine'
      />
    )
  },
  {
    id: 'warning',
    label: 'Warning',
    type: 'select',
    icon: (
      <IconPlaceholder
        lucide='TriangleAlertIcon'
        tabler='IconAlertTriangle'
        hugeicons='Alert02Icon'
        phosphor='WarningIcon'
        remixicon='RiAlertLine'
      />
    ),
    options: [
      { label: 'No warning', value: 'No warning' },
      { label: 'Fuel problems', value: 'Fuel problems' },
      { label: 'Temperature not optimal', value: 'Temperature not optimal' },
      { label: 'Ecu not responding', value: 'Ecu not responding' },
      { label: 'Oil leakage', value: 'Oil leakage' }
    ]
  },
  {
    id: 'fuelLevel',
    label: 'Fuel Level',
    type: 'number',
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
  {
    id: 'progress',
    label: 'Progress',
    type: 'number',
    icon: (
      <IconPlaceholder
        lucide='BarChart3Icon'
        tabler='IconChartBar'
        hugeicons='ChartBarBigIcon'
        phosphor='ChartBarIcon'
        remixicon='RiBarChartLine'
      />
    )
  }
]

const DEFAULT_FILTER_FIELD_ID = 'driver'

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
              'h-7 w-36 shrink-0 truncate px-1.5 text-left text-sm outline-none',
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
    <div className='border-input has-[input:focus]:ring-ring/50 flex min-h-9 w-full flex-wrap items-center gap-1 rounded-md border py-1.5 pl-2.5 has-[input:focus]:ring-[3px] sm:h-9 sm:w-auto sm:flex-nowrap sm:overflow-x-auto sm:py-0'>
      <div className='flex shrink-0 items-center gap-1'>
        {cloneElement(config.icon, { className: 'text-muted-foreground size-3.5 shrink-0' })}
        <span className='text-sm font-medium whitespace-nowrap'>{config.label}</span>
      </div>
      <div className='basis-full sm:hidden' />
      <div className='bg-border hidden h-5 w-px shrink-0 sm:block' />
      <Select
        items={operators}
        value={filter.operator}
        onValueChange={(value: string | null) => value && onChange({ ...filter, operator: value, value: '' })}
      >
        <SelectTrigger className='text-muted-foreground h-7 w-auto shrink-0 gap-1 border-none bg-transparent px-1.5 shadow-none focus-visible:ring-0'>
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
      {!hidesValue && <div className='bg-border h-5 w-px shrink-0' />}
      {!hidesValue && config.type === 'select' && (
        <Select
          items={config.options}
          value={filter.value}
          onValueChange={(value: string | null) => onChange({ ...filter, value: value ?? '' })}
        >
          <SelectTrigger className='h-7 w-auto min-w-24 shrink-0 border-none bg-transparent px-1.5 shadow-none focus-visible:ring-0'>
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
      {!hidesValue && config.type === 'date' && (
        <DateFilterInput value={filter.value} onChange={value => onChange({ ...filter, value })} />
      )}
      {!hidesValue && config.type === 'number' && (
        <Input
          type='number'
          placeholder='Value...'
          value={filter.value}
          onChange={e => onChange({ ...filter, value: e.target.value })}
          className='h-7 w-24 shrink-0 border-none bg-transparent px-1.5 shadow-none focus-visible:ring-0'
        />
      )}
      {!hidesValue && config.type === 'text' && (
        <Input
          type='text'
          placeholder='Search...'
          value={filter.value}
          onChange={e => onChange({ ...filter, value: e.target.value })}
          className='h-7 w-32 shrink-0 border-none bg-transparent px-1.5 shadow-none focus-visible:ring-0'
        />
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
      <PopoverTrigger render={<Button variant='outline' className='gap-1.5' />}>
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

const getPinningStyles = (column: Column<Item, unknown>, table: TanstackTable<Item>): CSSProperties => {
  const pinned = column.getIsPinned()

  const sizeLock: CSSProperties =
    column.id === 'select' || pinned ? { minWidth: `${column.getSize()}px`, maxWidth: `${column.getSize()}px` } : {}

  if (!pinned) return sizeLock

  const pinnedIndex = column.getPinnedIndex()

  let drawLeft = false
  let drawRight = false

  if (pinned === 'left' && column.id !== 'select') {
    const leftPinned = table.getState().columnPinning.left ?? []

    drawRight = true
    drawLeft = pinnedIndex === 0 || leftPinned[pinnedIndex - 1] === 'select'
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
          <DropdownMenuItem disabled={!column.getCanSort()} onClick={() => column.toggleSorting(false)}>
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
          <DropdownMenuItem disabled={!column.getCanSort()} onClick={() => column.toggleSorting(true)}>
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
    id: 'select',
    header: ({ table }) => (
      <Checkbox
        checked={table.getIsAllPageRowsSelected()}
        indeterminate={table.getIsSomePageRowsSelected()}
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
    size: 50
  },
  {
    id: 'vehicle',
    header: ({ column, table }) => (
      <ColumnHeaderMenu
        column={column}
        table={table}
        title='Vehicle'
        movableColumnIds={MOVABLE_COLUMN_IDS}
        icon={
          <IconPlaceholder
            lucide='TruckIcon'
            tabler='IconTruck'
            hugeicons='TruckIcon'
            phosphor='TruckIcon'
            remixicon='RiTruckLine'
          />
        }
      />
    ),
    accessorFn: row => `VOL-${row.vehicle} ${row.driver}`,
    cell: ({ row }) => (
      <div className='flex min-w-0 items-center justify-start gap-2'>
        <Avatar className='size-8 shrink-0'>
          <AvatarFallback className='bg-primary/10 text-primary'>
            <IconPlaceholder
              lucide='TruckIcon'
              tabler='IconTruck'
              hugeicons='TruckIcon'
              phosphor='TruckIcon'
              remixicon='RiTruckLine'
              className='size-4'
            />
          </AvatarFallback>
        </Avatar>
        <div className='flex min-w-0 flex-col items-start gap-0.5'>
          <span className='min-w-0 truncate'>VOL-{row.original.vehicle}</span>
          <span className='text-muted-foreground min-w-0 truncate text-xs'>{row.original.driver}</span>
        </div>
      </div>
    ),
    size: 240
  },
  {
    id: 'route',
    header: ({ column, table }) => (
      <ColumnHeaderMenu
        column={column}
        table={table}
        title='Route'
        movableColumnIds={MOVABLE_COLUMN_IDS}
        icon={
          <IconPlaceholder
            lucide='ArrowRightToLineIcon'
            tabler='IconArrowBarToRight'
            hugeicons='ArrowRight02Icon'
            phosphor='ArrowLineRightIcon'
            remixicon='RiArrowRightLine'
          />
        }
      />
    ),
    accessorFn: row => `${row.startingRoute} ${row.endingRoute}`,
    cell: ({ row }) => (
      <div className='text-muted-foreground flex min-w-0 items-center justify-start gap-2'>
        <span className='min-w-0 flex-1 truncate'>{row.original.startingRoute}</span>
        <IconPlaceholder
          lucide='ArrowRightToLineIcon'
          tabler='IconArrowBarToRight'
          hugeicons='ArrowRight02Icon'
          phosphor='ArrowLineRightIcon'
          remixicon='RiArrowRightLine'
          className='size-3.5 shrink-0'
        />
        <span className='min-w-0 flex-1 truncate'>{row.original.endingRoute}</span>
      </div>
    ),
    enableSorting: false,
    size: 220
  },
  {
    header: ({ column, table }) => (
      <ColumnHeaderMenu
        column={column}
        table={table}
        title='Warnings'
        movableColumnIds={MOVABLE_COLUMN_IDS}
        icon={
          <IconPlaceholder
            lucide='TriangleAlertIcon'
            tabler='IconAlertTriangle'
            hugeicons='Alert02Icon'
            phosphor='WarningIcon'
            remixicon='RiAlertLine'
          />
        }
      />
    ),
    accessorKey: 'warning',
    cell: ({ row }) => {
      const warning = row.getValue('warning') as Item['warning']

      return <Badge className={cn('h-auto rounded-sm px-1.5 capitalize', warningStyles[warning])}>{warning}</Badge>
    },
    size: 190
  },
  {
    header: ({ column, table }) => (
      <ColumnHeaderMenu
        column={column}
        table={table}
        title='Fuel'
        movableColumnIds={MOVABLE_COLUMN_IDS}
        icon={
          <IconPlaceholder
            lucide='ZapIcon'
            tabler='IconBolt'
            hugeicons='FlashIcon'
            phosphor='LightningIcon'
            remixicon='RiFlashlightLine'
          />
        }
      />
    ),
    accessorKey: 'fuelLevel',
    cell: ({ row }) => (
      <span className={cn('font-medium', fuelColor(row.original.fuelLevel))}>{row.getValue('fuelLevel')}%</span>
    ),
    size: 100
  },
  {
    header: ({ column, table }) => (
      <ColumnHeaderMenu
        column={column}
        table={table}
        title='Progress'
        movableColumnIds={MOVABLE_COLUMN_IDS}
        icon={
          <IconPlaceholder
            lucide='BarChart3Icon'
            tabler='IconChartBar'
            hugeicons='ChartBarBigIcon'
            phosphor='ChartBarIcon'
            remixicon='RiBarChartLine'
          />
        }
      />
    ),
    accessorKey: 'progress',
    cell: ({ row }) => (
      <div className='flex items-center justify-center gap-3'>
        <Progress
          value={row.getValue('progress')}
          className={cn('w-43 *:data-[slot=progress-track]:h-1.5', row.original.progressColor)}
        />
        <span>{row.getValue('progress')}%</span>
      </div>
    ),
    size: 250
  },
  {
    header: ({ column, table }) => (
      <ColumnHeaderMenu
        column={column}
        table={table}
        title='Last updated'
        movableColumnIds={MOVABLE_COLUMN_IDS}
        icon={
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
    accessorKey: 'lastUpdated',
    cell: ({ row }) => (
      <div className='text-muted-foreground flex min-w-0 items-center justify-center gap-1.5'>
        <IconPlaceholder
          lucide='ClockIcon'
          tabler='IconClock'
          hugeicons='Clock01Icon'
          phosphor='ClockIcon'
          remixicon='RiTimeLine'
          className='size-3.5 shrink-0'
        />
        <span className='min-w-0 truncate'>{row.getValue('lastUpdated')}</span>
      </div>
    ),
    size: 160
  },
  {
    id: 'actions',
    header: 'Actions',
    cell: ({ row }) => (
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant='ghost' size='icon-sm' />}>
          <IconPlaceholder
            lucide='EllipsisVerticalIcon'
            tabler='IconDotsVertical'
            hugeicons='EllipsisVertical'
            phosphor='DotsThreeVerticalIcon'
            remixicon='RiMore2Line'
          />
          <span className='sr-only'>Row actions</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end'>
          <DropdownMenuGroup>
            <DropdownMenuItem>View details</DropdownMenuItem>
            <DropdownMenuItem>Mark resolved</DropdownMenuItem>
            <DropdownMenuItem variant='destructive' onClick={() => onDelete(row.original.id)}>
              Remove
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
    size: 50
  }
]

const VehicleRouteDatatable = ({ data }: { data: Item[] }) => {
  const [rows, setRows] = useState(data)
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [columnOrder, setColumnOrder] = useState<ColumnOrderState>([])
  const [columnPinning, setColumnPinning] = useState<ColumnPinningState>({})
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 7 })

  const [activeFilters, setActiveFilters] = useState<ActiveFilter[]>([
    { id: DEFAULT_FILTER_FIELD_ID, fieldId: DEFAULT_FILTER_FIELD_ID, operator: DEFAULT_OPERATOR.text, value: '' }
  ])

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

  // The select column only pins alongside a user-pinned-left column (so they scroll together as
  // a fixed group) and otherwise scrolls normally with the table body.
  const handleColumnPinningChange = (
    updater: ColumnPinningState | ((old: ColumnPinningState) => ColumnPinningState)
  ) => {
    setColumnPinning(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater
      const left = (next.left ?? []).filter(id => id !== 'select')

      return { ...next, left: left.length ? ['select', ...left] : [] }
    })
  }

  const columns = useMemo(() => createColumns(id => setRows(prev => prev.filter(item => item.id !== id))), [])

  const table = useReactTable({
    data: filteredData,
    columns,
    getRowId: row => row.id,
    enableColumnPinning: true,
    state: {
      columnFilters,
      columnOrder,
      columnPinning,
      pagination
    },
    onColumnFiltersChange: setColumnFilters,
    onColumnOrderChange: setColumnOrder,
    onColumnPinningChange: handleColumnPinningChange,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    getFacetedMinMaxValues: getFacetedMinMaxValues(),
    enableSortingRemoval: false,
    getPaginationRowModel: getPaginationRowModel(),
    onPaginationChange: setPagination
  })

  const clearFilters = () => {
    updateFilters(() => [
      { id: DEFAULT_FILTER_FIELD_ID, fieldId: DEFAULT_FILTER_FIELD_ID, operator: DEFAULT_OPERATOR.text, value: '' }
    ])
    setColumnFilters([])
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
      <div className='border-b'>
        <div className='flex min-h-17 flex-wrap items-center justify-between gap-3 border-b px-4 py-3'>
          <span className='text-base font-medium'>On route vehicle</span>
          <Filter column={table.getColumn('vehicle')!} />
        </div>
        <div className='flex flex-wrap items-center justify-between gap-2 border-b p-4'>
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
            {availableFields.length > 0 && <AddFilterMenu availableFields={availableFields} onAdd={addFilter} />}
          </div>
          <Button variant='outline' onClick={clearFilters}>
            Clear
          </Button>
        </div>
        <Table className='min-w-[1250px]'>
          <TableHeader>
            {table.getHeaderGroups().map(headerGroup => (
              <TableRow key={headerGroup.id} className='h-10'>
                {headerGroup.headers.map(header => {
                  return (
                    <TableHead
                      key={header.id}
                      style={{ width: `${header.getSize()}px`, ...getPinningStyles(header.column, table) }}
                      className='bg-background text-muted-foreground text-center first:pl-4 last:px-4'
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
                      style={{ width: `${cell.column.getSize()}px`, ...getPinningStyles(cell.column, table) }}
                      className={cn(
                        'h-17 text-center first:pl-4 last:px-4',
                        cell.column.getIsPinned() && 'bg-background'
                      )}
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
            {rangeStart} - {rangeEnd} of {filteredRows.length}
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

export default VehicleRouteDatatable

function Filter({ column }: { column: Column<any, unknown> }) {
  const id = useId()
  const columnFilterValue = column.getFilterValue()

  return (
    <div>
      <Label htmlFor={`${id}-input`} className='sr-only'>
        Search
      </Label>
      <InputGroup className='w-56'>
        <InputGroupAddon>
          <IconPlaceholder
            lucide='SearchIcon'
            tabler='IconSearch'
            hugeicons='SearchIcon'
            phosphor='MagnifyingGlassIcon'
            remixicon='RiSearchLine'
          />
        </InputGroupAddon>
        <InputGroupInput
          id={`${id}-input`}
          value={(columnFilterValue ?? '') as string}
          onChange={e => column.setFilterValue(e.target.value)}
          placeholder='Search vehicle or driver'
          type='text'
        />
      </InputGroup>
    </div>
  )
}
