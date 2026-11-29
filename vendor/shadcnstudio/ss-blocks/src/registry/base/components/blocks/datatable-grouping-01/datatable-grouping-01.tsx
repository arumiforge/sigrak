'use client'

import type { ReactElement } from 'react'
import { cloneElement, Fragment, useMemo, useRef, useState } from 'react'

import type {
  Column,
  ColumnDef,
  ColumnFiltersState,
  ColumnOrderState,
  PaginationState,
  RowSelectionState,
  SortingState,
  Table as TanstackTable,
  VisibilityState
} from '@tanstack/react-table'
import {
  flexRender,
  getCoreRowModel,
  getExpandedRowModel,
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
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

import { usePagination } from '@/hooks/use-pagination'

import { cn } from '@/lib/utils'

export type LaunchStatus = 'on-track' | 'at-risk' | 'delayed' | 'launched'
export type TaskStatus = 'blocked' | 'in-progress' | 'pending' | 'complete'
export type GroupBy = 'none' | 'market' | 'status'

export type LaunchTask = {
  id: string
  assignee: string
  assigneeAvatar?: string
  assigneeFallback: string
  task: string
  dueDate: string
  status: TaskStatus
  effort: number
}

export type Item = {
  id: string
  name: string
  lead: string
  leadAvatar?: string
  leadFallback: string
  leadEmail: string
  market: string
  launchDate: string
  status: LaunchStatus
  tasks: LaunchTask[]
}

const ALL = 'all'

const LAUNCH_STATUS_LABELS: Record<LaunchStatus, string> = {
  'on-track': 'On Track',
  'at-risk': 'At Risk',
  delayed: 'Delayed',
  launched: 'Launched'
}

const LAUNCH_STATUS_STYLES: Record<LaunchStatus, string> = {
  'on-track': 'bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400',
  'at-risk': 'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400',
  delayed: 'bg-red-600/10 text-red-600 dark:bg-red-400/10 dark:text-red-400',
  launched: 'bg-muted text-muted-foreground'
}

const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  blocked: 'Blocked',
  'in-progress': 'In Progress',
  pending: 'Pending',
  complete: 'Complete'
}

const TASK_STATUS_STYLES: Record<TaskStatus, string> = {
  blocked: 'bg-red-600/10 text-red-600 dark:bg-red-400/10 dark:text-red-400',
  'in-progress': 'bg-muted text-muted-foreground',
  pending: 'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400',
  complete: 'bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400'
}

const PAGE_SIZE_ITEMS = [
  { label: '7', value: '7' },
  { label: '10', value: '10' },
  { label: '20', value: '20' },
  { label: '50', value: '50' }
]

const GROUP_BY_ITEMS = [
  { label: 'No grouping', value: 'none' },
  { label: 'Market', value: 'market' },
  { label: 'Status', value: 'status' }
]

const STATUS_FILTER_ITEMS = [
  { label: 'All statuses', value: ALL },
  ...Object.entries(LAUNCH_STATUS_LABELS).map(([value, label]) => ({ label, value }))
]

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })

const getGroupKey = (item: Item, groupBy: GroupBy) => (groupBy === 'market' ? item.market : item.status)

const getGroupLabel = (key: string, groupBy: GroupBy) =>
  groupBy === 'status' ? LAUNCH_STATUS_LABELS[key as LaunchStatus] : key

const MOVABLE_COLUMN_IDS = ['name', 'lead', 'market', 'launchDate', 'status']

const COLUMN_LABELS: Record<string, string> = {
  name: 'Launch',
  lead: 'Lead',
  market: 'Market',
  launchDate: 'Launch Date',
  status: 'Status'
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

  const liveOrder = table.getState().columnOrder.length
    ? table.getState().columnOrder
    : table.getAllLeafColumns().map(c => c.id)

  const visibleIds = table.getVisibleLeafColumns().map(c => c.id)
  const movableOrder = liveOrder.filter(id => movableColumnIds.includes(id) && visibleIds.includes(id))

  const currentIndex = movableOrder.indexOf(column.id)
  const canMoveLeft = currentIndex > 0
  const canMoveRight = currentIndex !== -1 && currentIndex < movableOrder.length - 1

  const moveColumn = (direction: -1 | 1) => {
    const neighborId = movableOrder[currentIndex + direction]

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
              tabler='IconColumns'
              hugeicons='ColumnInsertIcon'
              phosphor='ColumnsIcon'
              remixicon='RiLayoutColumnLine'
              className='size-4'
            />
            <span>Columns</span>
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent className='w-44'>
            {table
              .getAllLeafColumns()
              .filter(c => c.getCanHide())
              .map(c => (
                <DropdownMenuCheckboxItem
                  key={c.id}
                  checked={c.getIsVisible()}
                  onCheckedChange={value => c.toggleVisibility(!!value)}
                >
                  {COLUMN_LABELS[c.id]}
                </DropdownMenuCheckboxItem>
              ))}
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const FIXED_COLUMN_IDS = ['expander', 'select']

const columns: ColumnDef<Item>[] = [
  {
    id: 'expander',
    enableHiding: false,
    header: () => null,
    cell: ({ row }) =>
      row.getCanExpand() ? (
        <Button
          className='text-muted-foreground size-7'
          onClick={row.getToggleExpandedHandler()}
          aria-expanded={row.getIsExpanded()}
          aria-label={
            row.getIsExpanded()
              ? `Collapse details for ${row.original.name}`
              : `Expand details for ${row.original.name}`
          }
          size='icon'
          variant='secondary'
        >
          {row.getIsExpanded() ? (
            <IconPlaceholder
              lucide='ChevronUpIcon'
              tabler='IconChevronUp'
              hugeicons='ArrowUp01Icon'
              phosphor='CaretUpIcon'
              remixicon='RiArrowUpSLine'
              aria-hidden='true'
            />
          ) : (
            <IconPlaceholder
              lucide='ChevronDownIcon'
              tabler='IconChevronDown'
              hugeicons='ArrowDown01Icon'
              phosphor='CaretDownIcon'
              remixicon='RiArrowDownSLine'
              aria-hidden='true'
            />
          )}
        </Button>
      ) : undefined,
    size: 52
  },
  {
    id: 'select',
    enableHiding: false,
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
    size: 52
  },
  {
    header: ({ column, table }) => (
      <ColumnHeaderMenu
        column={column}
        table={table}
        title='Launch'
        movableColumnIds={MOVABLE_COLUMN_IDS}
        icon={
          <IconPlaceholder
            lucide='RocketIcon'
            tabler='IconRocket'
            hugeicons='Rocket01Icon'
            phosphor='RocketIcon'
            remixicon='RiRocketLine'
          />
        }
      />
    ),
    accessorKey: 'name',
    cell: ({ row }) => (
      <div className='flex flex-col text-sm'>
        <span className='text-card-foreground font-medium'>{row.original.name}</span>
        <span className='text-muted-foreground'>{row.original.id}</span>
      </div>
    ),
    size: 190
  },
  {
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
    accessorKey: 'lead',
    cell: ({ row }) => (
      <div className='flex items-center gap-2'>
        <Avatar className='size-9'>
          <AvatarImage src={row.original.leadAvatar} alt={row.original.lead} />
          <AvatarFallback className='text-xs'>{row.original.leadFallback}</AvatarFallback>
        </Avatar>
        <div className='flex flex-col text-sm'>
          <span className='text-card-foreground font-medium'>{row.original.lead}</span>
          <span className='text-muted-foreground'>{row.original.leadEmail}</span>
        </div>
      </div>
    ),
    size: 220
  },
  {
    header: ({ column, table }) => (
      <ColumnHeaderMenu
        column={column}
        table={table}
        title='Market'
        movableColumnIds={MOVABLE_COLUMN_IDS}
        icon={
          <IconPlaceholder
            lucide='GlobeIcon'
            tabler='IconWorld'
            hugeicons='Globe02Icon'
            phosphor='GlobeIcon'
            remixicon='RiGlobalLine'
          />
        }
      />
    ),
    accessorKey: 'market',
    filterFn: 'equals',
    cell: ({ row }) => <span className='text-muted-foreground'>{row.original.market}</span>,
    size: 130
  },
  {
    header: ({ column, table }) => (
      <ColumnHeaderMenu
        column={column}
        table={table}
        title='Launch Date'
        movableColumnIds={MOVABLE_COLUMN_IDS}
        icon={
          <IconPlaceholder
            lucide='CalendarIcon'
            tabler='IconCalendar'
            hugeicons='Calendar03Icon'
            phosphor='CalendarBlankIcon'
            remixicon='RiCalendarLine'
          />
        }
      />
    ),
    accessorKey: 'launchDate',
    cell: ({ row }) => <span className='text-muted-foreground'>{formatDate(row.original.launchDate)}</span>,
    size: 130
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
            lucide='ActivityIcon'
            tabler='IconActivity'
            hugeicons='Activity01Icon'
            phosphor='PulseIcon'
            remixicon='RiPulseLine'
          />
        }
      />
    ),
    accessorKey: 'status',
    filterFn: 'equals',
    cell: ({ row }) => (
      <Badge className={cn('font-normal', LAUNCH_STATUS_STYLES[row.original.status])}>
        {LAUNCH_STATUS_LABELS[row.original.status]}
      </Badge>
    ),
    size: 110
  },
  {
    id: 'actions',
    header: () => <div className='text-center'>Actions</div>,
    enableHiding: false,
    cell: () => <RowActions />,
    size: 90
  }
]

const ExpandableRowsDatatable = ({ data }: { data: Item[] }) => {
  const searchRef = useRef<HTMLInputElement>(null)

  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 7 })
  const [globalFilter, setGlobalFilter] = useState('')
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnOrder, setColumnOrder] = useState<ColumnOrderState>([])
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [market, setMarket] = useState(ALL)
  const [status, setStatus] = useState(ALL)
  const [groupBy, setGroupBy] = useState<GroupBy>('none')
  const [selectedTasks, setSelectedTasks] = useState<string[]>([])

  const markets = useMemo(() => Array.from(new Set(data.map(item => item.market))), [data])

  const marketFilterItems = useMemo(
    () => [{ label: 'All markets', value: ALL }, ...markets.map(name => ({ label: name, value: name }))],
    [markets]
  )

  const sortedData = useMemo(
    () =>
      groupBy === 'none'
        ? data
        : [...data].sort((a, b) => getGroupKey(a, groupBy).localeCompare(getGroupKey(b, groupBy))),
    [data, groupBy]
  )

  const columnFilters = useMemo<ColumnFiltersState>(
    () => [
      ...(market === ALL ? [] : [{ id: 'market', value: market }]),
      ...(status === ALL ? [] : [{ id: 'status', value: status }])
    ],
    [market, status]
  )

  const table = useReactTable({
    data: sortedData,
    columns,
    getRowId: row => row.id,
    getRowCanExpand: row => Boolean(row.original.tasks.length),
    state: { rowSelection, pagination, globalFilter, columnFilters, sorting, columnOrder, columnVisibility },
    onRowSelectionChange: setRowSelection,
    onPaginationChange: setPagination,
    onGlobalFilterChange: setGlobalFilter,
    onSortingChange: setSorting,
    onColumnOrderChange: setColumnOrder,
    onColumnVisibilityChange: setColumnVisibility,
    enableSortingRemoval: false,
    getCoreRowModel: getCoreRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    globalFilterFn: 'includesString'
  })

  const resetPage = () => setPagination(prev => ({ ...prev, pageIndex: 0 }))

  const { pages, showLeftEllipsis, showRightEllipsis } = usePagination({
    currentPage: table.getState().pagination.pageIndex + 1,
    totalPages: table.getPageCount(),
    paginationItemsToDisplay: 5
  })

  const filteredRows = table.getFilteredRowModel().rows
  const pageRows = table.getRowModel().rows
  const pageIndex = table.getState().pagination.pageIndex
  const pageSize = table.getState().pagination.pageSize
  const rangeStart = filteredRows.length === 0 ? 0 : pageIndex * pageSize + 1
  const rangeEnd = Math.min((pageIndex + 1) * pageSize, filteredRows.length)

  const groupCounts = filteredRows.reduce<Record<string, number>>((counts, row) => {
    const key = getGroupKey(row.original, groupBy)

    counts[key] = (counts[key] ?? 0) + 1

    return counts
  }, {})

  const toggleTask = (id: string, checked: boolean) =>
    setSelectedTasks(prev => (checked ? [...prev, id] : prev.filter(taskId => taskId !== id)))

  const toggleTasks = (ids: string[], checked: boolean) =>
    setSelectedTasks(prev =>
      checked ? Array.from(new Set([...prev, ...ids])) : prev.filter(taskId => !ids.includes(taskId))
    )

  return (
    <div className='w-full'>
      <div className='border-b'>
        <div className='flex flex-wrap items-center justify-between gap-4 border-b p-4'>
          <div>
            <h3 className='text-lg font-semibold'>Launch Pipeline</h3>
            <p className='text-muted-foreground text-sm'>
              {data.length} launches across {markets.length} markets
            </p>
          </div>
          <Button>
            <IconPlaceholder
              lucide='PlusIcon'
              tabler='IconPlus'
              hugeicons='Add01Icon'
              phosphor='PlusIcon'
              remixicon='RiAddLine'
              className='size-4'
            />
            New launch
          </Button>
        </div>

        <div className='flex flex-wrap items-center justify-between gap-3 border-b p-4'>
          <InputGroup className='w-52'>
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
              placeholder='Search launches...'
              value={globalFilter}
              onChange={e => {
                setGlobalFilter(e.target.value)
                resetPage()
              }}
            />
            {globalFilter && (
              <InputGroupAddon align='inline-end'>
                <Button
                  variant='ghost'
                  size='icon'
                  onClick={() => {
                    setGlobalFilter('')
                    resetPage()
                    searchRef.current?.focus()
                  }}
                  className='text-muted-foreground hover:bg-transparent'
                >
                  <IconPlaceholder
                    lucide='CircleXIcon'
                    tabler='IconCircleX'
                    hugeicons='CancelCircleIcon'
                    phosphor='XCircleIcon'
                    remixicon='RiCloseCircleLine'
                  />
                  <span className='sr-only'>Clear search</span>
                </Button>
              </InputGroupAddon>
            )}
          </InputGroup>

          <div className='flex flex-wrap items-center gap-2'>
            <Tabs
              value={groupBy}
              onValueChange={value => {
                if (GROUP_BY_ITEMS.some(item => item.value === value)) {
                  setGroupBy(value as GroupBy)
                  resetPage()
                }
              }}
            >
              <TabsList className='h-9 rounded-lg p-1'>
                {GROUP_BY_ITEMS.map(item => (
                  <TabsTrigger key={item.value} value={item.value} className='h-7 rounded-md px-3 text-sm'>
                    {item.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>

            <Select
              items={marketFilterItems}
              value={market}
              onValueChange={(value: string | null) => {
                setMarket(value ?? ALL)
                resetPage()
              }}
            >
              <SelectTrigger className='w-32'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                <SelectGroup>
                  {marketFilterItems.map(item => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>

            <Select
              items={STATUS_FILTER_ITEMS}
              value={status}
              onValueChange={(value: string | null) => {
                setStatus(value ?? ALL)
                resetPage()
              }}
            >
              <SelectTrigger className='w-32'>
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
          </div>
        </div>

        <Table className='max-lg:min-w-[900px]'>
          <colgroup>
            {table.getVisibleLeafColumns().map(column => (
              <col
                key={column.id}
                style={FIXED_COLUMN_IDS.includes(column.id) ? { width: column.getSize() } : undefined}
              />
            ))}
          </colgroup>
          <TableHeader>
            {table.getHeaderGroups().map(headerGroup => (
              <TableRow key={headerGroup.id} className='hover:bg-transparent'>
                {headerGroup.headers.map(header => (
                  <TableHead
                    key={header.id}
                    className='text-muted-foreground h-10 first:pl-4 last:pr-4 last:text-center'
                  >
                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {pageRows.length ? (
              pageRows.map((row, index) => {
                const groupKey = getGroupKey(row.original, groupBy)

                const showGroupHeader =
                  groupBy !== 'none' && (index === 0 || getGroupKey(pageRows[index - 1].original, groupBy) !== groupKey)

                return (
                  <Fragment key={row.id}>
                    {showGroupHeader && (
                      <TableRow className='bg-muted/50 hover:bg-muted/50'>
                        <TableCell colSpan={columns.length} className='py-2 first:pl-4'>
                          <span className='font-medium'>{getGroupLabel(groupKey, groupBy)}</span>{' '}
                          <span className='text-muted-foreground'>({groupCounts[groupKey] ?? 0})</span>
                        </TableCell>
                      </TableRow>
                    )}
                    <TableRow
                      data-state={row.getIsSelected() && 'selected'}
                      className={cn(
                        'hover:bg-background',
                        row.getIsExpanded() ? 'has-aria-expanded:bg-background' : undefined
                      )}
                    >
                      {row.getVisibleCells().map(cell => (
                        <TableCell
                          key={cell.id}
                          className={cell.column.id === 'expander' ? 'p-0 text-center' : 'first:pl-4'}
                        >
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                      ))}
                    </TableRow>
                    {row.getIsExpanded() && (
                      <TableRow className='hover:bg-transparent'>
                        <TableCell colSpan={row.getVisibleCells().length} className='p-0'>
                          <TasksTable
                            tasks={row.original.tasks}
                            selectedTasks={selectedTasks}
                            onToggleTask={toggleTask}
                            onToggleTasks={toggleTasks}
                          />
                        </TableCell>
                      </TableRow>
                    )}
                  </Fragment>
                )
              })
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
            onValueChange={(value: string | null) => {
              if (!value) return
              table.setPageSize(Number(value))
            }}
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
          <p className='text-muted-foreground text-sm whitespace-nowrap' aria-live='polite'>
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

export default ExpandableRowsDatatable

function TasksTable({
  tasks,
  selectedTasks,
  onToggleTask,
  onToggleTasks
}: {
  tasks: LaunchTask[]
  selectedTasks: string[]
  onToggleTask: (id: string, checked: boolean) => void
  onToggleTasks: (ids: string[], checked: boolean) => void
}) {
  const taskIds = tasks.map(task => task.id)
  const allSelected = taskIds.every(id => selectedTasks.includes(id))

  return (
    <Table className='table-fixed max-lg:min-w-[820px]'>
      <colgroup>
        <col className='w-10' />
        <col className='w-13' />
        <col className='w-48' />
        <col className='w-56' />
        <col className='w-28' />
        <col className='w-20' />
        <col className='w-28' />
      </colgroup>
      <TableHeader className='border-b'>
        <TableRow className='hover:bg-muted/30!'>
          <TableHead />
          <TableHead>
            <Checkbox
              checked={allSelected}
              onCheckedChange={value => onToggleTasks(taskIds, !!value)}
              aria-label='Select all sub-tasks'
            />
          </TableHead>
          <TableHead className='text-muted-foreground'>Assignee</TableHead>
          <TableHead className='text-muted-foreground'>Task</TableHead>
          <TableHead className='text-muted-foreground text-center'>Due Date</TableHead>
          <TableHead className='text-muted-foreground'>Effort</TableHead>
          <TableHead className='text-muted-foreground'>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {tasks.map(task => (
          <TableRow key={task.id} className='hover:bg-muted/20'>
            <TableCell />
            <TableCell>
              <Checkbox
                checked={selectedTasks.includes(task.id)}
                onCheckedChange={value => onToggleTask(task.id, !!value)}
                aria-label={`Select ${task.task}`}
              />
            </TableCell>
            <TableCell>
              <div className='flex items-center gap-2'>
                <Avatar className='size-8'>
                  <AvatarImage src={task.assigneeAvatar} alt={task.assignee} />
                  <AvatarFallback className='text-xs'>{task.assigneeFallback}</AvatarFallback>
                </Avatar>
                <span className='text-sm font-medium'>{task.assignee}</span>
              </div>
            </TableCell>
            <TableCell>
              <div className='flex flex-col text-sm'>
                <span className='font-medium'>{task.task}</span>
                <span className='text-muted-foreground'>{task.id}</span>
              </div>
            </TableCell>
            <TableCell className='text-muted-foreground text-center text-sm'>{formatDate(task.dueDate)}</TableCell>
            <TableCell className='tabular-nums'>
              {task.effort} <span className='text-muted-foreground'>pts</span>
            </TableCell>
            <TableCell>
              <Badge className={cn('font-normal', TASK_STATUS_STYLES[task.status])}>
                {TASK_STATUS_LABELS[task.status]}
              </Badge>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

function RowActions() {
  return (
    <div className='flex justify-center'>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button size='icon' variant='ghost' aria-label='Row actions' />}>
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
        <DropdownMenuContent align='end' className='w-44'>
          <DropdownMenuGroup>
            <DropdownMenuItem>
              <span>View launch plan</span>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <span>Update timeline</span>
            </DropdownMenuItem>
            <DropdownMenuItem variant='destructive'>
              <span>Archive launch</span>
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
