'use client'

import { useMemo, useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Progress } from '@/components/ui/progress'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

import { cn } from '@/lib/utils'

export type Health = 'on-track' | 'at-risk' | 'over-budget' | 'unplanned'
export type Person = { name: string; avatar: string }
export type BudgetNode = {
  id: string
  name: string
  owner: Person
  planned?: number
  actual?: number
  children?: BudgetNode[]
}

type DepthMode = 'collapse' | 'level-1' | 'level-2' | 'expand-all'
type FlatRow = { node: BudgetNode; depth: number; expandable: boolean; open: boolean }

const DEPTH_MODES: { value: DepthMode; label: string; limit: number }[] = [
  { value: 'collapse', label: 'Collapse', limit: 0 },
  { value: 'level-1', label: 'Level 1', limit: 1 },
  { value: 'level-2', label: 'Level 2', limit: 2 },
  { value: 'expand-all', label: 'Expand all', limit: 3 }
]

const HEALTH_META: Record<Health, { label: string; className: string }> = {
  unplanned: {
    label: 'Unplanned',
    className: 'bg-muted text-muted-foreground border-0'
  },
  'on-track': {
    label: 'On track',
    className: 'bg-emerald-600/10 text-emerald-600 border-0 dark:bg-emerald-400/10 dark:text-emerald-400'
  },
  'at-risk': {
    label: 'At risk',
    className: 'bg-amber-600/10 text-amber-600 border-0 dark:bg-amber-400/10 dark:text-amber-400'
  },
  'over-budget': {
    label: 'Over budget',
    className: 'border-0 bg-destructive/10 text-destructive'
  }
}

const HEALTHS = Object.keys(HEALTH_META) as Health[]

const getHealth = (node: BudgetNode): Health => {
  const planned = node.planned ?? 0
  const actual = node.actual ?? 0

  if (!planned && !actual) return 'unplanned'

  const percent = planned > 0 ? (actual / planned) * 100 : 100

  if (percent > 100) return 'over-budget'
  if (percent >= 85) return 'at-risk'

  return 'on-track'
}

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })

const formatMoney = (value: number) => currency.format(value)

const getInitials = (name: string) =>
  name
    .split(' ')
    .map(part => part.charAt(0))
    .join('')

const rollUp = (node: BudgetNode): BudgetNode => {
  if (!node.children?.length) return node

  const children = node.children.map(rollUp)
  const planned = children.reduce((sum, child) => sum + (child.planned ?? 0), 0)
  const actual = children.reduce((sum, child) => sum + (child.actual ?? 0), 0)

  return { ...node, children, planned, actual }
}

const collectLeaves = (nodes: BudgetNode[]): BudgetNode[] =>
  nodes.flatMap(node => (node.children?.length ? collectLeaves(node.children) : [node]))

const filterTree = (nodes: BudgetNode[], query: string, health: Health | 'all'): BudgetNode[] =>
  nodes.flatMap(node => {
    const children = node.children?.length ? filterTree(node.children, query, health) : undefined
    const textMatch = !query || node.name.toLowerCase().includes(query) || node.owner.name.toLowerCase().includes(query)
    const healthMatch = health === 'all' || getHealth(node) === health

    if (!(textMatch && healthMatch) && !children?.length) return []

    return [{ ...node, children }]
  })

const flatten = (
  nodes: BudgetNode[],
  depth: number,
  isOpen: (node: BudgetNode, depth: number) => boolean,
  rows: FlatRow[] = []
) => {
  nodes.forEach(node => {
    const expandable = Boolean(node.children?.length)
    const open = expandable && isOpen(node, depth)

    rows.push({ node, depth, expandable, open })

    if (open && node.children) flatten(node.children, depth + 1, isOpen, rows)
  })

  return rows
}

const LevelIcon = ({ depth }: { depth: number }) => {
  if (depth === 0)
    return (
      <IconPlaceholder
        lucide='LayersIcon'
        tabler='IconStack2'
        hugeicons='Layers01Icon'
        phosphor='StackIcon'
        remixicon='RiStackLine'
        className='size-4'
      />
    )

  if (depth === 1)
    return (
      <IconPlaceholder
        lucide='FlagIcon'
        tabler='IconFlag'
        hugeicons='Flag01Icon'
        phosphor='FlagIcon'
        remixicon='RiFlagLine'
        className='size-4'
      />
    )

  return (
    <IconPlaceholder
      lucide='ListChecksIcon'
      tabler='IconListCheck'
      hugeicons='TaskDone01Icon'
      phosphor='ListChecksIcon'
      remixicon='RiListCheck2'
      className='size-4'
    />
  )
}

const BudgetRing = ({ planned, actual }: { planned: number; actual: number }) => {
  const percent = planned > 0 ? Math.round((actual / planned) * 100) : 0

  if (percent > 100)
    return (
      <span className='bg-destructive/10 text-destructive flex w-fit items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium tabular-nums'>
        <IconPlaceholder
          lucide='TriangleAlertIcon'
          tabler='IconAlertTriangle'
          hugeicons='Alert02Icon'
          phosphor='WarningIcon'
          remixicon='RiErrorWarningLine'
          className='size-3.5'
        />
        Over by {percent - 100}%
      </span>
    )

  return (
    <div className='flex items-center gap-2.5'>
      <Progress
        value={percent}
        className={cn(
          'bg-muted-foreground/15 dark:bg-muted w-20',
          percent >= 85
            ? '**:data-[slot=progress-indicator]:bg-destructive/80'
            : percent >= 60
              ? '**:data-[slot=progress-indicator]:bg-amber-600/80 dark:**:data-[slot=progress-indicator]:bg-amber-400/80'
              : '**:data-[slot=progress-indicator]:bg-emerald-600/80 dark:**:data-[slot=progress-indicator]:bg-emerald-400/80'
        )}
      />
      <span className='text-sm tabular-nums'>{percent}%</span>
    </div>
  )
}

const VarianceChip = ({ planned, actual }: { planned: number; actual: number }) => {
  const variance = actual - planned
  const over = variance > 0

  return (
    <span
      className={cn(
        'rounded-md px-2 py-0.5 text-xs font-medium tabular-nums',
        over
          ? 'bg-destructive/10 text-destructive'
          : 'bg-emerald-600/10 text-emerald-600 dark:bg-emerald-400/10 dark:text-emerald-400'
      )}
    >
      {formatMoney(Math.abs(variance))}
    </span>
  )
}

type MovableColumn = 'owner' | 'planned' | 'actual' | 'used' | 'variance' | 'health'
type SortColumn = 'item' | MovableColumn
type SortState = { id: SortColumn; direction: 'asc' | 'desc' } | null

const COLUMN_LABELS: Record<SortColumn, string> = {
  item: 'Item',
  owner: 'Owner',
  planned: 'Planned',
  actual: 'Actual',
  used: 'Budget used',
  variance: 'Variance',
  health: 'Health'
}

const DEFAULT_COLUMN_ORDER: MovableColumn[] = ['owner', 'planned', 'actual', 'used', 'variance', 'health']

const SORT_ACCESSORS: Record<SortColumn, (node: BudgetNode) => string | number> = {
  item: node => node.name,
  owner: node => node.owner.name,
  planned: node => node.planned ?? 0,
  actual: node => node.actual ?? 0,
  used: node => ((node.planned ?? 0) > 0 ? (node.actual ?? 0) / (node.planned ?? 1) : 0),
  variance: node => (node.actual ?? 0) - (node.planned ?? 0),
  health: node => HEALTH_META[getHealth(node)].label
}

const compareValues = (a: string | number, b: string | number) =>
  typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b))

const sortTree = (nodes: BudgetNode[], sort: NonNullable<SortState>): BudgetNode[] =>
  [...nodes]
    .sort((a, b) => {
      const diff = compareValues(SORT_ACCESSORS[sort.id](a), SORT_ACCESSORS[sort.id](b))

      return sort.direction === 'asc' ? diff : -diff
    })
    .map(node => (node.children?.length ? { ...node, children: sortTree(node.children, sort) } : node))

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
        variant='secondary'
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

const ProjectBudget = ({ data }: { data: BudgetNode[] }) => {
  const [query, setQuery] = useState('')
  const [healthFilter, setHealthFilter] = useState<Health | 'all'>('all')
  const [depthMode, setDepthMode] = useState<DepthMode>('level-1')
  const [overrides, setOverrides] = useState<Record<string, boolean>>({})

  const [columnOrder, setColumnOrder] = useState<MovableColumn[]>(DEFAULT_COLUMN_ORDER)
  const [sort, setSort] = useState<SortState>(null)

  const rolledUp = useMemo(() => data.map(rollUp), [data])
  const leaves = useMemo(() => collectLeaves(rolledUp), [rolledUp])
  const totalPlanned = leaves.reduce((sum, leaf) => sum + (leaf.planned ?? 0), 0)
  const totalActual = leaves.reduce((sum, leaf) => sum + (leaf.actual ?? 0), 0)

  const normalizedQuery = query.trim().toLowerCase()

  const visibleTree = useMemo(
    () => filterTree(rolledUp, normalizedQuery, healthFilter).map(rollUp),
    [rolledUp, normalizedQuery, healthFilter]
  )

  const sortedTree = sort ? sortTree(visibleTree, sort) : visibleTree
  const depthLimit = DEPTH_MODES.find(mode => mode.value === depthMode)?.limit ?? 1

  const rows = flatten(sortedTree, 0, (node, depth) =>
    normalizedQuery ? true : (overrides[node.id] ?? depth < depthLimit)
  )

  const isFiltered = query !== '' || healthFilter !== 'all'

  const chooseDepth = (mode: DepthMode) => {
    setDepthMode(mode)
    setOverrides({})
  }

  const toggleRow = (row: FlatRow) => setOverrides(prev => ({ ...prev, [row.node.id]: !row.open }))

  const resetFilters = () => {
    setQuery('')
    setHealthFilter('all')
  }

  const renderedIds: SortColumn[] = ['item', ...columnOrder]
  const columnCount = renderedIds.length

  const findNeighbor = (id: MovableColumn, direction: -1 | 1) => {
    const index = columnOrder.indexOf(id) + direction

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

  const renderHeader = (id: SortColumn) => {
    const isNumeric = id === 'planned' || id === 'actual'
    const movable = id !== 'item'
    const movableId = id as MovableColumn

    return (
      <TableHead key={id} className={cn('text-muted-foreground h-10 first:pl-4 last:pr-4', isNumeric && 'text-center')}>
        <div className={cn('flex', isNumeric && 'justify-center')}>
          <ColumnHeaderMenu
            title={COLUMN_LABELS[id]}
            sortDirection={sort?.id === id ? sort.direction : null}
            onSort={direction => setSort(direction ? { id, direction } : null)}
            movable={movable}
            canMoveLeft={movable && findNeighbor(movableId, -1) !== -1}
            canMoveRight={movable && findNeighbor(movableId, 1) !== -1}
            onMove={direction => moveColumn(movableId, direction)}
          />
        </div>
      </TableHead>
    )
  }

  const renderCell = (id: SortColumn, row: FlatRow) => {
    const { node, depth, expandable, open } = row
    const planned = node.planned ?? 0
    const actual = node.actual ?? 0

    switch (id) {
      case 'item':
        return (
          <TableCell key={id} className='h-12 py-0 first:pl-4'>
            <div className='flex items-center gap-2' style={{ paddingLeft: `${depth * 24}px` }}>
              {expandable ? (
                <Button
                  variant='secondary'
                  size='icon-sm'
                  aria-expanded={open}
                  aria-label={`${open ? 'Collapse' : 'Expand'} ${node.name}`}
                  onClick={() => toggleRow(row)}
                >
                  {open ? (
                    <IconPlaceholder
                      lucide='ChevronDownIcon'
                      tabler='IconChevronDown'
                      hugeicons='ArrowDown01Icon'
                      phosphor='CaretDownIcon'
                      remixicon='RiArrowDownSLine'
                      className='size-4'
                      aria-hidden='true'
                    />
                  ) : (
                    <IconPlaceholder
                      lucide='ChevronRightIcon'
                      tabler='IconChevronRight'
                      hugeicons='ArrowRight01Icon'
                      phosphor='CaretRightIcon'
                      remixicon='RiArrowRightSLine'
                      className='size-4'
                      aria-hidden='true'
                    />
                  )}
                </Button>
              ) : (
                <span className='w-7 shrink-0' />
              )}
              <span className='bg-muted/50 text-muted-foreground flex size-8 shrink-0 items-center justify-center rounded-md border'>
                <LevelIcon depth={depth} />
              </span>
              <span
                className={cn(
                  'truncate text-sm',
                  depth === 0 && 'font-semibold',
                  depth === 1 && 'font-medium',
                  depth > 1 && 'font-normal'
                )}
              >
                {node.name}
              </span>
            </div>
          </TableCell>
        )
      case 'owner':
        return (
          <TableCell key={id} className='py-2'>
            <div className='flex items-center gap-2'>
              <Avatar className='size-7'>
                <AvatarImage src={node.owner.avatar} alt={node.owner.name} />
                <AvatarFallback className='text-xs'>{getInitials(node.owner.name)}</AvatarFallback>
              </Avatar>
              <span className='text-sm'>{node.owner.name}</span>
            </div>
          </TableCell>
        )
      case 'planned':
        return (
          <TableCell key={id} className='py-2 text-center text-sm tabular-nums'>
            {formatMoney(planned)}
          </TableCell>
        )
      case 'actual':
        return (
          <TableCell key={id} className='py-2 text-center text-sm tabular-nums'>
            {formatMoney(actual)}
          </TableCell>
        )
      case 'used':
        return (
          <TableCell key={id} className='py-2'>
            <BudgetRing planned={planned} actual={actual} />
          </TableCell>
        )
      case 'variance':
        return (
          <TableCell key={id} className='py-2'>
            <VarianceChip planned={planned} actual={actual} />
          </TableCell>
        )

      case 'health': {
        const health = getHealth(node)

        return (
          <TableCell key={id} className='py-2'>
            <Badge className={cn('font-normal', HEALTH_META[health].className)}>{HEALTH_META[health].label}</Badge>
          </TableCell>
        )
      }
    }
  }

  return (
    <div className='w-full'>
      <div className='flex flex-wrap items-start justify-between gap-4 border-b p-4'>
        <div>
          <h3 className='text-lg font-semibold'>Project Budget</h3>
          <p className='text-muted-foreground text-sm'>Northwind Relaunch · FY26 Q4</p>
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
          New line item
        </Button>
      </div>

      <div className='flex flex-wrap items-center justify-between gap-3 p-4'>
        <InputGroup className='w-full sm:w-64'>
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
            placeholder='Search items or owners...'
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </InputGroup>

        <div className='flex w-full flex-wrap items-center gap-2 sm:w-auto'>
          <div className='ring-border inline-flex max-w-full divide-x overflow-x-auto rounded-md ring'>
            {DEPTH_MODES.map(mode => (
              <Button
                key={mode.value}
                variant={depthMode === mode.value ? 'secondary' : 'ghost'}
                className='rounded-none border-0 active:translate-y-0'
                onClick={() => chooseDepth(mode.value)}
              >
                {mode.label}
              </Button>
            ))}
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant='outline'>
                <IconPlaceholder
                  lucide='GaugeIcon'
                  tabler='IconGauge'
                  hugeicons='DashboardSpeed01Icon'
                  phosphor='GaugeIcon'
                  remixicon='RiDashboard3Line'
                  className='size-4'
                />
                Health: {healthFilter === 'all' ? 'All' : HEALTH_META[healthFilter].label}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end' className='w-48'>
              <DropdownMenuRadioGroup
                value={healthFilter}
                onValueChange={value => setHealthFilter(value as Health | 'all')}
              >
                <DropdownMenuRadioItem value='all'>All budgets</DropdownMenuRadioItem>
                {HEALTHS.map(health => (
                  <DropdownMenuRadioItem key={health} value={health} onSelect={event => event.preventDefault()}>
                    {HEALTH_META[health].label}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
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
              Reset filters
            </Button>
          )}
        </div>
      </div>

      <div className='border-t'>
        <Table>
          <TableHeader>
            <TableRow className='hover:bg-transparent has-aria-expanded:bg-transparent'>
              {renderedIds.map(id => renderHeader(id))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length ? (
              rows.map(row => {
                const { node } = row

                return (
                  <TableRow key={node.id} className='hover:bg-transparent has-aria-expanded:bg-transparent'>
                    {renderedIds.map(id => renderCell(id, row))}
                  </TableRow>
                )
              })
            ) : (
              <TableRow>
                <TableCell colSpan={columnCount} className='text-muted-foreground h-24 text-center'>
                  No items match these filters.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className='flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3 text-sm'>
        <div className='flex flex-wrap items-center gap-3'>
          <span className='font-medium'>Project total :</span>
          <span className='tabular-nums'>Planned {formatMoney(totalPlanned)}</span>
          <span className='bg-primary/60 h-4 w-px' />
          <span className='tabular-nums'>Actual {formatMoney(totalActual)}</span>
          <span className='bg-primary/60 h-4 w-px' />
          <VarianceChip planned={totalPlanned} actual={totalActual} />
        </div>
        <div className='flex items-center gap-3'>
          <span className='text-muted-foreground tabular-nums'>
            {rows.length} rows visible · {leaves.length} line items
          </span>
        </div>
      </div>
    </div>
  )
}

export default ProjectBudget
