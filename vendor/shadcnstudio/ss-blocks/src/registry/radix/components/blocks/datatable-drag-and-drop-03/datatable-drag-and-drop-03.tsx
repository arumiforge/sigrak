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
  type DragStartEvent,
  type Modifier
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy
} from '@dnd-kit/sortable'
import { restrictToVerticalAxis } from '@dnd-kit/modifiers'
import { CSS } from '@dnd-kit/utilities'
import { toast } from 'sonner'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

import { cn } from '@/lib/utils'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

export type ArticleStatus = 'published' | 'draft' | 'archived'

export type Item = {
  id: string
  title: string
  kind: 'category' | 'article'
  parentId: string | null
  status?: ArticleStatus
  views: number
  readMinutes: number
  helpful?: number
  author: string
  avatar: string
  updated: string
}

type VisibleRow = {
  item: Item
  depth: number
}

const STATUS_META: Record<ArticleStatus, { label: string; className: string }> = {
  published: {
    label: 'Published',
    className:
      'border-emerald-600/40 bg-emerald-600/10 text-emerald-600 dark:border-emerald-400/40 dark:bg-emerald-400/10 dark:text-emerald-400'
  },
  draft: {
    label: 'Draft',
    className:
      'border-amber-600/40 bg-amber-600/10 text-amber-600 dark:border-amber-400/40 dark:bg-amber-400/10 dark:text-amber-400'
  },
  archived: { label: 'Archived', className: 'border-border bg-muted text-muted-foreground' }
}

const formatViews = (count: number) => (count >= 1000 ? `${(count / 1000).toFixed(1)}k` : `${count}`)

const getInitials = (name: string) =>
  name
    .split(' ')
    .map(part => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

const childrenOf = (items: Item[], parentId: string | null) => items.filter(item => item.parentId === parentId)

const findItem = (items: Item[], id: string | null) => (id === null ? undefined : items.find(item => item.id === id))

const viewsOf = (items: Item[], item: Item): number =>
  item.kind === 'article'
    ? item.views
    : childrenOf(items, item.id).reduce((sum, child) => sum + viewsOf(items, child), 0)

const minutesOf = (items: Item[], item: Item): number =>
  item.kind === 'article'
    ? item.readMinutes
    : childrenOf(items, item.id).reduce((sum, child) => sum + minutesOf(items, child), 0)

const flatten = (items: Item[], expanded: Set<string>, draggingId: string | null, sort: SortState) => {
  const rows: VisibleRow[] = []

  const walk = (parentId: string | null, depth: number) => {
    const siblings = childrenOf(items, parentId)

    const ordered = sort
      ? [...siblings].sort((a, b) => {
          const result = compareColumn(items, sort.id, a, b)

          return sort.direction === 'asc' ? result : -result
        })
      : siblings

    for (const child of ordered) {
      rows.push({ item: child, depth })

      if (child.kind === 'category' && expanded.has(child.id) && child.id !== draggingId) {
        walk(child.id, depth + 1)
      }
    }
  }

  walk(null, 0)

  return rows
}

type ColumnId = 'status' | 'views' | 'readTime' | 'helpful' | 'author' | 'updated'

type SortDirection = 'asc' | 'desc'

type SortState = { id: ColumnId; direction: SortDirection } | null

const COLUMN_LABELS: Record<ColumnId, string> = {
  status: 'Status',
  views: 'Views',
  readTime: 'Read time',
  helpful: 'Helpful',
  author: 'Author',
  updated: 'Updated'
}

const DEFAULT_COLUMN_ORDER: ColumnId[] = ['status', 'views', 'readTime', 'helpful', 'author', 'updated']

const compareColumn = (items: Item[], id: ColumnId, a: Item, b: Item) => {
  switch (id) {
    case 'status':
      return (a.status ?? '').localeCompare(b.status ?? '')
    case 'views':
      return viewsOf(items, a) - viewsOf(items, b)
    case 'readTime':
      return minutesOf(items, a) - minutesOf(items, b)
    case 'helpful':
      return (a.helpful ?? -1) - (b.helpful ?? -1)
    case 'author':
      return a.author.localeCompare(b.author)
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
      <DropdownMenuTrigger asChild>
        <Button
          variant='ghost'
          size='sm'
          className='-ml-2 h-7 gap-1.5 px-2 font-medium hover:bg-transparent aria-expanded:bg-transparent dark:hover:bg-transparent'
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
        </Button>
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

const renderColumnCell = (id: ColumnId, item: Item, views: number, minutes: number) => {
  switch (id) {
    case 'status':
      return (
        <TableCell key={id}>
          {item.status ? (
            <Badge variant='outline' className={cn(STATUS_META[item.status].className, 'border-0')}>
              {STATUS_META[item.status].label}
            </Badge>
          ) : (
            <span className='text-muted-foreground text-xs'>{item.kind === 'category' ? 'Section' : ''}</span>
          )}
        </TableCell>
      )
    case 'views':
      return (
        <TableCell key={id} className='text-center tabular-nums'>
          <div className='flex items-center justify-center gap-1.5'>
            <IconPlaceholder
              lucide='EyeIcon'
              tabler='IconEye'
              hugeicons='ViewIcon'
              phosphor='EyeIcon'
              remixicon='RiEyeLine'
              className='text-muted-foreground size-3.5'
            />
            <span>{formatViews(views)}</span>
          </div>
        </TableCell>
      )
    case 'readTime':
      return (
        <TableCell key={id} className='text-center tabular-nums'>
          {minutes > 0 ? `${minutes} min` : '—'}
        </TableCell>
      )
    case 'helpful':
      return (
        <TableCell key={id} className='text-center tabular-nums'>
          {item.helpful === undefined ? '—' : `${item.helpful}%`}
        </TableCell>
      )
    case 'author':
      return (
        <TableCell key={id}>
          <div className='flex items-center gap-2'>
            <AuthorAvatar name={item.author} avatar={item.avatar} />
            <span className='whitespace-nowrap'>{item.author}</span>
          </div>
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

const moveNode = (items: Item[], id: string, newParentId: string | null, afterSiblingId: string | null): Item[] => {
  const node = findItem(items, id)

  if (!node) return items

  const rest = items.filter(item => item.id !== id)
  const moved: Item = { ...node, parentId: newParentId }

  let insertAt: number

  if (afterSiblingId) {
    insertAt = rest.findIndex(item => item.id === afterSiblingId) + 1
  } else {
    const firstChild = rest.find(item => item.parentId === newParentId)

    if (firstChild) {
      insertAt = rest.indexOf(firstChild)
    } else if (newParentId) {
      insertAt = rest.findIndex(item => item.id === newParentId) + 1
    } else {
      insertAt = rest.length
    }
  }

  return [...rest.slice(0, insertAt), moved, ...rest.slice(insertAt)]
}

const AuthorAvatar = ({ name, avatar }: { name: string; avatar: string }) => (
  <Avatar className='size-6 shrink-0'>
    <AvatarImage src={avatar} alt={name} />
    <AvatarFallback className='text-[10px]'>{getInitials(name)}</AvatarFallback>
  </Avatar>
)

type RowProps = {
  item: Item
  depth: number
  views: number
  minutes: number
  expanded: boolean
  columnOrder: ColumnId[]
  onToggle: (id: string) => void
  onIndent: (id: string) => void
  onOutdent: (id: string) => void
  sections: Item[]
  currentParentId: string | null
  onMoveTo: (id: string, parentId: string | null) => void
  searching: boolean
}

const TreeRow = ({
  item,
  depth,
  views,
  minutes,
  expanded,
  columnOrder,
  onToggle,
  onIndent,
  onOutdent,
  sections,
  currentParentId,
  onMoveTo,
  searching
}: RowProps) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
    disabled: searching
  })

  const isCategory = item.kind === 'category'

  return (
    <TableRow
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn('bg-background relative', isDragging && 'bg-muted z-10 shadow-lg')}
    >
      <TableCell className='w-10'>
        <Button
          variant='ghost'
          size='icon'
          aria-label={`Drag ${item.title}. Press Tab to nest, Shift plus Tab to lift out`}
          className='flex cursor-grab touch-none items-center hover:bg-transparent focus-visible:outline-none active:cursor-grabbing'
          onKeyDown={event => {
            if (event.key !== 'Tab') return
            event.preventDefault()
            if (event.shiftKey) onOutdent(item.id)
            else onIndent(item.id)
          }}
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
      <TableCell className='min-w-80'>
        <div className='flex items-stretch'>
          {Array.from({ length: depth }).map((_, level) => (
            <span key={level} className='relative w-7 shrink-0'>
              <span className='bg-border absolute inset-y-0 left-1/2 w-px' />
            </span>
          ))}
          <div className='flex items-center gap-2 py-1'>
            {isCategory && (
              <Button
                variant='secondary'
                size='icon-xs'
                aria-label={expanded ? `Hide ${item.title}` : `Show ${item.title}`}
                aria-expanded={expanded}
                onClick={() => onToggle(item.id)}
                className='ml-0.5 flex shrink-0 items-center justify-center'
              >
                {expanded ? (
                  <IconPlaceholder
                    lucide='ChevronDownIcon'
                    tabler='IconChevronDown'
                    hugeicons='ArrowDown01Icon'
                    phosphor='CaretDownIcon'
                    remixicon='RiArrowDownSLine'
                    className='size-4'
                  />
                ) : (
                  <IconPlaceholder
                    lucide='ChevronRightIcon'
                    tabler='IconChevronRight'
                    hugeicons='ArrowRight01Icon'
                    phosphor='CaretRightIcon'
                    remixicon='RiArrowRightSLine'
                    className='size-4'
                  />
                )}
              </Button>
            )}
            {isCategory ? (
              <IconPlaceholder
                lucide='BookOpenIcon'
                tabler='IconBook'
                hugeicons='BookOpen01Icon'
                phosphor='BookOpenIcon'
                remixicon='RiBookOpenLine'
                className='text-primary size-4 shrink-0'
              />
            ) : (
              <IconPlaceholder
                lucide='FileTextIcon'
                tabler='IconFileText'
                hugeicons='File02Icon'
                phosphor='FileTextIcon'
                remixicon='RiFileTextLine'
                className='text-muted-foreground size-4 shrink-0'
              />
            )}
            <span className={cn('truncate', isCategory ? 'font-semibold' : 'font-normal')}>{item.title}</span>
          </div>
        </div>
      </TableCell>
      {columnOrder.map(id => renderColumnCell(id, item, views, minutes))}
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
              <DropdownMenuLabel className='font-medium'>Move to section</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {currentParentId !== null && (
                <DropdownMenuItem onClick={() => onMoveTo(item.id, null)}>Top level</DropdownMenuItem>
              )}
              {sections
                .filter(section => section.id !== currentParentId)
                .map(section => (
                  <DropdownMenuItem key={section.id} onClick={() => onMoveTo(item.id, section.id)}>
                    {section.title}
                  </DropdownMenuItem>
                ))}
            </DropdownMenuGroup>
            {isCategory && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => onToggle(item.id)}>
                  {expanded ? 'Hide articles' : 'Show articles'}
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  )
}

export type PublishedBy = {
  name: string
  avatar: string
  time: string
}

const DataTableTreeDrag = ({ data, publishedBy }: { data: Item[]; publishedBy?: PublishedBy }) => {
  const [items, setItems] = useState<Item[]>(data)
  const [history, setHistory] = useState<Item[][]>([])
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set())
  const [activeId, setActiveId] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [columnOrder, setColumnOrder] = useState<ColumnId[]>(DEFAULT_COLUMN_ORDER)
  const [sort, setSort] = useState<SortState>(null)

  const initialOrder = useMemo(() => data, [data])
  const sectionCount = items.filter(item => item.kind === 'category').length
  const articleCount = items.length - sectionCount
  const publishedCount = items.filter(item => item.status === 'published').length
  const normalizedQuery = query.trim().toLowerCase()
  const searching = normalizedQuery.length > 0

  const matchIds = useMemo(() => {
    const ids = new Set<string>()

    if (!searching) return ids

    for (const item of items) {
      if (!item.title.toLowerCase().includes(normalizedQuery)) continue

      ids.add(item.id)

      let parent = findItem(items, item.parentId)

      while (parent) {
        ids.add(parent.id)
        parent = findItem(items, parent.parentId)
      }
    }

    return ids
  }, [items, normalizedQuery, searching])

  const visibleRows = useMemo(() => {
    if (!searching) return flatten(items, expanded, activeId, sort)

    const allSections = new Set(items.filter(item => item.kind === 'category').map(item => item.id))

    return flatten(items, allSections, null, sort).filter(row => matchIds.has(row.item.id))
  }, [items, expanded, activeId, searching, matchIds, sort])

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

  const toggleCategory = (id: string) => {
    setExpanded(prev => {
      const next = new Set(prev)

      if (next.has(id)) next.delete(id)
      else next.add(id)

      return next
    })
  }

  const allSectionIds = items.filter(item => item.kind === 'category').map(item => item.id)
  const allSectionsExpanded = allSectionIds.length > 0 && allSectionIds.every(id => expanded.has(id))

  const toggleAllSections = () => setExpanded(allSectionsExpanded ? new Set() : new Set(allSectionIds))

  const lastChildOf = (parentId: string | null, excludeId: string) =>
    childrenOf(items, parentId)
      .filter(item => item.id !== excludeId)
      .at(-1)

  const handleIndent = (id: string) => {
    if (searching) return
    const node = findItem(items, id)

    if (!node) return

    const siblings = childrenOf(items, node.parentId)
    const index = siblings.findIndex(item => item.id === id)

    if (index <= 0) return

    const newParent = siblings[index - 1]

    if (newParent.kind !== 'category') return

    const after = lastChildOf(newParent.id, id)
    const next = moveNode(items, id, newParent.id, after?.id ?? null)

    setExpanded(prev => new Set(prev).add(newParent.id))
    commit(next, `"${node.title}" nested under "${newParent.title}"`)
  }

  const handleOutdent = (id: string) => {
    if (searching) return
    const node = findItem(items, id)
    const parent = findItem(items, node?.parentId ?? null)

    if (!node || !parent) return

    const next = moveNode(items, id, parent.parentId, parent.id)

    commit(next, `"${node.title}" lifted out of "${parent.title}"`)
  }

  const isInside = (nodeId: string, ancestorId: string) => {
    let cursor = findItem(items, nodeId)

    while (cursor) {
      if (cursor.id === ancestorId) return true
      cursor = findItem(items, cursor.parentId)
    }

    return false
  }

  const sectionsFor = (id: string) => items.filter(section => section.kind === 'category' && !isInside(section.id, id))

  const handleMoveTo = (id: string, parentId: string | null) => {
    const node = findItem(items, id)
    const target = findItem(items, parentId)

    if (!node || node.parentId === parentId) return

    const after = lastChildOf(parentId, id)

    if (parentId) setExpanded(prev => new Set(prev).add(parentId))

    const next = moveNode(items, id, parentId, after?.id ?? null)
    const location = target ? `"${target.title}"` : 'the top level'

    commit(next, `"${node.title}" moved to ${location}`)
  }

  const handleDragStart = ({ active }: DragStartEvent) => setActiveId(String(active.id))

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    setActiveId(null)

    if (!over || searching) return

    const activeKey = String(active.id)
    const overKey = String(over.id)

    if (activeKey === overKey) return

    const rows = flatten(items, expanded, activeKey, sort)
    const from = rows.findIndex(row => row.item.id === activeKey)
    const to = rows.findIndex(row => row.item.id === overKey)

    if (from === -1 || to === -1) return

    const target = rows[to].item
    const moved = findItem(items, activeKey)

    if (!moved) return

    const siblings = childrenOf(items, target.parentId).filter(item => item.id !== activeKey)
    let afterSiblingId: string | null = target.id

    if (to < from) {
      const index = siblings.findIndex(item => item.id === target.id)

      afterSiblingId = index > 0 ? siblings[index - 1].id : null
    }

    const next = moveNode(items, activeKey, target.parentId, afterSiblingId)

    const unchanged = next.every(
      (item, index) => item.id === items[index].id && item.parentId === items[index].parentId
    )

    if (unchanged) return

    const parent = findItem(items, target.parentId)
    const location = parent ? `under "${parent.title}"` : 'to the top level'

    commit(next, `"${moved.title}" moved ${location}`)
  }

  const handleReset = () => {
    if (
      items.every(
        (item, index) => item.id === initialOrder[index]?.id && item.parentId === initialOrder[index]?.parentId
      )
    ) {
      return
    }

    setItems(initialOrder)
    setHistory([])
    setExpanded(new Set())
    toast('Help center reset to default')
  }

  const activeItem = findItem(items, activeId)

  return (
    <div className='w-full'>
      <div className='flex flex-wrap items-center justify-between gap-4 border-b px-4 py-3'>
        <div>
          <h3 className='font-semibold'>Help center</h3>
          <p className='text-muted-foreground text-sm'>Drag articles into sections to build the navigation</p>
        </div>
        <div className='flex flex-wrap items-center gap-2'>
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
              onChange={event => setQuery(event.target.value)}
              placeholder='Search articles'
              aria-label='Search articles'
              className='h-8 w-56 pl-8'
            />
          </div>
          <Button variant='outline' size='sm' onClick={toggleAllSections}>
            {allSectionsExpanded ? (
              <IconPlaceholder
                lucide='ChevronsDownUpIcon'
                tabler='IconChevronsUp'
                hugeicons='ArrowExpandIcon'
                phosphor='ArrowsOutSimpleIcon'
                remixicon='RiExpandUpDownLine'
                className='size-4'
              />
            ) : (
              <IconPlaceholder
                lucide='ChevronsUpDownIcon'
                tabler='IconChevronsDown'
                hugeicons='ArrowExpandIcon'
                phosphor='ArrowsOutSimpleIcon'
                remixicon='RiExpandUpDownLine'
                className='size-4'
              />
            )}
            {allSectionsExpanded ? 'Collapse all' : 'Expand all'}
          </Button>
          <Button variant='outline' size='sm' onClick={handleReset}>
            <IconPlaceholder
              lucide='RotateCcwIcon'
              tabler='IconRotate2'
              hugeicons='RefreshIcon'
              phosphor='ArrowCounterClockwiseIcon'
              remixicon='RiResetLeftLine'
              className='size-4'
            />
            Restore layout
          </Button>
          {history.length > 0 && (
            <Button variant='outline' size='icon-sm' aria-label='Undo last change' onClick={undo}>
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
        id='datatable-drag-and-drop-03'
        sensors={sensors}
        collisionDetection={closestCenter}
        modifiers={[restrictToVerticalAxis, restrictToTableBody]}
        autoScroll={false}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setActiveId(null)}
      >
        <Table>
          <TableHeader>
            <TableRow className='bg-background hover:bg-background has-aria-expanded:bg-background h-10'>
              <TableHead className='w-10' />
              <TableHead>Article</TableHead>
              {columnOrder.map((id, index) => (
                <TableHead key={id}>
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
            <SortableContext items={visibleRows.map(row => row.item.id)} strategy={verticalListSortingStrategy}>
              {visibleRows.map(row => (
                <TreeRow
                  key={row.item.id}
                  item={row.item}
                  depth={row.depth}
                  views={viewsOf(items, row.item)}
                  minutes={minutesOf(items, row.item)}
                  expanded={expanded.has(row.item.id)}
                  columnOrder={columnOrder}
                  onToggle={toggleCategory}
                  onIndent={handleIndent}
                  onOutdent={handleOutdent}
                  sections={sectionsFor(row.item.id)}
                  currentParentId={row.item.parentId}
                  onMoveTo={handleMoveTo}
                  searching={searching}
                />
              ))}
            </SortableContext>
            {searching && visibleRows.length === 0 && (
              <TableRow>
                <TableCell colSpan={9} className='text-muted-foreground h-24 text-center'>
                  No articles match “{query.trim()}”.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </DndContext>

      <div className='text-muted-foreground flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3 text-sm'>
        <div>
          {activeItem ? (
            <p>
              Moving <span className='text-foreground font-medium'>{activeItem.title}</span>. Drop it above or below a
              row to reorder.
            </p>
          ) : (
            <p>
              <span className='text-foreground font-medium'>{sectionCount}</span> sections •{' '}
              <span className='text-foreground font-medium'>{articleCount}</span> articles •{' '}
              <span className='text-foreground font-medium'>{publishedCount}</span> published
            </p>
          )}
        </div>
        {publishedBy && (
          <div className='flex items-center gap-2'>
            <AuthorAvatar name={publishedBy.name} avatar={publishedBy.avatar} />
            <p>
              Last published {publishedBy.time} by{' '}
              <span className='text-foreground font-medium'>{publishedBy.name}</span>
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default DataTableTreeDrag
