'use client'

import { useMemo, useRef, useState } from 'react'

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type Modifier
} from '@dnd-kit/core'
import { restrictToVerticalAxis } from '@dnd-kit/modifiers'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { toast } from 'sonner'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { buttonVariants, Button } from '@/components/ui/button'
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

export type TaskKind = 'feature' | 'bug' | 'chore' | 'spike'
export type TaskStatus = 'queued' | 'building' | 'qa' | 'blocked' | 'shipped'

export type Item = {
  id: string
  title: string
  kind: TaskKind
  owner: string
  avatar: string
  team: string
  cycle: string
  due: string
  status: TaskStatus
  effort: number
}

const KIND_META: Record<TaskKind, { label: string }> = {
  feature: { label: 'Feature' },
  bug: { label: 'Bug' },
  chore: { label: 'Chore' },
  spike: { label: 'Spike' }
}

const TaskKindIcon = ({ kind }: { kind: TaskKind }) => {
  switch (kind) {
    case 'feature':
      return (
        <IconPlaceholder
          lucide='SmartphoneIcon'
          tabler='IconDeviceMobile'
          hugeicons='SmartPhone01Icon'
          phosphor='DeviceMobileCameraIcon'
          remixicon='RiSmartphoneLine'
          className='size-4'
        />
      )
    case 'bug':
      return (
        <IconPlaceholder
          lucide='BugIcon'
          tabler='IconBug'
          hugeicons='Bug01Icon'
          phosphor='BugIcon'
          remixicon='RiBugLine'
          className='size-4'
        />
      )
    case 'chore':
      return (
        <IconPlaceholder
          lucide='WrenchIcon'
          tabler='IconTool'
          hugeicons='Wrench01Icon'
          phosphor='WrenchIcon'
          remixicon='RiWrenchLine'
          className='size-4'
        />
      )
    case 'spike':
      return (
        <IconPlaceholder
          lucide='AtomIcon'
          tabler='IconAtom'
          hugeicons='Atom02Icon'
          phosphor='AtomIcon'
          remixicon='RiAtomLine'
          className='size-4'
        />
      )
  }
}

const STATUS_META: Record<TaskStatus, { label: string; className: string }> = {
  queued: { label: 'Queued', className: 'bg-primary/10 border-0 text-muted-foreground' },
  building: {
    label: 'Building',
    className: 'bg-sky-600/10 text-sky-600 border-0 dark:bg-sky-400/10 dark:text-sky-400'
  },
  qa: {
    label: 'In QA',
    className: 'bg-amber-600/10 text-amber-600 border-0 dark:bg-amber-400/10 dark:text-amber-400'
  },
  blocked: { label: 'Blocked', className: 'border-0 bg-destructive/10 text-destructive' },
  shipped: {
    label: 'Shipped',
    className: 'bg-emerald-600/10 text-emerald-600 border-0 dark:bg-emerald-400/10 dark:text-emerald-400'
  }
}

const PAGE_SIZE_ITEMS = [
  { label: '5', value: '5' },
  { label: '10', value: '10' },
  { label: '20', value: '20' }
]

const DEFAULT_PAGE_SIZE = 10

const formatDue = (due: string) =>
  new Date(due).toLocaleDateString('en-US', { month: 'short', day: '2-digit', timeZone: 'UTC' })

const CYCLE_ALL = 'all'

type ColumnId = 'rank' | 'task' | 'owner' | 'team' | 'cycle' | 'due' | 'status' | 'effort'

type SortDirection = 'asc' | 'desc'

type SortState = { id: ColumnId; direction: SortDirection } | null

const COLUMN_LABELS: Record<ColumnId, string> = {
  rank: 'Rank',
  task: 'Task',
  owner: 'Owner',
  team: 'Team',
  cycle: 'Cycle',
  due: 'Due',
  status: 'Status',
  effort: 'Effort'
}

const DEFAULT_COLUMN_ORDER: ColumnId[] = ['rank', 'task', 'owner', 'team', 'cycle', 'due', 'status', 'effort']

const COLUMN_HEAD_CLASS: Partial<Record<ColumnId, string>> = {
  rank: 'w-16'
}

const compareColumn = (items: Item[], id: ColumnId, a: Item, b: Item) => {
  switch (id) {
    case 'rank':
      return items.indexOf(a) - items.indexOf(b)
    case 'task':
      return a.title.localeCompare(b.title)
    case 'owner':
      return a.owner.localeCompare(b.owner)
    case 'team':
      return a.team.localeCompare(b.team)
    case 'cycle':
      return a.cycle.localeCompare(b.cycle)
    case 'due':
      return new Date(a.due).getTime() - new Date(b.due).getTime()
    case 'status':
      return a.status.localeCompare(b.status)
    case 'effort':
      return a.effort - b.effort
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
    case 'task':
      return (
        <TableCell key={id} className='min-w-64'>
          <div className='flex items-center gap-3'>
            <div className='bg-muted/50 flex size-9 shrink-0 items-center justify-center rounded-lg border'>
              <TaskKindIcon kind={item.kind} />
            </div>
            <div className='min-w-0'>
              <p className='truncate font-medium'>{item.title}</p>
              <p className='text-muted-foreground text-xs'>
                {item.id} • {KIND_META[item.kind].label}
              </p>
            </div>
          </div>
        </TableCell>
      )
    case 'owner':
      return (
        <TableCell key={id}>
          <div className='flex items-center gap-2'>
            <Avatar className='size-7 shrink-0'>
              <AvatarImage src={item.avatar} alt={item.owner} />
              <AvatarFallback>{item.owner.charAt(0)}</AvatarFallback>
            </Avatar>
            <span className='leading-none whitespace-nowrap'>{item.owner}</span>
          </div>
        </TableCell>
      )
    case 'team':
      return (
        <TableCell key={id} className='text-muted-foreground whitespace-nowrap'>
          {item.team}
        </TableCell>
      )
    case 'cycle':
      return (
        <TableCell key={id} className='text-muted-foreground whitespace-nowrap'>
          {item.cycle}
        </TableCell>
      )
    case 'due':
      return (
        <TableCell key={id} className='whitespace-nowrap'>
          {formatDue(item.due)}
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
    case 'effort':
      return (
        <TableCell key={id} className='whitespace-nowrap tabular-nums'>
          {item.effort} <span className='text-muted-foreground'>pts</span>
        </TableCell>
      )
  }
}

type RowProps = {
  item: Item
  rank: number
  total: number
  columnOrder: ColumnId[]
  onMove: (id: string, where: 'top' | 'bottom' | 'up' | 'down') => void
  onRemove: (id: string) => void
}

const SortableRow = ({ item, rank, total, columnOrder, onMove, onRemove }: RowProps) => {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id
  })

  return (
    <TableRow
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn('bg-background relative focus-visible:outline-none', isDragging && 'bg-muted z-10 shadow-lg')}
    >
      <TableCell className='w-10'>
        <Button
          variant='ghost'
          size='icon-sm'
          ref={setActivatorNodeRef}
          type='button'
          aria-label={`Reorder ${item.title}`}
          className='text-muted-foreground hover:text-foreground flex cursor-grab touch-none items-center focus-visible:outline-none active:cursor-grabbing'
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
      {columnOrder.map(id => renderColumnCell(id, item, rank))}
      <TableCell className='w-12 text-center last:pr-4'>
        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label={`Actions for ${item.title}`}
            className={buttonVariants({ variant: 'ghost', size: 'icon', className: 'size-8' })}
          >
            <IconPlaceholder
              lucide='EllipsisIcon'
              tabler='IconDots'
              hugeicons='MoreHorizontalIcon'
              phosphor='DotsThreeIcon'
              remixicon='RiMoreLine'
              className='size-4'
            />
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end' className='w-44'>
            <DropdownMenuGroup>
              <DropdownMenuItem disabled={rank === 1} onClick={() => onMove(item.id, 'up')}>
                <IconPlaceholder
                  lucide='ChevronUpIcon'
                  tabler='IconChevronUp'
                  hugeicons='ArrowUp01Icon'
                  phosphor='CaretUpIcon'
                  remixicon='RiArrowUpSLine'
                  className='size-4'
                />{' '}
                Move up
              </DropdownMenuItem>
              <DropdownMenuItem disabled={rank === total} onClick={() => onMove(item.id, 'down')}>
                <IconPlaceholder
                  lucide='ChevronDownIcon'
                  tabler='IconChevronDown'
                  hugeicons='ArrowDown01Icon'
                  phosphor='CaretDownIcon'
                  remixicon='RiArrowDownSLine'
                  className='size-4'
                />{' '}
                Move down
              </DropdownMenuItem>
              <DropdownMenuItem disabled={rank === 1} onClick={() => onMove(item.id, 'top')}>
                <IconPlaceholder
                  lucide='ArrowUpIcon'
                  tabler='IconArrowUp'
                  hugeicons='ArrowUpIcon'
                  phosphor='ArrowUpIcon'
                  remixicon='RiArrowUpLine'
                  className='size-4'
                />{' '}
                Move to top
              </DropdownMenuItem>
              <DropdownMenuItem disabled={rank === total} onClick={() => onMove(item.id, 'bottom')}>
                <IconPlaceholder
                  lucide='ArrowDownIcon'
                  tabler='IconArrowDown'
                  hugeicons='ArrowDownIcon'
                  phosphor='ArrowDownIcon'
                  remixicon='RiArrowDownLine'
                  className='size-4'
                />{' '}
                Move to bottom
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant='destructive' onClick={() => onRemove(item.id)}>
              <IconPlaceholder
                lucide='Trash2Icon'
                tabler='IconTrash'
                hugeicons='Delete02Icon'
                phosphor='TrashIcon'
                remixicon='RiDeleteBinLine'
                className='size-4'
              />{' '}
              Remove from sprint
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  )
}

const DataTableDragAndDrop = ({ data }: { data: Item[] }) => {
  const [items, setItems] = useState<Item[]>(data)
  const [history, setHistory] = useState<Item[][]>([])
  const [cycle, setCycle] = useState(CYCLE_ALL)
  const [query, setQuery] = useState('')
  const [columnOrder, setColumnOrder] = useState<ColumnId[]>(DEFAULT_COLUMN_ORDER)
  const [sort, setSort] = useState<SortState>(null)
  const [pageIndex, setPageIndex] = useState(0)
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)

  const initialOrder = useMemo(() => data, [data])
  const cycles = useMemo(() => Array.from(new Set(data.map(item => item.cycle))), [data])

  const cycleItems = useMemo(
    () => [{ label: 'All cycles', value: CYCLE_ALL }, ...cycles.map(name => ({ label: name, value: name }))],
    [cycles]
  )

  const normalizedQuery = query.trim().toLowerCase()
  const searching = normalizedQuery.length > 0

  const visibleItems = useMemo(() => {
    const byCycle = cycle === CYCLE_ALL ? items : items.filter(item => item.cycle === cycle)

    const matched = !searching
      ? byCycle
      : byCycle.filter(
          item =>
            item.title.toLowerCase().includes(normalizedQuery) ||
            item.id.toLowerCase().includes(normalizedQuery) ||
            item.owner.toLowerCase().includes(normalizedQuery)
        )

    if (!sort) return matched

    return [...matched].sort((a, b) => {
      const result = compareColumn(items, sort.id, a, b)

      return sort.direction === 'asc' ? result : -result
    })
  }, [items, cycle, searching, normalizedQuery, sort])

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

  const { pages, showLeftEllipsis, showRightEllipsis } = usePagination({
    currentPage: currentPage + 1,
    totalPages: pageCount,
    paginationItemsToDisplay: 5
  })

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const tableBodyRef = useRef<HTMLTableSectionElement>(null)

  const restrictToTableBody: Modifier = ({ transform, draggingNodeRect }) => {
    const container = tableBodyRef.current

    if (!container || !draggingNodeRect) return transform

    const containerRect = container.getBoundingClientRect()

    return {
      ...transform,
      y: Math.min(
        Math.max(transform.y, containerRect.top - draggingNodeRect.top),
        containerRect.bottom - draggingNodeRect.bottom
      )
    }
  }

  const isDefaultOrder = items.every((item, index) => item.id === initialOrder[index]?.id)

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

  const restore = (snapshot: Item[]) => {
    setItems(snapshot)
    setHistory(prev => prev.slice(0, -1))
  }

  const undo = () => {
    const previous = history[history.length - 1]

    if (previous) restore(previous)
  }

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return
    const from = items.findIndex(item => item.id === active.id)
    const to = items.findIndex(item => item.id === over.id)

    if (from === -1 || to === -1) return
    const moved = items[from]

    commit(arrayMove(items, from, to), `Moved ${moved.id} to #${to + 1}`)
  }

  const handleMove = (id: string, where: 'top' | 'bottom' | 'up' | 'down') => {
    const index = items.findIndex(item => item.id === id)

    if (index === -1) return

    const target =
      where === 'top'
        ? 0
        : where === 'bottom'
          ? items.length - 1
          : where === 'up'
            ? Math.max(0, index - 1)
            : Math.min(items.length - 1, index + 1)

    if (target === index) return

    commit(arrayMove(items, index, target), `${id} moved to ${where}`)
  }

  const handleRemove = (id: string) => {
    const removed = items.find(item => item.id === id)

    if (!removed) return
    commit(
      items.filter(item => item.id !== id),
      `${removed.id} removed from sprint`
    )
  }

  const handleReset = () => {
    if (isDefaultOrder) return
    setItems(initialOrder)
    setHistory([])
    toast('Order reset to default')
  }

  return (
    <div className='w-full'>
      <div className='flex flex-wrap items-center justify-between gap-4 border-b p-4'>
        <div>
          <h3 className='text-lg font-semibold'>Release Queue</h3>
          <p className='text-muted-foreground text-sm'>
            Drag to reprioritize • {items.length} {items.length === 1 ? 'item' : 'items'}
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
              placeholder='Search tasks'
              aria-label='Search tasks'
              className='h-8 w-56 pl-8'
            />
          </div>
          <Select
            items={cycleItems}
            value={cycle}
            onValueChange={value => {
              setCycle(value ?? CYCLE_ALL)
              setPageIndex(0)
            }}
          >
            <SelectTrigger className='w-full sm:w-40'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value={CYCLE_ALL}>All cycles</SelectItem>
                {cycles.map(name => (
                  <SelectItem key={name} value={name}>
                    {name}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          <Button variant='outline' onClick={handleReset}>
            <IconPlaceholder
              lucide='RotateCcwIcon'
              tabler='IconRotate2'
              hugeicons='RefreshIcon'
              phosphor='ArrowCounterClockwiseIcon'
              remixicon='RiResetLeftLine'
              className='size-4'
            />{' '}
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

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        modifiers={[restrictToVerticalAxis, restrictToTableBody]}
        autoScroll={false}
        onDragEnd={handleDragEnd}
      >
        <Table>
          <TableHeader>
            <TableRow className='bg-background hover:bg-background has-aria-expanded:bg-background h-10'>
              <TableHead className='w-10' />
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
              <TableHead className='w-12 text-center last:pr-4'>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody ref={tableBodyRef}>
            <SortableContext items={pageItems.map(item => item.id)} strategy={verticalListSortingStrategy}>
              {pageItems.map(item => (
                <SortableRow
                  key={item.id}
                  item={item}
                  rank={items.indexOf(item) + 1}
                  total={items.length}
                  columnOrder={columnOrder}
                  onMove={handleMove}
                  onRemove={handleRemove}
                />
              ))}
            </SortableContext>
            {visibleItems.length === 0 && (
              <TableRow>
                <TableCell colSpan={10} className='text-muted-foreground h-24 text-center'>
                  {searching ? `No tasks match "${query.trim()}".` : 'No tasks in this cycle.'}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </DndContext>

      <div className='flex flex-wrap items-center justify-between gap-4 border-t px-4 py-3 text-sm max-sm:justify-center'>
        <p className='text-muted-foreground text-sm whitespace-nowrap'>
          Showing <span className='text-foreground font-medium'>{rangeStart}</span> to{' '}
          <span className='text-foreground font-medium'>{rangeEnd}</span> of{' '}
          <span className='text-foreground font-medium'>{visibleItems.length}</span> tasks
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
  )
}

export default DataTableDragAndDrop
