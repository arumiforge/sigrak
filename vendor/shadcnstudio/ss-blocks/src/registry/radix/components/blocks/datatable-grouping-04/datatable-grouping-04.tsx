'use client'

import { useMemo, useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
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
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

import { cn } from '@/lib/utils'

export type StoryStage = 'pitching' | 'reporting' | 'editing'
export type Desk = 'metro' | 'climate' | 'culture' | 'business'
export type Issue = 'issue-31' | 'issue-32' | 'issue-33'
export type Placement = 'Lead' | 'Feature' | 'Brief' | 'Sidebar'
export type Priority = 'low' | 'medium' | 'high'
export type Density = 'comfortable' | 'compact'
export type GroupBy = 'stage' | 'desk' | 'issue'
type MovableColumn = 'angle' | 'byline' | 'filed' | 'publish' | 'placement' | 'assets' | 'notes' | 'priority' | 'status'
type SortColumn = 'story' | MovableColumn
type SortState = { id: SortColumn; direction: 'asc' | 'desc' } | null

export type Reporter = {
  name: string
  avatar: string
}

export type EditorialStory = {
  id: string
  title: string
  slug: string
  angle: string
  byline: Reporter[]
  filed: string
  publish: string
  stage: StoryStage
  desk: Desk
  issue: Issue
  placement: Placement
  assets: number
  notes: number
  checked: boolean
  priority: Priority
}

const STAGE_META: Record<StoryStage, { label: string; tone: string; dotClassName: string; rowClassName: string }> = {
  pitching: {
    label: 'Pitching',
    tone: 'Ideas desk',
    dotClassName: 'bg-sky-600',
    rowClassName: 'bg-sky-600/10 has-aria-expanded:bg-sky-600/10'
  },
  reporting: {
    label: 'Reporting',
    tone: 'In the field',
    dotClassName: 'bg-amber-600',
    rowClassName: 'bg-amber-600/10 has-aria-expanded:bg-amber-600/10'
  },
  editing: {
    label: 'Editing',
    tone: 'Copy desk',
    dotClassName: 'bg-violet-600',
    rowClassName: 'bg-violet-600/10 has-aria-expanded:bg-violet-600/10'
  }
}

const DESK_META: Record<Desk, { label: string; tone: string; dotClassName: string; rowClassName: string }> = {
  metro: {
    label: 'Metro',
    tone: 'City reporting',
    dotClassName: 'bg-cyan-600',
    rowClassName: 'bg-cyan-600/10 has-aria-expanded:bg-cyan-600/10'
  },
  climate: {
    label: 'Climate',
    tone: 'Environment desk',
    dotClassName: 'bg-emerald-600',
    rowClassName: 'bg-emerald-600/10 has-aria-expanded:bg-emerald-600/10'
  },
  culture: {
    label: 'Culture',
    tone: 'Arts and life',
    dotClassName: 'bg-fuchsia-600',
    rowClassName: 'bg-fuchsia-600/10 has-aria-expanded:bg-fuchsia-600/10'
  },
  business: {
    label: 'Business',
    tone: 'Money desk',
    dotClassName: 'bg-orange-600',
    rowClassName: 'bg-orange-600/10 has-aria-expanded:bg-orange-600/10'
  }
}

const ISSUE_META: Record<Issue, { label: string; tone: string; dotClassName: string; rowClassName: string }> = {
  'issue-31': {
    label: 'Issue 31',
    tone: 'August magazine',
    dotClassName: 'bg-indigo-600',
    rowClassName: 'bg-indigo-600/10 has-aria-expanded:bg-indigo-600/10'
  },
  'issue-32': {
    label: 'Issue 32',
    tone: 'September magazine',
    dotClassName: 'bg-lime-600',
    rowClassName: 'bg-lime-600/10 has-aria-expanded:bg-lime-600/10'
  },
  'issue-33': {
    label: 'Issue 33',
    tone: 'October magazine',
    dotClassName: 'bg-pink-600',
    rowClassName: 'bg-pink-600/10 has-aria-expanded:bg-pink-600/10'
  }
}

const PRIORITY_META: Record<Priority, { label: string; className: string }> = {
  low: { label: 'Low', className: 'bg-muted text-muted-foreground border-0' },
  medium: {
    label: 'Medium',
    className: 'bg-amber-600/10 text-amber-600 border-0 dark:bg-amber-400/10 dark:text-amber-400'
  },
  high: { label: 'High', className: 'border-0 bg-destructive/10 text-destructive' }
}

const PLACEMENT_META: Record<Placement, string> = {
  Lead: 'bg-muted text-foreground',
  Feature: 'bg-violet-600/10 text-violet-600 dark:bg-violet-400/10 dark:text-violet-400',
  Brief: 'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400',
  Sidebar: 'bg-cyan-600/10 text-cyan-600 dark:bg-cyan-400/10 dark:text-cyan-400'
}

const GROUPS: Record<GroupBy, { label: string; getValue: (story: EditorialStory) => string; order: string[] }> = {
  stage: {
    label: 'Workflow',
    getValue: story => story.stage,
    order: ['pitching', 'reporting', 'editing']
  },
  desk: { label: 'Section', getValue: story => story.desk, order: ['metro', 'climate', 'culture', 'business'] },
  issue: { label: 'Issue', getValue: story => story.issue, order: ['issue-31', 'issue-32', 'issue-33'] }
}

const COLUMN_LABELS: Record<SortColumn, string> = {
  story: 'Story',
  angle: 'Angle',
  byline: 'Byline',
  filed: 'Filed',
  publish: 'Publish',
  placement: 'Placement',
  assets: 'Assets',
  notes: 'Notes',
  priority: 'Priority',
  status: 'Status'
}

const DEFAULT_COLUMN_ORDER: MovableColumn[] = [
  'angle',
  'byline',
  'filed',
  'publish',
  'placement',
  'assets',
  'notes',
  'priority',
  'status'
]

const DEFAULT_VISIBLE_COLUMNS: Record<MovableColumn, boolean> = {
  angle: true,
  byline: true,
  filed: true,
  publish: true,
  placement: true,
  assets: true,
  notes: true,
  priority: false,
  status: false
}

const SORT_ACCESSORS: Record<SortColumn, (story: EditorialStory) => string | number> = {
  story: story => story.title,
  angle: story => story.angle,
  byline: story => story.byline.length,
  filed: story => story.filed,
  publish: story => story.publish,
  placement: story => story.placement,
  assets: story => story.assets,
  notes: story => story.notes,
  priority: story => story.priority,
  status: story => (story.checked ? 'Checked' : 'Unchecked')
}

const PREVIEW_ROWS = 3

const getInitials = (name: string) =>
  name
    .split(' ')
    .map(part => part.charAt(0))
    .join('')

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { month: 'short', day: '2-digit', timeZone: 'UTC' })

const compareValues = (a: string | number, b: string | number) =>
  typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b))

const getGroupMeta = (groupBy: GroupBy, value: string) => {
  if (groupBy === 'stage') return STAGE_META[value as StoryStage]
  if (groupBy === 'desk') return DESK_META[value as Desk]

  return ISSUE_META[value as Issue]
}

const ReporterStack = ({ people }: { people: Reporter[] }) => {
  const [lead, ...others] = people

  return (
    <div className='flex items-center'>
      {people.slice(0, 3).map(person => (
        <Avatar key={person.name} className='ring-background -ml-2 size-7 ring-2 first:ml-0'>
          <AvatarImage src={person.avatar} alt={person.name} />
          <AvatarFallback className='text-xs'>{getInitials(person.name)}</AvatarFallback>
        </Avatar>
      ))}
      <div className='ml-2 hidden min-w-0 flex-col text-xs xl:flex'>
        <span className='truncate font-medium'>{lead.name}</span>
        <span className='text-muted-foreground'>{others.length ? `+${others.length} more` : 'Lead writer'}</span>
      </div>
    </div>
  )
}

const MetricPill = ({ icon, value }: { icon: 'assets' | 'notes'; value: number }) => (
  <span className='bg-background inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs tabular-nums'>
    {icon === 'assets' ? (
      <IconPlaceholder
        lucide='PaperclipIcon'
        tabler='IconPaperclip'
        hugeicons='Attachment01Icon'
        phosphor='PaperclipIcon'
        remixicon='RiAttachment2'
        className='text-muted-foreground size-3.5'
      />
    ) : (
      <IconPlaceholder
        lucide='MessageSquareIcon'
        tabler='IconMessage'
        hugeicons='Message01Icon'
        phosphor='ChatTextIcon'
        remixicon='RiMessage2Line'
        className='text-muted-foreground size-3.5'
      />
    )}
    {value}
  </span>
)

const ColumnHeaderMenu = ({
  title,
  sortDirection,
  onSort,
  movable,
  canMoveLeft,
  canMoveRight,
  onMove
}: {
  title: string
  sortDirection: 'asc' | 'desc' | null
  onSort: (direction: 'asc' | 'desc' | null) => void
  movable: boolean
  canMoveLeft: boolean
  canMoveRight: boolean
  onMove: (direction: -1 | 1) => void
}) => (
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <Button
        variant='ghost'
        size='sm'
        className='text-muted-foreground hover:text-foreground -ml-2 h-7 gap-1.5 bg-transparent px-2 font-normal hover:bg-transparent focus-visible:border-transparent focus-visible:ring-0 focus-visible:ring-offset-0 aria-expanded:bg-transparent dark:hover:bg-transparent'
      >
        {title}
        {sortDirection === 'asc' && (
          <IconPlaceholder
            lucide='ArrowUpIcon'
            tabler='IconArrowUp'
            hugeicons='ArrowUp01Icon'
            phosphor='ArrowUpIcon'
            remixicon='RiArrowUpLine'
            className='size-3.5'
          />
        )}
        {sortDirection === 'desc' && (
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
    <DropdownMenuContent align='start' className='w-48'>
      <DropdownMenuGroup>
        <DropdownMenuItem onClick={() => onSort('asc')}>
          <IconPlaceholder
            lucide='ArrowUpIcon'
            tabler='IconArrowUp'
            hugeicons='ArrowUp01Icon'
            phosphor='ArrowUpIcon'
            remixicon='RiArrowUpLine'
            className='size-4'
          />
          <span>Sort ascending</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onSort('desc')}>
          <IconPlaceholder
            lucide='ArrowDownIcon'
            tabler='IconArrowDown'
            hugeicons='ArrowDown01Icon'
            phosphor='ArrowDownIcon'
            remixicon='RiArrowDownLine'
            className='size-4'
          />
          <span>Sort descending</span>
        </DropdownMenuItem>
      </DropdownMenuGroup>
      {movable && (
        <>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem disabled={!canMoveLeft} onClick={() => onMove(-1)}>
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
            <DropdownMenuItem disabled={!canMoveRight} onClick={() => onMove(1)}>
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
        </>
      )}
    </DropdownMenuContent>
  </DropdownMenu>
)

const RowActions = ({ story }: { story: EditorialStory }) => (
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <Button size='icon-sm' variant='ghost' aria-label={`Actions for ${story.title}`}>
        <IconPlaceholder
          lucide='EllipsisVerticalIcon'
          tabler='IconDotsVertical'
          hugeicons='EllipsisVertical'
          phosphor='DotsThreeVerticalIcon'
          remixicon='RiMore2Line'
          className='size-4'
          aria-hidden='true'
        />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align='end' className='w-44'>
      <DropdownMenuGroup>
        <DropdownMenuItem>Open brief</DropdownMenuItem>
        <DropdownMenuItem>Assign editor</DropdownMenuItem>
        <DropdownMenuItem>Request assets</DropdownMenuItem>
      </DropdownMenuGroup>
      <DropdownMenuSeparator />
      <DropdownMenuItem>Move to next stage</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
)

const EditorialGrid = ({ data }: { data: EditorialStory[] }) => {
  const [stories] = useState(data)
  const [query, setQuery] = useState('')
  const [groupBy, setGroupBy] = useState<GroupBy>('stage')
  const [priority, setPriority] = useState<Priority | 'all'>('all')
  const [reviewState, setReviewState] = useState<'all' | 'checked' | 'unchecked'>('all')
  const [density, setDensity] = useState<Density>('comfortable')
  const [collapsedGroups, setCollapsedGroups] = useState<string[]>([])
  const [expandedGroups, setExpandedGroups] = useState<string[]>([])

  const [visibleColumns, setVisibleColumns] = useState<Record<MovableColumn, boolean>>(DEFAULT_VISIBLE_COLUMNS)

  const [columnOrder, setColumnOrder] = useState<MovableColumn[]>(DEFAULT_COLUMN_ORDER)
  const [sort, setSort] = useState<SortState>(null)

  const normalizedQuery = query.trim().toLowerCase()
  const isColumnVisible = (id: MovableColumn) => visibleColumns[id]
  const renderedColumnIds: SortColumn[] = ['story', ...columnOrder.filter(id => isColumnVisible(id))]
  const columnCount = renderedColumnIds.length + 1
  const rowPadding = density === 'compact' ? 'py-2' : 'py-3'
  const uncheckedCount = stories.filter(story => !story.checked).length

  const filteredStories = useMemo(() => {
    const filtered = stories.filter(story => {
      const textMatch =
        !normalizedQuery ||
        story.title.toLowerCase().includes(normalizedQuery) ||
        story.angle.toLowerCase().includes(normalizedQuery) ||
        story.slug.toLowerCase().includes(normalizedQuery) ||
        story.byline.some(reporter => reporter.name.toLowerCase().includes(normalizedQuery))

      const priorityMatch = priority === 'all' || story.priority === priority
      const reviewMatch = reviewState === 'all' || (reviewState === 'checked' ? story.checked : !story.checked)

      return textMatch && priorityMatch && reviewMatch
    })

    return sort
      ? [...filtered].sort((a, b) => {
          const diff = compareValues(SORT_ACCESSORS[sort.id](a), SORT_ACCESSORS[sort.id](b))

          return sort.direction === 'asc' ? diff : -diff
        })
      : filtered
  }, [normalizedQuery, priority, reviewState, sort, stories])

  const groups = GROUPS[groupBy].order
    .map(value => ({
      value,
      meta: getGroupMeta(groupBy, value),
      rows: filteredStories.filter(story => GROUPS[groupBy].getValue(story) === value)
    }))
    .filter(group => group.rows.length)

  const isFiltered =
    query !== '' ||
    priority !== 'all' ||
    reviewState !== 'all' ||
    density !== 'comfortable' ||
    sort !== null ||
    groupBy !== 'stage' ||
    collapsedGroups.length !== 0 ||
    expandedGroups.length !== 0 ||
    columnOrder.some((id, index) => id !== DEFAULT_COLUMN_ORDER[index]) ||
    columnOrder.some(id => visibleColumns[id] !== DEFAULT_VISIBLE_COLUMNS[id])

  const findNeighbor = (id: MovableColumn, direction: -1 | 1) => {
    let index = columnOrder.indexOf(id) + direction

    while (index >= 0 && index < columnOrder.length && !isColumnVisible(columnOrder[index])) index += direction

    return index >= 0 && index < columnOrder.length ? index : -1
  }

  const moveColumn = (id: MovableColumn, direction: -1 | 1) => {
    const target = findNeighbor(id, direction)

    if (target === -1) return

    setColumnOrder(prev => {
      const next = [...prev]

      const from = next.indexOf(id)

      ;[next[from], next[target]] = [next[target], next[from]]

      return next
    })
  }

  const toggleGroup = (value: string) =>
    setCollapsedGroups(prev => (prev.includes(value) ? prev.filter(item => item !== value) : [...prev, value]))

  const toggleExpandedGroup = (value: string) =>
    setExpandedGroups(prev => (prev.includes(value) ? prev.filter(item => item !== value) : [...prev, value]))

  const resetFilters = () => {
    setQuery('')
    setGroupBy('stage')
    setPriority('all')
    setReviewState('all')
    setDensity('comfortable')
    setCollapsedGroups([])
    setExpandedGroups([])
    setVisibleColumns(DEFAULT_VISIBLE_COLUMNS)
    setColumnOrder(DEFAULT_COLUMN_ORDER)
    setSort(null)
  }

  const renderHeader = (id: SortColumn) => {
    const movable = id !== 'story'
    const movableId = id as MovableColumn

    return (
      <TableHead key={id} className='text-muted-foreground h-10 first:pl-4 last:pr-4'>
        <ColumnHeaderMenu
          title={COLUMN_LABELS[id]}
          sortDirection={sort?.id === id ? sort.direction : null}
          onSort={direction => setSort(direction ? { id, direction } : null)}
          movable={movable}
          canMoveLeft={movable && findNeighbor(movableId, -1) !== -1}
          canMoveRight={movable && findNeighbor(movableId, 1) !== -1}
          onMove={direction => moveColumn(movableId, direction)}
        />
      </TableHead>
    )
  }

  const renderCell = (id: SortColumn, story: EditorialStory) => {
    switch (id) {
      case 'story':
        return (
          <TableCell key={id} className={cn('min-w-56 first:pl-4', rowPadding)}>
            <div className='min-w-0'>
              <p className='truncate font-medium'>{story.title}</p>
              <p className='text-muted-foreground font-mono text-xs'>{story.slug}</p>
            </div>
          </TableCell>
        )
      case 'angle':
        return (
          <TableCell key={id} className={cn('text-muted-foreground max-w-72 min-w-64', rowPadding)}>
            <p className='truncate text-sm'>{story.angle}</p>
          </TableCell>
        )
      case 'byline':
        return (
          <TableCell key={id} className={cn('min-w-32', rowPadding)}>
            <ReporterStack people={story.byline} />
          </TableCell>
        )
      case 'filed':
        return (
          <TableCell
            key={id}
            className={cn('text-muted-foreground text-sm whitespace-nowrap tabular-nums', rowPadding)}
          >
            {formatDate(story.filed)}
          </TableCell>
        )
      case 'publish':
        return (
          <TableCell
            key={id}
            className={cn('text-muted-foreground text-sm whitespace-nowrap tabular-nums', rowPadding)}
          >
            {formatDate(story.publish)}
          </TableCell>
        )
      case 'placement':
        return (
          <TableCell key={id} className={rowPadding}>
            <Badge variant='outline' className={cn('border-0 font-normal', PLACEMENT_META[story.placement])}>
              {story.placement}
            </Badge>
          </TableCell>
        )
      case 'assets':
        return (
          <TableCell key={id} className={rowPadding}>
            <MetricPill icon='assets' value={story.assets} />
          </TableCell>
        )
      case 'notes':
        return (
          <TableCell key={id} className={rowPadding}>
            <MetricPill icon='notes' value={story.notes} />
          </TableCell>
        )
      case 'priority':
        return (
          <TableCell key={id} className={rowPadding}>
            <Badge className={cn('font-normal', PRIORITY_META[story.priority].className)}>
              {PRIORITY_META[story.priority].label}
            </Badge>
          </TableCell>
        )
      case 'status':
        return (
          <TableCell key={id} className={rowPadding}>
            <span className='inline-flex items-center gap-1.5 text-sm'>
              <span className={cn('size-2 rounded-full', story.checked ? 'bg-emerald-500' : 'bg-amber-500')} />
              {story.checked ? 'Checked' : 'Unchecked'}
            </span>
          </TableCell>
        )
    }
  }

  return (
    <div className='w-full'>
      <div className='flex flex-wrap items-start justify-between gap-4 border-b p-4'>
        <div>
          <h3 className='text-lg font-semibold'>Editorial Desk</h3>
          <p className='text-muted-foreground text-sm'>Westport Ledger · 18 Aug 2026</p>
        </div>
        <div className='flex flex-wrap items-center gap-3 text-sm'>
          <span className='text-muted-foreground'>
            Stories{' '}
            <span className='text-foreground ml-1 rounded-md border px-1.5 py-0.5 tabular-nums'>{stories.length}</span>
          </span>
          <span className='bg-border h-4 w-px' />
          <span className='text-muted-foreground'>
            Unchecked{' '}
            <span className='text-foreground ml-1 rounded-md border px-1.5 py-0.5 tabular-nums'>{uncheckedCount}</span>
          </span>
          <Button>
            <IconPlaceholder
              lucide='PlusIcon'
              tabler='IconPlus'
              hugeicons='Add01Icon'
              phosphor='PlusIcon'
              remixicon='RiAddLine'
              className='size-4'
            />
            New story
          </Button>
        </div>
      </div>

      <div className='flex flex-wrap items-center justify-between gap-3 p-4'>
        <div className='flex flex-wrap items-center gap-2'>
          <span className='text-muted-foreground text-sm'>Group by</span>
          <Tabs
            value={groupBy}
            onValueChange={value => {
              if (value in GROUPS) {
                setGroupBy(value as GroupBy)
                setCollapsedGroups([])
                setExpandedGroups([])
              }
            }}
          >
            <TabsList className='h-9 rounded-lg p-1'>
              {(Object.keys(GROUPS) as GroupBy[]).map(value => (
                <TabsTrigger key={value} value={value} className='h-7 rounded-md px-3 text-sm'>
                  {GROUPS[value].label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        <div className='flex w-full flex-wrap items-center gap-2 sm:w-auto'>
          <InputGroup className='w-full sm:w-50'>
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
              placeholder='Search stories...'
              value={query}
              onChange={event => setQuery(event.target.value)}
            />
          </InputGroup>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant='outline'>
                <IconPlaceholder
                  lucide='FilterIcon'
                  tabler='IconFilter'
                  hugeicons='FilterIcon'
                  phosphor='FunnelIcon'
                  remixicon='RiFilter3Line'
                  className='size-4'
                />
                Filter
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end' className='w-56'>
              <DropdownMenuGroup>
                <DropdownMenuLabel>Priority</DropdownMenuLabel>
                <DropdownMenuRadioGroup
                  value={priority}
                  onValueChange={value => setPriority(value as Priority | 'all')}
                >
                  <DropdownMenuRadioItem value='all' onSelect={event => event.preventDefault()}>
                    All priorities
                  </DropdownMenuRadioItem>
                  {(Object.keys(PRIORITY_META) as Priority[]).map(value => (
                    <DropdownMenuRadioItem key={value} value={value} onSelect={event => event.preventDefault()}>
                      {PRIORITY_META[value].label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuLabel>Review</DropdownMenuLabel>
                <DropdownMenuRadioGroup
                  value={reviewState}
                  onValueChange={value => setReviewState(value as 'all' | 'checked' | 'unchecked')}
                >
                  <DropdownMenuRadioItem value='all' onSelect={event => event.preventDefault()}>
                    All stories
                  </DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value='checked' onSelect={event => event.preventDefault()}>
                    Checked
                  </DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value='unchecked' onSelect={event => event.preventDefault()}>
                    Unchecked
                  </DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant='outline'>
                <IconPlaceholder
                  lucide='SlidersHorizontalIcon'
                  tabler='IconAdjustmentsHorizontal'
                  hugeicons='Settings03Icon'
                  phosphor='SlidersHorizontalIcon'
                  remixicon='RiEqualizerLine'
                  className='size-4'
                />
                View
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end' className='w-56'>
              <DropdownMenuGroup>
                <DropdownMenuLabel>Density</DropdownMenuLabel>
                <DropdownMenuRadioGroup value={density} onValueChange={value => setDensity(value as Density)}>
                  <DropdownMenuRadioItem value='comfortable' onSelect={event => event.preventDefault()}>
                    Comfortable
                  </DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value='compact' onSelect={event => event.preventDefault()}>
                    Compact
                  </DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuLabel>Columns</DropdownMenuLabel>
                {DEFAULT_COLUMN_ORDER.map(column => (
                  <DropdownMenuCheckboxItem
                    key={column}
                    checked={visibleColumns[column]}
                    onCheckedChange={checked => setVisibleColumns(prev => ({ ...prev, [column]: Boolean(checked) }))}
                    onSelect={event => event.preventDefault()}
                  >
                    {COLUMN_LABELS[column]}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          {isFiltered && (
            <Button variant='outline' onClick={resetFilters}>
              <IconPlaceholder
                lucide='XIcon'
                tabler='IconX'
                hugeicons='Cancel01Icon'
                phosphor='XIcon'
                remixicon='RiCloseLine'
                className='size-4'
              />
              Reset
            </Button>
          )}
        </div>
      </div>

      <div className='border-t'>
        {groups.length ? (
          groups.map((group, groupIndex) => {
            const collapsed = collapsedGroups.includes(group.value)
            const expanded = expandedGroups.includes(group.value)
            const rows = expanded ? group.rows : group.rows.slice(0, PREVIEW_ROWS)
            const hiddenCount = group.rows.length - rows.length

            return (
              <Table key={group.value} className={cn(groupIndex > 0 && 'border-t')}>
                <TableHeader>
                  <TableRow className={cn(group.meta.rowClassName, collapsed && 'border-b-0')}>
                    <TableHead colSpan={columnCount} className='h-11 px-4 py-0'>
                      <div className='flex items-center justify-between gap-3'>
                        <button
                          type='button'
                          className='flex min-w-0 items-center gap-2 text-left'
                          onClick={() => toggleGroup(group.value)}
                          aria-expanded={!collapsed}
                        >
                          <span className={cn('size-2 rounded-full', group.meta.dotClassName)} />
                          <span className='truncate text-xs font-semibold tracking-wide uppercase'>
                            {group.meta.label}
                          </span>
                          <span className='bg-background rounded-md border px-1.5 py-0.5 text-xs tabular-nums'>
                            {group.rows.length}
                          </span>
                          <span className='text-muted-foreground hidden text-xs sm:inline'>{group.meta.tone}</span>
                        </button>
                        <div className='flex items-center gap-1'>
                          {hiddenCount > 0 && !collapsed && (
                            <Button
                              variant='ghost'
                              size='sm'
                              onClick={() => toggleExpandedGroup(group.value)}
                              className='hover:bg-transparent'
                            >
                              {expanded ? 'Show less' : `Show ${hiddenCount} more`}
                            </Button>
                          )}
                          <Button size='icon-xs' variant='outline' aria-label={`Add story to ${group.meta.label}`}>
                            <IconPlaceholder
                              lucide='PlusIcon'
                              tabler='IconPlus'
                              hugeicons='Add01Icon'
                              phosphor='PlusIcon'
                              remixicon='RiAddLine'
                              className='size-3.5'
                            />
                          </Button>
                        </div>
                      </div>
                    </TableHead>
                  </TableRow>

                  {!collapsed && (
                    <TableRow className='hover:bg-transparent'>
                      {renderedColumnIds.map(id => renderHeader(id))}
                      <TableHead className='w-10 pr-4' />
                    </TableRow>
                  )}
                </TableHeader>
                {!collapsed && (
                  <TableBody>
                    {rows.map((story, rowIndex) => (
                      <TableRow key={story.id} className={cn(rowIndex === rows.length - 1 && 'border-b-0')}>
                        {renderedColumnIds.map(id => renderCell(id, story))}
                        <TableCell className={cn('w-10 pr-4', rowPadding)}>
                          <RowActions story={story} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                )}
              </Table>
            )
          })
        ) : (
          <Table>
            <TableBody>
              <TableRow>
                <TableCell colSpan={columnCount} className='text-muted-foreground h-24 text-center'>
                  No stories match these filters.
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        )}
      </div>

      <div className='flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3 text-sm'>
        <div className='flex flex-wrap items-center gap-3'>
          <span className='font-medium'>Desk mix</span>
          {(Object.keys(DESK_META) as Desk[]).map(desk => (
            <span key={desk} className='text-muted-foreground inline-flex items-center gap-1.5'>
              <span className={cn('size-2 rounded-full', DESK_META[desk].dotClassName)} />
              {DESK_META[desk].label}{' '}
              <span className='text-foreground tabular-nums'>
                {stories.filter(story => story.desk === desk).length}
              </span>
            </span>
          ))}
        </div>
        <span className='text-muted-foreground tabular-nums'>
          {filteredStories.length} visible · {stories.length} total
        </span>
      </div>
    </div>
  )
}

export default EditorialGrid
