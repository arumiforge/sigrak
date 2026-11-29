'use client'

import type { CSSProperties } from 'react'
import { useId, useState } from 'react'

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent
} from '@dnd-kit/core'
import { restrictToHorizontalAxis, restrictToParentElement } from '@dnd-kit/modifiers'
import { arrayMove, horizontalListSortingStrategy, SortableContext, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { Cell, ColumnDef, Header, PaginationState } from '@tanstack/react-table'
import { flexRender, getCoreRowModel, getPaginationRowModel, useReactTable } from '@tanstack/react-table'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

import { usePagination } from '@/hooks/use-pagination'

import { cn } from '@/lib/utils'

const PAGE_SIZE_ITEMS = [
  { label: '5', value: '5' },
  { label: '10', value: '10' },
  { label: '15', value: '15' },
  { label: '25', value: '25' }
]

export type TicketStatus = 'open' | 'pending' | 'escalated' | 'resolved'
export type TicketPriority = 'p0' | 'p1' | 'p2'

export type Ticket = {
  id: string
  subject: string
  status: TicketStatus
  priority: TicketPriority
  queue: number
  queueNote: string
  lastActivity: string
  messages: number
  participants: number
  slaPct: number
  escalationsOpen: number
}

const STATUS_LABELS: Record<TicketStatus, string> = {
  open: 'Open',
  pending: 'Pending',
  escalated: 'Escalated',
  resolved: 'Resolved'
}

const STATUS_STYLES: Record<TicketStatus, string> = {
  open: 'border-sky-600/40 text-sky-600 dark:border-sky-400/40 dark:text-sky-400',
  pending: 'border-amber-600/40 text-amber-600 dark:border-amber-400/40 dark:text-amber-400',
  escalated: 'bg-destructive/10 text-destructive border-transparent',
  resolved: 'bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400 border-transparent'
}

const PRIORITY_LABELS: Record<TicketPriority, string> = {
  p0: 'P0 · Urgent',
  p1: 'P1 · High',
  p2: 'P2 · Normal'
}

const PRIORITY_STYLES: Record<TicketPriority, string> = {
  p0: 'text-destructive',
  p1: 'text-amber-600 dark:text-amber-400',
  p2: 'text-sky-600 dark:text-sky-400'
}

const COLUMN_LABELS: Record<string, string> = {
  ticket: 'Ticket',
  status: 'Status',
  priority: 'Priority',
  queue: 'Queue',
  activity: 'Last Activity',
  messages: 'Messages',
  sla: 'SLA',
  escalations: 'Escalations'
}

const PRESET_TRIAGE = ['ticket', 'messages', 'status', 'priority', 'queue', 'activity', 'sla', 'escalations']
const PRESET_ROUTING = ['ticket', 'queue', 'activity', 'status', 'priority', 'messages', 'sla', 'escalations']
const PRESET_RISK = ['ticket', 'status', 'priority', 'escalations', 'sla', 'queue', 'activity', 'messages']

const PRESETS = {
  triage: PRESET_TRIAGE,
  routing: PRESET_ROUTING,
  risk: PRESET_RISK
} as const

type PresetKey = keyof typeof PRESETS

const matchesPreset = (order: string[], preset: readonly string[]) =>
  order.length === preset.length && order.every((id, index) => id === preset[index])

const getSlaColor = (pct: number) => {
  if (pct >= 95) return 'bg-destructive'
  if (pct >= 85) return 'bg-amber-600 dark:bg-amber-400'

  return 'bg-green-600 dark:bg-green-400'
}

const numberFormatter = new Intl.NumberFormat('en-US')

const columns: ColumnDef<Ticket>[] = [
  {
    id: 'ticket',
    header: 'Ticket',
    cell: ({ row }) => (
      <div className='min-w-0 leading-tight'>
        <p className='truncate font-medium'>{row.original.id}</p>
        <p className='text-muted-foreground truncate text-xs'>{row.original.subject}</p>
      </div>
    ),
    size: 240
  },
  {
    id: 'status',
    header: 'Status',
    cell: ({ row }) => (
      <Badge variant='outline' className={cn('font-normal', STATUS_STYLES[row.original.status])}>
        {STATUS_LABELS[row.original.status]}
      </Badge>
    ),
    size: 120
  },
  {
    id: 'priority',
    header: 'Priority',
    cell: ({ row }) => (
      <span className='flex items-center gap-1.5'>
        <IconPlaceholder
          lucide='FlagIcon'
          tabler='IconFlag'
          hugeicons='Flag02Icon'
          phosphor='FlagIcon'
          remixicon='RiFlagLine'
          className={cn('size-3.5', PRIORITY_STYLES[row.original.priority])}
        />
        {PRIORITY_LABELS[row.original.priority]}
      </span>
    ),
    size: 140
  },
  {
    id: 'queue',
    header: 'Queue',
    cell: ({ row }) => (
      <div className='min-w-0 leading-tight'>
        <p className='truncate font-medium'>Queue {row.original.queue}</p>
        <p className='text-muted-foreground truncate text-xs'>{row.original.queueNote}</p>
      </div>
    ),
    size: 165
  },
  {
    id: 'activity',
    header: 'Last Activity',
    cell: ({ row }) => (
      <span className='text-muted-foreground flex items-center gap-1.5 text-sm whitespace-nowrap'>
        <IconPlaceholder
          lucide='ClockIcon'
          tabler='IconClock'
          hugeicons='Clock01Icon'
          phosphor='ClockIcon'
          remixicon='RiTimeLine'
          className='size-3.5'
        />
        {row.original.lastActivity}
      </span>
    ),
    size: 130
  },
  {
    id: 'messages',
    header: 'Messages',
    cell: ({ row }) => (
      <div className='leading-tight'>
        <p className='font-medium'>{numberFormatter.format(row.original.messages)} messages</p>
        <p className='text-muted-foreground text-xs'>
          {numberFormatter.format(row.original.participants)} participants
        </p>
      </div>
    ),
    size: 140
  },
  {
    id: 'sla',
    header: 'SLA',
    cell: ({ row }) => (
      <div className='w-28 leading-tight'>
        <p className='font-medium tabular-nums'>{row.original.slaPct}%</p>
        <div className='bg-muted mt-1.5 h-1.5 w-full rounded-full'>
          <div
            className={cn('h-full rounded-full', getSlaColor(row.original.slaPct))}
            style={{ width: `${row.original.slaPct}%` }}
          />
        </div>
      </div>
    ),
    size: 140
  },
  {
    id: 'escalations',
    header: 'Escalations',
    cell: ({ row }) => {
      const { escalationsOpen } = row.original

      if (escalationsOpen === 0)
        return (
          <span className='flex items-center gap-1.5 text-green-600 dark:text-green-400'>
            <IconPlaceholder
              lucide='CircleCheckIcon'
              tabler='IconCircleCheck'
              hugeicons='CheckmarkCircle02Icon'
              phosphor='CheckCircleIcon'
              remixicon='RiCheckboxCircleLine'
              className='size-4'
            />
            Clear
          </span>
        )

      return (
        <span className='flex items-center gap-1.5 text-amber-600 dark:text-amber-400'>
          <IconPlaceholder
            lucide='TriangleAlertIcon'
            tabler='IconAlertTriangle'
            hugeicons='Alert02Icon'
            phosphor='WarningIcon'
            remixicon='RiAlertLine'
            className='size-4'
          />
          {escalationsOpen} open
        </span>
      )
    },
    size: 130
  }
]

const TicketQueueDatatable = ({ data }: { data: Ticket[] }) => {
  const [columnOrder, setColumnOrder] = useState<string[]>([...PRESET_TRIAGE])
  const [activePreset, setActivePreset] = useState<PresetKey | null>('triage')
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 })

  const table = useReactTable({
    data,
    columns,
    state: { columnOrder, pagination },
    onColumnOrderChange: setColumnOrder,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel()
  })

  const applyOrder = (order: string[], preset: PresetKey | null) => {
    setColumnOrder(order)
    setActivePreset(preset)
  }

  const applyPreset = (preset: PresetKey) => applyOrder([...PRESETS[preset]], preset)

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    if (!active || !over || active.id === over.id) return

    setColumnOrder(prev => {
      const oldIndex = prev.indexOf(active.id as string)
      const newIndex = prev.indexOf(over.id as string)
      const next = arrayMove(prev, oldIndex, newIndex)

      const matched = (Object.keys(PRESETS) as PresetKey[]).find(key => matchesPreset(next, PRESETS[key]))

      setActivePreset(matched ?? null)

      return next
    })
  }

  const sensors = useSensors(useSensor(MouseSensor, {}), useSensor(TouchSensor, {}), useSensor(KeyboardSensor, {}))
  const reviewOrderDndId = useId()

  const needReviewCount = data.filter(ticket => ticket.status === 'escalated' || ticket.status === 'open').length
  const totalEscalations = data.reduce((sum, ticket) => sum + ticket.escalationsOpen, 0)

  const pageIndex = table.getState().pagination.pageIndex
  const pageSize = table.getState().pagination.pageSize
  const rangeStart = data.length === 0 ? 0 : pageIndex * pageSize + 1
  const rangeEnd = Math.min((pageIndex + 1) * pageSize, data.length)

  const { pages, showLeftEllipsis, showRightEllipsis } = usePagination({
    currentPage: pageIndex + 1,
    totalPages: table.getPageCount(),
    paginationItemsToDisplay: 3
  })

  return (
    <div className='w-full'>
      <div className='flex items-center justify-between gap-3 border-b p-4 max-sm:flex-col max-sm:items-start'>
        <div className='flex flex-col gap-0.5'>
          <span className='text-sm font-medium'>Ticket Queue Layout</span>
          <span className='text-muted-foreground text-xs'>
            Role review sequence · {columns.length} fields · {data.length} tickets
          </span>
        </div>

        <div className='flex items-center gap-2'>
          {(Object.keys(PRESETS) as PresetKey[]).map(preset => (
            <Button
              key={preset}
              size='sm'
              variant={activePreset === preset ? 'default' : 'outline'}
              onClick={() => applyPreset(preset)}
              className='capitalize'
            >
              {preset}
            </Button>
          ))}
          <Button size='sm' variant='outline' onClick={() => applyPreset('triage')}>
            <IconPlaceholder
              lucide='RotateCcwIcon'
              tabler='IconRotate'
              hugeicons='RefreshIcon'
              phosphor='ArrowCounterClockwiseIcon'
              remixicon='RiRestartLine'
              className='size-4'
            />
            Reset
          </Button>
        </div>
      </div>

      <div className='flex flex-wrap items-center justify-between gap-3 border-b p-4'>
        <span className='text-sm font-medium'>Review Order</span>
        <DndContext
          id={reviewOrderDndId}
          collisionDetection={closestCenter}
          modifiers={[restrictToHorizontalAxis, restrictToParentElement]}
          onDragEnd={handleDragEnd}
          sensors={sensors}
        >
          <SortableContext items={columnOrder} strategy={horizontalListSortingStrategy}>
            <div className='flex flex-wrap items-center gap-1.5'>
              {columnOrder.map((id, index) => (
                <SortableOrderBadge key={id} id={id} index={index} />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      </div>

      <div className='overflow-x-auto'>
        <DndContext
          id={useId()}
          collisionDetection={closestCenter}
          modifiers={[restrictToHorizontalAxis, restrictToParentElement]}
          onDragEnd={handleDragEnd}
          sensors={sensors}
        >
          <Table className='max-sm:min-w-[1080px]'>
            <TableHeader>
              {table.getHeaderGroups().map(headerGroup => (
                <TableRow key={headerGroup.id} className='hover:bg-transparent'>
                  <SortableContext items={columnOrder} strategy={horizontalListSortingStrategy}>
                    {headerGroup.headers.map(header => (
                      <DraggableTableHeader key={header.id} header={header} />
                    ))}
                  </SortableContext>
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows.map(row => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map(cell => (
                    <SortableContext key={cell.id} items={columnOrder} strategy={horizontalListSortingStrategy}>
                      <DragAlongCell key={cell.id} cell={cell} />
                    </SortableContext>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </DndContext>
      </div>

      <div className='flex items-center justify-between gap-3 border-t p-4 max-sm:flex-col'>
        <div className='flex items-center gap-2'>
          <span className='text-muted-foreground text-sm whitespace-nowrap'>Rows per page</span>
          <Select
            items={PAGE_SIZE_ITEMS}
            value={`${pageSize}`}
            onValueChange={(value: string | null) => value && table.setPageSize(Number(value))}
          >
            <SelectTrigger className='input-sm w-17.5'>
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
            {rangeStart}-{rangeEnd} of {data.length}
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
              const isActive = page === pageIndex + 1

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

      <div className='flex items-center justify-between gap-3 border-t p-4 py-2.5 max-sm:flex-col'>
        <p className='text-muted-foreground text-sm'>
          {needReviewCount} tickets need review, {totalEscalations} escalations open
        </p>
        <p className='text-muted-foreground flex items-center gap-1.5 text-sm'>
          <IconPlaceholder
            lucide='GripVerticalIcon'
            tabler='IconGripVertical'
            hugeicons='DragDropVerticalIcon'
            phosphor='DotsSixVerticalIcon'
            remixicon='RiDraggable'
            className='size-3.5 opacity-60'
            aria-hidden='true'
          />
          Column order drives triage sequence
        </p>
      </div>
    </div>
  )
}

const SortableOrderBadge = ({ id, index }: { id: string; index: number }) => {
  const { attributes, isDragging, listeners, setNodeRef, transform, transition } = useSortable({ id })

  const style: CSSProperties = {
    opacity: isDragging ? 0.8 : 1,
    transform: CSS.Translate.toString(transform),
    transition,
    zIndex: isDragging ? 1 : 0
  }

  return (
    <Badge
      ref={setNodeRef}
      style={style}
      variant='secondary'
      className='hover:bg-accent cursor-grab touch-none gap-1 font-normal select-none active:cursor-grabbing'
      {...attributes}
      {...listeners}
    >
      <span className='text-muted-foreground'>{index + 1}</span>
      {COLUMN_LABELS[id]}
    </Badge>
  )
}

const DraggableTableHeader = ({ header }: { header: Header<Ticket, unknown> }) => {
  const { attributes, isDragging, listeners, setNodeRef, transform, transition } = useSortable({
    id: header.column.id
  })

  const style: CSSProperties = {
    opacity: isDragging ? 0.8 : 1,
    position: 'relative',
    transform: CSS.Translate.toString(transform),
    transition,
    whiteSpace: 'nowrap',
    width: header.column.getSize(),
    zIndex: isDragging ? 1 : 0
  }

  return (
    <TableHead
      ref={setNodeRef}
      style={style}
      className='bg-background dark:bg-card text-muted-foreground h-12 first:pl-4 last:pr-4'
    >
      <div className='flex items-center gap-1'>
        <Button
          size='icon'
          variant='ghost'
          className='-ml-2 size-7'
          {...attributes}
          {...listeners}
          aria-label='Drag to reorder'
        >
          <IconPlaceholder
            lucide='GripVerticalIcon'
            tabler='IconGripVertical'
            hugeicons='DragDropVerticalIcon'
            phosphor='DotsSixVerticalIcon'
            remixicon='RiDraggable'
            className='opacity-60'
            aria-hidden='true'
          />
        </Button>
        <span className='truncate font-medium'>
          {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
        </span>
      </div>
    </TableHead>
  )
}

const DragAlongCell = ({ cell }: { cell: Cell<Ticket, unknown> }) => {
  const { isDragging, setNodeRef, transform, transition } = useSortable({ id: cell.column.id })

  const style: CSSProperties = {
    opacity: isDragging ? 0.8 : 1,
    position: 'relative',
    transform: CSS.Translate.toString(transform),
    transition,
    width: cell.column.getSize(),
    zIndex: isDragging ? 1 : 0
  }

  return (
    <TableCell ref={setNodeRef} style={style} className='h-14 first:pl-4 last:pr-4'>
      {flexRender(cell.column.columnDef.cell, cell.getContext())}
    </TableCell>
  )
}

export default TicketQueueDatatable
