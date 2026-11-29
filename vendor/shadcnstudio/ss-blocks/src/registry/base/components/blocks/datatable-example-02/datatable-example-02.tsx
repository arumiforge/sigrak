'use client'

import type { CSSProperties, ReactElement, ReactNode } from 'react'
import { cloneElement, useId, useMemo, useState } from 'react'

import type {
  Column,
  ColumnDef,
  ColumnFiltersState,
  ColumnOrderState,
  ColumnPinningState,
  PaginationState,
  SortingState,
  Table as TanstackTable
} from '@tanstack/react-table'
import {
  flexRender,
  getCoreRowModel,
  getFacetedMinMaxValues,
  getFacetedRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  useReactTable
} from '@tanstack/react-table'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Checkbox } from '@/components/ui/checkbox'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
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
import { Input } from '@/components/ui/input'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Progress } from '@/components/ui/progress'
import { Rating } from '@/components/ui/rating'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

import { usePagination } from '@/hooks/use-pagination'

import { cn } from '@/lib/utils'

export type Item = {
  id: string
  course: string
  courseIcon: ReactNode
  courseIconColor?: string
  tutor: string
  tutorImage: string
  tutorFallback: string
  time: string
  totalModules: number
  completedModules: number
  rating: number
  reviewCount: number
  stats: { users: number; textMaterial: number; videos: number }
}

const PAGE_SIZE_ITEMS = [
  { label: '7', value: '7' },
  { label: '10', value: '10' },
  { label: '25', value: '25' },
  { label: '50', value: '50' }
]

const STATUS_ORDER = ['not-started', 'in-progress', 'completed']

const getDurationMinutes = (time: string) => {
  const hours = Number(/(\d+)h/.exec(time)?.[1] ?? 0)
  const minutes = Number(/(\d+)m/.exec(time)?.[1] ?? 0)

  return hours * 60 + minutes
}

const getProgress = ({ completedModules, totalModules }: Item) => completedModules / totalModules

const MOVABLE_COLUMN_IDS = ['course', 'time', 'totalModules', 'status', 'rating', 'stats']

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
    id: 'course',
    label: 'Course',
    type: 'text',
    icon: (
      <IconPlaceholder
        lucide='BookOpenIcon'
        tabler='IconBook'
        hugeicons='BookOpen01Icon'
        phosphor='BookOpenIcon'
        remixicon='RiBookOpenLine'
      />
    )
  },
  {
    id: 'tutor',
    label: 'Tutor',
    type: 'text',
    icon: (
      <IconPlaceholder
        lucide='UserRoundIcon'
        tabler='IconUser'
        hugeicons='UserIcon'
        phosphor='UserIcon'
        remixicon='RiUserLine'
      />
    )
  },
  {
    id: 'time',
    label: 'Time',
    type: 'text',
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
    id: 'totalModules',
    label: 'Modules',
    type: 'number',
    icon: (
      <IconPlaceholder
        lucide='ListChecksIcon'
        tabler='IconListCheck'
        hugeicons='ListChecks'
        phosphor='ListChecksIcon'
        remixicon='RiListCheck'
      />
    )
  },
  {
    id: 'rating',
    label: 'Rating',
    type: 'number',
    icon: (
      <IconPlaceholder
        lucide='StarIcon'
        tabler='IconStar'
        hugeicons='StarIcon'
        phosphor='StarIcon'
        remixicon='RiStarFill'
      />
    )
  }
]

const DEFAULT_FILTER_FIELD_ID = 'course'

const DEFAULT_FILTER: ActiveFilter = {
  id: DEFAULT_FILTER_FIELD_ID,
  fieldId: DEFAULT_FILTER_FIELD_ID,
  operator: DEFAULT_OPERATOR.text,
  value: ''
}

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
    <div className='border-input has-[input:focus]:ring-ring/50 flex min-h-9 w-full flex-wrap items-center gap-1 rounded-md border px-2.5 py-1.5 has-[input:focus]:ring-[3px] sm:h-9 sm:w-auto sm:flex-nowrap sm:overflow-x-auto sm:py-0'>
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

const columns: ColumnDef<Item>[] = [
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
    header: ({ column, table }) => (
      <ColumnHeaderMenu
        column={column}
        table={table}
        title='Course'
        movableColumnIds={MOVABLE_COLUMN_IDS}
        icon={
          <IconPlaceholder
            lucide='BookOpenIcon'
            tabler='IconBook'
            hugeicons='BookOpen01Icon'
            phosphor='BookOpenIcon'
            remixicon='RiBookOpenLine'
          />
        }
      />
    ),
    accessorKey: 'course',
    cell: ({ row }) => (
      <div className='flex min-w-0 items-center gap-4'>
        <Avatar className='size-9 shrink-0 rounded-md after:border-0'>
          <AvatarFallback
            className={cn('bg-primary/10 text-primary rounded-md [&>svg]:size-6', row.original.courseIconColor)}
          >
            {row.original.courseIcon}
          </AvatarFallback>
        </Avatar>
        <div className='flex min-w-0 flex-col gap-1'>
          <span className='min-w-0 truncate'>{row.getValue('course')}</span>
          <span className='text-muted-foreground min-w-0 truncate text-xs'>{row.original.tutor}</span>
        </div>
      </div>
    ),
    size: 280
  },
  {
    header: ({ column, table }) => (
      <ColumnHeaderMenu
        column={column}
        table={table}
        title='Time'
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
    accessorKey: 'time',
    sortingFn: (a, b) => getDurationMinutes(a.original.time) - getDurationMinutes(b.original.time),
    cell: ({ row }) => <span className='text-muted-foreground'>{row.getValue('time')}</span>,
    size: 110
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
            lucide='ListChecksIcon'
            tabler='IconListCheck'
            hugeicons='ListChecks'
            phosphor='ListChecksIcon'
            remixicon='RiListCheck'
          />
        }
      />
    ),
    accessorKey: 'totalModules',
    sortingFn: (a, b) => getProgress(a.original) - getProgress(b.original),
    cell: ({ row }) => (
      <div className='flex items-center justify-center gap-3'>
        <span className='text-muted-foreground'>
          {((row.original.completedModules * 100) / row.original.totalModules).toFixed(0)}%
        </span>
        <Progress
          value={(row.original.completedModules * 100) / row.original.totalModules}
          className='w-43 *:data-[slot=progress-track]:h-1.5'
        />
        <span>
          {row.original.completedModules}/{row.original.totalModules}
        </span>
      </div>
    ),
    size: 260
  },
  {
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
    accessorFn: row =>
      row.completedModules === 0
        ? 'not-started'
        : row.completedModules >= row.totalModules
          ? 'completed'
          : 'in-progress',
    sortingFn: (a, b) =>
      STATUS_ORDER.indexOf(a.getValue<string>('status')) - STATUS_ORDER.indexOf(b.getValue<string>('status')),
    cell: ({ getValue }) => {
      const status = getValue() as string

      const label = { 'not-started': 'Not started', 'in-progress': 'In progress', completed: 'Completed' }[status]

      const styles = {
        'not-started': 'bg-muted text-muted-foreground',
        'in-progress': 'bg-sky-600/10 text-sky-600 dark:bg-sky-400/10 dark:text-sky-400',
        completed: 'bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400'
      }[status]

      return <Badge className={`h-auto rounded-sm px-1.5 ${styles}`}>{label}</Badge>
    },
    size: 140
  },
  {
    header: ({ column, table }) => (
      <ColumnHeaderMenu
        column={column}
        table={table}
        title='Rating'
        movableColumnIds={MOVABLE_COLUMN_IDS}
        icon={
          <IconPlaceholder
            lucide='StarIcon'
            tabler='IconStar'
            hugeicons='StarIcon'
            phosphor='StarIcon'
            remixicon='RiStarFill'
          />
        }
      />
    ),
    accessorKey: 'rating',
    cell: ({ row }) => (
      <div className='flex items-center gap-2'>
        <Rating value={row.getValue('rating')} readOnly size={16} variant='yellow' />
        <span className='text-muted-foreground'>({row.original.reviewCount})</span>
      </div>
    ),
    size: 150
  },
  {
    header: ({ column, table }) => (
      <ColumnHeaderMenu
        column={column}
        table={table}
        title='Statistics'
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
    accessorKey: 'stats',
    sortingFn: (a, b) => a.original.stats.users - b.original.stats.users,
    cell: ({ row }) => (
      <div className='flex items-center justify-between gap-2'>
        <div className='flex items-center gap-2'>
          <IconPlaceholder
            lucide='UserRoundIcon'
            tabler='IconUser'
            hugeicons='UserIcon'
            phosphor='UserIcon'
            remixicon='RiUserLine'
            className='size-4'
          />
          <span>{row.original.stats.users}</span>
        </div>
        <div className='flex items-center gap-2'>
          <IconPlaceholder
            lucide='BookOpenIcon'
            tabler='IconBook'
            hugeicons='BookOpen01Icon'
            phosphor='BookOpenIcon'
            remixicon='RiBookOpenLine'
            className='size-4'
          />
          <span>{row.original.stats.textMaterial}</span>
        </div>
        <div className='flex items-center gap-2'>
          <IconPlaceholder
            lucide='VideoIcon'
            tabler='IconVideo'
            hugeicons='Video02Icon'
            phosphor='VideoCameraIcon'
            remixicon='RiVideoOnLine'
            className='size-4'
          />
          <span>{row.original.stats.videos}</span>
        </div>
      </div>
    ),
    size: 220,
    meta: {
      filterVariant: 'range'
    }
  }
]

const CourseDatatable = ({ data }: { data: Item[] }) => {
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnOrder, setColumnOrder] = useState<ColumnOrderState>([])
  const [columnPinning, setColumnPinning] = useState<ColumnPinningState>({})

  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 7 })

  const [activeFilters, setActiveFilters] = useState<ActiveFilter[]>([DEFAULT_FILTER])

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
    () => data.filter(item => activeFilters.every(filter => matchesFilter(item, filter))),
    [data, activeFilters]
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

  const table = useReactTable({
    data: filteredData,
    columns,
    enableColumnPinning: true,
    state: {
      sorting,
      columnFilters,
      columnOrder,
      columnPinning,
      pagination
    },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnOrderChange: setColumnOrder,
    onColumnPinningChange: handleColumnPinningChange,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    getFacetedMinMaxValues: getFacetedMinMaxValues(),
    getPaginationRowModel: getPaginationRowModel(),
    onPaginationChange: setPagination
  })

  const clearFilters = () => {
    updateFilters(() => [DEFAULT_FILTER])
    setColumnFilters([])
    setSorting([])
    setColumnOrder([])
    setColumnPinning({})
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
        <div className='flex min-h-17 flex-wrap items-center justify-between gap-3 px-4 py-3'>
          <span className='text-base font-medium'>Course you are taking</span>
        </div>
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
        <div className='flex flex-wrap items-center gap-2'>
          <Filter column={table.getColumn('course')!} />
          <Button variant='outline' onClick={clearFilters}>
            Clear
          </Button>
        </div>
      </div>
      <div className='border-b'>
        <Table className='min-w-[1250px]'>
          <TableHeader>
            {table.getHeaderGroups().map(headerGroup => (
              <TableRow key={headerGroup.id} className='h-10'>
                {headerGroup.headers.map(header => {
                  return (
                    <TableHead
                      key={header.id}
                      style={getPinningStyles(header.column, table)}
                      className={cn(
                        'bg-background text-muted-foreground first:w-12.5 first:pl-4 last:px-4 last:text-center nth-4:text-center nth-last-2:text-center'
                      )}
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
                        'h-17 first:w-12.5 first:pl-4 last:px-4',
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

export default CourseDatatable

function Filter({ column }: { column: Column<any, unknown> }) {
  const id = useId()
  const columnFilterValue = column.getFilterValue()

  const columnHeader = typeof column.columnDef.header === 'string' ? column.columnDef.header : ''

  return (
    <div>
      <Label htmlFor={`${id}-input`} className='sr-only'>
        {columnHeader}
      </Label>
      <InputGroup>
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
          placeholder={`Search ${columnHeader.toLowerCase()}`}
          type='text'
        />
      </InputGroup>
    </div>
  )
}
