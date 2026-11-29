'use client'

import { useMemo, useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

import { cn } from '@/lib/utils'

export type FieldLane = 'triage' | 'scheduled' | 'fieldwork' | 'closed'
export type VisitRisk = 'clear' | 'watch' | 'blocked'
type GroupBy = 'lane' | 'region' | 'risk'
type RiskFilter = 'all' | VisitRisk
type MovableColumn = 'site' | 'workOrder' | 'owner' | 'checklist' | 'region' | 'risk'
type SortColumn = MovableColumn
type SortState = { id: SortColumn; direction: 'asc' | 'desc' } | null

export type Inspector = {
  name: string
  avatar: string
}

export type FieldWorkOrder = {
  id: string
  site: string
  siteCode: string
  siteAvatar: string
  lane: FieldLane
  workOrder: string
  owner: Inspector
  checklistDone: number
  checklistTotal: number
  region: string
  risk: VisitRisk
}

const LANE_META: Record<FieldLane, { label: string; dotClassName: string }> = {
  triage: { label: 'Triage', dotClassName: 'bg-sky-500' },
  scheduled: { label: 'Scheduled', dotClassName: 'bg-violet-500' },
  fieldwork: { label: 'In Field', dotClassName: 'bg-orange-500' },
  closed: { label: 'Signed Off', dotClassName: 'bg-emerald-500' }
}

const RISK_META: Record<VisitRisk, { label: string; dotClassName: string; textClassName: string }> = {
  clear: { label: 'Clear', dotClassName: 'bg-emerald-500', textClassName: 'text-emerald-600 dark:text-emerald-400' },
  watch: { label: 'Watch', dotClassName: 'bg-amber-500', textClassName: 'text-amber-600 dark:text-amber-400' },
  blocked: { label: 'Blocked', dotClassName: 'bg-destructive', textClassName: 'text-destructive' }
}

const LANE_ORDER: FieldLane[] = ['triage', 'scheduled', 'fieldwork', 'closed']
const RISK_ORDER: VisitRisk[] = ['clear', 'watch', 'blocked']

const RISK_FILTER_LABELS: Record<RiskFilter, string> = {
  all: 'All risks',
  clear: RISK_META.clear.label,
  watch: RISK_META.watch.label,
  blocked: RISK_META.blocked.label
}

const RISK_FILTER_ORDER: RiskFilter[] = ['all', 'clear', 'watch', 'blocked']

const GROUP_LABELS: Record<GroupBy, string> = {
  lane: 'Visit lane',
  region: 'Region',
  risk: 'Risk'
}

const COLUMN_LABELS: Record<SortColumn, string> = {
  site: 'Site',
  workOrder: 'Work order',
  owner: 'Owner',
  checklist: 'Checklist',
  region: 'Region',
  risk: 'Risk'
}

const COLUMN_ORDER: SortColumn[] = ['site', 'workOrder', 'owner', 'checklist', 'region', 'risk']
const DEFAULT_COLUMN_ORDER: MovableColumn[] = ['site', 'workOrder', 'owner', 'checklist', 'region', 'risk']

const SORT_ACCESSORS: Record<SortColumn, (item: FieldWorkOrder) => string | number> = {
  site: item => item.site,
  workOrder: item => item.workOrder,
  owner: item => item.owner.name,
  checklist: item => item.checklistDone / item.checklistTotal,
  region: item => item.region,
  risk: item => item.risk
}

const getInitials = (name: string) =>
  name
    .split(' ')
    .map(part => part.charAt(0))
    .join('')

const compareValues = (a: string | number, b: string | number) =>
  typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b))

const FieldOperationsTable = ({ data }: { data: FieldWorkOrder[] }) => {
  const [rows, setRows] = useState(data)
  const [query, setQuery] = useState('')
  const [groupBy, setGroupBy] = useState<GroupBy>('lane')
  const [riskFilter, setRiskFilter] = useState<RiskFilter>('all')

  const [visibleColumns, setVisibleColumns] = useState<Record<SortColumn, boolean>>({
    site: true,
    workOrder: true,
    owner: true,
    checklist: true,
    region: true,
    risk: true
  })

  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [sortByGroup, setSortByGroup] = useState<Record<string, SortState>>({})
  const [columnOrderByGroup, setColumnOrderByGroup] = useState<Record<string, MovableColumn[]>>({})

  const normalizedQuery = query.trim().toLowerCase()

  const getColumnOrder = (groupId: string) => columnOrderByGroup[groupId] ?? DEFAULT_COLUMN_ORDER

  const getRenderedColumns = (groupId: string): SortColumn[] =>
    getColumnOrder(groupId).filter(column => visibleColumns[column])

  const visibleColumnCount = COLUMN_ORDER.filter(column => visibleColumns[column]).length
  const columnCount = visibleColumnCount + 1

  const filteredRows = useMemo(
    () =>
      rows.filter(item => {
        const textMatch =
          !normalizedQuery ||
          item.site.toLowerCase().includes(normalizedQuery) ||
          item.siteCode.toLowerCase().includes(normalizedQuery) ||
          item.workOrder.toLowerCase().includes(normalizedQuery) ||
          item.owner.name.toLowerCase().includes(normalizedQuery) ||
          item.region.toLowerCase().includes(normalizedQuery)

        return textMatch && (riskFilter === 'all' || item.risk === riskFilter)
      }),
    [normalizedQuery, riskFilter, rows]
  )

  const groupDefinitions = useMemo(() => {
    if (groupBy === 'lane') {
      return LANE_ORDER.map(lane => ({
        id: lane,
        label: LANE_META[lane].label,
        dotClassName: LANE_META[lane].dotClassName,
        getValue: (item: FieldWorkOrder) => item.lane
      }))
    }

    if (groupBy === 'risk') {
      return RISK_ORDER.map(risk => ({
        id: risk,
        label: RISK_META[risk].label,
        dotClassName: RISK_META[risk].dotClassName,
        getValue: (item: FieldWorkOrder) => item.risk
      }))
    }

    return [...new Set(rows.map(item => item.region))]
      .sort((a, b) => a.localeCompare(b))
      .map(region => ({
        id: region,
        label: region,
        dotClassName: 'bg-muted-foreground',
        getValue: (item: FieldWorkOrder) => item.region
      }))
  }, [groupBy, rows])

  const groups = groupDefinitions
    .map(group => {
      const groupRows = filteredRows.filter(item => group.getValue(item) === group.id)
      const groupSort = sortByGroup[group.id] ?? null

      const sortedRows = groupSort
        ? [...groupRows].sort((a, b) => {
            const diff = compareValues(SORT_ACCESSORS[groupSort.id](a), SORT_ACCESSORS[groupSort.id](b))

            return groupSort.direction === 'asc' ? diff : -diff
          })
        : groupRows

      return { ...group, rows: sortedRows, sort: groupSort }
    })
    .filter(group => group.rows.length)

  const selectedRows = rows.filter(item => selectedIds.includes(item.id))
  const blockedCount = rows.filter(item => item.risk === 'blocked').length
  const closedCount = rows.filter(item => item.lane === 'closed').length

  const checklistAverage = filteredRows.length
    ? Math.round(
        (filteredRows.reduce((sum, item) => sum + item.checklistDone / item.checklistTotal, 0) / filteredRows.length) *
          100
      )
    : 0

  const isFiltered =
    query !== '' ||
    groupBy !== 'lane' ||
    riskFilter !== 'all' ||
    Object.keys(sortByGroup).length > 0 ||
    COLUMN_ORDER.some(column => !visibleColumns[column]) ||
    Object.keys(columnOrderByGroup).length > 0

  const findNeighbor = (groupId: string, id: MovableColumn, direction: -1 | 1) => {
    const order = getColumnOrder(groupId)

    let index = order.indexOf(id) + direction

    while (index >= 0 && index < order.length && !visibleColumns[order[index]]) index += direction

    return index >= 0 && index < order.length ? index : -1
  }

  const moveColumn = (groupId: string, id: MovableColumn, direction: -1 | 1) => {
    const target = findNeighbor(groupId, id, direction)

    if (target === -1) return

    const next = [...getColumnOrder(groupId)]

    const from = next.indexOf(id)

    ;[next[from], next[target]] = [next[target], next[from]]

    setColumnOrderByGroup(prev => ({ ...prev, [groupId]: next }))
  }

  const toggleRow = (id: string, checked: boolean) =>
    setSelectedIds(prev => (checked ? [...new Set([...prev, id])] : prev.filter(value => value !== id)))

  const markSelectedClosed = () => {
    setRows(prev =>
      prev.map(item => (selectedIds.includes(item.id) ? { ...item, lane: 'closed', risk: 'clear' } : item))
    )
    setSelectedIds([])
  }

  const resetFilters = () => {
    setQuery('')
    setGroupBy('lane')
    setRiskFilter('all')
    setVisibleColumns({
      site: true,
      workOrder: true,
      owner: true,
      checklist: true,
      region: true,
      risk: true
    })
    setSortByGroup({})
    setColumnOrderByGroup({})
  }

  const renderHeader = (id: SortColumn, groupId: string) => {
    const groupSort = sortByGroup[groupId] ?? null
    const direction = groupSort?.id === id ? groupSort.direction : null

    return (
      <TableHead key={id} className='text-muted-foreground h-10'>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant='ghost'
                size='sm'
                className='bg-transparent hover:bg-transparent focus-visible:border-transparent focus-visible:ring-0 focus-visible:ring-offset-0 aria-expanded:bg-transparent data-[state=open]:bg-transparent dark:hover:bg-transparent'
              />
            }
          >
            <span>{COLUMN_LABELS[id]}</span>
            {direction === 'desc' ? (
              <IconPlaceholder
                lucide='ArrowDownIcon'
                tabler='IconArrowDown'
                hugeicons='ArrowDown01Icon'
                phosphor='ArrowDownIcon'
                remixicon='RiArrowDownLine'
                className='size-3.5'
              />
            ) : direction === 'asc' ? (
              <IconPlaceholder
                lucide='ArrowUpIcon'
                tabler='IconArrowUp'
                hugeicons='ArrowUp01Icon'
                phosphor='ArrowUpIcon'
                remixicon='RiArrowUpLine'
                className='size-3.5'
              />
            ) : (
              <IconPlaceholder
                lucide='ChevronsUpDownIcon'
                tabler='IconSelector'
                hugeicons='ArrowUpDownIcon'
                phosphor='CaretUpDownIcon'
                remixicon='RiExpandUpDownLine'
                className='size-3.5'
              />
            )}
          </DropdownMenuTrigger>
          <DropdownMenuContent align={id === 'region' || id === 'risk' ? 'end' : 'start'} className='w-45'>
            <DropdownMenuGroup>
              <DropdownMenuItem
                onClick={() => setSortByGroup(prev => ({ ...prev, [groupId]: { id, direction: 'asc' } }))}
              >
                <IconPlaceholder
                  lucide='ArrowUpIcon'
                  tabler='IconArrowUp'
                  hugeicons='ArrowUp01Icon'
                  phosphor='ArrowUpIcon'
                  remixicon='RiArrowUpLine'
                  className='size-4'
                />
                Sort ascending
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setSortByGroup(prev => ({ ...prev, [groupId]: { id, direction: 'desc' } }))}
              >
                <IconPlaceholder
                  lucide='ArrowDownIcon'
                  tabler='IconArrowDown'
                  hugeicons='ArrowDown01Icon'
                  phosphor='ArrowDownIcon'
                  remixicon='RiArrowDownLine'
                  className='size-4'
                />
                Sort descending
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem
                disabled={findNeighbor(groupId, id, -1) === -1}
                onClick={() => moveColumn(groupId, id, -1)}
              >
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
              <DropdownMenuItem
                disabled={findNeighbor(groupId, id, 1) === -1}
                onClick={() => moveColumn(groupId, id, 1)}
              >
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
      </TableHead>
    )
  }

  const renderCell = (id: SortColumn, item: FieldWorkOrder) => {
    switch (id) {
      case 'site':
        return (
          <TableCell key={id} className='min-w-56'>
            <div className='flex items-center gap-3'>
              <Avatar className='size-8 rounded-md'>
                <AvatarImage src={item.siteAvatar} alt={item.site} />
                <AvatarFallback className='rounded-md text-xs'>{item.siteCode}</AvatarFallback>
              </Avatar>
              <div className='min-w-0'>
                <p className='truncate font-medium'>{item.site}</p>
                <p className='text-muted-foreground text-xs'>{item.id}</p>
              </div>
            </div>
          </TableCell>
        )
      case 'workOrder':
        return (
          <TableCell key={id} className='min-w-64'>
            <span>{item.workOrder}</span>
          </TableCell>
        )
      case 'owner':
        return (
          <TableCell key={id} className='min-w-44'>
            <div className='flex items-center gap-2'>
              <Avatar className='size-7'>
                <AvatarImage src={item.owner.avatar} alt={item.owner.name} />
                <AvatarFallback className='text-xs'>{getInitials(item.owner.name)}</AvatarFallback>
              </Avatar>
              <span className='text-sm'>{item.owner.name}</span>
            </div>
          </TableCell>
        )
      case 'checklist':
        return (
          <TableCell key={id} className='min-w-32'>
            <span className='text-sm tabular-nums'>
              {item.checklistDone}/{item.checklistTotal} complete
            </span>
          </TableCell>
        )
      case 'region':
        return (
          <TableCell key={id} className='text-muted-foreground min-w-32 text-sm whitespace-nowrap'>
            {item.region}
          </TableCell>
        )
      case 'risk':
        return (
          <TableCell key={id} className='min-w-28'>
            <span className={cn('inline-flex items-center gap-2 text-sm', RISK_META[item.risk].textClassName)}>
              <span className={cn('size-2 rounded-full', RISK_META[item.risk].dotClassName)} />
              {RISK_META[item.risk].label}
            </span>
          </TableCell>
        )
    }
  }

  return (
    <div className='w-full'>
      <div className='flex flex-wrap items-start justify-between gap-4 border-b p-4'>
        <div>
          <h3 className='text-lg font-semibold'>Field Operations</h3>
          <p className='text-muted-foreground text-sm'>Site readiness checks · Week 32</p>
        </div>
        <div className='text-muted-foreground flex flex-wrap items-center gap-2 text-sm'>
          <span>
            <span className='text-foreground font-medium tabular-nums'>{rows.length}</span> visits
          </span>
          <span className='bg-border h-4 w-px' />
          <span>
            <span className='text-foreground font-medium tabular-nums'>{closedCount}</span> signed off
          </span>
          <span className='bg-border h-4 w-px' />
          <span className={blockedCount ? 'text-destructive' : undefined}>
            <span className='font-medium tabular-nums'>{blockedCount}</span> blocked
          </span>
        </div>
      </div>

      <div className='flex flex-wrap items-center justify-between gap-3 p-4'>
        <InputGroup className='w-full sm:w-67'>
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
            placeholder='Search sites, owners, work orders...'
            value={query}
            onChange={event => setQuery(event.target.value)}
          />
        </InputGroup>

        <div className='flex flex-wrap items-center gap-3'>
          <div className='flex items-center gap-2'>
            <span className='text-muted-foreground text-sm'>Group by</span>
            <Tabs value={groupBy} onValueChange={value => setGroupBy(value as GroupBy)}>
              <TabsList className='h-9 rounded-lg p-1'>
                {(Object.keys(GROUP_LABELS) as GroupBy[]).map(value => (
                  <TabsTrigger key={value} value={value} className='h-7 rounded-md px-3 text-sm'>
                    {GROUP_LABELS[value]}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>

          <div className='flex items-center gap-2'>
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant='outline' className='gap-1.5' />}>
                <IconPlaceholder
                  lucide='Settings2Icon'
                  tabler='IconAdjustmentsHorizontal'
                  hugeicons='PreferenceHorizontalIcon'
                  phosphor='SlidersIcon'
                  remixicon='RiEqualizerLine'
                  className='size-3.5'
                />
                View
              </DropdownMenuTrigger>
              <DropdownMenuContent align='start' className='w-45'>
                {COLUMN_ORDER.map(column => (
                  <DropdownMenuCheckboxItem
                    key={column}
                    checked={visibleColumns[column]}
                    disabled={visibleColumns[column] && visibleColumnCount === 1}
                    onCheckedChange={checked => setVisibleColumns(prev => ({ ...prev, [column]: Boolean(checked) }))}
                  >
                    {COLUMN_LABELS[column]}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className='flex items-center gap-2'>
            <Select
              value={riskFilter}
              onValueChange={(value: string | null) => setRiskFilter((value ?? 'all') as RiskFilter)}
            >
              <SelectTrigger className='w-32'>
                <SelectValue>
                  {(value: string | null) => RISK_FILTER_LABELS[(value ?? 'all') as RiskFilter]}
                </SelectValue>
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                <SelectGroup>
                  {RISK_FILTER_ORDER.map(risk => (
                    <SelectItem key={risk} value={risk}>
                      {RISK_FILTER_LABELS[risk]}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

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

      {selectedRows.length > 0 && (
        <div className='bg-muted/50 flex flex-wrap items-center justify-between gap-3 border-t px-4 py-2 text-sm'>
          <span className='text-muted-foreground'>{selectedRows.length} selected</span>
          <div className='flex items-center gap-2'>
            <Button variant='secondary' size='sm' onClick={markSelectedClosed}>
              Mark signed off
            </Button>
            <Button variant='ghost' size='sm' onClick={() => setSelectedIds([])}>
              Clear
            </Button>
          </div>
        </div>
      )}

      <div className='border-t'>
        {groups.length ? (
          groups.map((group, groupIndex) => {
            const groupChecklist = Math.round(
              (group.rows.reduce((sum, item) => sum + item.checklistDone / item.checklistTotal, 0) /
                group.rows.length) *
                100
            )

            const allSelected = group.rows.every(item => selectedIds.includes(item.id))
            const partiallySelected = !allSelected && group.rows.some(item => selectedIds.includes(item.id))
            const groupColumns = getRenderedColumns(group.id)

            return (
              <Table key={group.id} className={cn(groupIndex > 0 && 'border-t')}>
                <TableHeader>
                  <TableRow className='bg-muted/50 hover:bg-muted/50'>
                    <TableHead colSpan={columnCount} className='h-10 px-4 py-0'>
                      <div className='flex items-center justify-between gap-3'>
                        <div className='flex items-center gap-2'>
                          <span className={cn('size-2 rounded-full', group.dotClassName)} />
                          <span className='text-sm font-semibold'>{group.label}</span>
                          <span className='bg-background rounded-md border px-1.5 py-0.5 text-xs tabular-nums'>
                            {group.rows.length}
                          </span>
                          {group.sort && (
                            <span className='text-muted-foreground text-xs'>
                              sorted by {COLUMN_LABELS[group.sort.id].toLowerCase()} (
                              {group.sort.direction === 'asc' ? 'asc' : 'desc'})
                            </span>
                          )}
                        </div>
                        <span className='text-muted-foreground text-xs tabular-nums'>{groupChecklist}% checklist</span>
                      </div>
                    </TableHead>
                  </TableRow>
                  <TableRow className='hover:bg-transparent has-aria-expanded:bg-transparent'>
                    <TableHead className='w-10 pl-4'>
                      <Checkbox
                        checked={allSelected}
                        indeterminate={partiallySelected}
                        onCheckedChange={checked => {
                          const ids = group.rows.map(item => item.id)

                          setSelectedIds(prev =>
                            checked ? [...new Set([...prev, ...ids])] : prev.filter(id => !ids.includes(id))
                          )
                        }}
                        aria-label={`Select ${group.label}`}
                      />
                    </TableHead>
                    {groupColumns.map(id => renderHeader(id, group.id))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {group.rows.map((item, rowIndex) => (
                    <TableRow
                      key={item.id}
                      data-state={selectedIds.includes(item.id) && 'selected'}
                      className={cn(rowIndex === group.rows.length - 1 && 'border-b-0')}
                    >
                      <TableCell className='w-10 pl-4'>
                        <Checkbox
                          checked={selectedIds.includes(item.id)}
                          onCheckedChange={checked => toggleRow(item.id, Boolean(checked))}
                          aria-label={`Select ${item.site}`}
                        />
                      </TableCell>
                      {groupColumns.map(id => renderCell(id, item))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )
          })
        ) : (
          <Table>
            <TableBody>
              <TableRow>
                <TableCell colSpan={columnCount} className='text-muted-foreground h-24 text-center'>
                  No field visits match these filters.
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        )}
      </div>

      <div className='text-muted-foreground flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3 text-sm'>
        <span>
          Showing <span className='text-foreground font-medium tabular-nums'>{filteredRows.length}</span> of{' '}
          <span className='text-foreground font-medium tabular-nums'>{rows.length}</span> visits across{' '}
          <span className='text-foreground font-medium tabular-nums'>{groups.length}</span>{' '}
          {GROUP_LABELS[groupBy].toLowerCase()} groups.
        </span>
        <span>
          Checklist average <span className='text-foreground font-medium tabular-nums'>{checklistAverage}%</span>
        </span>
      </div>
    </div>
  )
}

export default FieldOperationsTable
