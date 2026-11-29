'use client'

import { Fragment, useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'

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
  type DragStartEvent
} from '@dnd-kit/core'
import { restrictToVerticalAxis } from '@dnd-kit/modifiers'
import { toast } from 'sonner'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button, buttonVariants } from '@/components/ui/button'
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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

import { cn } from '@/lib/utils'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

export type StatusId = 'todo' | 'progress' | 'done'
export type Priority = 'P0' | 'P1' | 'P2' | 'P3'
export type SortKey = 'manual' | 'due' | 'priority' | 'effort'
export type SortDirection = 'asc' | 'desc'

export type Item = {
  id: string
  title: string
  assignee: string
  avatar: string
  priority: Priority
  due: string
  dueDate: string
  overdue?: boolean
  effort: number
  status: StatusId
}

type Column = {
  id: StatusId
  label: string
  dotClassName: string
  limit?: number
}

const COLUMNS: Column[] = [
  { id: 'todo', label: 'To do', dotClassName: 'bg-muted-foreground' },
  { id: 'progress', label: 'In progress', dotClassName: 'bg-sky-600 dark:bg-sky-400', limit: 3 },
  { id: 'done', label: 'Done', dotClassName: 'bg-emerald-600 dark:bg-emerald-400' }
]

const PRIORITIES: Priority[] = ['P0', 'P1', 'P2', 'P3']

const PREVIEW_COUNT = 3

const PRIORITY_META: Record<Priority, { label: string; className: string; badgeClassName: string }> = {
  P0: {
    label: 'P0 · Urgent',
    className: 'text-destructive',
    badgeClassName: 'text-destructive border-destructive/30 aria-pressed:bg-destructive/10'
  },
  P1: {
    label: 'P1 · High',
    className: 'text-amber-600 dark:text-amber-400',
    badgeClassName:
      'text-amber-600 border-amber-600/30 aria-pressed:bg-amber-600/10 dark:text-amber-400 dark:border-amber-400/30 dark:aria-pressed:bg-amber-400/10'
  },
  P2: {
    label: 'P2 · Normal',
    className: 'text-blue-600 dark:text-blue-400',
    badgeClassName:
      'text-blue-600 border-blue-600/30 aria-pressed:bg-blue-600/10 dark:text-blue-400 dark:border-blue-400/30 dark:aria-pressed:bg-blue-400/10'
  },
  P3: {
    label: 'P3 · Low',
    className: 'text-primary/80',
    badgeClassName: 'text-primary/80 border-primary/30 aria-pressed:bg-primary/10'
  }
}

const getInitials = (name: string) =>
  name
    .split(' ')
    .map(part => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

const moveIndex = (list: Item[], from: number, to: number) => {
  const next = [...list]
  const [moved] = next.splice(from, 1)

  next.splice(to, 0, moved)

  return next
}

const SORT_LABEL: Record<SortKey, string> = {
  manual: 'Manual',
  due: 'Due date',
  priority: 'Priority',
  effort: 'Effort'
}

const sortRows = (rows: Item[], sort: SortKey, direction: SortDirection) => {
  if (sort === 'manual') return rows

  const sorted = [...rows].sort((a, b) => {
    if (sort === 'due') return a.dueDate.localeCompare(b.dueDate)
    if (sort === 'priority') return PRIORITIES.indexOf(a.priority) - PRIORITIES.indexOf(b.priority)

    return a.effort - b.effort
  })

  return direction === 'desc' ? sorted.reverse() : sorted
}

const isColumnId = (value: string): value is StatusId => COLUMNS.some(column => column.id === value)

type EffortBarProps = {
  effort: number
}

const EffortBar = ({ effort }: EffortBarProps) => (
  <div className='flex items-center gap-2'>
    <div className='flex items-center gap-0.5' aria-hidden='true'>
      {Array.from({ length: effort }).map((_, index) => (
        <span key={index} className='bg-primary/80 h-2 w-1.5 rounded-[2px]' />
      ))}
    </div>
    <span className='text-muted-foreground text-xs tabular-nums'>{effort} pts</span>
  </div>
)

const TaskDragPreview = ({ item, widths }: { item: Item; widths: number[] | null }) => {
  const priority = PRIORITY_META[item.priority]

  const cellStyle = (index: number): CSSProperties | undefined =>
    widths?.[index] !== undefined ? { width: widths[index], flex: `0 0 ${widths[index]}px` } : undefined

  return (
    <div className='bg-background flex items-center overflow-hidden rounded-lg border p-3 text-sm shadow-lg'>
      <div style={cellStyle(0)} className={cn('shrink-0', !widths && 'pr-3')}>
        <IconPlaceholder
          lucide='GripVerticalIcon'
          tabler='IconGripVertical'
          hugeicons='DragDropVerticalIcon'
          phosphor='DotsSixVerticalIcon'
          remixicon='RiDraggable'
          className='text-muted-foreground size-4'
        />
      </div>
      <div style={cellStyle(1)} className={cn('min-w-0 overflow-hidden', !widths && 'flex-1 pr-3')}>
        <p className='truncate font-medium'>{item.title}</p>
        <p className='text-muted-foreground truncate font-mono text-xs'>TSK-{item.id.replace('tsk-', '')}</p>
      </div>
      <div style={cellStyle(2)} className={cn('min-w-0 overflow-hidden', !widths && 'flex-1 pr-3')}>
        <div className='flex items-center gap-2'>
          <Avatar className='size-6 shrink-0'>
            <AvatarImage src={item.avatar} alt={item.assignee} />
            <AvatarFallback className='text-[10px]'>{getInitials(item.assignee)}</AvatarFallback>
          </Avatar>
          <span className='truncate'>{item.assignee}</span>
        </div>
      </div>
      <div style={cellStyle(3)} className={cn('min-w-0 overflow-hidden', !widths && 'flex-1 pr-3')}>
        <div className='flex items-center gap-2'>
          <IconPlaceholder
            lucide='FlagIcon'
            tabler='IconFlag'
            hugeicons='Flag02Icon'
            phosphor='FlagIcon'
            remixicon='RiFlagLine'
            className={cn('size-4 shrink-0', priority.className)}
          />
          <span className='truncate'>{priority.label}</span>
        </div>
      </div>
      <div style={cellStyle(4)} className={cn('min-w-0 overflow-hidden', !widths && 'flex-1 pr-3')}>
        <span className={cn('truncate', item.overdue && 'text-destructive font-medium')}>{item.due}</span>
        {item.overdue && <span className='text-destructive block text-xs'>Overdue</span>}
      </div>
      <div style={cellStyle(5)} className={cn('min-w-0 overflow-hidden', !widths && 'flex-1 pr-3')}>
        <EffortBar effort={item.effort} />
      </div>
      <div style={cellStyle(6)} className='shrink-0 text-center'>
        <div className={buttonVariants({ variant: 'ghost', size: 'icon', className: 'size-8 opacity-0' })}>
          <IconPlaceholder
            lucide='EllipsisIcon'
            tabler='IconDots'
            hugeicons='MoreHorizontalIcon'
            phosphor='DotsThreeIcon'
            remixicon='RiMoreLine'
            className='size-4'
          />
        </div>
      </div>
    </div>
  )
}

type TaskRowProps = {
  item: Item
  dragging: boolean
  onMove: (id: string, status: StatusId) => void
  onKeyNav: (event: React.KeyboardEvent<HTMLTableRowElement>, id: string) => void
  registerRow: (id: string, node: HTMLElement | null) => void
}

const TaskRow = ({ item, dragging, onMove, onKeyNav, registerRow }: TaskRowProps) => {
  const { attributes, listeners, setNodeRef: setDragRef, isDragging } = useDraggable({ id: item.id })
  const { setNodeRef: setDropRef, isOver } = useDroppable({ id: item.id })

  const setRowRef = (node: HTMLElement | null) => {
    setDragRef(node)
    setDropRef(node)
    registerRow(item.id, node)
  }

  const priority = PRIORITY_META[item.priority]
  const otherColumns = COLUMNS.filter(column => column.id !== item.status)

  return (
    <TableRow
      ref={setRowRef}
      tabIndex={0}
      aria-label={`${item.title}, ${COLUMNS.find(column => column.id === item.status)?.label}`}
      onKeyDown={event => onKeyNav(event, item.id)}
      className={cn(
        'bg-background focus-visible:bg-primary/5 focus-visible:outline-none',
        (dragging || isDragging) && 'opacity-50',
        isOver && !isDragging && 'bg-primary/5'
      )}
    >
      <TableCell className='w-10'>
        <Button
          variant='ghost'
          size='icon-sm'
          type='button'
          aria-label={`Drag ${item.title}`}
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
      <TableCell className='min-w-64'>
        <p className='truncate font-medium'>{item.title}</p>
        <p className='text-muted-foreground font-mono text-xs'>TSK-{item.id.replace('tsk-', '')}</p>
      </TableCell>
      <TableCell>
        <div className='flex items-center gap-2'>
          <Avatar className='size-6 shrink-0'>
            <AvatarImage src={item.avatar} alt={item.assignee} />
            <AvatarFallback className='text-[10px]'>{getInitials(item.assignee)}</AvatarFallback>
          </Avatar>
          <span className='whitespace-nowrap'>{item.assignee}</span>
        </div>
      </TableCell>
      <TableCell>
        <div className='flex items-center gap-2'>
          <IconPlaceholder
            lucide='FlagIcon'
            tabler='IconFlag'
            hugeicons='Flag02Icon'
            phosphor='FlagIcon'
            remixicon='RiFlagLine'
            className={cn('size-4 shrink-0', priority.className)}
          />
          <span className='whitespace-nowrap'>{priority.label}</span>
        </div>
      </TableCell>
      <TableCell>
        <div className='flex flex-col'>
          <span className={cn('whitespace-nowrap', item.overdue && 'text-destructive font-medium')}>{item.due}</span>
          {item.overdue && <span className='text-destructive text-xs'>Overdue</span>}
        </div>
      </TableCell>
      <TableCell>
        <EffortBar effort={item.effort} />
      </TableCell>
      <TableCell className='w-28 pr-6 text-center'>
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
          <DropdownMenuContent align='end' className='w-35'>
            <DropdownMenuGroup>
              <DropdownMenuLabel className='font-medium'>Move to</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {otherColumns.map(column => (
                <DropdownMenuItem key={column.id} onClick={() => onMove(item.id, column.id)}>
                  {column.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  )
}

type GroupHeaderProps = {
  column: Column
  count: number
  effort: number
  share: number
  wipCount: number
  collapsed: boolean
  onToggle: (id: StatusId) => void
}

const GroupHeader = ({ column, count, effort, share, collapsed, onToggle }: GroupHeaderProps) => {
  const { setNodeRef, isOver } = useDroppable({ id: column.id })

  return (
    <TableRow ref={setNodeRef} className={cn('hover:bg-background h-11', isOver && 'bg-primary/10')}>
      <TableCell colSpan={8} className='py-0'>
        <div className='flex flex-wrap items-center gap-4'>
          <Button
            variant='secondary'
            size='icon-sm'
            aria-label={collapsed ? `Show ${column.label}` : `Hide ${column.label}`}
            aria-expanded={!collapsed}
            onClick={() => onToggle(column.id)}
          >
            {collapsed ? (
              <IconPlaceholder
                lucide='ChevronRightIcon'
                tabler='IconChevronRight'
                hugeicons='ArrowRight01Icon'
                phosphor='CaretRightIcon'
                remixicon='RiArrowRightSLine'
                className='size-4'
              />
            ) : (
              <IconPlaceholder
                lucide='ChevronDownIcon'
                tabler='IconChevronDown'
                hugeicons='ArrowDown01Icon'
                phosphor='CaretDownIcon'
                remixicon='RiArrowDownSLine'
                className='size-4'
              />
            )}
          </Button>
          <span className={cn('size-2.5 rounded-full', column.dotClassName)} />
          <span className='font-semibold'>{column.label}</span>
          <span className='text-muted-foreground text-sm tabular-nums'>
            {count} {count === 1 ? 'task' : 'tasks'} • {effort} pts
          </span>
          <div className='ml-auto flex items-center gap-3'>
            <div className='bg-primary/10 h-1.5 w-32 overflow-hidden rounded-full'>
              <div
                className={cn('h-full rounded-full transition-all', column.dotClassName)}
                style={{ width: `${share}%` }}
              />
            </div>
          </div>
        </div>
      </TableCell>
    </TableRow>
  )
}

const DataTableStatusBoard = ({ data }: { data: Item[] }) => {
  const [items, setItems] = useState<Item[]>(data)
  const [history, setHistory] = useState<Item[][]>([])
  const [collapsed, setCollapsed] = useState<StatusId[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [dragWidths, setDragWidths] = useState<number[] | null>(null)
  const [expandedGroups, setExpandedGroups] = useState<StatusId[]>([])
  const [priorityFilter, setPriorityFilter] = useState<Priority[]>([])
  const [assigneeFilter, setAssigneeFilter] = useState<string[]>([])

  const [sort, setSort] = useState<SortKey>('manual')
  const [direction, setDirection] = useState<SortDirection>('asc')

  const rowRefs = useRef(new Map<string, HTMLElement>())
  const pendingFocus = useRef<string | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 6 } }),
    useSensor(KeyboardSensor)
  )

  useEffect(() => {
    if (!pendingFocus.current) return

    rowRefs.current.get(pendingFocus.current)?.focus()
    pendingFocus.current = null
  }, [items, expandedGroups])

  const assignees = useMemo(() => Array.from(new Set(data.map(item => item.assignee))).sort(), [data])

  const visibleItems = items.filter(
    item =>
      (priorityFilter.length === 0 || priorityFilter.includes(item.priority)) &&
      (assigneeFilter.length === 0 || assigneeFilter.includes(item.assignee))
  )

  const filtersActive = priorityFilter.length > 0 || assigneeFilter.length > 0
  const totalEffort = items.reduce((sum, item) => sum + item.effort, 0)
  const activeItem = items.find(item => item.id === activeId)

  const columnRows = (status: StatusId) =>
    sortRows(
      visibleItems.filter(item => item.status === status),
      sort,
      direction
    )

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

  const toggleCollapsed = (id: StatusId) => {
    setCollapsed(prev => (prev.includes(id) ? prev.filter(entry => entry !== id) : [...prev, id]))
  }

  const toggleExpanded = (id: StatusId) => {
    setExpandedGroups(prev => (prev.includes(id) ? prev.filter(entry => entry !== id) : [...prev, id]))
  }

  const togglePriority = (priority: Priority) => {
    setPriorityFilter(prev =>
      prev.includes(priority) ? prev.filter(entry => entry !== priority) : [...prev, priority]
    )
  }

  const toggleAssignee = (name: string) => {
    setAssigneeFilter(prev => (prev.includes(name) ? prev.filter(entry => entry !== name) : [...prev, name]))
  }

  const clearFilters = () => {
    setPriorityFilter([])
    setAssigneeFilter([])
  }

  const labelFor = (status: StatusId) => COLUMNS.find(column => column.id === status)?.label ?? status

  const moveToStatus = (moving: Item, status: StatusId, overItemId: string | null) => {
    const without = items.filter(item => item.id !== moving.id)
    const moved: Item = { ...moving, status }
    let insertAt: number

    if (overItemId) {
      insertAt = without.findIndex(item => item.id === overItemId)
    } else {
      let lastIndex = -1

      without.forEach((item, index) => {
        if (item.status === status) lastIndex = index
      })

      insertAt = lastIndex + 1
    }

    return [...without.slice(0, insertAt), moved, ...without.slice(insertAt)]
  }

  const handleDragStart = ({ active }: DragStartEvent) => {
    const id = String(active.id)

    setActiveId(id)

    const node = rowRefs.current.get(id)

    setDragWidths(node ? Array.from(node.children).map(cell => (cell as HTMLElement).offsetWidth) : null)
  }

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    setActiveId(null)
    setDragWidths(null)

    if (!over) return

    const activeKey = String(active.id)
    const overKey = String(over.id)
    const moving = items.find(item => item.id === activeKey)

    if (!moving || activeKey === overKey) return

    const overItem = items.find(item => item.id === overKey)

    if (overItem && overItem.status === moving.status) {
      if (sort !== 'manual') {
        toast('Clear the table sort to reorder tasks')

        return
      }

      const from = items.findIndex(item => item.id === activeKey)
      const to = items.findIndex(item => item.id === overKey)

      commit(moveIndex(items, from, to), `"${moving.title}" reordered`)

      return
    }

    const targetStatus = overItem ? overItem.status : isColumnId(overKey) ? overKey : null

    if (!targetStatus) return

    commit(
      moveToStatus(moving, targetStatus, overItem ? overItem.id : null),
      `"${moving.title}" moved to ${labelFor(targetStatus)}`
    )
  }

  const handleMove = (id: string, status: StatusId) => {
    const moving = items.find(item => item.id === id)

    if (!moving || moving.status === status) return

    commit(moveToStatus(moving, status, null), `"${moving.title}" moved to ${labelFor(status)}`)
  }

  const handleKeyNav = (event: KeyboardEvent<HTMLTableRowElement>, id: string) => {
    const item = items.find(entry => entry.id === id)

    if (!item) return

    const columnIndex = COLUMNS.findIndex(column => column.id === item.status)
    const rows = columnRows(item.status)
    const rowIndex = rows.findIndex(entry => entry.id === id)

    const focusAt = (status: StatusId, index: number) => {
      const target = columnRows(status)[index]

      if (!target) return

      if (index >= PREVIEW_COUNT && !expandedGroups.includes(status)) {
        pendingFocus.current = target.id
        setExpandedGroups(prev => [...prev, status])

        return
      }

      rowRefs.current.get(target.id)?.focus()
    }

    const adjacentColumn = (step: number) => COLUMNS[columnIndex + step]

    if (event.shiftKey && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      const target = adjacentColumn(event.key === 'ArrowLeft' ? -1 : 1)

      event.preventDefault()

      if (!target) return

      pendingFocus.current = id
      handleMove(id, target.id)

      return
    }

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        focusAt(item.status, rowIndex + 1)
        break
      case 'ArrowUp':
        event.preventDefault()
        if (rowIndex > 0) focusAt(item.status, rowIndex - 1)
        break
      case 'ArrowLeft':

      case 'ArrowRight': {
        event.preventDefault()

        const target = adjacentColumn(event.key === 'ArrowLeft' ? -1 : 1)

        if (!target) return

        focusAt(target.id, Math.min(rowIndex, columnRows(target.id).length - 1))
        break
      }

      default:
        break
    }
  }

  const handleReset = () => {
    setItems(data)
    setHistory([])
    setCollapsed([])
    setExpandedGroups([])
    setPriorityFilter([])
    setAssigneeFilter([])
    setSort('manual')
    setDirection('asc')
    toast('Board reset to default')
  }

  return (
    <div className='w-full'>
      <div className='flex flex-wrap items-center justify-between gap-4 border-b p-4'>
        <div>
          <h3 className='text-lg font-semibold'>Release board</h3>
          <p className='text-muted-foreground text-sm'>
            Drag a task into another column to change its status • {items.length} tasks • {totalEffort} pts
          </p>
        </div>
        <div className='flex items-center gap-2'>
          <Button variant='outline' onClick={handleReset}>
            <IconPlaceholder
              lucide='RotateCcwIcon'
              tabler='IconRotate2'
              hugeicons='RefreshIcon'
              phosphor='ArrowCounterClockwiseIcon'
              remixicon='RiResetLeftLine'
              className='size-4'
            />
            Reset board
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

      <div className='flex flex-wrap items-center gap-2 border-b px-4 py-3'>
        <span className='text-muted-foreground text-sm'>Priority</span>
        {PRIORITIES.map(priority => {
          const active = priorityFilter.includes(priority)

          return (
            <Button
              key={priority}
              variant='outline'
              size='xs'
              aria-pressed={active}
              onClick={() => togglePriority(priority)}
              className={cn(PRIORITY_META[priority].badgeClassName)}
            >
              {priority}
            </Button>
          )
        })}
        <div className='flex items-center gap-2 sm:ml-auto'>
          <span className='text-foreground text-sm font-medium'>Assignee :</span>
          <DropdownMenu>
            <DropdownMenuTrigger className={buttonVariants({ variant: 'outline', size: 'sm' })}>
              {assigneeFilter.length === 0 ? 'Everyone' : `${assigneeFilter.length} selected`}
            </DropdownMenuTrigger>
            <DropdownMenuContent align='start' className='w-45'>
              <DropdownMenuGroup>
                <DropdownMenuLabel>Filter by assignee</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {assignees.map(name => (
                  <DropdownMenuCheckboxItem
                    key={name}
                    checked={assigneeFilter.includes(name)}
                    onCheckedChange={() => toggleAssignee(name)}
                    onSelect={event => event.preventDefault()}
                  >
                    {name}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        {filtersActive && (
          <Button variant='outline' size='sm' onClick={clearFilters}>
            Clear filters
          </Button>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}>
            Sort: {SORT_LABEL[sort]}
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end' className='w-34'>
            <DropdownMenuGroup>
              <DropdownMenuLabel>Sort tasks by</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {(Object.keys(SORT_LABEL) as SortKey[]).map(key => (
                <DropdownMenuItem key={key} className={cn(sort === key && 'font-medium')} onClick={() => setSort(key)}>
                  {SORT_LABEL[key]}
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
            {sort !== 'manual' && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem
                    className={cn(direction === 'asc' && 'font-medium')}
                    onClick={() => setDirection('asc')}
                  >
                    Ascending
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className={cn(direction === 'desc' && 'font-medium')}
                    onClick={() => setDirection('desc')}
                  >
                    Descending
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <DndContext
        id='datatable-drag-and-drop-04'
        sensors={sensors}
        collisionDetection={closestCenter}
        modifiers={[restrictToVerticalAxis]}
        autoScroll={false}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={() => {
          setActiveId(null)
          setDragWidths(null)
        }}
      >
        <Table>
          <TableHeader>
            <TableRow className='bg-background hover:bg-background h-10'>
              <TableHead className='w-10' />
              <TableHead>Task</TableHead>
              <TableHead>Assignee</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Due</TableHead>
              <TableHead>Effort</TableHead>
              <TableHead className='w-28 pr-6 text-center'>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {COLUMNS.map(column => {
              const rows = columnRows(column.id)
              const isExpanded = expandedGroups.includes(column.id)
              const shownRows = isExpanded ? rows : rows.slice(0, PREVIEW_COUNT)
              const effort = rows.reduce((sum, item) => sum + item.effort, 0)
              const share = totalEffort > 0 ? (effort / totalEffort) * 100 : 0
              const wipCount = items.filter(item => item.status === column.id).length
              const isCollapsed = collapsed.includes(column.id)

              if (filtersActive && rows.length === 0) return null

              return (
                <Fragment key={column.id}>
                  <GroupHeader
                    column={column}
                    count={rows.length}
                    effort={effort}
                    share={share}
                    wipCount={wipCount}
                    collapsed={isCollapsed}
                    onToggle={toggleCollapsed}
                  />
                  {!isCollapsed &&
                    shownRows.map(item => (
                      <TaskRow
                        key={item.id}
                        item={item}
                        dragging={activeId !== null && activeId === item.id}
                        onMove={handleMove}
                        onKeyNav={handleKeyNav}
                        registerRow={(id, node) => {
                          if (node) rowRefs.current.set(id, node)
                          else rowRefs.current.delete(id)
                        }}
                      />
                    ))}
                  {!isCollapsed && rows.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={8} className='text-muted-foreground h-16 text-center text-sm'>
                        {filtersActive ? 'No matching tasks' : 'Drop tasks here'}
                      </TableCell>
                    </TableRow>
                  )}
                  {!isCollapsed && rows.length > PREVIEW_COUNT && (
                    <TableRow className='bg-background hover:bg-background h-10'>
                      <TableCell colSpan={8} className='py-0'>
                        <Button
                          variant='ghost'
                          size='sm'
                          className='hover:bg-background'
                          onClick={() => toggleExpanded(column.id)}
                        >
                          {isExpanded ? 'Show less' : `Show ${rows.length - PREVIEW_COUNT} more`}
                        </Button>
                      </TableCell>
                    </TableRow>
                  )}
                </Fragment>
              )
            })}
          </TableBody>
        </Table>
        <DragOverlay>{activeItem ? <TaskDragPreview item={activeItem} widths={dragWidths} /> : null}</DragOverlay>
      </DndContext>

      <div className='text-muted-foreground flex flex-wrap items-center justify-between gap-3 border-t p-4 text-sm'>
        <p>
          <span className='text-foreground font-medium'>{items.filter(item => item.status === 'done').length}</span> of{' '}
          <span className='text-foreground font-medium'>{items.length}</span> tasks done
        </p>
        <p>Overdue: {items.filter(item => item.overdue && item.status !== 'done').length}</p>
      </div>
    </div>
  )
}

export default DataTableStatusBoard
