'use client'

import { useMemo, useState } from 'react'

import {
  closestCenter,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent
} from '@dnd-kit/core'
import { toast } from 'sonner'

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
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

import { usePagination } from '@/hooks/use-pagination'

import { cn } from '@/lib/utils'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

export type Priority = 'low' | 'normal' | 'high' | 'urgent'
export type Status = 'open' | 'pending' | 'solved'

export type Item = {
  id: string
  subject: string
  customer: string
  channel: string
  assignee: string
  avatar: string
  priority: Priority
  status: Status
  sla: string
  updated: string
}

const PAGE_SIZE_ITEMS = [
  { label: '5', value: '5' },
  { label: '10', value: '10' },
  { label: '20', value: '20' }
]

const DEFAULT_PAGE_SIZE = 10

const PRIORITY_META: Record<Priority, { label: string; className: string }> = {
  urgent: { label: 'P0 · Urgent', className: 'text-destructive' },
  high: { label: 'P1 · High', className: 'text-amber-600 dark:text-amber-400' },
  normal: { label: 'P2 · Normal', className: 'text-blue-600 dark:text-blue-400' },
  low: { label: 'P3 · Low', className: 'text-muted-foreground' }
}

const STATUS_META: Record<Status, { label: string; className: string }> = {
  open: {
    label: 'Open',
    className:
      'border-emerald-600/40 bg-emerald-600/10 text-emerald-600 dark:border-emerald-400/40 dark:bg-emerald-400/10 dark:text-emerald-400'
  },
  pending: { label: 'Pending', className: 'border-border text-muted-foreground' },
  solved: { label: 'Solved', className: 'border-border bg-muted text-muted-foreground' }
}

const getInitials = (name: string) =>
  name
    .split(' ')
    .map(part => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

const PRIORITY_RANK: Record<Priority, number> = { urgent: 0, high: 1, normal: 2, low: 3 }

type ColumnId = 'rank' | 'ticket' | 'customer' | 'channel' | 'assignee' | 'priority' | 'status' | 'sla' | 'updated'

type SortDirection = 'asc' | 'desc'

type SortState = { id: ColumnId; direction: SortDirection } | null

const COLUMN_LABELS: Record<ColumnId, string> = {
  rank: 'Position',
  ticket: 'Ticket',
  customer: 'Customer',
  channel: 'Channel',
  assignee: 'Assignee',
  priority: 'Priority',
  status: 'Status',
  sla: 'SLA',
  updated: 'Updated'
}

const DEFAULT_COLUMN_ORDER: ColumnId[] = [
  'rank',
  'ticket',
  'customer',
  'channel',
  'assignee',
  'priority',
  'status',
  'sla',
  'updated'
]

const COLUMN_HEAD_CLASS: Partial<Record<ColumnId, string>> = {
  rank: 'w-16'
}

const compareColumn = (items: Item[], id: ColumnId, a: Item, b: Item) => {
  switch (id) {
    case 'rank':
      return items.indexOf(a) - items.indexOf(b)
    case 'ticket':
      return a.subject.localeCompare(b.subject)
    case 'customer':
      return a.customer.localeCompare(b.customer)
    case 'channel':
      return a.channel.localeCompare(b.channel)
    case 'assignee':
      return a.assignee.localeCompare(b.assignee)
    case 'priority':
      return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]
    case 'status':
      return a.status.localeCompare(b.status)
    case 'sla':
      return a.sla.localeCompare(b.sla)
    case 'updated':
      return a.updated.localeCompare(b.updated)
  }
}

type ColumnHeaderMenuProps = {
  id: ColumnId
  sort: SortState
  onSort: (id: ColumnId, direction: SortDirection) => void
  onClearSort: () => void
  canMoveLeft: boolean
  canMoveRight: boolean
  onMove: (id: ColumnId, direction: -1 | 1) => void
}

const ColumnHeaderMenu = ({
  id,
  sort,
  onSort,
  onClearSort,
  canMoveLeft,
  canMoveRight,
  onMove
}: ColumnHeaderMenuProps) => {
  const direction = sort?.id === id ? sort.direction : null

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant='ghost'
            size='sm'
            className='-ml-2 h-7 gap-1.5 px-2 font-medium hover:bg-transparent aria-expanded:bg-transparent dark:hover:bg-transparent'
          />
        }
      >
        <span className='truncate'>{COLUMN_LABELS[id]}</span>
        {direction === 'asc' && (
          <IconPlaceholder
            lucide='ArrowUpIcon'
            tabler='IconArrowUp'
            hugeicons='ArrowUpIcon'
            phosphor='ArrowUpIcon'
            remixicon='RiArrowUpLine'
            className='size-3.5 shrink-0'
          />
        )}
        {direction === 'desc' && (
          <IconPlaceholder
            lucide='ArrowDownIcon'
            tabler='IconArrowDown'
            hugeicons='ArrowDownIcon'
            phosphor='ArrowDownIcon'
            remixicon='RiArrowDownLine'
            className='size-3.5 shrink-0'
          />
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align='start' className='w-44'>
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={() => onSort(id, 'asc')}>
            <IconPlaceholder
              lucide='ArrowUpIcon'
              tabler='IconArrowUp'
              hugeicons='ArrowUpIcon'
              phosphor='ArrowUpIcon'
              remixicon='RiArrowUpLine'
              className='size-4'
            />
            Sort ascending
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => onSort(id, 'desc')}>
            <IconPlaceholder
              lucide='ArrowDownIcon'
              tabler='IconArrowDown'
              hugeicons='ArrowDownIcon'
              phosphor='ArrowDownIcon'
              remixicon='RiArrowDownLine'
              className='size-4'
            />
            Sort descending
          </DropdownMenuItem>
          {direction && (
            <DropdownMenuItem onClick={onClearSort}>
              <IconPlaceholder
                lucide='XIcon'
                tabler='IconX'
                hugeicons='Cancel01Icon'
                phosphor='XIcon'
                remixicon='RiCloseLine'
                className='size-4'
              />
              Clear sort
            </DropdownMenuItem>
          )}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem disabled={!canMoveLeft} onClick={() => onMove(id, -1)}>
            <IconPlaceholder
              lucide='ChevronLeftIcon'
              tabler='IconChevronLeft'
              hugeicons='ArrowLeft01Icon'
              phosphor='CaretLeftIcon'
              remixicon='RiArrowLeftSLine'
              className='size-4'
            />
            Move left
          </DropdownMenuItem>
          <DropdownMenuItem disabled={!canMoveRight} onClick={() => onMove(id, 1)}>
            <IconPlaceholder
              lucide='ChevronRightIcon'
              tabler='IconChevronRight'
              hugeicons='ArrowRight01Icon'
              phosphor='CaretRightIcon'
              remixicon='RiArrowRightSLine'
              className='size-4'
            />
            Move right
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const renderColumnCell = (id: ColumnId, item: Item, rank: number) => {
  switch (id) {
    case 'rank':
      return (
        <TableCell key={id} className='w-16 text-center font-medium tabular-nums'>
          {rank}
        </TableCell>
      )
    case 'ticket':
      return (
        <TableCell key={id} className='min-w-64'>
          <p className='truncate font-medium'>{item.subject}</p>
          <p className='text-muted-foreground font-mono text-xs'>{item.id.toUpperCase()}</p>
        </TableCell>
      )
    case 'customer':
      return (
        <TableCell key={id} className='whitespace-nowrap'>
          {item.customer}
        </TableCell>
      )
    case 'channel':
      return (
        <TableCell key={id} className='text-muted-foreground whitespace-nowrap'>
          {item.channel}
        </TableCell>
      )
    case 'assignee':
      return (
        <TableCell key={id}>
          <div className='flex items-center gap-2'>
            <Avatar className='size-6 shrink-0'>
              <AvatarImage src={item.avatar} alt={item.assignee} />
              <AvatarFallback className='text-[10px]'>{getInitials(item.assignee)}</AvatarFallback>
            </Avatar>
            <span className='whitespace-nowrap'>{item.assignee}</span>
          </div>
        </TableCell>
      )
    case 'priority':
      return (
        <TableCell key={id}>
          <div className='flex items-center gap-2'>
            <IconPlaceholder
              lucide='FlagIcon'
              tabler='IconFlag'
              hugeicons='Flag02Icon'
              phosphor='FlagIcon'
              remixicon='RiFlagLine'
              className={cn('size-4 shrink-0', PRIORITY_META[item.priority].className)}
            />
            <span className='whitespace-nowrap'>{PRIORITY_META[item.priority].label}</span>
          </div>
        </TableCell>
      )
    case 'status':
      return (
        <TableCell key={id}>
          <Badge variant='outline' className={STATUS_META[item.status].className}>
            {STATUS_META[item.status].label}
          </Badge>
        </TableCell>
      )
    case 'sla':
      return (
        <TableCell key={id} className='text-muted-foreground whitespace-nowrap'>
          {item.sla}
        </TableCell>
      )
    case 'updated':
      return (
        <TableCell key={id} className='text-muted-foreground whitespace-nowrap'>
          {item.updated}
        </TableCell>
      )
  }
}

type RowProps = {
  item: Item
  rank: number
  selected: boolean
  dragging: boolean
  dropPosition: 'before' | 'after' | null
  columnOrder: ColumnId[]
  onToggle: (id: string) => void
}

const TicketRow = ({ item, rank, selected, dragging, dropPosition, columnOrder, onToggle }: RowProps) => {
  const { attributes, listeners, setNodeRef: setDragRef, isDragging } = useDraggable({ id: item.id })
  const { setNodeRef: setDropRef } = useDroppable({ id: item.id })

  const setRowRef = (node: HTMLElement | null) => {
    setDragRef(node)
    setDropRef(node)
  }

  return (
    <TableRow
      ref={setRowRef}
      data-state={selected ? 'selected' : undefined}
      className={cn(
        'bg-background',
        selected && 'bg-primary/5',
        (dragging || isDragging) && 'opacity-50',
        dropPosition === 'before' && 'border-t-primary border-t-2',
        dropPosition === 'after' && 'border-b-primary border-b-2'
      )}
    >
      <TableCell className='w-10'>
        <Button
          variant='ghost'
          size='icon-sm'
          aria-label={`Drag ${item.subject}`}
          className='text-muted-foreground hover:text-foreground flex cursor-grab touch-none items-center hover:bg-transparent focus-visible:outline-none active:cursor-grabbing'
          {...attributes}
          {...listeners}
        >
          <IconPlaceholder
            lucide='GripVerticalIcon'
            tabler='IconGripVertical'
            hugeicons='DragDropVerticalIcon'
            phosphor='DotsSixVerticalIcon'
            remixicon='RiDraggable'
            className='size-4'
          />
        </Button>
      </TableCell>
      <TableCell className='w-10'>
        <Checkbox aria-label={`Select ${item.subject}`} checked={selected} onCheckedChange={() => onToggle(item.id)} />
      </TableCell>
      {columnOrder.map(id => renderColumnCell(id, item, rank))}
    </TableRow>
  )
}

const DataTableBulkDrag = ({ data }: { data: Item[] }) => {
  const [items, setItems] = useState<Item[]>(data)
  const [history, setHistory] = useState<Item[][]>([])
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [overId, setOverId] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [columnOrder, setColumnOrder] = useState<ColumnId[]>(DEFAULT_COLUMN_ORDER)
  const [sort, setSort] = useState<SortState>(null)
  const [pageIndex, setPageIndex] = useState(0)
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)

  const initialOrder = useMemo(() => data, [data])
  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds])

  const normalizedQuery = query.trim().toLowerCase()
  const searching = normalizedQuery.length > 0

  const visibleItems = useMemo(() => {
    const matched = !searching
      ? items
      : items.filter(
          item =>
            item.subject.toLowerCase().includes(normalizedQuery) ||
            item.customer.toLowerCase().includes(normalizedQuery) ||
            item.assignee.toLowerCase().includes(normalizedQuery) ||
            item.id.toLowerCase().includes(normalizedQuery)
        )

    if (!sort) return matched

    return [...matched].sort((a, b) => {
      const result = compareColumn(items, sort.id, a, b)

      return sort.direction === 'asc' ? result : -result
    })
  }, [items, searching, normalizedQuery, sort])

  const moveColumn = (id: ColumnId, direction: -1 | 1) => {
    setColumnOrder(prev => {
      const index = prev.indexOf(id)
      const targetIndex = index + direction

      if (targetIndex < 0 || targetIndex >= prev.length) return prev

      const next = [...prev]

      ;[next[index], next[targetIndex]] = [next[targetIndex], next[index]]

      return next
    })
  }

  const handleSort = (id: ColumnId, direction: SortDirection) => setSort({ id, direction })

  const handleClearSort = () => setSort(null)

  const pageCount = Math.max(1, Math.ceil(visibleItems.length / pageSize))
  const currentPage = Math.min(pageIndex, pageCount - 1)
  const pageItems = visibleItems.slice(currentPage * pageSize, (currentPage + 1) * pageSize)
  const rangeStart = visibleItems.length === 0 ? 0 : currentPage * pageSize + 1
  const rangeEnd = currentPage * pageSize + pageItems.length
  const allVisibleSelected = pageItems.length > 0 && pageItems.every(item => selectedSet.has(item.id))

  const { pages, showLeftEllipsis, showRightEllipsis } = usePagination({
    currentPage: currentPage + 1,
    totalPages: pageCount,
    paginationItemsToDisplay: 5
  })

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 6 } }),
    useSensor(KeyboardSensor)
  )

  const dragGroupIds = activeId ? (selectedSet.has(activeId) ? selectedIds : [activeId]) : []
  const dragGroupSet = new Set(dragGroupIds)
  const activeItem = items.find(item => item.id === activeId)

  const restore = (snapshot: Item[]) => {
    setItems(snapshot)
    setHistory(prev => prev.slice(0, -1))
  }

  const commit = (next: Item[], message: string) => {
    const snapshot = items

    setHistory(prev => [...prev, snapshot])
    setItems(next)
    toast(message, {
      action: {
        label: 'Undo',
        onClick: () => restore(snapshot)
      }
    })
  }

  const undo = () => {
    const previous = history[history.length - 1]

    if (previous) restore(previous)
  }

  const toggleRow = (id: string) => {
    setSelectedIds(prev => (prev.includes(id) ? prev.filter(entry => entry !== id) : [...prev, id]))
  }

  const toggleVisible = () => {
    const visibleIds = pageItems.map(item => item.id)

    setSelectedIds(prev => {
      if (allVisibleSelected) return prev.filter(id => !visibleIds.includes(id))

      return [...prev, ...visibleIds.filter(id => !prev.includes(id))]
    })
  }

  const handleDragStart = ({ active }: DragStartEvent) => setActiveId(String(active.id))

  const handleDragOver = ({ over }: DragOverEvent) => setOverId(over ? String(over.id) : null)

  const handleDragCancel = () => {
    setActiveId(null)
    setOverId(null)
  }

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    setActiveId(null)
    setOverId(null)

    if (!over) return

    const activeKey = String(active.id)
    const overKey = String(over.id)

    if (activeKey === overKey || dragGroupSet.has(overKey)) return

    const group = items.filter(item => dragGroupSet.has(item.id))
    const remaining = items.filter(item => !dragGroupSet.has(item.id))
    const from = items.findIndex(item => item.id === activeKey)
    const to = items.findIndex(item => item.id === overKey)
    const targetIndex = remaining.findIndex(item => item.id === overKey)
    const insertAt = to > from ? targetIndex + 1 : targetIndex

    const message = group.length > 1 ? `${group.length} tickets moved` : `"${group[0]?.subject ?? 'Ticket'}" moved`

    commit([...remaining.slice(0, insertAt), ...group, ...remaining.slice(insertAt)], message)
  }

  const moveSelection = (where: 'top' | 'bottom') => {
    const group = items.filter(item => selectedSet.has(item.id))
    const remaining = items.filter(item => !selectedSet.has(item.id))
    const next = where === 'top' ? [...group, ...remaining] : [...remaining, ...group]

    commit(next, `${group.length} ${group.length === 1 ? 'ticket' : 'tickets'} moved to ${where}`)
  }

  const handleReset = () => {
    if (items.every((item, index) => item.id === initialOrder[index]?.id)) return
    setItems(initialOrder)
    setHistory([])
    setSelectedIds([])
    setPageIndex(0)
    toast('Queue reset to default')
  }

  const dropPositionFor = (item: Item): 'before' | 'after' | null => {
    if (!activeId || !overId || dragGroupSet.has(item.id) || item.id !== overId) return null

    const from = items.findIndex(entry => entry.id === activeId)
    const to = items.findIndex(entry => entry.id === overId)

    return to > from ? 'after' : 'before'
  }

  return (
    <div className='w-full'>
      <div className='flex flex-wrap items-center justify-between gap-4 border-b p-4'>
        <div>
          <h3 className='text-lg font-semibold'>Support queue</h3>
          <p className='text-muted-foreground text-sm'>
            Select tickets, then drag any selected ticket to move them together • {items.length} tickets
          </p>
        </div>
        <div className='flex items-center gap-2 max-sm:flex-wrap'>
          <div className='relative'>
            <IconPlaceholder
              lucide='SearchIcon'
              tabler='IconSearch'
              hugeicons='SearchIcon'
              phosphor='MagnifyingGlassIcon'
              remixicon='RiSearchLine'
              className='text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2'
            />
            <Input
              value={query}
              onChange={event => {
                setQuery(event.target.value)
                setPageIndex(0)
              }}
              placeholder='Search tickets'
              aria-label='Search tickets'
              className='h-8 w-56 pl-8'
            />
          </div>
          <Button variant='outline' onClick={handleReset}>
            <IconPlaceholder
              lucide='RotateCcwIcon'
              tabler='IconRotate2'
              hugeicons='RefreshIcon'
              phosphor='ArrowCounterClockwiseIcon'
              remixicon='RiResetLeftLine'
              className='size-4'
            />
            Reset order
          </Button>
          {history.length > 0 && (
            <Button variant='outline' size='icon' aria-label='Undo last change' onClick={undo}>
              <IconPlaceholder
                lucide='Undo2Icon'
                tabler='IconArrowBackUp'
                hugeicons='Undo02Icon'
                phosphor='ArrowCounterClockwiseIcon'
                remixicon='RiArrowGoBackLine'
                className='size-4'
              />
            </Button>
          )}
        </div>
      </div>

      {selectedIds.length > 0 && (
        <div className='bg-primary/5 flex flex-wrap items-center justify-between gap-3 border-b px-4 py-2 text-sm'>
          <p>
            <span className='font-medium'>{selectedIds.length}</span> selected
          </p>
          <div className='flex flex-wrap items-center gap-2'>
            <Button variant='outline' size='sm' onClick={() => moveSelection('top')}>
              <IconPlaceholder
                lucide='ArrowUpIcon'
                tabler='IconArrowUp'
                hugeicons='ArrowUpIcon'
                phosphor='ArrowUpIcon'
                remixicon='RiArrowUpLine'
                className='size-4'
              />
              Move to top
            </Button>
            <Button variant='outline' size='sm' onClick={() => moveSelection('bottom')}>
              <IconPlaceholder
                lucide='ArrowDownIcon'
                tabler='IconArrowDown'
                hugeicons='ArrowDownIcon'
                phosphor='ArrowDownIcon'
                remixicon='RiArrowDownLine'
                className='size-4'
              />
              Move to bottom
            </Button>
            <Button variant='outline' size='sm' onClick={() => setSelectedIds([])}>
              Clear selection
            </Button>
          </div>
        </div>
      )}

      <DndContext
        id='datatable-drag-and-drop-02'
        sensors={sensors}
        collisionDetection={closestCenter}
        autoScroll={false}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
      >
        <Table>
          <TableHeader>
            <TableRow className='bg-background hover:bg-background has-aria-expanded:bg-background h-10'>
              <TableHead className='w-10' />
              <TableHead className='w-10'>
                <Checkbox
                  aria-label='Select all tickets on this page'
                  checked={allVisibleSelected}
                  onCheckedChange={toggleVisible}
                />
              </TableHead>
              {columnOrder.map((id, index) => (
                <TableHead key={id} className={COLUMN_HEAD_CLASS[id]}>
                  <ColumnHeaderMenu
                    id={id}
                    sort={sort}
                    onSort={handleSort}
                    onClearSort={handleClearSort}
                    canMoveLeft={index > 0}
                    canMoveRight={index < columnOrder.length - 1}
                    onMove={moveColumn}
                  />
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {pageItems.map(item => (
              <TicketRow
                key={item.id}
                item={item}
                rank={items.indexOf(item) + 1}
                selected={selectedSet.has(item.id)}
                dragging={dragGroupSet.has(item.id) && activeId !== null}
                dropPosition={dropPositionFor(item)}
                columnOrder={columnOrder}
                onToggle={toggleRow}
              />
            ))}
            {visibleItems.length === 0 && (
              <TableRow>
                <TableCell colSpan={11} className='text-muted-foreground h-24 text-center'>
                  {searching ? `No tickets match "${query.trim()}".` : 'No tickets in the queue.'}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        <DragOverlay>
          {activeItem ? (
            <div className='bg-background flex items-center gap-3 rounded-lg border px-4 py-2 text-sm shadow-lg'>
              <IconPlaceholder
                lucide='GripVerticalIcon'
                tabler='IconGripVertical'
                hugeicons='DragDropVerticalIcon'
                phosphor='DotsSixVerticalIcon'
                remixicon='RiDraggable'
                className='size-4'
              />
              <span className='font-medium'>
                {dragGroupIds.length > 1 ? `${dragGroupIds.length} tickets` : activeItem.subject}
              </span>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      <div className='flex flex-col gap-4 border-t p-4'>
        <div className='flex flex-wrap justify-center gap-4 sm:items-center sm:justify-between'>
          <p className='text-muted-foreground text-sm whitespace-nowrap'>
            {selectedIds.length} of {items.length} selected • {rangeStart}-{rangeEnd} of {visibleItems.length}
          </p>

          <div className='flex gap-4 max-sm:flex-wrap max-sm:justify-center sm:items-center sm:gap-6'>
            <div className='flex items-center gap-2'>
              <span className='text-muted-foreground text-sm whitespace-nowrap'>Rows per page</span>
              <Select
                items={PAGE_SIZE_ITEMS}
                value={`${pageSize}`}
                onValueChange={(value: string | null) => {
                  if (!value) return
                  setPageSize(Number(value))
                  setPageIndex(0)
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

            <div className='flex items-center gap-1.5'>
              <Button
                className='disabled:pointer-events-none disabled:opacity-50'
                variant='ghost'
                size='icon-sm'
                onClick={() => setPageIndex(currentPage - 1)}
                disabled={currentPage === 0}
                aria-label='Go to previous page'
              >
                <IconPlaceholder
                  lucide='ChevronLeftIcon'
                  tabler='IconChevronLeft'
                  hugeicons='ArrowLeft01Icon'
                  phosphor='CaretLeftIcon'
                  remixicon='RiArrowLeftSLine'
                  className='size-4'
                  aria-hidden='true'
                />
              </Button>

              {showLeftEllipsis && <span className='text-muted-foreground px-1 text-sm'>...</span>}

              {pages.map(page => {
                const isActive = page === currentPage + 1

                return (
                  <Button
                    key={page}
                    size='icon-sm'
                    variant={isActive ? 'secondary' : 'ghost'}
                    onClick={() => setPageIndex(page - 1)}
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
                onClick={() => setPageIndex(currentPage + 1)}
                disabled={currentPage >= pageCount - 1}
                aria-label='Go to next page'
              >
                <IconPlaceholder
                  lucide='ChevronRightIcon'
                  tabler='IconChevronRight'
                  hugeicons='ArrowRight01Icon'
                  phosphor='CaretRightIcon'
                  remixicon='RiArrowRightSLine'
                  className='size-4'
                  aria-hidden='true'
                />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DataTableBulkDrag
