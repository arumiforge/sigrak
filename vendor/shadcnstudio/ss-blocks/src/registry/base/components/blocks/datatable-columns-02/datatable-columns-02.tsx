'use client'

import type { CSSProperties, ReactElement } from 'react'
import { cloneElement, useMemo, useRef, useState } from 'react'

import type {
  Column,
  ColumnDef,
  ColumnFiltersState,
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

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '@/components/ui/table'

import { usePagination } from '@/hooks/use-pagination'

import { cn } from '@/lib/utils'

export type ProjectCategory = 'Web' | 'Mobile' | 'Design' | 'Marketing' | 'Infrastructure'
export type ProjectStatus = 'planning' | 'in-progress' | 'on-hold' | 'completed' | 'cancelled'
export type TaskStage = 'todo' | 'in-progress' | 'review' | 'done'

export type Task = {
  id: string
  name: string
  stage: TaskStage
}

export type Member = {
  name: string
  avatar?: string
}

export type Item = {
  id: string
  name: string
  code: string
  category: ProjectCategory
  lead?: Member
  tasks: Task[]
  manager?: Member
  status: ProjectStatus
  budget: number
  deadline?: string
}

const CATEGORY_LIST: ProjectCategory[] = ['Web', 'Mobile', 'Design', 'Marketing', 'Infrastructure']

const STATUS_LABELS: Record<ProjectStatus, string> = {
  planning: 'Planning',
  'in-progress': 'In progress',
  'on-hold': 'On hold',
  completed: 'Completed',
  cancelled: 'Cancelled'
}

const STATUS_STYLES: Record<ProjectStatus, string> = {
  planning: 'text-muted-foreground',
  'in-progress': 'bg-blue-600/10 text-blue-600 dark:bg-blue-400/10 dark:text-blue-400',
  'on-hold': 'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400',
  completed: 'bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400',
  cancelled: 'bg-destructive/10 text-destructive'
}

const TASK_STAGE_LABELS: Record<TaskStage, string> = {
  todo: 'To do',
  'in-progress': 'In progress',
  review: 'Review',
  done: 'Done'
}

const TASK_STAGE_STYLES: Record<TaskStage, string> = {
  todo: 'text-blue-600 dark:text-blue-400',
  'in-progress': 'text-violet-600 dark:text-violet-400',
  review: 'text-indigo-600 dark:text-indigo-400',
  done: 'text-emerald-600 dark:text-emerald-400'
}

const PAGE_SIZE_ITEMS = [
  { label: '7', value: '7' },
  { label: '10', value: '10' },
  { label: '15', value: '15' },
  { label: '25', value: '25' }
]

const STATUS_FILTER_ITEMS = [
  { label: 'All statuses', value: 'all' },
  { label: 'Planning', value: 'planning' },
  { label: 'In progress', value: 'in-progress' },
  { label: 'On hold', value: 'on-hold' },
  { label: 'Completed', value: 'completed' },
  { label: 'Cancelled', value: 'cancelled' }
]

const CATEGORY_FILTER_ITEMS = [
  { label: 'All categories', value: 'all' },
  ...CATEGORY_LIST.map(category => ({ label: category, value: category }))
]

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0
})

const dateFormatter = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

const formatDate = (value: string) => dateFormatter.format(new Date(value))

const COLUMN_PRESETS: Record<string, VisibilityState> = {
  compact: { lead: false, tasks: false, deadline: false },
  full: {},
  timeline: { budget: false, category: false }
}

const COLUMN_PRESET_ITEMS = [
  { label: 'Compact', value: 'compact' },
  { label: 'Full', value: 'full' },
  { label: 'Timeline view', value: 'timeline' }
]

const MOVABLE_COLUMN_IDS = ['project', 'category', 'lead', 'tasks', 'manager', 'status', 'budget', 'deadline']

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
            className='w-full min-w-0 justify-start gap-1.5 bg-transparent px-0! font-medium hover:bg-transparent focus-visible:border-transparent focus-visible:ring-0 focus-visible:ring-offset-0 aria-expanded:bg-transparent dark:hover:bg-transparent'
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
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const ProjectsDatatable = ({ data }: { data: Item[] }) => {
  const searchRef = useRef<HTMLInputElement>(null)

  const [rows, setRows] = useState(data)
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [columnOrder, setColumnOrder] = useState<ColumnOrderState>([])
  const [columnPinning, setColumnPinning] = useState<ColumnPinningState>({})
  const [sorting, setSorting] = useState<SortingState>([])
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 7 })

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

  const columns = useMemo<ColumnDef<Item>[]>(
    () => [
      {
        id: 'select',
        enableHiding: false,
        enableSorting: false,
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
        size: 40
      },
      {
        id: 'project',
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Project'
            movableColumnIds={MOVABLE_COLUMN_IDS}
            icon={
              <IconPlaceholder
                lucide='FileTextIcon'
                tabler='IconFileText'
                hugeicons='File02Icon'
                phosphor='FileTextIcon'
                remixicon='RiFileTextLine'
              />
            }
          />
        ),
        accessorKey: 'name',
        enableHiding: false,
        filterFn: (row, _columnId, filterValue) =>
          row.original.name.toLowerCase().includes(String(filterValue).toLowerCase()),
        cell: ({ row }) => (
          <div className='flex min-w-0 flex-col'>
            <span className='truncate font-medium'>{row.original.name}</span>
            <span className='text-muted-foreground truncate text-xs'>{row.original.code}</span>
          </div>
        ),
        size: 200
      },
      {
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Category'
            movableColumnIds={MOVABLE_COLUMN_IDS}
            icon={
              <IconPlaceholder
                lucide='LayoutGridIcon'
                tabler='IconLayoutGrid'
                hugeicons='GridViewIcon'
                phosphor='GridFourIcon'
                remixicon='RiLayoutGridLine'
              />
            }
          />
        ),
        accessorKey: 'category',
        filterFn: 'equalsString',
        cell: ({ row }) => <span className='text-muted-foreground'>{row.original.category}</span>,
        size: 130
      },
      {
        id: 'lead',
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Lead'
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
        accessorFn: row => row.lead?.name ?? '',
        enableSorting: false,
        cell: ({ row }) => {
          const lead = row.original.lead

          if (!lead) return <div className='text-muted-foreground flex items-center justify-center'>-</div>

          return (
            <div className='flex min-w-0 items-center gap-2'>
              <Avatar className='size-5 shrink-0'>
                <AvatarImage src={lead.avatar} alt={lead.name} />
                <AvatarFallback className='text-[10px]'>{lead.name.slice(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
              <span className='truncate'>{lead.name}</span>
            </div>
          )
        },
        size: 170
      },
      {
        id: 'tasks',
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Tasks'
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
        enableSorting: false,
        cell: ({ row }) => {
          const tasks = row.original.tasks

          if (tasks.length === 0) return <div className='text-muted-foreground flex items-center justify-center'>-</div>

          const [next] = tasks

          return (
            <Badge variant='outline' className={cn('bg-card font-normal', TASK_STAGE_STYLES[next.stage])}>
              {TASK_STAGE_LABELS[next.stage]}
            </Badge>
          )
        },
        size: 130
      },
      {
        id: 'manager',
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Manager'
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
        accessorFn: row => row.manager?.name ?? '',
        enableSorting: false,
        cell: ({ row }) => {
          const manager = row.original.manager

          if (!manager) return <div className='text-muted-foreground flex items-center justify-center'>-</div>

          return (
            <div className='flex min-w-0 items-center gap-2'>
              <Avatar className='size-6 shrink-0'>
                <AvatarImage src={manager.avatar} alt={manager.name} />
                <AvatarFallback className='text-[10px]'>{manager.name.slice(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
              <span className='truncate'>{manager.name}</span>
            </div>
          )
        },
        size: 170
      },
      {
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Status'
            movableColumnIds={MOVABLE_COLUMN_IDS}
            icon={
              <IconPlaceholder
                lucide='CircleDotIcon'
                tabler='IconCircleDot'
                hugeicons='CircleIcon'
                phosphor='CircleIcon'
                remixicon='RiRecordCircleLine'
              />
            }
          />
        ),
        accessorKey: 'status',
        filterFn: 'equalsString',
        cell: ({ row }) => (
          <Badge
            variant={row.original.status === 'planning' ? 'outline' : 'secondary'}
            className={cn('bg-card font-normal', STATUS_STYLES[row.original.status])}
          >
            {STATUS_LABELS[row.original.status]}
          </Badge>
        ),
        size: 120
      },
      {
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Budget'
            movableColumnIds={MOVABLE_COLUMN_IDS}
            icon={
              <IconPlaceholder
                lucide='WalletIcon'
                tabler='IconWallet'
                hugeicons='WalletIcon'
                phosphor='WalletIcon'
                remixicon='RiWalletLine'
              />
            }
          />
        ),
        accessorKey: 'budget',
        cell: ({ row }) => <span className='tabular-nums'>{currencyFormatter.format(row.original.budget)}</span>,
        size: 110
      },
      {
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Deadline'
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
        accessorKey: 'deadline',
        cell: ({ row }) => {
          const deadline = row.original.deadline

          if (!deadline) return <div className='text-muted-foreground flex items-center justify-center'>-</div>

          return <span className='text-muted-foreground'>{formatDate(deadline)}</span>
        },
        size: 140
      },
      {
        id: 'actions',
        enableHiding: false,
        enableSorting: false,
        header: () => <div className='text-right'>Actions</div>,
        cell: ({ row }) => (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant='secondary'
                  size='icon'
                  className='hover:bg-primary/10 bg-transparent'
                  aria-label='Project actions'
                />
              }
            >
              <IconPlaceholder
                lucide='EllipsisVerticalIcon'
                tabler='IconDotsVertical'
                hugeicons='EllipsisVertical'
                phosphor='DotsThreeVerticalIcon'
                remixicon='RiMore2Line'
                className='size-4.5'
                aria-hidden='true'
              />
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end' className='w-40'>
              <DropdownMenuGroup>
                <DropdownMenuItem>
                  <span>View project</span>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <span>Edit project</span>
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem
                  variant='destructive'
                  onClick={() => setRows(prev => prev.filter(item => item.id !== row.original.id))}
                >
                  <span>Delete project</span>
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
        size: 90
      }
    ],
    []
  )

  const table = useReactTable({
    data: rows,
    columns,
    getRowId: row => row.id,
    enableRowSelection: true,
    enableColumnPinning: true,
    state: { rowSelection, columnFilters, columnVisibility, columnOrder, columnPinning, sorting, pagination },
    onRowSelectionChange: setRowSelection,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnOrderChange: setColumnOrder,
    onColumnPinningChange: handleColumnPinningChange,
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel()
  })

  const projectColumn = table.getColumn('project')
  const categoryFilter = (table.getColumn('category')?.getFilterValue() as string) ?? 'all'
  const statusFilter = (table.getColumn('status')?.getFilterValue() as string) ?? 'all'

  const filteredRows = table.getFilteredRowModel().rows
  const totalBudget = filteredRows.reduce((sum, row) => sum + row.original.budget, 0)

  const toggleableColumns = table.getAllLeafColumns().filter(column => column.getCanHide())
  const visibleToggleableColumns = toggleableColumns.filter(column => column.getIsVisible())

  const { pages, showLeftEllipsis, showRightEllipsis } = usePagination({
    currentPage: table.getState().pagination.pageIndex + 1,
    totalPages: table.getPageCount(),
    paginationItemsToDisplay: 5
  })

  return (
    <div className='w-full'>
      <div className='border-b'>
        <div className='flex flex-wrap items-center justify-between gap-3 p-4'>
          <InputGroup className='w-full max-w-64'>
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
              ref={searchRef}
              value={(projectColumn?.getFilterValue() as string) ?? ''}
              onChange={e => projectColumn?.setFilterValue(e.target.value)}
              placeholder='Search projects...'
            />
          </InputGroup>

          <div className='flex flex-wrap items-center gap-2'>
            <Select
              items={CATEGORY_FILTER_ITEMS}
              value={categoryFilter}
              onValueChange={(value: string | null) =>
                table.getColumn('category')?.setFilterValue(value === 'all' || value === null ? undefined : value)
              }
            >
              <SelectTrigger className='w-40'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                <SelectGroup>
                  {CATEGORY_FILTER_ITEMS.map(item => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>

            <Select
              items={STATUS_FILTER_ITEMS}
              value={statusFilter}
              onValueChange={(value: string | null) =>
                table.getColumn('status')?.setFilterValue(value === 'all' || value === null ? undefined : value)
              }
            >
              <SelectTrigger className='w-36'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                <SelectGroup>
                  {STATUS_FILTER_ITEMS.map(item => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>

            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant='outline' size='icon' aria-label='Toggle columns' />}>
                <IconPlaceholder
                  lucide='LayoutGridIcon'
                  tabler='IconLayoutGrid'
                  hugeicons='GridViewIcon'
                  phosphor='GridFourIcon'
                  remixicon='RiLayoutGridLine'
                  className='size-4'
                />
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end' className='w-52'>
                <DropdownMenuGroup>
                  <DropdownMenuLabel className='flex items-center justify-between'>
                    <span>Toggle columns</span>
                    <span className='text-muted-foreground text-xs font-normal tabular-nums'>
                      {visibleToggleableColumns.length}/{toggleableColumns.length}
                    </span>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {toggleableColumns.map(column => {
                    const sorted = column.getIsSorted()

                    return (
                      <DropdownMenuCheckboxItem
                        key={column.id}
                        checked={column.getIsVisible()}
                        onCheckedChange={value => column.toggleVisibility(!!value)}
                        className='justify-between'
                      >
                        <span>{typeof column.columnDef.header === 'string' ? column.columnDef.header : column.id}</span>
                        {sorted === 'asc' && (
                          <IconPlaceholder
                            lucide='ChevronUpIcon'
                            tabler='IconChevronUp'
                            hugeicons='ArrowUp01Icon'
                            phosphor='CaretUpIcon'
                            remixicon='RiArrowUpSLine'
                            className='size-3.5 shrink-0 opacity-60'
                            aria-hidden='true'
                          />
                        )}
                        {sorted === 'desc' && (
                          <IconPlaceholder
                            lucide='ChevronDownIcon'
                            tabler='IconChevronDown'
                            hugeicons='ArrowDown01Icon'
                            phosphor='CaretDownIcon'
                            remixicon='RiArrowDownSLine'
                            className='size-3.5 shrink-0 opacity-60'
                            aria-hidden='true'
                          />
                        )}
                      </DropdownMenuCheckboxItem>
                    )
                  })}
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Presets</DropdownMenuLabel>
                  <div className='flex flex-wrap gap-1.5 px-2 pb-2'>
                    {COLUMN_PRESET_ITEMS.map(item => (
                      <Button
                        key={item.value}
                        variant='outline'
                        size='sm'
                        className='h-7 px-2 text-xs'
                        onClick={() => table.setColumnVisibility(COLUMN_PRESETS[item.value])}
                      >
                        {item.label}
                      </Button>
                    ))}
                  </div>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div className='max-h-[560px] overflow-y-auto'>
          <Table className='max-lg:min-w-[1100px]'>
            <TableHeader className='sticky top-0 z-10'>
              {table.getHeaderGroups().map(headerGroup => (
                <TableRow key={headerGroup.id} className='border-t hover:bg-transparent'>
                  {headerGroup.headers.map(header => (
                    <TableHead
                      key={header.id}
                      style={{ width: `${header.getSize()}px`, ...getPinningStyles(header.column, table) }}
                      className='bg-background text-muted-foreground h-10 first:px-4! last:pr-4'
                    >
                      {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows.length ? (
                table.getRowModel().rows.map(row => (
                  <TableRow key={row.id} data-state={row.getIsSelected() && 'selected'}>
                    {row.getVisibleCells().map(cell => (
                      <TableCell
                        key={cell.id}
                        style={{ width: `${cell.column.getSize()}px`, ...getPinningStyles(cell.column, table) }}
                        className={cn('h-14 first:px-4! last:pr-4', cell.column.getIsPinned() && 'bg-background')}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow className='hover:bg-transparent'>
                  <TableCell colSpan={table.getVisibleLeafColumns().length} className='h-24 text-center'>
                    No projects found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
            {filteredRows.length > 0 && (
              <TableFooter className='sticky bottom-0'>
                <TableRow className='hover:bg-transparent'>
                  {table.getVisibleLeafColumns().map(column => (
                    <TableCell key={column.id} className='px-3 py-2.5 first:px-4! last:pr-4'>
                      {column.id === 'project' && (
                        <span className='text-muted-foreground text-xs font-normal'>
                          {filteredRows.length} projects
                        </span>
                      )}
                      {column.id === 'budget' && (
                        <span className='block tabular-nums'>{currencyFormatter.format(totalBudget)}</span>
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              </TableFooter>
            )}
          </Table>
        </div>
      </div>

      <div className='flex items-center justify-between gap-3 px-4 py-4 max-sm:flex-col'>
        <p className='text-muted-foreground text-sm'>
          {table.getFilteredSelectedRowModel().rows.length} of {filteredRows.length} row(s) selected.
        </p>

        <div className='flex items-center gap-6 max-sm:flex-col'>
          <div className='flex items-center gap-2'>
            <span className='text-muted-foreground text-sm whitespace-nowrap'>Rows per page</span>
            <Select
              items={PAGE_SIZE_ITEMS}
              value={`${table.getState().pagination.pageSize}`}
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

export default ProjectsDatatable
