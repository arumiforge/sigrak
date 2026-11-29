'use client'

import type { CSSProperties, KeyboardEvent, ReactElement, ReactNode } from 'react'
import { cloneElement, useEffect, useMemo, useRef, useState } from 'react'

import type {
  Column,
  ColumnDef,
  ColumnOrderState,
  ColumnPinningState,
  OnChangeFn,
  PaginationState,
  RowSelectionState,
  SortingState,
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

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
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
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

import { usePagination } from '@/hooks/use-pagination'

import { cn } from '@/lib/utils'

export type LeaveType = 'casual' | 'sick' | 'earned' | 'unpaid' | 'parental' | 'compensatory'
export type LeaveStatus = 'pending' | 'approved' | 'rejected'

export type LeaveRequest = {
  id: string
  employeeName: string
  leaveType: LeaveType
  fromDate: string
  toDate: string
  status: LeaveStatus
  isDraft?: boolean
}

type Option = { label: string; className: string; icon?: ReactNode }

type SelectItemOption = { label: string; value: string }

const PAGE_SIZE_ITEMS = [
  { label: '5', value: '5' },
  { label: '10', value: '10' },
  { label: '25', value: '25' },
  { label: '50', value: '50' }
]

const COLUMN_LABELS: Record<string, string> = {
  id: 'ID',
  employeeName: 'Employee Name',
  leaveType: 'Leave Type',
  fromDate: 'From Date',
  toDate: 'To Date',
  totalLeave: 'Total Leave',
  status: 'Status'
}

const MOVABLE_COLUMN_IDS = ['id', 'employeeName', 'leaveType', 'fromDate', 'toDate', 'totalLeave', 'status']

const DAY_MS = 24 * 60 * 60 * 1000
const SAVED_FLASH_MS = 1200
const ALL = 'all'
const NON_ACTIVE_COLUMN_IDS = ['select', 'actions']

const LEAVE_TYPES: Record<LeaveType, { label: string }> = {
  casual: { label: 'Casual Leave' },
  sick: { label: 'Sick Leave' },
  earned: { label: 'Earned Leave' },
  unpaid: { label: 'Unpaid Leave' },
  parental: { label: 'Parental Leave' },
  compensatory: { label: 'Compensatory Off' }
}

const LEAVE_STATUSES: Record<LeaveStatus, Option> = {
  pending: {
    label: 'Pending',
    className: 'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400',
    icon: (
      <IconPlaceholder
        lucide='ClockIcon'
        tabler='IconClock'
        hugeicons='Clock01Icon'
        phosphor='ClockIcon'
        remixicon='RiTimeLine'
        className='size-3'
        aria-hidden='true'
      />
    )
  },
  approved: {
    label: 'Approved',
    className: 'bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400',
    icon: (
      <IconPlaceholder
        lucide='CircleCheckIcon'
        tabler='IconCircleCheck'
        hugeicons='CheckmarkCircle02Icon'
        phosphor='CheckCircleIcon'
        remixicon='RiCheckboxCircleLine'
        className='size-3'
        aria-hidden='true'
      />
    )
  },
  rejected: {
    label: 'Rejected',
    className: 'bg-destructive/10 text-destructive',
    icon: (
      <IconPlaceholder
        lucide='CircleXIcon'
        tabler='IconCircleX'
        hugeicons='CancelCircleIcon'
        phosphor='XCircleIcon'
        remixicon='RiCloseCircleLine'
        className='size-3'
        aria-hidden='true'
      />
    )
  }
}

const LEAVE_TYPE_ITEMS: SelectItemOption[] = [
  { label: 'All types', value: ALL },
  ...Object.entries(LEAVE_TYPES).map(([value, option]) => ({ label: option.label, value }))
]

const STATUS_ITEMS: SelectItemOption[] = [
  { label: 'All statuses', value: ALL },
  ...Object.entries(LEAVE_STATUSES).map(([value, option]) => ({ label: option.label, value }))
]

type FilterGroup = {
  id: number
  leaveId: string
  employeeName: string
  leaveType: string
  status: string
}

type ConditionField = 'id' | 'fromDate' | 'toDate'

type Condition = {
  id: number
  field: ConditionField
  operator: string
  value: string
}

const CONDITION_FIELDS: SelectItemOption[] = [
  { label: 'ID', value: 'id' },
  { label: 'From Date', value: 'fromDate' },
  { label: 'End Date', value: 'toDate' }
]

const CONDITION_OPERATORS: Record<ConditionField, SelectItemOption[]> = {
  id: [
    { label: 'Equals', value: 'equals' },
    { label: 'Contains', value: 'contains' }
  ],
  fromDate: [
    { label: 'Equals', value: 'equals' },
    { label: 'Before', value: 'before' },
    { label: 'After', value: 'after' }
  ],
  toDate: [
    { label: 'Equals', value: 'equals' },
    { label: 'Before', value: 'before' },
    { label: 'After', value: 'after' }
  ]
}

const createGroup = (id: number): FilterGroup => ({
  id,
  leaveId: '',
  employeeName: '',
  leaveType: ALL,
  status: ALL
})

const createCondition = (id: number, field: ConditionField = 'id'): Condition => ({
  id,
  field,
  operator: 'equals',
  value: ''
})

const DEFAULT_CONDITION_FIELDS: ConditionField[] = ['id', 'fromDate', 'toDate']

const isGroupActive = (group: FilterGroup) =>
  Boolean(group.leaveId || group.employeeName) || group.leaveType !== ALL || group.status !== ALL

const matchesGroup = (item: LeaveRequest, group: FilterGroup) =>
  item.id.toLowerCase().includes(group.leaveId.trim().toLowerCase()) &&
  item.employeeName.toLowerCase().includes(group.employeeName.trim().toLowerCase()) &&
  (group.leaveType === ALL || item.leaveType === group.leaveType) &&
  (group.status === ALL || item.status === group.status)

const matchesCondition = (item: LeaveRequest, condition: Condition) => {
  if (!condition.value) return true

  if (condition.field === 'id') {
    const id = item.id.toLowerCase()
    const query = condition.value.trim().toLowerCase()

    return condition.operator === 'contains' ? id.includes(query) : id === query
  }

  const date = item[condition.field]

  if (condition.operator === 'before') return date < condition.value
  if (condition.operator === 'after') return date > condition.value

  return date === condition.value
}

const matchesConditions = (item: LeaveRequest, conditions: Condition[]) => {
  const byField = new Map<ConditionField, Condition[]>()

  conditions.forEach(condition => {
    if (condition.value) byField.set(condition.field, [...(byField.get(condition.field) ?? []), condition])
  })

  return [...byField.values()].every(group => group.some(condition => matchesCondition(item, condition)))
}

const getTotalDays = (item: Pick<LeaveRequest, 'fromDate' | 'toDate'>) =>
  Math.max(0, Math.round((Date.parse(item.toDate) - Date.parse(item.fromDate)) / DAY_MS) + 1)

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric', timeZone: 'UTC' })

const parseIsoDate = (iso: string) => {
  const [year, month, day] = iso.split('-').map(Number)

  return new Date(year, month - 1, day)
}

const toIsoDate = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

const getNextLeaveNumber = (items: LeaveRequest[]) =>
  items.reduce((max, item) => Math.max(max, Number(item.id.replace(/\D/g, '')) || 0), 1000) + 1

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

type DatePickerProps = {
  value: string
  onChange: (value: string) => void
  label: string
  placeholder?: string
  isDisabled?: (date: Date) => boolean
  className?: string
  align?: 'start' | 'center' | 'end'
}

const DatePicker = ({
  value,
  onChange,
  label,
  placeholder = 'Pick a date',
  isDisabled,
  className,
  align = 'start'
}: DatePickerProps) => {
  const [open, setOpen] = useState(false)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <button
            type='button'
            aria-label={`${label}: ${value ? formatDate(value) : 'none'}`}
            className={cn(
              'hover:bg-muted focus-visible:bg-muted data-popup-open:bg-muted flex h-8 w-full min-w-0 items-center gap-2 rounded-sm border border-transparent px-2 text-left text-sm tabular-nums transition-colors outline-none',
              className
            )}
          />
        }
      >
        <span className={cn('truncate', !value && 'text-muted-foreground')}>
          {value ? formatDate(value) : placeholder}
        </span>
      </PopoverTrigger>
      <PopoverContent align={align} className='w-auto p-0'>
        <Calendar
          mode='single'
          selected={value ? parseIsoDate(value) : undefined}
          defaultMonth={value ? parseIsoDate(value) : undefined}
          disabled={isDisabled}
          onSelect={date => {
            if (!date) return

            const next = toIsoDate(date)

            if (next !== value) onChange(next)
            setOpen(false)
          }}
        />
      </PopoverContent>
    </Popover>
  )
}

type StatCardProps = { label: string; current: number; previous: number }

const StatCard = ({ label, current, previous }: StatCardProps) => (
  <div className='flex flex-col gap-3 rounded-xl border p-4'>
    <span className='text-muted-foreground text-sm'>{label}</span>
    <span className='text-2xl font-medium tabular-nums'>{current}</span>
    <div className='text-muted-foreground border-t pt-3 text-xs'>
      Vs last month: <span className='text-foreground font-medium tabular-nums'>{previous}</span>
    </div>
  </div>
)

const groupInputClassName =
  'h-8 rounded-none border-0 bg-transparent px-2.5 text-sm shadow-none focus-visible:ring-0 dark:bg-transparent'

const groupSelectClassName =
  'text-muted-foreground h-8 w-full justify-between gap-1.5 sm:w-auto sm:justify-start rounded-none border-0 bg-transparent px-2.5 shadow-none focus-visible:ring-0 dark:bg-transparent dark:hover:bg-transparent'

const FilterDivider = () => <div className='bg-border hidden h-5 w-px shrink-0 sm:block' />

type FilterGroupRowProps = {
  group: FilterGroup
  canRemove: boolean
  onChange: (next: FilterGroup) => void
  onRemove: () => void
}

const FilterGroupRow = ({ group, canRemove, onChange, onRemove }: FilterGroupRowProps) => (
  <div className='border-input has-[input:focus-visible]:ring-ring/50 flex w-full flex-col divide-y overflow-hidden rounded-md border has-[input:focus-visible]:ring-[3px] sm:h-9 sm:w-auto sm:flex-row sm:items-center sm:divide-y-0 sm:pl-2.5'>
    <IconPlaceholder
      lucide='FilterIcon'
      tabler='IconFilter'
      hugeicons='FilterIcon'
      phosphor='FunnelIcon'
      remixicon='RiFilter3Line'
      className='text-muted-foreground mr-1 hidden size-3.5 shrink-0 sm:block'
      aria-hidden='true'
    />
    <Input
      value={group.leaveId}
      onChange={event => onChange({ ...group, leaveId: event.target.value })}
      placeholder='Leave ID'
      aria-label='Filter by leave ID'
      className={cn(groupInputClassName, 'w-full sm:w-24')}
    />
    <FilterDivider />
    <Input
      value={group.employeeName}
      onChange={event => onChange({ ...group, employeeName: event.target.value })}
      placeholder='Employee name'
      aria-label='Filter by employee name'
      className={cn(groupInputClassName, 'w-full sm:w-32')}
    />
    <FilterDivider />
    <FilterSelect
      value={group.leaveType}
      items={LEAVE_TYPE_ITEMS}
      onChange={value => onChange({ ...group, leaveType: value })}
      label='Filter by leave type'
      className={cn(groupSelectClassName, group.leaveType !== ALL && 'text-primary font-medium')}
    />
    <FilterDivider />
    <FilterSelect
      value={group.status}
      items={STATUS_ITEMS}
      onChange={value => onChange({ ...group, status: value })}
      label='Filter by status'
      className={cn(groupSelectClassName, group.status !== ALL && 'text-primary font-medium')}
    />
    {canRemove && (
      <Button
        variant='ghost'
        size='icon'
        className='m-1 size-6 max-sm:self-end sm:m-0 sm:mr-1'
        onClick={onRemove}
        aria-label='Remove filter group'
      >
        <IconPlaceholder
          lucide='XIcon'
          tabler='IconX'
          hugeicons='Cancel01Icon'
          phosphor='XIcon'
          remixicon='RiCloseLine'
          className='size-3.5'
          aria-hidden='true'
        />
      </Button>
    )}
  </div>
)

type DateFilterProps = {
  applied: Condition[]
  onApply: (next: Condition[]) => void
}

const DateFilter = ({ applied, onApply }: DateFilterProps) => {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<Condition[]>([])
  const nextId = useRef(1)

  const blankCondition = () => createCondition(nextId.current++)

  const handleOpenChange = (next: boolean) => {
    if (next) {
      setDraft(
        applied.length ? applied : DEFAULT_CONDITION_FIELDS.map(field => createCondition(nextId.current++, field))
      )
    }

    setOpen(next)
  }

  const updateCondition = (id: number, patch: Partial<Condition>) =>
    setDraft(previous => previous.map(item => (item.id === id ? { ...item, ...patch } : item)))

  const removeCondition = (id: number) =>
    setDraft(previous => {
      const next = previous.filter(item => item.id !== id)

      return next.length ? next : [blankCondition()]
    })

  const clear = () => {
    onApply([])
    setOpen(false)
  }

  const apply = () => {
    onApply(draft.filter(item => item.value))
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger render={<Button variant='outline' />}>
        <IconPlaceholder
          lucide='FilterIcon'
          tabler='IconFilter'
          hugeicons='FilterIcon'
          phosphor='FunnelIcon'
          remixicon='RiFilter3Line'
          className='size-4'
          aria-hidden='true'
        />
        Filter
        {applied.length > 0 && (
          <span className='bg-primary text-primary-foreground ml-0.5 flex size-5 items-center justify-center rounded-full text-xs'>
            {applied.length}
          </span>
        )}
      </PopoverTrigger>
      <PopoverContent align='end' className='w-[min(34rem,calc(100vw-2rem))] gap-4 p-4'>
        <div className='flex flex-col gap-2'>
          {draft.map(condition => (
            <div key={condition.id} className='flex items-center gap-2'>
              <FilterSelect
                value={condition.field}
                items={CONDITION_FIELDS}
                onChange={value =>
                  updateCondition(condition.id, { field: value as ConditionField, operator: 'equals', value: '' })
                }
                label='Filter field'
                className='w-32 shrink-0'
              />
              <FilterSelect
                value={condition.operator}
                items={CONDITION_OPERATORS[condition.field]}
                onChange={value => updateCondition(condition.id, { operator: value })}
                label='Filter operator'
                className='w-28 shrink-0'
              />
              {condition.field === 'id' ? (
                <Input
                  value={condition.value}
                  onChange={event => updateCondition(condition.id, { value: event.target.value })}
                  placeholder='LV-1001'
                  aria-label='Filter value'
                  className='min-w-0 flex-1'
                />
              ) : (
                <DatePicker
                  value={condition.value}
                  onChange={value => updateCondition(condition.id, { value })}
                  label={`${condition.field === 'fromDate' ? 'From date' : 'End date'} filter`}
                  className='border-input h-9 min-w-0 flex-1'
                />
              )}
              <Button
                variant='ghost'
                size='icon-sm'
                onClick={() => removeCondition(condition.id)}
                aria-label='Remove condition'
              >
                <IconPlaceholder
                  lucide='XIcon'
                  tabler='IconX'
                  hugeicons='Cancel01Icon'
                  phosphor='XIcon'
                  remixicon='RiCloseLine'
                  className='size-4'
                  aria-hidden='true'
                />
              </Button>
            </div>
          ))}
        </div>
        <div className='flex items-center justify-between gap-2 border-t pt-3'>
          <Button variant='ghost' size='sm' onClick={() => setDraft(previous => [...previous, blankCondition()])}>
            <IconPlaceholder
              lucide='PlusIcon'
              tabler='IconPlus'
              hugeicons='PlusSignIcon'
              phosphor='PlusIcon'
              remixicon='RiAddLine'
              className='size-4'
              aria-hidden='true'
            />
            Add a filter
          </Button>
          <div className='flex items-center gap-2'>
            <Button variant='outline' size='sm' onClick={clear}>
              Clear filters
            </Button>
            <Button size='sm' onClick={apply}>
              Apply filters
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

const getPinningStyles = (column: Column<LeaveRequest, unknown>): CSSProperties => {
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
  column: Column<LeaveRequest, unknown>
  table: TanstackTable<LeaveRequest>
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
        {!isSorted && (
          <IconPlaceholder
            lucide='ChevronsUpDownIcon'
            tabler='IconSelector'
            hugeicons='UnfoldMoreIcon'
            phosphor='CaretUpDownIcon'
            remixicon='RiExpandUpDownLine'
            className='size-3.5 shrink-0 opacity-60'
          />
        )}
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
          <DropdownMenuItem disabled={!canMoveLeft} onClick={() => moveColumn(-1)}>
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
          <DropdownMenuItem disabled={!canMoveRight} onClick={() => moveColumn(1)}>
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
              hugeicons='Layout3ColumnIcon'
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
                  {COLUMN_LABELS[col.id] ?? col.id}
                </DropdownMenuCheckboxItem>
              ))}
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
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

const renderChip = (option: Option) => (
  <Badge className={cn('gap-1.5 font-normal', option.className)}>
    {option.icon ?? <span className='size-1.5 rounded-full bg-current' aria-hidden='true' />}
    {option.label}
  </Badge>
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
          <p
            role='alert'
            className='bg-popover text-destructive border-destructive/30 absolute top-full left-2 z-20 mt-1 rounded-md border px-2 py-1 text-xs whitespace-nowrap shadow-md'
          >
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

type EnumSelectProps<T extends string, O extends { label: string }> = {
  value: T
  label: string
  options: Record<T, O>
  onChange: (value: T) => void
  className: string
  renderOption?: (option: O) => ReactNode
}

const EnumSelect = <T extends string, O extends { label: string }>({
  value,
  label,
  options,
  onChange,
  className,
  renderOption = option => option.label
}: EnumSelectProps<T, O>) => (
  <Select value={value} onValueChange={(next: string | null) => next && onChange(next as T)}>
    <SelectTrigger
      className={cn(ghostSelectTriggerClassName, hideDefaultTriggerIcon, cellFocusClassName, className)}
      aria-label={label}
    >
      <SelectValue>{renderOption(options[value])}</SelectValue>
      <TriggerIcon />
    </SelectTrigger>
    <SelectContent align='start' alignItemWithTrigger={false}>
      <SelectGroup>
        {(Object.keys(options) as T[]).map(option => (
          <SelectItem key={option} value={option}>
            {renderOption(options[option])}
          </SelectItem>
        ))}
      </SelectGroup>
    </SelectContent>
  </Select>
)

const validateEmployeeName = (raw: string) => {
  if (!raw.trim()) return 'Employee name is required'
  if (raw.trim().length > 60) return 'Keep it under 60 characters'

  return undefined
}

type RowActionsProps = {
  item: LeaveRequest
  onApprove: () => void
  onReject: () => void
  onDuplicate: () => void
  onDelete: () => void
}

const RowActions = ({ item, onApprove, onReject, onDuplicate, onDelete }: RowActionsProps) => {
  const isPending = item.status === 'pending'

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button size='icon' variant='ghost' aria-label={`Actions for ${item.employeeName || item.id}`} />}
      >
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
      <DropdownMenuContent align='end' className='w-40'>
        <DropdownMenuGroup>
          <DropdownMenuItem disabled={!isPending} onClick={onApprove}>
            <IconPlaceholder
              lucide='CircleCheckIcon'
              tabler='IconCircleCheck'
              hugeicons='CheckmarkCircle02Icon'
              phosphor='CheckCircleIcon'
              remixicon='RiCheckboxCircleLine'
              className='size-4'
              aria-hidden='true'
            />
            <span>Approve</span>
          </DropdownMenuItem>
          <DropdownMenuItem disabled={!isPending} onClick={onReject}>
            <IconPlaceholder
              lucide='CircleXIcon'
              tabler='IconCircleX'
              hugeicons='CancelCircleIcon'
              phosphor='XCircleIcon'
              remixicon='RiCloseCircleLine'
              className='size-4'
              aria-hidden='true'
            />
            <span>Reject</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onDuplicate}>
            <IconPlaceholder
              lucide='CopyIcon'
              tabler='IconCopy'
              hugeicons='Copy01Icon'
              phosphor='CopyIcon'
              remixicon='RiFileCopyLine'
              className='size-4'
              aria-hidden='true'
            />
            <span>Duplicate</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem variant='destructive' onClick={onDelete}>
            <IconPlaceholder
              lucide='Trash2Icon'
              tabler='IconTrash'
              hugeicons='Delete02Icon'
              phosphor='TrashIcon'
              remixicon='RiDeleteBinLine'
              className='size-4'
              aria-hidden='true'
            />
            <span>Delete</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const LeaveDatatable = ({ data }: { data: LeaveRequest[] }) => {
  const [rows, setRows] = useState(data)
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnOrder, setColumnOrder] = useState<ColumnOrderState>([])
  const [columnPinning, setColumnPinning] = useState<ColumnPinningState>({})
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const [activeCellId, setActiveCellId] = useState<string | null>(null)
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 })

  const nextGroupId = useRef(2)
  const [groups, setGroups] = useState<FilterGroup[]>(() => [createGroup(1)])
  const [conditions, setConditions] = useState<Condition[]>([])

  const resetPage = () => setPagination(previous => ({ ...previous, pageIndex: 0 }))

  const updateGroup = (next: FilterGroup) => {
    setGroups(previous => previous.map(group => (group.id === next.id ? next : group)))
    resetPage()
  }

  const addGroup = () => setGroups(previous => [...previous, createGroup(nextGroupId.current++)])

  const removeGroup = (id: number) => {
    setGroups(previous => previous.filter(group => group.id !== id))
    resetPage()
  }

  const applyConditions = (next: Condition[]) => {
    setConditions(next)
    resetPage()
  }

  const hasActiveFilters = conditions.length > 0 || groups.length > 1 || groups.some(isGroupActive)

  const clearAllFilters = () => {
    setGroups([createGroup(nextGroupId.current++)])
    setConditions([])
    resetPage()
  }

  const filteredData = useMemo(() => {
    const activeGroups = groups.filter(isGroupActive)

    return rows.filter(
      item =>
        (activeGroups.length === 0 || activeGroups.some(group => matchesGroup(item, group))) &&
        matchesConditions(item, conditions)
    )
  }, [rows, groups, conditions])

  const stats = useMemo(() => {
    const now = new Date()
    const monthStart = toIsoDate(new Date(now.getFullYear(), now.getMonth(), 1))
    const requests = rows.filter(item => !item.isDraft)

    const build = (status?: LeaveStatus) => {
      const matching = requests.filter(item => !status || item.status === status)

      return { current: matching.length, previous: matching.filter(item => item.fromDate < monthStart).length }
    }

    return {
      total: build(),
      pending: build('pending'),
      approved: build('approved'),
      rejected: build('rejected')
    }
  }, [rows])

  const columns = useMemo<ColumnDef<LeaveRequest>[]>(() => {
    const updateRequest = (id: string, patch: Partial<LeaveRequest>) =>
      setRows(previous => previous.map(item => (item.id === id ? { ...item, ...patch } : item)))

    const deleteRequest = (id: string) => setRows(previous => previous.filter(item => item.id !== id))

    const duplicateRequest = (id: string) =>
      setRows(previous => {
        const index = previous.findIndex(item => item.id === id)

        if (index === -1) return previous

        const copy: LeaveRequest = {
          ...previous[index],
          id: `LV-${getNextLeaveNumber(previous)}`,
          status: 'pending'
        }

        return [...previous.slice(0, index + 1), copy, ...previous.slice(index + 1)]
      })

    const columnHeader =
      (title: string, icon: ReactElement<{ className?: string }>) =>
      ({ column, table }: { column: Column<LeaveRequest, unknown>; table: TanstackTable<LeaveRequest> }) => (
        <ColumnHeaderMenu
          column={column}
          table={table}
          title={title}
          movableColumnIds={MOVABLE_COLUMN_IDS}
          icon={icon}
        />
      )

    return [
      {
        id: 'select',
        header: ({ table }) => (
          <Checkbox
            checked={table.getIsAllPageRowsSelected()}
            indeterminate={table.getIsSomePageRowsSelected()}
            onCheckedChange={value => table.toggleAllPageRowsSelected(!!value)}
            aria-label='Select all rows on this page'
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            disabled={!row.getCanSelect()}
            onCheckedChange={value => row.toggleSelected(!!value)}
            aria-label={`Select ${row.original.id}`}
          />
        ),
        size: 48,
        enableSorting: false,
        enableHiding: false
      },
      {
        accessorKey: 'id',
        header: columnHeader(
          'ID',
          <IconPlaceholder
            lucide='HashIcon'
            tabler='IconHash'
            hugeicons='HashtagIcon'
            phosphor='HashIcon'
            remixicon='RiHashtag'
          />
        ),
        cell: ({ row }) => (
          <span className='text-muted-foreground block truncate text-sm tabular-nums'>{row.original.id}</span>
        ),
        size: 110
      },
      {
        accessorKey: 'employeeName',
        header: columnHeader(
          'Employee Name',
          <IconPlaceholder
            lucide='UserIcon'
            tabler='IconUser'
            hugeicons='UserIcon'
            phosphor='UserIcon'
            remixicon='RiUserLine'
          />
        ),
        cell: ({ row }) => (
          <EditableCell
            autoEdit={row.original.isDraft}
            placeholder='Employee name'
            label={`${row.original.id} employee name`}
            value={row.original.employeeName}
            validate={validateEmployeeName}
            onCommit={value => updateRequest(row.original.id, { employeeName: value, isDraft: false })}
            onCancel={row.original.isDraft ? () => deleteRequest(row.original.id) : undefined}
            className='font-medium'
          />
        ),
        size: 230
      },
      {
        accessorKey: 'leaveType',
        header: columnHeader(
          'Leave Type',
          <IconPlaceholder
            lucide='TagIcon'
            tabler='IconTag'
            hugeicons='Tag01Icon'
            phosphor='TagIcon'
            remixicon='RiPriceTag3Line'
          />
        ),
        cell: ({ row }) => (
          <EnumSelect
            value={row.original.leaveType}
            label={`${row.original.id} leave type`}
            options={LEAVE_TYPES}
            onChange={value => updateRequest(row.original.id, { leaveType: value })}
            className='w-44'
          />
        ),
        size: 200
      },
      {
        accessorKey: 'fromDate',
        header: columnHeader(
          'From Date',
          <IconPlaceholder
            lucide='CalendarIcon'
            tabler='IconCalendar'
            hugeicons='Calendar04Icon'
            phosphor='CalendarBlankIcon'
            remixicon='RiCalendarLine'
          />
        ),
        cell: ({ row }) => (
          <DatePicker
            value={row.original.fromDate}
            label={`${row.original.id} from date`}
            isDisabled={date => date > parseIsoDate(row.original.toDate)}
            onChange={value => updateRequest(row.original.id, { fromDate: value })}
          />
        ),
        size: 170
      },
      {
        accessorKey: 'toDate',
        header: columnHeader(
          'To Date',
          <IconPlaceholder
            lucide='CalendarCheckIcon'
            tabler='IconCalendarCheck'
            hugeicons='Appointment02Icon'
            phosphor='CalendarCheckIcon'
            remixicon='RiCalendarCheckLine'
          />
        ),
        cell: ({ row }) => (
          <DatePicker
            value={row.original.toDate}
            label={`${row.original.id} to date`}
            isDisabled={date => date < parseIsoDate(row.original.fromDate)}
            onChange={value => updateRequest(row.original.id, { toDate: value })}
          />
        ),
        size: 170
      },
      {
        id: 'totalLeave',
        accessorFn: row => getTotalDays(row),
        header: columnHeader(
          'Total Leave',
          <IconPlaceholder
            lucide='TimerIcon'
            tabler='IconStopwatch'
            hugeicons='StopWatchIcon'
            phosphor='TimerIcon'
            remixicon='RiTimerLine'
          />
        ),
        cell: ({ row }) => {
          const days = getTotalDays(row.original)

          return (
            <span className='text-muted-foreground block truncate text-sm tabular-nums'>
              {days} {days === 1 ? 'day' : 'days'}
            </span>
          )
        },
        size: 130
      },
      {
        accessorKey: 'status',
        header: columnHeader(
          'Status',
          <IconPlaceholder
            lucide='CircleDotIcon'
            tabler='IconCircleDot'
            hugeicons='CircleIcon'
            phosphor='CircleIcon'
            remixicon='RiRecordCircleLine'
          />
        ),
        cell: ({ row }) => (
          <EnumSelect
            value={row.original.status}
            label={`${row.original.id} status`}
            options={LEAVE_STATUSES}
            renderOption={renderChip}
            onChange={value => updateRequest(row.original.id, { status: value })}
            className='w-36'
          />
        ),
        size: 160
      },
      {
        id: 'actions',
        header: () => <span className='block text-center'>Actions</span>,
        cell: ({ row }) => (
          <div className='flex justify-center'>
            <RowActions
              item={row.original}
              onApprove={() => updateRequest(row.original.id, { status: 'approved' })}
              onReject={() => updateRequest(row.original.id, { status: 'rejected' })}
              onDuplicate={() => duplicateRequest(row.original.id)}
              onDelete={() => deleteRequest(row.original.id)}
            />
          </div>
        ),
        size: 90,
        enableHiding: false
      }
    ]
  }, [])

  const handlePinningChange: OnChangeFn<ColumnPinningState> = updater =>
    setColumnPinning(previous => {
      const next = typeof updater === 'function' ? updater(previous) : updater
      const left = (next.left ?? []).filter(id => id !== 'select')

      return { ...next, left: left.length ? ['select', ...left] : [] }
    })

  const table = useReactTable({
    data: filteredData,
    columns,
    getRowId: row => row.id,
    enableColumnPinning: true,
    enableRowSelection: row => !row.original.isDraft,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    onColumnOrderChange: setColumnOrder,
    onColumnPinningChange: handlePinningChange,
    onRowSelectionChange: setRowSelection,
    autoResetPageIndex: false,
    state: {
      sorting,
      columnOrder,
      columnPinning,
      rowSelection,
      pagination
    }
  })

  const selectedIds = table.getSelectedRowModel().rows.map(row => row.original.id)

  const applyToSelected = (status: LeaveStatus) => {
    setRows(previous => previous.map(item => (selectedIds.includes(item.id) ? { ...item, status } : item)))
    table.resetRowSelection()
  }

  const addRequest = () => {
    if (rows.some(item => item.isDraft)) return

    const today = toIsoDate(new Date())

    setRows(previous => [
      {
        id: `LV-${getNextLeaveNumber(previous)}`,
        employeeName: '',
        leaveType: 'casual',
        fromDate: today,
        toDate: today,
        status: 'pending',
        isDraft: true
      },
      ...previous
    ])
    clearAllFilters()
    setSorting([])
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

  useEffect(() => {
    if (pageCount > 0 && pageIndex >= pageCount) table.setPageIndex(pageCount - 1)
  }, [pageCount, pageIndex, table])

  return (
    <div className='w-full'>
      <div className='flex items-center justify-between gap-3 border-b p-4'>
        <div className='flex flex-col gap-0.5'>
          <span className='text-sm font-medium'>Leave Requests</span>
          <span className='text-muted-foreground text-xs'>
            Employee leave records · {filteredRows.length} of {rows.length} requests
          </span>
        </div>
        <Button onClick={addRequest}>
          <IconPlaceholder
            lucide='PlusIcon'
            tabler='IconPlus'
            hugeicons='PlusSignIcon'
            phosphor='PlusIcon'
            remixicon='RiAddLine'
            className='size-4'
            aria-hidden='true'
          />
          New request
        </Button>
      </div>
      <div className='grid grid-cols-1 gap-4 border-b p-4 sm:grid-cols-2 lg:grid-cols-4'>
        <StatCard label='Total requests' {...stats.total} />
        <StatCard label='Pending review' {...stats.pending} />
        <StatCard label='Approved' {...stats.approved} />
        <StatCard label='Rejected' {...stats.rejected} />
      </div>
      <div className='flex flex-wrap items-start justify-between gap-3 border-b p-4'>
        <div className='flex flex-wrap items-center gap-2 max-sm:w-full'>
          {groups.map((group, index) => (
            <div key={group.id} className='flex flex-wrap items-center gap-2 max-sm:w-full'>
              {index > 0 && <span className='text-muted-foreground text-xs font-medium uppercase'>or</span>}
              <FilterGroupRow
                group={group}
                canRemove={groups.length > 1}
                onChange={updateGroup}
                onRemove={() => removeGroup(group.id)}
              />
            </div>
          ))}
          <Button variant='outline' size='icon' onClick={addGroup} aria-label='Add filter group'>
            <IconPlaceholder
              lucide='PlusIcon'
              tabler='IconPlus'
              hugeicons='PlusSignIcon'
              phosphor='PlusIcon'
              remixicon='RiAddLine'
              className='size-4'
              aria-hidden='true'
            />
          </Button>
          {hasActiveFilters && (
            <Button variant='ghost' size='sm' onClick={clearAllFilters}>
              Clear all
            </Button>
          )}
        </div>
        <DateFilter applied={conditions} onApply={applyConditions} />
      </div>
      <div
        className='border-b'
        onPointerDown={event => !(event.target as HTMLElement).closest('td') && setActiveCellId(null)}
      >
        <Table className='min-w-[1000px]'>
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
                <TableRow
                  key={row.id}
                  className={cn(row.original.isDraft && 'bg-muted/30', row.getIsSelected() && 'bg-muted/50')}
                >
                  {row.getVisibleCells().map(cell => (
                    <TableCell
                      key={cell.id}
                      style={{ width: `${cell.column.getSize()}px`, ...getPinningStyles(cell.column) }}
                      onPointerDown={() => setActiveCellId(cell.id)}
                      className={cn(
                        'before:border-foreground relative before:pointer-events-none before:absolute before:inset-0 before:z-10 first:pl-4',
                        activeCellId === cell.id && !NON_ACTIVE_COLUMN_IDS.includes(cell.column.id) && 'before:border',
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

      {selectedIds.length > 0 && (
        <div className='sticky bottom-6 z-20 flex h-0 justify-center'>
          <div
            role='toolbar'
            aria-label='Bulk actions'
            className='bg-foreground text-background absolute bottom-0 flex w-max max-w-[calc(100%-2rem)] items-center gap-2 rounded-lg p-1.5 pl-3 shadow-lg'
          >
            <span className='text-sm font-medium whitespace-nowrap'>{selectedIds.length} selected</span>
            <div className='bg-background/25 h-4 w-px' />
            <Button
              size='sm'
              variant='secondary'
              className='max-sm:w-8 max-sm:px-0'
              onClick={() => applyToSelected('approved')}
              aria-label='Approve all'
            >
              <IconPlaceholder
                lucide='CircleCheckIcon'
                tabler='IconCircleCheck'
                hugeicons='CheckmarkCircle02Icon'
                phosphor='CheckCircleIcon'
                remixicon='RiCheckboxCircleLine'
                className='size-4 sm:hidden'
                aria-hidden='true'
              />
              <span className='max-sm:hidden'>Approve all</span>
            </Button>
            <Button
              size='sm'
              variant='ghost'
              className='hover:bg-background/15 hover:text-background max-sm:w-8 max-sm:px-0'
              onClick={() => applyToSelected('rejected')}
              aria-label='Reject all'
            >
              <IconPlaceholder
                lucide='CircleXIcon'
                tabler='IconCircleX'
                hugeicons='CancelCircleIcon'
                phosphor='XCircleIcon'
                remixicon='RiCloseCircleLine'
                className='size-4 sm:hidden'
                aria-hidden='true'
              />
              <span className='max-sm:hidden'>Reject all</span>
            </Button>
            <Button
              size='icon-sm'
              variant='ghost'
              className='hover:bg-background/15 hover:text-background'
              onClick={() => table.resetRowSelection()}
              aria-label='Clear selection'
            >
              <IconPlaceholder
                lucide='XIcon'
                tabler='IconX'
                hugeicons='Cancel01Icon'
                phosphor='XIcon'
                remixicon='RiCloseLine'
                className='size-4'
                aria-hidden='true'
              />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

export default LeaveDatatable
