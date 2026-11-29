'use client'

import type { ReactElement } from 'react'
import { cloneElement, useEffect, useMemo, useRef, useState } from 'react'

import type {
  Column,
  ColumnDef,
  ColumnOrderState,
  ExpandedState,
  PaginationState,
  SortingState,
  Table as TanstackTable,
  VisibilityState
} from '@tanstack/react-table'
import {
  flexRender,
  getCoreRowModel,
  getExpandedRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable
} from '@tanstack/react-table'

import { toast } from 'sonner'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

import { usePagination } from '@/hooks/use-pagination'

import { cn } from '@/lib/utils'

export type TaskStatus = 'backlog' | 'todo' | 'in-progress' | 'review' | 'done'
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent'
export type TaskBucket = 'all' | 'active' | 'backlog'

export type Task = {
  id: string
  title: string
  status: TaskStatus
  assignee: { name: string; initials: string; avatarUrl: string }
  priority: TaskPriority
  project: string
  dueDate?: string
  subRows?: Task[]
}

const formatDueDate = (iso: string) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

const STATUS_ORDER: TaskStatus[] = ['backlog', 'todo', 'in-progress', 'review', 'done']
const PRIORITY_ORDER: TaskPriority[] = ['low', 'medium', 'high', 'urgent']

const STATUS_META: Record<TaskStatus, { label: string; badgeClass: string }> = {
  backlog: { label: 'Backlog', badgeClass: 'bg-muted text-muted-foreground' },
  todo: { label: 'Todo', badgeClass: 'bg-blue-600/10 text-blue-600 dark:bg-blue-400/10 dark:text-blue-400' },
  'in-progress': {
    label: 'In Progress',
    badgeClass: 'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400'
  },
  review: {
    label: 'Review',
    badgeClass: 'bg-violet-600/10 text-violet-600 dark:bg-violet-400/10 dark:text-violet-400'
  },
  done: { label: 'Done', badgeClass: 'bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400' }
}

const PRIORITY_META: Record<TaskPriority, { label: string; badgeClass: string }> = {
  low: { label: 'Low', badgeClass: 'bg-muted text-muted-foreground' },
  medium: {
    label: 'Medium',
    badgeClass: 'bg-blue-600/10 text-blue-600 dark:bg-blue-400/10 dark:text-blue-400'
  },
  high: { label: 'High', badgeClass: 'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400' },
  urgent: { label: 'Urgent', badgeClass: 'bg-destructive/10 text-destructive' }
}

const STATUS_RANK: Record<TaskStatus, number> = { backlog: 0, todo: 1, 'in-progress': 2, review: 3, done: 4 }
const PRIORITY_RANK: Record<TaskPriority, number> = { low: 0, medium: 1, high: 2, urgent: 3 }

const PAGE_SIZE_ITEMS = [
  { label: '7', value: '7' },
  { label: '10', value: '10' },
  { label: '20', value: '20' },
  { label: '50', value: '50' }
]

const ORDER_FIELD_ITEMS = [
  { label: 'Priority', value: 'priority' },
  { label: 'Status', value: 'status' },
  { label: 'Assignee', value: 'assignee' },
  { label: 'Project', value: 'project' },
  { label: 'Due date', value: 'dueDate' }
]

const TAB_ITEMS: { label: string; value: TaskBucket }[] = [
  { label: 'All tasks', value: 'all' },
  { label: 'Active', value: 'active' },
  { label: 'Backlog', value: 'backlog' }
]

const DEFAULT_SORTING: SortingState = [{ id: 'priority', desc: true }]

const MOVABLE_COLUMN_IDS = ['status', 'assignee', 'priority', 'project', 'dueDate']

const getBucket = (status: TaskStatus): TaskBucket => (status === 'backlog' ? 'backlog' : 'active')

const countTasks = (tasks: Task[]): number =>
  tasks.reduce((sum, task) => sum + 1 + (task.subRows ? countTasks(task.subRows) : 0), 0)

const updateTaskById = (tasks: Task[], id: string, updater: (task: Task) => Task): Task[] =>
  tasks.map(task => {
    if (task.id === id) return updater(task)

    return task.subRows ? { ...task, subRows: updateTaskById(task.subRows, id, updater) } : task
  })

const removeTaskById = (tasks: Task[], id: string): Task[] =>
  tasks
    .filter(task => task.id !== id)
    .map(task => (task.subRows ? { ...task, subRows: removeTaskById(task.subRows, id) } : task))

const getCopiedTaskTitle = (title: string) => `${title.replace(/(?:\s+\(copy\))+$/, '')} (copy)`

const cloneTask = (task: Task, isRoot: boolean): Task => ({
  ...task,
  id: `${task.id}-copy-${Math.random().toString(36).slice(2, 8)}`,
  title: isRoot ? getCopiedTaskTitle(task.title) : task.title,
  subRows: task.subRows?.map(subRow => cloneTask(subRow, false))
})

const duplicateTaskById = (tasks: Task[], id: string): Task[] =>
  tasks.reduce<Task[]>((acc, task) => {
    if (task.id === id) {
      acc.push(task, cloneTask(task, true))

      return acc
    }

    acc.push(task.subRows ? { ...task, subRows: duplicateTaskById(task.subRows, id) } : task)

    return acc
  }, [])

const stripDoneTasks = (tasks: Task[]): Task[] =>
  tasks.reduce<Task[]>((acc, task) => {
    const subRows = task.subRows ? stripDoneTasks(task.subRows) : undefined

    if (task.status === 'done' && !subRows?.length) return acc

    acc.push({ ...task, subRows })

    return acc
  }, [])

const stripSubRows = (tasks: Task[]): Task[] => tasks.map(task => ({ ...task, subRows: undefined }))

const searchTasks = (tasks: Task[], query: string): Task[] => {
  if (!query) return tasks

  const normalized = query.toLowerCase()

  return tasks.reduce<Task[]>((acc, task) => {
    const selfMatch = task.title.toLowerCase().includes(normalized)
    const matchingSubRows = task.subRows ? searchTasks(task.subRows, query) : undefined

    if (selfMatch) acc.push(task)
    else if (matchingSubRows?.length) acc.push({ ...task, subRows: matchingSubRows })

    return acc
  }, [])
}

const getPinningStyles = (column: Column<Task, unknown>) =>
  column.id === 'task' ? { minWidth: `${column.getSize()}px` } : undefined

const ColumnHeaderMenu = ({
  column,
  table,
  title,
  icon
}: {
  column: Column<Task, unknown>
  table: TanstackTable<Task>
  title: string
  icon: ReactElement<{ className?: string }>
}) => {
  const isSorted = column.getIsSorted()

  const liveOrder = table.getState().columnOrder.length
    ? table.getState().columnOrder
    : table.getAllLeafColumns().map(c => c.id)

  const visibleIds = table.getVisibleLeafColumns().map(c => c.id)
  const movableOrder = liveOrder.filter(id => MOVABLE_COLUMN_IDS.includes(id) && visibleIds.includes(id))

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
      <DropdownMenuTrigger asChild>
        <Button
          variant='ghost'
          size='sm'
          className='w-full min-w-0 justify-start gap-1.5 bg-transparent px-0! font-medium hover:bg-transparent focus-visible:border-transparent focus-visible:ring-0 focus-visible:ring-offset-0 aria-expanded:bg-transparent dark:hover:bg-transparent'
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
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='start' className='w-44'>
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
        {column.getCanHide() && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={() => column.toggleVisibility(false)}>
                <IconPlaceholder
                  lucide='EyeOffIcon'
                  tabler='IconEyeOff'
                  hugeicons='ViewOffSlashIcon'
                  phosphor='EyeSlashIcon'
                  remixicon='RiEyeOffLine'
                  className='size-4'
                />
                <span>Hide column</span>
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const createColumns = (
  onToggleDone: (id: string) => void,
  onDuplicate: (id: string, title: string) => void,
  onDelete: (id: string, title: string) => void
): ColumnDef<Task>[] => [
  {
    id: 'expander',
    header: () => null,
    enableSorting: false,
    cell: ({ row }) =>
      row.getCanExpand() ? (
        <Button
          variant='secondary'
          size='icon'
          className='text-muted-foreground size-7'
          onClick={row.getToggleExpandedHandler()}
          aria-expanded={row.getIsExpanded()}
          aria-label={row.getIsExpanded() ? `Collapse "${row.original.title}"` : `Expand "${row.original.title}"`}
        >
          <IconPlaceholder
            lucide='ChevronDownIcon'
            tabler='IconChevronDown'
            hugeicons='ArrowDown01Icon'
            phosphor='CaretDownIcon'
            remixicon='RiArrowDownSLine'
            className={cn('size-4 transition-transform', row.getIsExpanded() && 'rotate-180')}
            aria-hidden='true'
          />
        </Button>
      ) : null,
    size: 52
  },
  {
    id: 'task',
    header: () => <span className='text-muted-foreground font-medium'>Task</span>,
    enableHiding: false,
    enableSorting: false,
    cell: ({ row }) => {
      const subRowCount = row.original.subRows?.length ?? 0

      return (
        <div style={{ paddingLeft: row.depth * 24 }} className='flex min-w-0 flex-col justify-center gap-0.5'>
          <div className='flex min-w-0 items-center gap-2'>
            <Checkbox
              checked={row.original.status === 'done'}
              onCheckedChange={() => onToggleDone(row.original.id)}
              aria-label={
                row.original.status === 'done'
                  ? `Mark "${row.original.title}" as not done`
                  : `Mark "${row.original.title}" as done`
              }
            />
            <span
              className={cn(
                'truncate text-sm font-medium',
                row.original.status === 'done' ? 'text-muted-foreground line-through' : 'text-card-foreground'
              )}
            >
              {row.original.title}
            </span>
          </div>
          {row.depth === 0 && (
            <span className='text-muted-foreground truncate pl-6 text-xs'>
              {row.original.project}
              {subRowCount > 0 && ` · ${subRowCount} sub-task${subRowCount > 1 ? 's' : ''}`}
            </span>
          )}
        </div>
      )
    },
    size: 300
  },
  {
    header: ({ column, table }) => (
      <ColumnHeaderMenu
        column={column}
        table={table}
        title='Status'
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
    accessorKey: 'status',
    sortingFn: (rowA, rowB) => STATUS_RANK[rowA.original.status] - STATUS_RANK[rowB.original.status],
    cell: ({ row }) => (
      <Badge className={cn('font-normal', STATUS_META[row.original.status].badgeClass)}>
        {STATUS_META[row.original.status].label}
      </Badge>
    ),
    size: 120
  },
  {
    id: 'assignee',
    header: ({ column, table }) => (
      <ColumnHeaderMenu
        column={column}
        table={table}
        title='Assignee'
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
    accessorFn: row => row.assignee.name,
    cell: ({ row }) => (
      <div className='flex items-center gap-2'>
        <Avatar className='size-7'>
          <AvatarImage src={row.original.assignee.avatarUrl} alt={row.original.assignee.name} loading='lazy' />
          <AvatarFallback className='text-xs'>{row.original.assignee.initials}</AvatarFallback>
        </Avatar>
        <span className='truncate text-sm'>{row.original.assignee.name}</span>
      </div>
    ),
    size: 170
  },
  {
    header: ({ column, table }) => (
      <ColumnHeaderMenu
        column={column}
        table={table}
        title='Priority'
        icon={
          <IconPlaceholder
            lucide='FlagIcon'
            tabler='IconFlag'
            hugeicons='Flag02Icon'
            phosphor='FlagIcon'
            remixicon='RiFlagLine'
          />
        }
      />
    ),
    accessorKey: 'priority',
    sortingFn: (rowA, rowB) => PRIORITY_RANK[rowA.original.priority] - PRIORITY_RANK[rowB.original.priority],
    cell: ({ row }) => (
      <Badge className={cn('font-normal', PRIORITY_META[row.original.priority].badgeClass)}>
        {PRIORITY_META[row.original.priority].label}
      </Badge>
    ),
    size: 110
  },
  {
    header: ({ column, table }) => (
      <ColumnHeaderMenu
        column={column}
        table={table}
        title='Project'
        icon={
          <IconPlaceholder
            lucide='FolderIcon'
            tabler='IconFolder'
            hugeicons='Folder01Icon'
            phosphor='FolderIcon'
            remixicon='RiFolderLine'
          />
        }
      />
    ),
    accessorKey: 'project',
    cell: ({ row }) => (
      <Badge variant='outline' className='border-primary/10 rounded-sm font-normal shadow-xs'>
        {row.original.project}
      </Badge>
    ),
    size: 160
  },
  {
    header: ({ column, table }) => (
      <ColumnHeaderMenu
        column={column}
        table={table}
        title='Due'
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
    accessorKey: 'dueDate',
    cell: ({ row }) => {
      const dueDate = row.original.dueDate

      if (!dueDate) return <span className='text-muted-foreground text-sm'>—</span>

      const overdue = row.original.status !== 'done' && new Date(dueDate) < new Date()

      return (
        <span className={cn('text-sm', overdue ? 'text-destructive font-medium' : 'text-muted-foreground')}>
          {formatDueDate(dueDate)}
        </span>
      )
    },
    size: 100
  },
  {
    id: 'actions',
    enableHiding: false,
    enableSorting: false,
    header: () => <div className='text-center'>Actions</div>,
    cell: ({ row }) => (
      <div className='flex items-center justify-center'>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant='ghost' size='icon-sm' aria-label='Task actions'>
              <IconPlaceholder
                lucide='EllipsisVerticalIcon'
                tabler='IconDotsVertical'
                hugeicons='EllipsisVertical'
                phosphor='DotsThreeVerticalIcon'
                remixicon='RiMore2Line'
                className='size-4.5'
                aria-hidden='true'
              />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end' className='w-40'>
            <DropdownMenuGroup>
              <DropdownMenuItem>
                <span>Edit task</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onDuplicate(row.original.id, row.original.title)}>
                <span>Duplicate</span>
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem variant='destructive' onClick={() => onDelete(row.original.id, row.original.title)}>
                <span>Delete</span>
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    ),
    size: 60
  }
]

const ReleasePipelineDatatable = ({ data }: { data: Task[] }) => {
  const searchRef = useRef<HTMLInputElement>(null)

  const [rows, setRows] = useState(data)
  const [sorting, setSorting] = useState<SortingState>(DEFAULT_SORTING)
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [columnOrder, setColumnOrder] = useState<ColumnOrderState>([])
  const [expanded, setExpanded] = useState<ExpandedState>({ [data[0]?.id ?? '']: true })
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 7 })
  const [searchQuery, setSearchQuery] = useState('')
  const [tab, setTab] = useState<TaskBucket>('all')
  const [includeCompleted, setIncludeCompleted] = useState(true)
  const [showSubRows, setShowSubRows] = useState(true)
  const [statusFilter, setStatusFilter] = useState<Set<TaskStatus>>(new Set())
  const [priorityFilter, setPriorityFilter] = useState<Set<TaskPriority>>(new Set())
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 767px)')
    const updateIsMobile = () => setIsMobile(mediaQuery.matches)

    updateIsMobile()
    mediaQuery.addEventListener('change', updateIsMobile)

    return () => mediaQuery.removeEventListener('change', updateIsMobile)
  }, [])

  const resetPage = () => setPagination(prev => ({ ...prev, pageIndex: 0 }))

  const toggleDone = (id: string) =>
    setRows(prev => updateTaskById(prev, id, task => ({ ...task, status: task.status === 'done' ? 'todo' : 'done' })))

  const duplicateTask = (id: string, title: string) => {
    setRows(prev => duplicateTaskById(prev, id))
    toast.success(`Duplicated "${title}"`)
  }

  const deleteTask = (id: string, title: string) => {
    setRows(prev => removeTaskById(prev, id))
    toast.success(`Deleted "${title}"`)
  }

  const columns = useMemo(() => createColumns(toggleDone, duplicateTask, deleteTask), [])

  const totalTaskCount = useMemo(() => countTasks(rows), [rows])
  const activeTaskCount = useMemo(() => rows.filter(task => getBucket(task.status) === 'active').length, [rows])
  const backlogTaskCount = useMemo(() => rows.filter(task => getBucket(task.status) === 'backlog').length, [rows])

  const tabCounts: Record<TaskBucket, number> = { all: rows.length, active: activeTaskCount, backlog: backlogTaskCount }

  const processedData = useMemo(() => {
    let next = includeCompleted ? rows : stripDoneTasks(rows)

    next = showSubRows ? next : stripSubRows(next)
    next = tab === 'all' ? next : next.filter(task => getBucket(task.status) === tab)

    if (statusFilter.size || priorityFilter.size) {
      next = next.filter(
        task =>
          (!statusFilter.size || statusFilter.has(task.status)) &&
          (!priorityFilter.size || priorityFilter.has(task.priority))
      )
    }

    return searchTasks(next, searchQuery)
  }, [rows, includeCompleted, showSubRows, tab, statusFilter, priorityFilter, searchQuery])

  const table = useReactTable({
    data: processedData,
    columns,
    getRowId: row => row.id,
    getSubRows: row => row.subRows,
    getRowCanExpand: row => Boolean(row.original.subRows?.length),
    state: { sorting, columnVisibility, columnOrder, expanded, pagination },
    onSortingChange: setSorting,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnOrderChange: setColumnOrder,
    onExpandedChange: setExpanded,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    enableSortingRemoval: false
  })

  const orderField = sorting[0]?.id ?? 'priority'
  const orderDirection = sorting[0]?.desc ? 'desc' : 'asc'

  const { pages, showLeftEllipsis, showRightEllipsis } = usePagination({
    currentPage: table.getState().pagination.pageIndex + 1,
    totalPages: table.getPageCount(),
    paginationItemsToDisplay: 5
  })

  const totalRows = table.getPrePaginationRowModel().rows.length
  const pageIndex = table.getState().pagination.pageIndex
  const pageSize = table.getState().pagination.pageSize
  const rangeStart = totalRows === 0 ? 0 : pageIndex * pageSize + 1
  const rangeEnd = Math.min((pageIndex + 1) * pageSize, totalRows)

  const toggleStatusFilter = (status: TaskStatus, checked: boolean) => {
    setStatusFilter(prev => {
      const next = new Set(prev)

      if (checked) next.add(status)
      else next.delete(status)

      return next
    })
    resetPage()
  }

  const togglePriorityFilter = (priority: TaskPriority, checked: boolean) => {
    setPriorityFilter(prev => {
      const next = new Set(prev)

      if (checked) next.add(priority)
      else next.delete(priority)

      return next
    })
    resetPage()
  }

  const isFiltered =
    searchQuery !== '' ||
    tab !== 'all' ||
    statusFilter.size > 0 ||
    priorityFilter.size > 0 ||
    sorting[0]?.id !== DEFAULT_SORTING[0].id ||
    sorting[0]?.desc !== DEFAULT_SORTING[0].desc

  const clearFilters = () => {
    setSearchQuery('')
    setTab('all')
    setStatusFilter(new Set())
    setPriorityFilter(new Set())
    setSorting(DEFAULT_SORTING)
    resetPage()
  }

  return (
    <div className='w-full'>
      <div className='border-b'>
        <div className='flex flex-wrap items-center justify-between gap-4 p-4'>
          <div>
            <h3 className='text-lg font-semibold'>Release Pipeline</h3>
            <p className='text-muted-foreground text-sm'>
              {totalTaskCount} tasks across {rows.length} workstreams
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
            New task
          </Button>
        </div>

        <div className='flex flex-wrap items-center justify-between gap-3 border-t p-4'>
          <Tabs
            value={tab}
            onValueChange={value => {
              if (TAB_ITEMS.some(item => item.value === value)) {
                setTab(value as TaskBucket)
                resetPage()
              }
            }}
          >
            <TabsList className='h-9 rounded-lg p-1'>
              {TAB_ITEMS.map(item => (
                <TabsTrigger
                  key={item.value}
                  value={item.value}
                  className='h-7 gap-1.5 rounded-sm px-1.75 text-sm sm:px-3'
                >
                  {item.label}
                  <Badge variant='outline' className='border-primary/20 rounded-sm px-1.5 font-normal shadow-sm'>
                    {tabCounts[item.value]}
                  </Badge>
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          <div className='flex flex-wrap items-center gap-2'>
            <InputGroup className='w-45'>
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
                placeholder='Search tasks...'
                value={searchQuery}
                onChange={e => {
                  setSearchQuery(e.target.value)
                  resetPage()
                }}
              />
              {searchQuery && (
                <InputGroupAddon align='inline-end'>
                  <Button
                    variant='ghost'
                    size='icon'
                    onClick={() => {
                      setSearchQuery('')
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

            <Popover>
              <PopoverTrigger asChild>
                <Button variant='outline'>
                  <IconPlaceholder
                    lucide='ActivityIcon'
                    tabler='IconActivity'
                    hugeicons='Activity03Icon'
                    phosphor='PulseIcon'
                    remixicon='RiPulseLine'
                  />
                  Status
                  {statusFilter.size > 0 && (
                    <Badge variant='secondary' className='px-1.5 font-normal'>
                      {statusFilter.size}
                    </Badge>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent align='end' className='w-38 p-3'>
                <div className='space-y-2'>
                  <p className='text-muted-foreground text-xs font-medium tracking-wide uppercase'>Status</p>
                  <div className='space-y-2'>
                    {STATUS_ORDER.map(status => (
                      <Label key={status} className='flex items-center gap-2 text-sm font-normal'>
                        <Checkbox
                          checked={statusFilter.has(status)}
                          onCheckedChange={value => toggleStatusFilter(status, !!value)}
                        />
                        {STATUS_META[status].label}
                      </Label>
                    ))}
                  </div>
                </div>
              </PopoverContent>
            </Popover>

            <Popover>
              <PopoverTrigger asChild>
                <Button variant='outline'>
                  <IconPlaceholder
                    lucide='FlagIcon'
                    tabler='IconFlag'
                    hugeicons='Flag02Icon'
                    phosphor='FlagIcon'
                    remixicon='RiFlagLine'
                  />
                  Priority
                  {priorityFilter.size > 0 && (
                    <Badge variant='secondary' className='px-1.5 font-normal'>
                      {priorityFilter.size}
                    </Badge>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent align={isMobile ? 'start' : 'end'} className='w-38 p-3'>
                <div className='space-y-2'>
                  <p className='text-muted-foreground text-xs font-medium tracking-wide uppercase'>Priority</p>
                  <div className='space-y-2'>
                    {PRIORITY_ORDER.map(priority => (
                      <Label key={priority} className='flex items-center gap-2 text-sm font-normal'>
                        <Checkbox
                          checked={priorityFilter.has(priority)}
                          onCheckedChange={value => togglePriorityFilter(priority, !!value)}
                        />
                        {PRIORITY_META[priority].label}
                      </Label>
                    ))}
                  </div>
                </div>
              </PopoverContent>
            </Popover>

            {isFiltered && (
              <Button variant='outline' onClick={clearFilters}>
                <IconPlaceholder
                  lucide='XIcon'
                  tabler='IconX'
                  hugeicons='Cancel01Icon'
                  phosphor='XIcon'
                  remixicon='RiCloseLine'
                />
                Clear filters
              </Button>
            )}

            <Popover>
              <PopoverTrigger asChild>
                <Button variant='outline' size='icon' aria-label='Table settings'>
                  <IconPlaceholder
                    lucide='Settings2Icon'
                    tabler='IconAdjustmentsHorizontal'
                    hugeicons='PreferenceHorizontalIcon'
                    phosphor='SlidersIcon'
                    remixicon='RiEqualizerLine'
                    className='size-4.5'
                  />
                </Button>
              </PopoverTrigger>
              <PopoverContent align={isMobile ? 'center' : 'end'} className='w-72 p-3'>
                <div className='space-y-3'>
                  <p className='text-muted-foreground text-xs font-medium tracking-wide uppercase'>Queue</p>
                  <div className='flex items-center justify-between gap-2'>
                    <Label htmlFor='order-field' className='text-sm font-normal'>
                      Ordering
                    </Label>
                    <Select
                      value={orderField}
                      onValueChange={value => value && setSorting([{ id: value, desc: orderDirection === 'desc' }])}
                    >
                      <SelectTrigger id='order-field' className='input-sm w-32'>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent align='end'>
                        <SelectGroup>
                          {ORDER_FIELD_ITEMS.map(item => (
                            <SelectItem key={item.value} value={item.value}>
                              {item.label}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className='flex items-center justify-between gap-2'>
                    <span className='text-sm'>Direction</span>
                    <div className='flex items-center gap-1'>
                      <Button
                        size='sm'
                        variant={orderDirection === 'asc' ? 'secondary' : 'ghost'}
                        onClick={() => setSorting([{ id: orderField, desc: false }])}
                      >
                        Asc
                      </Button>
                      <Button
                        size='sm'
                        variant={orderDirection === 'desc' ? 'secondary' : 'ghost'}
                        onClick={() => setSorting([{ id: orderField, desc: true }])}
                      >
                        Desc
                      </Button>
                    </div>
                  </div>
                  <div className='flex items-center justify-between gap-2'>
                    <Label htmlFor='include-completed' className='text-sm font-normal'>
                      Include completed
                    </Label>
                    <Switch
                      id='include-completed'
                      checked={includeCompleted}
                      onCheckedChange={value => {
                        setIncludeCompleted(value)
                        resetPage()
                      }}
                    />
                  </div>
                  <div className='flex items-center justify-between gap-2'>
                    <Label htmlFor='show-sub-rows' className='text-sm font-normal'>
                      Show sub-tasks
                    </Label>
                    <Switch
                      id='show-sub-rows'
                      checked={showSubRows}
                      onCheckedChange={value => {
                        setShowSubRows(value)
                        table.getColumn('expander')?.toggleVisibility(value)
                        resetPage()
                      }}
                    />
                  </div>
                </div>
                <Separator />
                <div className='space-y-3'>
                  <p className='text-muted-foreground text-xs font-medium tracking-wide uppercase'>
                    Display properties
                  </p>
                  <div className='space-y-2'>
                    {table
                      .getAllColumns()
                      .filter(column => typeof column.accessorFn !== 'undefined' && column.getCanHide())
                      .map(column => (
                        <Label key={column.id} className='flex items-center gap-2 text-sm font-normal capitalize'>
                          <Checkbox
                            checked={column.getIsVisible()}
                            onCheckedChange={value => column.toggleVisibility(!!value)}
                          />
                          {column.id}
                        </Label>
                      ))}
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </div>

        <Table className='min-w-[1070px]'>
          <TableHeader>
            {table.getHeaderGroups().map(headerGroup => (
              <TableRow key={headerGroup.id} className='h-10 border-t'>
                {headerGroup.headers.map(header => (
                  <TableHead
                    key={header.id}
                    style={{ width: `${header.getSize()}px`, ...getPinningStyles(header.column) }}
                    className='bg-background text-muted-foreground first:pl-4 last:px-4'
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
                <TableRow key={row.id} className='hover:bg-background has-aria-expanded:bg-background'>
                  {row.getVisibleCells().map(cell => (
                    <TableCell
                      key={cell.id}
                      style={{ width: `${cell.column.getSize()}px`, ...getPinningStyles(cell.column) }}
                      className='py-2.5 first:pl-4 last:px-4'
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className='h-24 text-center'>
                  No tasks found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className='flex items-center justify-between gap-3 px-4 py-3 max-sm:flex-col'>
        <div className='flex items-center gap-2'>
          <span className='text-muted-foreground text-sm whitespace-nowrap'>Rows per page</span>
          <Select value={`${pageSize}`} onValueChange={value => value && table.setPageSize(Number(value))}>
            <SelectTrigger className='w-17.5'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent position='popper' className='min-w-17.5'>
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
            {rangeStart}-{rangeEnd} of {totalRows}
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

export default ReleasePipelineDatatable
