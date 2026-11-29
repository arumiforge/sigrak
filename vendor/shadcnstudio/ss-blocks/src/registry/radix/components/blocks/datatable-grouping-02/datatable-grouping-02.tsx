'use client'

import { Fragment, useState } from 'react'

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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

import { cn } from '@/lib/utils'

export type Stage = 'applied' | 'screening' | 'interview' | 'offer' | 'hired'
export type CandidateStatus = 'scheduled' | 'awaiting-feedback' | 'at-risk' | 'on-track' | 'offer-accepted'
export type Department = 'design' | 'engineering' | 'marketing' | 'sales' | 'support'
export type Source = 'Referral' | 'LinkedIn' | 'Careers site' | 'Agency'
export type Density = 'comfortable' | 'compact'
export type OptionalColumn = 'department' | 'location' | 'source' | 'nextStep' | 'match'
type MovableColumn = 'interviewers' | OptionalColumn | 'status'
type SortColumn = 'candidate' | MovableColumn
type SortState = { id: SortColumn; direction: 'asc' | 'desc' } | null

export type Interviewer = {
  name: string
  avatar: string
}

export type Candidate = {
  id: string
  name: string
  role: string
  source: Source
  location: string
  department: Department
  interviewers: Interviewer[]
  nextStep: { date: string; type: string }
  matchScore: number
  stage: Stage
  status: CandidateStatus
}

const STAGES: { value: Stage; label: string; description: string; dotClassName: string; badgeClassName: string }[] = [
  {
    value: 'applied',
    label: 'Applied',
    description: 'New applications waiting for first review',
    dotClassName: 'bg-muted-foreground',
    badgeClassName: 'text-muted-foreground border-border'
  },
  {
    value: 'screening',
    label: 'Screening',
    description: 'Recruiter and resume screens in progress',
    dotClassName: 'bg-sky-500',
    badgeClassName: 'text-sky-600 border-sky-600/30 dark:text-sky-400 dark:border-sky-400/30'
  },
  {
    value: 'interview',
    label: 'Interview',
    description: 'Panel interviews and take-homes underway',
    dotClassName: 'bg-violet-500',
    badgeClassName: 'text-violet-600 border-violet-600/30 dark:text-violet-400 dark:border-violet-400/30'
  },
  {
    value: 'offer',
    label: 'Offer',
    description: 'Offers extended, waiting on decisions',
    dotClassName: 'bg-amber-500',
    badgeClassName: 'text-amber-600 border-amber-600/30 dark:text-amber-400 dark:border-amber-400/30'
  },
  {
    value: 'hired',
    label: 'Hired',
    description: 'Accepted and starting onboarding',
    dotClassName: 'bg-emerald-500',
    badgeClassName: 'text-emerald-600 border-emerald-600/30 dark:text-emerald-400 dark:border-emerald-400/30'
  }
]

const STAGE_ACTIONS: Record<Stage, { label: string; showReject: boolean }> = {
  applied: { label: 'Move to screening', showReject: true },
  screening: { label: 'Schedule interview', showReject: true },
  interview: { label: 'Move to offer', showReject: true },
  offer: { label: 'Mark as hired', showReject: true },
  hired: { label: 'Send onboarding docs', showReject: false }
}

const STATUS_META: Record<CandidateStatus, { label: string; className: string }> = {
  scheduled: {
    label: 'Scheduled',
    className: 'bg-sky-600/10 text-sky-600 border-0 dark:bg-sky-400/10 dark:text-sky-400'
  },
  'awaiting-feedback': {
    label: 'Awaiting feedback',
    className: 'bg-amber-600/10 text-amber-600 border-0 dark:bg-amber-400/10 dark:text-amber-400'
  },
  'at-risk': {
    label: 'At risk',
    className: 'border-0 bg-destructive/10 text-destructive'
  },
  'on-track': {
    label: 'On track',
    className: 'bg-green-600/10 text-green-600 border-0 dark:bg-green-400/10 dark:text-green-400'
  },
  'offer-accepted': {
    label: 'Offer accepted',
    className: 'bg-emerald-600/10 text-emerald-600 border-0 dark:bg-emerald-400/10 dark:text-emerald-400'
  }
}

const ALL_SIGNALS = Object.keys(STATUS_META) as CandidateStatus[]

const DEPARTMENT_META: Record<Department, { label: string; dotClassName: string }> = {
  design: { label: 'Design', dotClassName: 'bg-violet-500' },
  engineering: { label: 'Engineering', dotClassName: 'bg-sky-500' },
  marketing: { label: 'Marketing', dotClassName: 'bg-amber-500' },
  sales: { label: 'Sales', dotClassName: 'bg-emerald-500' },
  support: { label: 'Support', dotClassName: 'bg-rose-500' }
}

const COLUMN_LABELS: Record<SortColumn, string> = {
  candidate: 'Candidate',
  interviewers: 'Interviewers',
  department: 'Department',
  location: 'Location',
  source: 'Source',
  nextStep: 'Next step',
  match: 'Match',
  status: 'Status'
}

const OPTIONAL_COLUMN_LABELS: Record<OptionalColumn, string> = {
  department: 'Department',
  location: 'Location',
  source: 'Source',
  nextStep: 'Next step',
  match: 'Match score'
}

const DEFAULT_COLUMN_ORDER: MovableColumn[] = [
  'interviewers',
  'department',
  'location',
  'source',
  'nextStep',
  'match',
  'status'
]

const SORT_ACCESSORS: Record<SortColumn, (candidate: Candidate) => string | number> = {
  candidate: candidate => candidate.name,
  interviewers: candidate => candidate.interviewers.length,
  department: candidate => DEPARTMENT_META[candidate.department].label,
  location: candidate => candidate.location,
  source: candidate => candidate.source,
  nextStep: candidate => candidate.nextStep.date,
  match: candidate => candidate.matchScore,
  status: candidate => STATUS_META[candidate.status].label
}

const PREVIEW_ROWS = 3

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { month: 'short', day: '2-digit', timeZone: 'UTC' })

const getInitials = (name: string) =>
  name
    .split(' ')
    .map(part => part.charAt(0))
    .join('')

const compareValues = (a: string | number, b: string | number) =>
  typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b))

const DepartmentIcon = ({ department }: { department: Department }) => {
  switch (department) {
    case 'design':
      return (
        <IconPlaceholder
          lucide='PaletteIcon'
          tabler='IconPalette'
          hugeicons='PaintBoardIcon'
          phosphor='PaletteIcon'
          remixicon='RiPaletteLine'
          className='size-4'
        />
      )
    case 'engineering':
      return (
        <IconPlaceholder
          lucide='CodeIcon'
          tabler='IconCode'
          hugeicons='CodeIcon'
          phosphor='CodeIcon'
          remixicon='RiCodeLine'
          className='size-4'
        />
      )
    case 'marketing':
      return (
        <IconPlaceholder
          lucide='MegaphoneIcon'
          tabler='IconSpeakerphone'
          hugeicons='Megaphone01Icon'
          phosphor='MegaphoneIcon'
          remixicon='RiMegaphoneLine'
          className='size-4'
        />
      )
    case 'sales':
      return (
        <IconPlaceholder
          lucide='HandshakeIcon'
          tabler='IconHeartHandshake'
          hugeicons='Agreement02Icon'
          phosphor='HandshakeIcon'
          remixicon='RiServiceLine'
          className='size-4'
        />
      )
    case 'support':
      return (
        <IconPlaceholder
          lucide='HeadphonesIcon'
          tabler='IconHeadphones'
          hugeicons='HeadphonesIcon'
          phosphor='HeadphonesIcon'
          remixicon='RiHeadphoneLine'
          className='size-4'
        />
      )
  }
}

const InterviewerCell = ({ people }: { people: Interviewer[] }) => {
  if (!people.length)
    return (
      <span className='text-muted-foreground flex items-center gap-2 text-sm'>
        <span className='flex size-8 items-center justify-center rounded-full border border-dashed'>
          <IconPlaceholder
            lucide='UserPlusIcon'
            tabler='IconUserPlus'
            hugeicons='UserAdd01Icon'
            phosphor='UserPlusIcon'
            remixicon='RiUserAddLine'
            className='size-3.5'
          />
        </span>
        Not assigned
      </span>
    )

  const [lead, ...others] = people

  return (
    <div className='flex items-center gap-2.5'>
      <Avatar className='size-8'>
        <AvatarImage src={lead.avatar} alt={lead.name} />
        <AvatarFallback className='text-xs'>{getInitials(lead.name)}</AvatarFallback>
      </Avatar>
      <div className='flex min-w-0 flex-col text-sm'>
        <span className='truncate font-medium'>{lead.name}</span>
        <span className='text-muted-foreground text-xs'>
          {others.length ? `+${others.length} more on panel` : 'Lead interviewer'}
        </span>
      </div>
    </div>
  )
}

const MatchRing = ({ value }: { value: number }) => {
  const radius = 14
  const circumference = 2 * Math.PI * radius

  return (
    <div className='flex items-center gap-2.5'>
      <svg viewBox='0 0 36 36' className='size-9 shrink-0 -rotate-90' aria-hidden='true'>
        <circle cx='18' cy='18' r={radius} fill='none' stroke='currentColor' strokeWidth='3' className='text-muted' />
        <circle
          cx='18'
          cy='18'
          r={radius}
          fill='none'
          stroke='currentColor'
          strokeWidth='3'
          strokeLinecap='round'
          className='text-primary'
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - value / 100)}
        />
      </svg>
      <span className='text-sm font-medium tabular-nums'>{value}%</span>
    </div>
  )
}

const RowActions = ({ name, stage, onReject }: { name: string; stage: Stage; onReject: () => void }) => {
  const { label, showReject } = STAGE_ACTIONS[stage]

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size='icon-sm' variant='ghost' aria-label={`Actions for ${name}`}>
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
          <DropdownMenuItem>View profile</DropdownMenuItem>
          <DropdownMenuItem>{label}</DropdownMenuItem>
        </DropdownMenuGroup>
        {showReject && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant='destructive' onClick={onReject}>
              Reject candidate
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const ColumnHeaderMenu = ({
  title,
  sortable,
  sortDirection,
  onSort,
  movable,
  canMoveLeft,
  canMoveRight,
  onMove
}: {
  title: string
  sortable: boolean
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
      {sortable && (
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
      )}
      {sortable && movable && <DropdownMenuSeparator />}
      {movable && (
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
      )}
    </DropdownMenuContent>
  </DropdownMenu>
)

const CandidatePipeline = ({ data }: { data: Candidate[] }) => {
  const [candidates, setCandidates] = useState<Candidate[]>(data)
  const [query, setQuery] = useState('')
  const [signals, setSignals] = useState<CandidateStatus[]>(ALL_SIGNALS)
  const [density, setDensity] = useState<Density>('comfortable')

  const [visibleColumns, setVisibleColumns] = useState<Record<OptionalColumn, boolean>>({
    department: true,
    location: true,
    source: true,
    nextStep: true,
    match: true
  })

  const [columnOrder, setColumnOrder] = useState<MovableColumn[]>(DEFAULT_COLUMN_ORDER)
  const [sort, setSort] = useState<SortState>(null)
  const [collapsed, setCollapsed] = useState<Stage[]>([])
  const [expandedGroups, setExpandedGroups] = useState<Stage[]>([])

  const normalizedQuery = query.trim().toLowerCase()

  const isColumnVisible = (id: MovableColumn) => (id in visibleColumns ? visibleColumns[id as OptionalColumn] : true)

  const renderedColumnIds: SortColumn[] = ['candidate', ...columnOrder.filter(id => isColumnVisible(id))]

  const filtered = candidates.filter(
    candidate =>
      signals.includes(candidate.status) &&
      (!normalizedQuery ||
        candidate.name.toLowerCase().includes(normalizedQuery) ||
        candidate.role.toLowerCase().includes(normalizedQuery) ||
        DEPARTMENT_META[candidate.department].label.toLowerCase().includes(normalizedQuery))
  )

  const sortedRows = sort
    ? [...filtered].sort((a, b) => {
        const diff = compareValues(SORT_ACCESSORS[sort.id](a), SORT_ACCESSORS[sort.id](b))

        return sort.direction === 'asc' ? diff : -diff
      })
    : filtered

  const groups = STAGES.map(stage => ({
    ...stage,
    rows: sortedRows.filter(candidate => candidate.stage === stage.value)
  }))

  const allGroupsCollapsed = collapsed.length === STAGES.length

  const isFiltered =
    query !== '' ||
    signals.length !== ALL_SIGNALS.length ||
    density !== 'comfortable' ||
    sort !== null ||
    collapsed.length !== 0 ||
    expandedGroups.length !== 0 ||
    columnOrder.some((id, index) => id !== DEFAULT_COLUMN_ORDER[index]) ||
    Object.values(visibleColumns).some(visible => !visible)

  const rowPadding = density === 'compact' ? 'py-2' : 'py-4'
  const columnCount = renderedColumnIds.length + 1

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

  const toggleGroup = (stage: Stage) =>
    setCollapsed(prev => (prev.includes(stage) ? prev.filter(value => value !== stage) : [...prev, stage]))

  const toggleExpandedGroup = (stage: Stage) =>
    setExpandedGroups(prev => (prev.includes(stage) ? prev.filter(value => value !== stage) : [...prev, stage]))

  const toggleAllGroups = () => setCollapsed(allGroupsCollapsed ? [] : STAGES.map(stage => stage.value))

  const toggleSignal = (status: CandidateStatus, checked: boolean) =>
    setSignals(prev => (checked ? [...prev, status] : prev.filter(value => value !== status)))

  const toggleColumn = (column: OptionalColumn, checked: boolean) =>
    setVisibleColumns(prev => ({ ...prev, [column]: checked }))

  const rejectCandidate = (id: string) => setCandidates(prev => prev.filter(candidate => candidate.id !== id))

  const resetFilters = () => {
    setQuery('')
    setSignals(ALL_SIGNALS)
    setDensity('comfortable')
    setVisibleColumns({ department: true, location: true, source: true, nextStep: true, match: true })
    setColumnOrder(DEFAULT_COLUMN_ORDER)
    setSort(null)
    setCollapsed([])
    setExpandedGroups([])
  }

  const renderHeader = (id: SortColumn) => {
    const sortDirection = sort?.id === id ? sort.direction : null
    const movable = id !== 'candidate'
    const movableId = id as MovableColumn

    return (
      <TableHead key={id} className='text-muted-foreground h-10 first:pl-4'>
        <ColumnHeaderMenu
          title={COLUMN_LABELS[id]}
          sortable={id in SORT_ACCESSORS}
          sortDirection={sortDirection}
          onSort={direction => setSort(direction ? { id, direction } : null)}
          movable={movable}
          canMoveLeft={movable && findNeighbor(movableId, -1) !== -1}
          canMoveRight={movable && findNeighbor(movableId, 1) !== -1}
          onMove={direction => moveColumn(movableId, direction)}
        />
      </TableHead>
    )
  }

  const renderCell = (id: SortColumn, candidate: Candidate) => {
    switch (id) {
      case 'candidate':
        return (
          <TableCell key={id} className={cn('first:pl-4', rowPadding)}>
            <div className='flex items-center gap-3'>
              <div className='bg-muted/50 flex size-9 shrink-0 items-center justify-center rounded-lg border'>
                <DepartmentIcon department={candidate.department} />
              </div>
              <div className='min-w-0'>
                <p className='truncate font-medium'>{candidate.name}</p>
                <p className='text-muted-foreground truncate text-xs'>{candidate.role}</p>
              </div>
            </div>
          </TableCell>
        )
      case 'interviewers':
        return (
          <TableCell key={id} className={rowPadding}>
            <InterviewerCell people={candidate.interviewers} />
          </TableCell>
        )
      case 'department':
        return (
          <TableCell key={id} className={rowPadding}>
            <span className='inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs'>
              <span className={cn('size-2 rounded-full', DEPARTMENT_META[candidate.department].dotClassName)} />
              {DEPARTMENT_META[candidate.department].label}
            </span>
          </TableCell>
        )
      case 'location':
        return (
          <TableCell key={id} className={rowPadding}>
            <span className='text-sm'>{candidate.location}</span>
          </TableCell>
        )
      case 'source':
        return (
          <TableCell key={id} className={rowPadding}>
            <span className='text-muted-foreground text-sm'>{candidate.source}</span>
          </TableCell>
        )
      case 'nextStep':
        return (
          <TableCell key={id} className={cn('whitespace-nowrap', rowPadding)}>
            <div className='flex flex-col text-sm'>
              <span className='inline-flex items-center gap-1.5 font-medium'>
                <IconPlaceholder
                  lucide='CalendarIcon'
                  tabler='IconCalendar'
                  hugeicons='Calendar03Icon'
                  phosphor='CalendarBlankIcon'
                  remixicon='RiCalendarLine'
                  className='text-muted-foreground size-4'
                />
                {formatDate(candidate.nextStep.date)}
              </span>
              <span className='text-muted-foreground text-xs'>{candidate.nextStep.type}</span>
            </div>
          </TableCell>
        )
      case 'match':
        return (
          <TableCell key={id} className={rowPadding}>
            <MatchRing value={candidate.matchScore} />
          </TableCell>
        )
      case 'status':
        return (
          <TableCell key={id} className={rowPadding}>
            <Badge className={cn('font-normal', STATUS_META[candidate.status].className)}>
              {STATUS_META[candidate.status].label}
            </Badge>
          </TableCell>
        )
    }
  }

  return (
    <div className='w-full'>
      <div className='flex flex-wrap items-start justify-between gap-4 border-b p-4'>
        <div>
          <h3 className='text-lg font-semibold'>Hiring Pipeline</h3>
          <p className='text-muted-foreground text-sm'>
            Move candidates through each stage and track interview signals.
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
          New candidate
        </Button>
      </div>

      <div className='flex flex-wrap items-center justify-between gap-3 p-4'>
        <InputGroup className='w-64'>
          <InputGroupAddon>
            <IconPlaceholder
              lucide='SearchIcon'
              tabler='IconSearch'
              hugeicons='SearchIcon'
              phosphor='MagnifyingGlassIcon'
              remixicon='RiSearchLine'
            />
          </InputGroupAddon>
          <InputGroupInput placeholder='Search candidates...' value={query} onChange={e => setQuery(e.target.value)} />
        </InputGroup>

        <div className='flex flex-wrap items-center gap-2'>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant='outline'>
                <IconPlaceholder
                  lucide='ActivityIcon'
                  tabler='IconActivity'
                  hugeicons='ActivityIcon'
                  phosphor='PulseIcon'
                  remixicon='RiPulseLine'
                  className='size-4'
                />
                Status
                {signals.length !== ALL_SIGNALS.length && (
                  <span className='bg-primary text-primary-foreground rounded-md px-1.5 text-xs tabular-nums'>
                    {signals.length}
                  </span>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end' className='w-48'>
              <DropdownMenuGroup>
                <DropdownMenuLabel>Show candidates with</DropdownMenuLabel>
                {ALL_SIGNALS.map(status => (
                  <DropdownMenuCheckboxItem
                    key={status}
                    checked={signals.includes(status)}
                    onCheckedChange={checked => toggleSignal(status, !!checked)}
                    onSelect={event => event.preventDefault()}
                  >
                    {STATUS_META[status].label}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant='outline'>
                <IconPlaceholder
                  lucide='SlidersHorizontalIcon'
                  tabler='IconAdjustmentsHorizontal'
                  hugeicons='Settings02Icon'
                  phosphor='SlidersHorizontalIcon'
                  remixicon='RiEqualizerLine'
                  className='size-4'
                />
                View
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end' className='w-52'>
              <DropdownMenuGroup>
                <DropdownMenuLabel>Density</DropdownMenuLabel>
                <DropdownMenuRadioGroup value={density} onValueChange={value => setDensity(value as Density)}>
                  <DropdownMenuRadioItem value='comfortable'>Comfortable</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value='compact'>Compact</DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuLabel>Columns</DropdownMenuLabel>
                {(Object.keys(OPTIONAL_COLUMN_LABELS) as OptionalColumn[]).map(column => (
                  <DropdownMenuCheckboxItem
                    key={column}
                    checked={visibleColumns[column]}
                    onCheckedChange={checked => toggleColumn(column, !!checked)}
                    onSelect={event => event.preventDefault()}
                  >
                    {OPTIONAL_COLUMN_LABELS[column]}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button variant='outline' onClick={toggleAllGroups}>
            {allGroupsCollapsed ? (
              <IconPlaceholder
                lucide='ChevronsUpDownIcon'
                tabler='IconChevronsDown'
                hugeicons='ArrowExpandIcon'
                phosphor='ArrowsOutSimpleIcon'
                remixicon='RiExpandUpDownLine'
                className='size-4'
              />
            ) : (
              <IconPlaceholder
                lucide='ChevronsDownUpIcon'
                tabler='IconChevronsUp'
                hugeicons='ArrowExpandIcon'
                phosphor='ArrowsOutSimpleIcon'
                remixicon='RiExpandUpDownLine'
                className='size-4'
              />
            )}
            {allGroupsCollapsed ? 'Expand all' : 'Collapse all'}
          </Button>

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
              Clear filters
            </Button>
          )}
        </div>
      </div>

      <div className='border-t'>
        <Table>
          <TableHeader>
            <TableRow className='hover:bg-transparent has-aria-expanded:bg-transparent'>
              {renderedColumnIds.map(id => renderHeader(id))}
              <TableHead className='text-muted-foreground w-12 text-center last:pr-4'>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {groups.map(group => {
              const isCollapsed = collapsed.includes(group.value)
              const isExpanded = expandedGroups.includes(group.value)
              const visibleRows = isExpanded ? group.rows : group.rows.slice(0, PREVIEW_ROWS)

              return (
                <Fragment key={group.value}>
                  <TableRow className='bg-muted/60 hover:bg-muted/60'>
                    <TableCell colSpan={columnCount} className='py-2 first:pl-4 last:pr-4'>
                      <div className='flex items-center justify-between gap-4'>
                        <div className='flex items-center gap-2'>
                          <Button
                            variant='ghost'
                            size='icon-xs'
                            aria-expanded={!isCollapsed}
                            aria-label={`${isCollapsed ? 'Expand' : 'Collapse'} ${group.label}`}
                            onClick={() => toggleGroup(group.value)}
                          >
                            {isCollapsed ? (
                              <IconPlaceholder
                                lucide='ChevronRightIcon'
                                tabler='IconChevronRight'
                                hugeicons='ArrowRight01Icon'
                                phosphor='CaretRightIcon'
                                remixicon='RiArrowRightSLine'
                                className='size-4'
                                aria-hidden='true'
                              />
                            ) : (
                              <IconPlaceholder
                                lucide='ChevronDownIcon'
                                tabler='IconChevronDown'
                                hugeicons='ArrowDown01Icon'
                                phosphor='CaretDownIcon'
                                remixicon='RiArrowDownSLine'
                                className='size-4'
                                aria-hidden='true'
                              />
                            )}
                          </Button>
                          <span className={cn('size-2.5 rounded-full', group.dotClassName)} />
                          <span className='font-medium'>{group.label}</span>
                          <span className='bg-background text-muted-foreground rounded-md border px-1.5 py-0.5 text-xs tabular-nums'>
                            {group.rows.length}
                          </span>
                        </div>
                        <span className='text-muted-foreground inline text-sm'>{group.description}</span>
                      </div>
                    </TableCell>
                  </TableRow>

                  {!isCollapsed &&
                    (group.rows.length ? (
                      visibleRows.map(candidate => (
                        <TableRow key={candidate.id} className='hover:bg-transparent has-aria-expanded:bg-transparent'>
                          {renderedColumnIds.map(id => renderCell(id, candidate))}
                          <TableCell className={cn('w-12 text-center last:pr-4', rowPadding)}>
                            <RowActions
                              name={candidate.name}
                              stage={candidate.stage}
                              onReject={() => rejectCandidate(candidate.id)}
                            />
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={columnCount} className='text-muted-foreground h-16 text-center'>
                          No candidates in this stage.
                        </TableCell>
                      </TableRow>
                    ))}

                  {!isCollapsed && group.rows.length > PREVIEW_ROWS && (
                    <TableRow className='h-10 hover:bg-transparent'>
                      <TableCell colSpan={columnCount} className='py-0'>
                        <Button
                          variant='ghost'
                          size='sm'
                          className='hover:bg-transparent'
                          onClick={() => toggleExpandedGroup(group.value)}
                        >
                          {isExpanded ? 'Show less' : `Show ${group.rows.length - PREVIEW_ROWS} more`}
                        </Button>
                      </TableCell>
                    </TableRow>
                  )}
                </Fragment>
              )
            })}
          </TableBody>
        </Table>
      </div>

      <div className='flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3 text-sm'>
        <div className='flex flex-wrap items-center gap-2'>
          <span className='font-medium'>Stage mix</span>
          {groups.map(group => (
            <span
              key={group.value}
              className={cn('rounded-md border px-2 py-0.5 text-xs tabular-nums', group.badgeClassName)}
            >
              {group.label}: {group.rows.length}
            </span>
          ))}
        </div>
        <div className='flex items-center gap-3'>
          <span className='text-muted-foreground tabular-nums'>
            {filtered.length} visible of {candidates.length} candidates
          </span>
        </div>
      </div>
    </div>
  )
}

export default CandidatePipeline
