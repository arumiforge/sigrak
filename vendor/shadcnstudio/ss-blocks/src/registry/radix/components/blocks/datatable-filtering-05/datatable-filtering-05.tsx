'use client'

import { cloneElement, useMemo, useRef, useState } from 'react'
import type { CSSProperties, ReactElement } from 'react'

import type {
  Column,
  ColumnDef,
  ColumnFiltersState,
  ColumnOrderState,
  ColumnPinningState,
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
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

import { usePagination } from '@/hooks/use-pagination'

import { cn } from '@/lib/utils'

export type RunStatus = 'running' | 'completed' | 'failed' | 'enqueued'
export type FlowStepType = 'trigger' | 'search' | 'email' | 'create' | 'condition' | 'delay'
export type StepOutcome = 'success' | 'failed' | 'running' | 'pending'

export type FlowStep = {
  id: string
  type: FlowStepType
  title: string
  outcome: StepOutcome
}

export type Item = {
  id: string
  name: string
  workflow: string
  status: RunStatus
  isSimulated: boolean
  version: string
  startedAt?: string
  endedAt?: string
  createdAt: string
  executedBy: { name: string; avatar?: string }
  flow: FlowStep[]
}

const STATUS_LABELS: Record<RunStatus, string> = {
  running: 'Running',
  completed: 'Completed',
  failed: 'Failed',
  enqueued: 'Enqueued'
}

const STATUS_STYLES: Record<RunStatus, string> = {
  running: 'bg-blue-600/10 text-blue-600 dark:bg-blue-400/10 dark:text-blue-400',
  completed: 'bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400',
  failed: 'bg-destructive/10 text-destructive',
  enqueued: 'bg-muted text-muted-foreground'
}

const STATUS_FILTER_ITEMS = [
  { label: 'All statuses', value: 'all' },
  { label: 'Running', value: 'running' },
  { label: 'Completed', value: 'completed' },
  { label: 'Failed', value: 'failed' },
  { label: 'Enqueued', value: 'enqueued' }
]

const PAGE_SIZE_ITEMS = [
  { label: '10', value: '10' },
  { label: '15', value: '15' },
  { label: '25', value: '25' },
  { label: '50', value: '50' }
]

const FLOW_STEP_META: Record<FlowStepType, { kindLabel: string; icon: ReactElement<{ className?: string }> }> = {
  trigger: {
    kindLabel: 'Trigger',
    icon: (
      <IconPlaceholder
        lucide='DatabaseIcon'
        tabler='IconDatabase'
        hugeicons='DatabaseIcon'
        phosphor='DatabaseIcon'
        remixicon='RiDatabase2Line'
      />
    )
  },
  search: {
    kindLabel: 'Action',
    icon: (
      <IconPlaceholder
        lucide='SearchIcon'
        tabler='IconSearch'
        hugeicons='SearchIcon'
        phosphor='MagnifyingGlassIcon'
        remixicon='RiSearchLine'
      />
    )
  },
  email: {
    kindLabel: 'Action',
    icon: (
      <IconPlaceholder
        lucide='SendIcon'
        tabler='IconSend'
        hugeicons='SentIcon'
        phosphor='PaperPlaneTiltIcon'
        remixicon='RiSendPlaneLine'
      />
    )
  },
  create: {
    kindLabel: 'Action',
    icon: (
      <IconPlaceholder
        lucide='PlusIcon'
        tabler='IconPlus'
        hugeicons='PlusSignIcon'
        phosphor='PlusIcon'
        remixicon='RiAddLine'
      />
    )
  },
  condition: {
    kindLabel: 'Action',
    icon: (
      <IconPlaceholder
        lucide='GitBranchIcon'
        tabler='IconGitBranch'
        hugeicons='GitBranchIcon'
        phosphor='GitBranchIcon'
        remixicon='RiGitBranchLine'
      />
    )
  },
  delay: {
    kindLabel: 'Action',
    icon: (
      <IconPlaceholder
        lucide='ClockIcon'
        tabler='IconClock'
        hugeicons='Clock01Icon'
        phosphor='ClockIcon'
        remixicon='RiTimeLine'
      />
    )
  }
}

const OUTCOME_STYLES: Record<
  StepOutcome,
  { className: string; icon: ReactElement<{ className?: string }>; spin?: boolean }
> = {
  success: {
    className: 'bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400',
    icon: (
      <IconPlaceholder
        lucide='CheckIcon'
        tabler='IconCheck'
        hugeicons='Tick02Icon'
        phosphor='CheckIcon'
        remixicon='RiCheckLine'
      />
    )
  },
  failed: {
    className: 'bg-destructive/10 text-destructive',
    icon: (
      <IconPlaceholder
        lucide='XIcon'
        tabler='IconX'
        hugeicons='Cancel01Icon'
        phosphor='XIcon'
        remixicon='RiCloseLine'
      />
    )
  },
  running: {
    className: 'bg-blue-600/10 text-blue-600 dark:bg-blue-400/10 dark:text-blue-400',
    spin: true,
    icon: (
      <IconPlaceholder
        lucide='LoaderCircleIcon'
        tabler='IconLoader2'
        hugeicons='Loading03Icon'
        phosphor='SpinnerIcon'
        remixicon='RiLoader4Line'
      />
    )
  },
  pending: {
    className: 'bg-muted text-muted-foreground',
    icon: (
      <IconPlaceholder
        lucide='CircleAlertIcon'
        tabler='IconAlertCircle'
        hugeicons='Alert01Icon'
        phosphor='WarningCircleIcon'
        remixicon='RiErrorWarningLine'
      />
    )
  }
}

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })

const MOVABLE_COLUMN_IDS = ['name', 'workflow', 'status', 'execution']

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
      <DropdownMenuTrigger asChild>
        <Button
          variant='ghost'
          size='sm'
          className='w-full min-w-0 justify-start gap-1.5 bg-transparent px-0! font-medium hover:bg-transparent aria-expanded:bg-transparent dark:hover:bg-transparent'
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
        </Button>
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
                  onSelect={e => e.preventDefault()}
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

const WorkflowRunsDatatable = ({ data }: { data: Item[] }) => {
  const [rows, setRows] = useState(data)
  const [sorting, setSorting] = useState<SortingState>([])
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [columnOrder, setColumnOrder] = useState<ColumnOrderState>([])
  const [columnPinning, setColumnPinning] = useState<ColumnPinningState>({})
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 })
  const [openRun, setOpenRun] = useState<Item | null>(null)
  const [panelTab, setPanelTab] = useState('home')
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [isPanning, setIsPanning] = useState(false)
  const panStart = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null)

  const handleCanvasPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    panStart.current = { x: event.clientX, y: event.clientY, panX: pan.x, panY: pan.y }
    setIsPanning(true)
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const handleCanvasPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!panStart.current) return

    setPan({
      x: panStart.current.panX + (event.clientX - panStart.current.x),
      y: panStart.current.panY + (event.clientY - panStart.current.y)
    })
  }

  const handleCanvasPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    panStart.current = null
    setIsPanning(false)

    if (event.currentTarget.hasPointerCapture(event.pointerId))
      event.currentTarget.releasePointerCapture(event.pointerId)
  }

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
        header: ({ table }) => (
          <Checkbox
            checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && 'indeterminate')}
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
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Name'
            movableColumnIds={MOVABLE_COLUMN_IDS}
            icon={
              <IconPlaceholder
                lucide='PlayIcon'
                tabler='IconPlayerPlay'
                hugeicons='PlayIcon'
                phosphor='PlayIcon'
                remixicon='RiPlayLine'
              />
            }
          />
        ),
        accessorKey: 'name',
        filterFn: (row, _columnId, filterValue) =>
          row.original.name.toLowerCase().includes(String(filterValue).toLowerCase()),
        cell: ({ row }) => (
          <div className='flex min-w-0 items-center gap-2'>
            <IconPlaceholder
              lucide='PlayIcon'
              tabler='IconPlayerPlay'
              hugeicons='PlayIcon'
              phosphor='PlayIcon'
              remixicon='RiPlayLine'
              className='text-muted-foreground size-3.5 shrink-0'
            />
            <span className='truncate font-medium'>{row.original.name}</span>
          </div>
        ),
        size: 340
      },
      {
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Workflow'
            movableColumnIds={MOVABLE_COLUMN_IDS}
            icon={
              <IconPlaceholder
                lucide='WorkflowIcon'
                tabler='IconSitemap'
                hugeicons='WorkflowSquare01Icon'
                phosphor='FlowArrowIcon'
                remixicon='RiFlowChart'
              />
            }
          />
        ),
        accessorKey: 'workflow',
        cell: ({ row }) => (
          <div className='flex min-w-0 items-center gap-2'>
            <IconPlaceholder
              lucide='WorkflowIcon'
              tabler='IconSitemap'
              hugeicons='WorkflowSquare01Icon'
              phosphor='FlowArrowIcon'
              remixicon='RiFlowChart'
              className='text-muted-foreground size-3.5 shrink-0'
            />
            <span className='truncate'>{row.original.workflow}</span>
          </div>
        ),
        size: 280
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
          <Badge className={cn('font-normal', STATUS_STYLES[row.original.status])}>
            {STATUS_LABELS[row.original.status]}
          </Badge>
        ),
        size: 130
      },
      {
        id: 'execution',
        header: ({ column, table }) => (
          <ColumnHeaderMenu
            column={column}
            table={table}
            title='Execution'
            movableColumnIds={MOVABLE_COLUMN_IDS}
            icon={
              <IconPlaceholder
                lucide='SparklesIcon'
                tabler='IconSparkles'
                hugeicons='SparklesIcon'
                phosphor='SparkleIcon'
                remixicon='RiSparkling2Line'
              />
            }
          />
        ),
        cell: ({ row }) =>
          row.original.isSimulated ? (
            <Badge variant='outline' className='gap-1 text-violet-600 dark:text-violet-400'>
              <IconPlaceholder
                lucide='SparklesIcon'
                tabler='IconSparkles'
                hugeicons='SparklesIcon'
                phosphor='SparkleIcon'
                remixicon='RiSparkling2Line'
                className='size-3'
              />
              Simulated
            </Badge>
          ) : (
            <span className='text-muted-foreground'>Real</span>
          ),
        size: 130
      },
      {
        id: 'actions',
        enableHiding: false,
        enableSorting: false,
        header: () => 'Actions',
        cell: ({ row }) => (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant='ghost' size='icon' aria-label='Run actions'>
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
                <DropdownMenuItem
                  onClick={() => {
                    setOpenRun(row.original)
                    setPanelTab('home')
                  }}
                >
                  <span>View details</span>
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem
                  variant='destructive'
                  onClick={() => setRows(prev => prev.filter(item => item.id !== row.original.id))}
                >
                  <span>Delete run</span>
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
        size: 50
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
    state: { sorting, rowSelection, columnFilters, columnOrder, columnPinning, pagination },
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    onColumnFiltersChange: setColumnFilters,
    onColumnOrderChange: setColumnOrder,
    onColumnPinningChange: handleColumnPinningChange,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    enableSortingRemoval: false
  })

  const statusFilter = (table.getColumn('status')?.getFilterValue() as string) ?? 'all'
  const filteredRows = table.getFilteredRowModel().rows

  const { pages, showLeftEllipsis, showRightEllipsis } = usePagination({
    currentPage: table.getState().pagination.pageIndex + 1,
    totalPages: table.getPageCount(),
    paginationItemsToDisplay: 5
  })

  return (
    <div className='w-full'>
      <div className='flex items-center justify-between gap-3 border-b p-4 max-sm:flex-col'>
        <div className='flex items-center gap-2'>
          <IconPlaceholder
            lucide='PlayIcon'
            tabler='IconPlayerPlay'
            hugeicons='PlayIcon'
            phosphor='PlayIcon'
            remixicon='RiPlayLine'
            className='text-muted-foreground size-4'
          />
          <span className='text-sm font-medium'>All Workflow Runs</span>
          <span className='text-muted-foreground text-sm'>· {filteredRows.length}</span>
        </div>

        <div className='flex items-center gap-3'>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant='outline' size='sm' className='gap-1.5'>
                <IconPlaceholder
                  lucide='FilterIcon'
                  tabler='IconFilter'
                  hugeicons='FilterIcon'
                  phosphor='FunnelIcon'
                  remixicon='RiFilter3Line'
                  className='size-3.5'
                />
                Filter
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end' className='w-40'>
              <DropdownMenuGroup>
                <DropdownMenuLabel>Status</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuRadioGroup
                  value={statusFilter}
                  onValueChange={value =>
                    table.getColumn('status')?.setFilterValue(value === 'all' ? undefined : value)
                  }
                >
                  {STATUS_FILTER_ITEMS.map(item => (
                    <DropdownMenuRadioItem key={item.value} value={item.value}>
                      {item.label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant='outline' size='sm' className='gap-1.5'>
                <IconPlaceholder
                  lucide='ArrowUpDownIcon'
                  tabler='IconArrowsSort'
                  hugeicons='ArrowUpDownIcon'
                  phosphor='ArrowsDownUpIcon'
                  remixicon='RiArrowUpDownLine'
                  className='size-3.5'
                />
                Sort
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end' className='w-40'>
              <DropdownMenuItem onClick={() => setSorting([{ id: 'name', desc: false }])}>
                <span>Name (A-Z)</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSorting([{ id: 'name', desc: true }])}>
                <span>Name (Z-A)</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant='outline' size='sm' className='gap-1.5'>
                <IconPlaceholder
                  lucide='SlidersHorizontalIcon'
                  tabler='IconAdjustmentsHorizontal'
                  hugeicons='PreferenceHorizontalIcon'
                  phosphor='SlidersIcon'
                  remixicon='RiEqualizerLine'
                  className='size-3.5'
                />
                Options
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end' className='w-48'>
              <DropdownMenuGroup>
                <DropdownMenuLabel>Toggle columns</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {table
                  .getAllColumns()
                  .filter(column => column.getCanHide())
                  .map(column => (
                    <DropdownMenuCheckboxItem
                      key={column.id}
                      checked={column.getIsVisible()}
                      onCheckedChange={value => column.toggleVisibility(!!value)}
                      onSelect={event => event.preventDefault()}
                    >
                      {typeof column.columnDef.header === 'string' ? column.columnDef.header : column.id}
                    </DropdownMenuCheckboxItem>
                  ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className='max-h-150 overflow-y-auto border-b'>
        <Table className='max-sm:min-w-[760px]'>
          <TableHeader className='sticky top-0 z-10'>
            {table.getHeaderGroups().map(headerGroup => (
              <TableRow key={headerGroup.id} className='hover:bg-transparent'>
                {headerGroup.headers.map(header => (
                  <TableHead
                    key={header.id}
                    style={{ width: `${header.getSize()}px`, ...getPinningStyles(header.column, table) }}
                    className={cn(
                      'bg-background text-muted-foreground h-10 first:pl-4 last:pr-4',
                      ['status', 'execution'].includes(header.column.id) && 'text-center'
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
              table.getRowModel().rows.map(row => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && 'selected'}
                  className='cursor-pointer'
                  onClick={() => {
                    setOpenRun(row.original)
                    setPanelTab('home')
                  }}
                >
                  {row.getVisibleCells().map(cell => (
                    <TableCell
                      key={cell.id}
                      style={{ width: `${cell.column.getSize()}px`, ...getPinningStyles(cell.column, table) }}
                      className={cn(
                        'h-13 first:pl-4 last:pr-4',
                        ['status', 'execution'].includes(cell.column.id) && 'text-center',
                        cell.column.getIsPinned() && 'bg-background'
                      )}
                      onClick={e => {
                        if (cell.column.id === 'select' || cell.column.id === 'actions') e.stopPropagation()
                      }}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow className='hover:bg-transparent'>
                <TableCell colSpan={columns.length} className='h-24 text-center'>
                  No runs found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className='flex items-center justify-between gap-3 px-4 py-3 max-sm:flex-col'>
        <p className='text-muted-foreground text-sm'>
          {table.getFilteredSelectedRowModel().rows.length} of {filteredRows.length} row(s) selected.
        </p>

        <div className='flex items-center gap-6 max-sm:flex-col'>
          <div className='flex items-center gap-2'>
            <span className='text-muted-foreground text-sm whitespace-nowrap'>Rows per page</span>
            <Select
              value={`${table.getState().pagination.pageSize}`}
              onValueChange={value => table.setPageSize(Number(value))}
            >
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

      <Sheet
        open={openRun !== null}
        onOpenChange={open => {
          if (!open) setOpenRun(null)
          setZoom(1)
          setPan({ x: 0, y: 0 })
        }}
      >
        <SheetContent showCloseButton={false} className='w-full gap-0 p-0 sm:max-w-md'>
          <SheetTitle hidden />
          <SheetDescription hidden />
          {openRun && (
            <>
              <div className='flex h-12.5 shrink-0 items-center gap-2 border-b px-4'>
                <span className='bg-muted text-muted-foreground flex size-7 shrink-0 items-center justify-center rounded-md'>
                  <IconPlaceholder
                    lucide='PlayIcon'
                    tabler='IconPlayerPlay'
                    hugeicons='PlayIcon'
                    phosphor='PlayIcon'
                    remixicon='RiPlayLine'
                    className='size-3.5'
                  />
                </span>
                <p className='min-w-0 flex-1 truncate text-sm font-medium'>{openRun.name}</p>
                <Badge className={cn('shrink-0 font-normal', STATUS_STYLES[openRun.status])}>
                  {STATUS_LABELS[openRun.status]}
                </Badge>
                <Button variant='ghost' size='icon' aria-label='Close panel' onClick={() => setOpenRun(null)}>
                  <IconPlaceholder
                    lucide='XIcon'
                    tabler='IconX'
                    hugeicons='Cancel01Icon'
                    phosphor='XIcon'
                    remixicon='RiCloseLine'
                  />
                </Button>
              </div>

              <Tabs value={panelTab} onValueChange={setPanelTab} className='flex min-h-0 flex-1 flex-col gap-0'>
                <div className='flex shrink-0 items-center gap-1 border-b px-2'>
                  <TabsList variant='line' className='justify-start rounded-none border-0 px-0'>
                    <TabsTrigger value='home' className='gap-1.5 px-2'>
                      <IconPlaceholder
                        lucide='HomeIcon'
                        tabler='IconHome'
                        hugeicons='Home01Icon'
                        phosphor='HouseIcon'
                        remixicon='RiHome4Line'
                        className='size-3.5'
                      />
                      Home
                    </TabsTrigger>
                    <TabsTrigger value='flow' className='gap-1.5 px-2'>
                      <IconPlaceholder
                        lucide='GitBranchIcon'
                        tabler='IconGitBranch'
                        hugeicons='GitBranchIcon'
                        phosphor='GitBranchIcon'
                        remixicon='RiGitBranchLine'
                        className='size-3.5'
                      />
                      Flow
                    </TabsTrigger>
                  </TabsList>
                </div>

                <TabsContent value='home' className='min-h-0 flex-1'>
                  <ScrollArea className='h-full'>
                    <div className='space-y-4 p-4'>
                      {openRun.isSimulated && (
                        <Badge variant='outline' className='gap-1 text-violet-600 dark:text-violet-400'>
                          <IconPlaceholder
                            lucide='SparklesIcon'
                            tabler='IconSparkles'
                            hugeicons='SparklesIcon'
                            phosphor='SparkleIcon'
                            remixicon='RiSparkling2Line'
                            className='size-3'
                          />
                          Simulated
                        </Badge>
                      )}

                      <div className='space-y-1'>
                        <p className='text-sm font-medium'>General</p>
                        <RunField
                          label='Status'
                          icon={
                            <IconPlaceholder
                              lucide='CircleDotIcon'
                              tabler='IconCircleDot'
                              hugeicons='CircleIcon'
                              phosphor='CircleIcon'
                              remixicon='RiRecordCircleLine'
                            />
                          }
                        >
                          <Badge className={cn('font-normal', STATUS_STYLES[openRun.status])}>
                            {STATUS_LABELS[openRun.status]}
                          </Badge>
                        </RunField>
                        <RunField
                          label='Workflow'
                          icon={
                            <IconPlaceholder
                              lucide='WorkflowIcon'
                              tabler='IconSitemap'
                              hugeicons='WorkflowSquare01Icon'
                              phosphor='FlowArrowIcon'
                              remixicon='RiFlowChart'
                            />
                          }
                        >
                          <span className='truncate text-sm'>{openRun.workflow}</span>
                        </RunField>
                        <RunField
                          label='Version'
                          icon={
                            <IconPlaceholder
                              lucide='HistoryIcon'
                              tabler='IconHistory'
                              hugeicons='Clock01Icon'
                              phosphor='ClockCounterClockwiseIcon'
                              remixicon='RiHistoryLine'
                            />
                          }
                        >
                          <span className='text-sm tabular-nums'>{openRun.version}</span>
                        </RunField>
                        <RunField
                          label='Started at'
                          icon={
                            <IconPlaceholder
                              lucide='PlayIcon'
                              tabler='IconPlayerPlay'
                              hugeicons='PlayIcon'
                              phosphor='PlayIcon'
                              remixicon='RiPlayLine'
                            />
                          }
                        >
                          <span className='text-sm'>
                            {openRun.startedAt ? (
                              formatDate(openRun.startedAt)
                            ) : (
                              <span className='text-muted-foreground'>Not started</span>
                            )}
                          </span>
                        </RunField>
                        <RunField
                          label='Ended at'
                          icon={
                            <IconPlaceholder
                              lucide='CircleCheckIcon'
                              tabler='IconCircleCheck'
                              hugeicons='CheckmarkCircle02Icon'
                              phosphor='CheckCircleIcon'
                              remixicon='RiCheckboxCircleLine'
                            />
                          }
                        >
                          <span className='text-sm'>
                            {openRun.endedAt ? (
                              formatDate(openRun.endedAt)
                            ) : (
                              <span className='text-muted-foreground'>-</span>
                            )}
                          </span>
                        </RunField>
                      </div>

                      <div className='space-y-1'>
                        <p className='text-sm font-medium'>System</p>
                        <RunField
                          label='Creation date'
                          icon={
                            <IconPlaceholder
                              lucide='CalendarIcon'
                              tabler='IconCalendar'
                              hugeicons='Calendar04Icon'
                              phosphor='CalendarBlankIcon'
                              remixicon='RiCalendarLine'
                            />
                          }
                        >
                          <span className='text-sm'>{formatDate(openRun.createdAt)}</span>
                        </RunField>
                        <RunField
                          label='Executed by'
                          icon={
                            <IconPlaceholder
                              lucide='UserPlusIcon'
                              tabler='IconUserPlus'
                              hugeicons='UserAdd01Icon'
                              phosphor='UserPlusIcon'
                              remixicon='RiUserAddLine'
                            />
                          }
                        >
                          <div className='flex items-center gap-2'>
                            <Avatar className='size-5'>
                              <AvatarImage src={openRun.executedBy.avatar} alt={openRun.executedBy.name} />
                              <AvatarFallback className='text-[10px]'>
                                {openRun.executedBy.name.slice(0, 2).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <span className='truncate text-sm'>{openRun.executedBy.name}</span>
                          </div>
                        </RunField>
                      </div>
                    </div>
                  </ScrollArea>
                </TabsContent>

                <TabsContent value='flow' className='relative min-h-0 flex-1 overflow-hidden'>
                  <div
                    className={cn(
                      'h-full touch-none overflow-hidden bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-size-[16px_16px]',
                      isPanning ? 'cursor-grabbing' : 'cursor-grab'
                    )}
                    style={{ contain: 'strict' }}
                    onPointerDown={handleCanvasPointerDown}
                    onPointerMove={handleCanvasPointerMove}
                    onPointerUp={handleCanvasPointerUp}
                    onPointerLeave={handleCanvasPointerUp}
                  >
                    <div
                      className={cn(
                        'flex h-full flex-col items-center justify-center gap-0 p-10 select-none',
                        !isPanning && 'transition-transform'
                      )}
                      style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}
                    >
                      {openRun.flow.map((step, index) => {
                        const meta = FLOW_STEP_META[step.type]
                        const outcome = OUTCOME_STYLES[step.outcome]

                        return (
                          <div key={step.id} className='flex flex-col items-center'>
                            {index > 0 && (
                              <div className='bg-border my-1 h-6 w-px' aria-hidden='true'>
                                <IconPlaceholder
                                  lucide='ChevronDownIcon'
                                  tabler='IconChevronDown'
                                  hugeicons='ArrowDown01Icon'
                                  phosphor='CaretDownIcon'
                                  remixicon='RiArrowDownSLine'
                                  className='text-muted-foreground -ml-2 size-4 translate-y-4'
                                />
                              </div>
                            )}

                            <div className='bg-card flex min-w-[170px] items-center gap-2 rounded-lg border p-2 shadow-sm'>
                              <span className='bg-muted flex size-8 shrink-0 items-center justify-center rounded-lg'>
                                {cloneElement(meta.icon, {
                                  className: cn(
                                    'size-4',
                                    step.type === 'trigger' ? 'text-primary' : 'text-muted-foreground'
                                  )
                                })}
                              </span>
                              <div className='min-w-0 flex-1 leading-tight'>
                                <p className='text-muted-foreground truncate text-[10px]'>{meta.kindLabel}</p>
                                <p className='truncate text-[13px] font-medium'>{step.title}</p>
                              </div>
                              <span
                                className={cn(
                                  'flex size-5 shrink-0 items-center justify-center rounded-full',
                                  outcome.className
                                )}
                              >
                                {cloneElement(outcome.icon, {
                                  className: cn('size-3', outcome.spin && 'animate-spin')
                                })}
                              </span>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>

                  <div className='bg-card absolute right-3 bottom-3 flex flex-col rounded-md border shadow-sm'>
                    <Button
                      variant='ghost'
                      size='icon'
                      className='rounded-b-none'
                      aria-label='Zoom in'
                      onClick={() => setZoom(z => Math.min(2, z + 0.2))}
                    >
                      <IconPlaceholder
                        lucide='ZoomInIcon'
                        tabler='IconZoomIn'
                        hugeicons='ZoomInAreaIcon'
                        phosphor='MagnifyingGlassPlusIcon'
                        remixicon='RiZoomInLine'
                        className='size-4'
                      />
                    </Button>
                    <Button
                      variant='ghost'
                      size='icon'
                      className='rounded-t-none border-t'
                      aria-label='Zoom out'
                      onClick={() => setZoom(z => Math.max(0.4, z - 0.2))}
                    >
                      <IconPlaceholder
                        lucide='ZoomOutIcon'
                        tabler='IconZoomOut'
                        hugeicons='ZoomOutAreaIcon'
                        phosphor='MagnifyingGlassMinusIcon'
                        remixicon='RiZoomOutLine'
                        className='size-4'
                      />
                    </Button>
                  </div>

                  <Button
                    variant='outline'
                    size='icon'
                    className='bg-card absolute bottom-3 left-3 shadow-sm'
                    aria-label='Reset zoom'
                    onClick={() => {
                      setZoom(1)
                      setPan({ x: 0, y: 0 })
                    }}
                  >
                    <IconPlaceholder
                      lucide='Maximize2Icon'
                      tabler='IconMaximize'
                      hugeicons='ArrowExpand02Icon'
                      phosphor='ArrowsOutIcon'
                      remixicon='RiFullscreenLine'
                      className='size-4'
                    />
                  </Button>
                </TabsContent>
              </Tabs>

              <div className='flex shrink-0 items-center justify-between gap-2 border-t p-3'>
                <Button variant='outline' size='sm' asChild>
                  <a href='#'>See Workflow</a>
                </Button>
                <Button size='sm' asChild>
                  <a href='#'>Open</a>
                </Button>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}

export default WorkflowRunsDatatable

function RunField({
  label,
  icon,
  children
}: {
  label: string
  icon: ReactElement<{ className?: string }>
  children: React.ReactNode
}) {
  return (
    <div className='grid grid-cols-[7.5rem_minmax(0,1fr)] items-center gap-2'>
      <span className='text-muted-foreground flex min-h-8 items-center gap-1.5 text-sm'>
        {cloneElement(icon, { className: 'size-3.5 shrink-0 opacity-70' })}
        <span className='truncate'>{label}</span>
      </span>
      <div className='flex min-h-8 min-w-0 items-center'>{children}</div>
    </div>
  )
}
