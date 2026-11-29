'use client'

import { useMemo, useState } from 'react'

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
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

import { cn } from '@/lib/utils'

export type LaunchItem = {
  id: string
  account: string
  logo: 'stripe' | 'supabase' | 'openai' | 'mintlify' | 'anthropic' | 'convex' | 'linear' | 'vercel'
  owner: Owner | OwnerName
  segment: 'Hardware' | 'Platform' | 'Commerce'
  renewalDate: string
  arr: number
  upside: number
  health: number
  stage: 'Ready' | 'Review' | 'Buildout' | 'QA hold'
  risk: 'Low' | 'Medium' | 'High' | 'Critical'
  invoice: 'Passed' | 'Watching' | 'Blocked'
  sponsor: 'Ops' | 'Product' | 'Field'
  region: 'North' | 'South' | 'East' | 'West'
}

type ColumnId = 'account' | 'renewal' | 'arr' | 'health' | 'stage' | 'risk' | 'invoice' | 'sponsor' | 'region'
type FieldId = 'account' | 'owner' | 'segment' | 'stage' | 'risk' | 'invoice' | 'sponsor' | 'region' | 'arr' | 'health'
type SortState = { column: ColumnId; direction: 'asc' | 'desc' } | null
type Density = 'compact' | 'comfortable' | 'spacious'
type OwnerName = 'Carlos Santos' | 'Ethan Lee' | 'Priya Menon' | 'Omar Haddad' | 'Maya Patel'
type ColumnFilters = Partial<Record<FieldId, string[]>>

type Owner = {
  name: OwnerName
  avatar: string
}

const DEFAULT_COLUMN_ORDER: ColumnId[] = [
  'account',
  'renewal',
  'arr',
  'health',
  'stage',
  'risk',
  'invoice',
  'sponsor',
  'region'
]

const PAGE_SIZE_ITEMS = [
  { label: '7', value: '7' },
  { label: '10', value: '10' },
  { label: '15', value: '15' }
]

const DEFAULT_VISIBLE_COLUMNS: Record<ColumnId, boolean> = {
  account: true,
  renewal: true,
  arr: true,
  health: true,
  stage: true,
  risk: true,
  invoice: false,
  sponsor: false,
  region: false
}

const COLUMN_LABELS: Record<ColumnId, string> = {
  account: 'Initiative',
  renewal: 'Launch',
  arr: 'Budget',
  health: 'Readiness',
  stage: 'Phase',
  risk: 'Escalation',
  invoice: 'QA',
  sponsor: 'Lead',
  region: 'Zone'
}

const COLUMN_WIDTHS: Record<ColumnId, string> = {
  account: 'w-84',
  renewal: 'w-38',
  arr: 'w-38',
  health: 'w-42',
  stage: 'w-42',
  risk: 'w-30',
  invoice: 'w-32',
  sponsor: 'w-32',
  region: 'w-28'
}

const FIELD_LABELS: Record<FieldId, string> = {
  account: 'Initiative',
  owner: 'Owner',
  segment: 'Workstream',
  stage: 'Phase',
  risk: 'Escalation',
  invoice: 'QA',
  sponsor: 'Lead',
  region: 'Zone',
  arr: 'Budget',
  health: 'Readiness'
}

export const OWNERS: Record<OwnerName, Owner> = {
  'Carlos Santos': {
    name: 'Carlos Santos',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-75.png'
  },
  'Ethan Lee': {
    name: 'Ethan Lee',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-80.png'
  },
  'Priya Menon': {
    name: 'Priya Menon',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-83.png'
  },
  'Omar Haddad': {
    name: 'Omar Haddad',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-89.png'
  },
  'Maya Patel': {
    name: 'Maya Patel',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-92.png'
  }
}

const FALLBACK_OWNER = OWNERS['Carlos Santos']

const STAGE_STYLES: Record<LaunchItem['stage'], string> = {
  Ready: 'border-emerald-600/20 bg-emerald-600/10 text-emerald-600 dark:text-emerald-400',
  Review: 'border-sky-600/20 bg-sky-600/10 text-sky-600 dark:text-sky-400',
  Buildout: 'border-primary/20 bg-muted text-foreground',
  'QA hold': 'border-violet-600/20 bg-violet-600/10 text-violet-600 dark:text-violet-400'
}

const RISK_STYLES: Record<LaunchItem['risk'], string> = {
  Low: 'bg-muted text-muted-foreground',
  Medium: 'bg-violet-600/10 text-violet-600 dark:text-violet-400',
  High: 'bg-amber-600/10 text-amber-600 dark:text-amber-400',
  Critical: 'bg-destructive/10 text-destructive'
}

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value)

const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

const getDaysUntil = (iso: string) => {
  const today = new Date('2026-05-05T00:00:00')
  const date = new Date(`${iso}T00:00:00`)

  return Math.ceil((date.getTime() - today.getTime()) / 86_400_000)
}

const getOwner = (owner: LaunchItem['owner'] | string | null | undefined): Owner => {
  if (owner && typeof owner === 'object' && 'name' in owner && 'avatar' in owner) return owner
  if (typeof owner === 'string' && owner in OWNERS) return OWNERS[owner as OwnerName]

  return FALLBACK_OWNER
}

const getFieldValue = (item: LaunchItem, field: FieldId) => {
  if (field === 'health') return item.health
  if (field === 'arr') return item.arr
  if (field === 'owner') return getOwner(item.owner).name

  return item[field]
}

const getColumnValue = (item: LaunchItem, column: ColumnId) => {
  if (column === 'renewal') return item.renewalDate

  return getFieldValue(item, column as FieldId)
}

const getValueOptions = (data: LaunchItem[], field: FieldId) => {
  if (field === 'arr' || field === 'health') return []

  return Array.from(new Set(data.map(item => String(getFieldValue(item, field))))).sort()
}

const ColumnHeaderMenu = ({
  column,
  columnOrder,
  movableColumns,
  sort,
  onSortChange,
  onMove
}: {
  column: ColumnId
  columnOrder: ColumnId[]
  movableColumns: boolean
  sort: SortState
  onSortChange: (sort: SortState) => void
  onMove: (column: ColumnId, direction: -1 | 1) => void
}) => {
  const currentIndex = columnOrder.indexOf(column)
  const canMoveLeft = movableColumns && currentIndex > 0
  const canMoveRight = movableColumns && currentIndex < columnOrder.length - 1
  const isSorted = sort?.column === column ? sort.direction : null

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant='ghost'
          size='sm'
          className='aria-expanded:bg-background bg-background dark:hover:bg-background hover:bg-background w-full min-w-0 justify-start gap-1.5 px-0! font-medium'
        >
          <span className='truncate'>{COLUMN_LABELS[column]}</span>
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
          {!isSorted && (
            <IconPlaceholder
              lucide='ChevronsUpDownIcon'
              tabler='IconSelector'
              hugeicons='Sorting05Icon'
              phosphor='CaretUpDownIcon'
              remixicon='RiExpandUpDownLine'
              className='text-muted-foreground size-3.5'
            />
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='start' className='w-35'>
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={() => onSortChange({ column, direction: 'asc' })}>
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
          <DropdownMenuItem onClick={() => onSortChange({ column, direction: 'desc' })}>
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
          <DropdownMenuItem disabled={!canMoveLeft} onClick={() => onMove(column, -1)}>
            <IconPlaceholder
              lucide='ArrowLeftIcon'
              tabler='IconArrowLeft'
              hugeicons='ArrowLeft01Icon'
              phosphor='ArrowLeftIcon'
              remixicon='RiArrowLeftLine'
              className='size-4'
            />
            <span>Move to left</span>
          </DropdownMenuItem>
          <DropdownMenuItem disabled={!canMoveRight} onClick={() => onMove(column, 1)}>
            <IconPlaceholder
              lucide='ArrowRightIcon'
              tabler='IconArrowRight'
              hugeicons='ArrowRight01Icon'
              phosphor='ArrowRightIcon'
              remixicon='RiArrowRightLine'
              className='size-4'
            />
            <span>Move to right</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const TagFilter = ({
  data,
  field,
  values,
  onChange
}: {
  data: LaunchItem[]
  field: FieldId
  values: string[]
  onChange: (values: string[]) => void
}) => {
  const valueOptions = getValueOptions(data, field)
  const selectedCount = values.length

  const toggleValue = (option: string, checked: boolean) => {
    onChange(checked ? [...values, option] : values.filter(value => value !== option))
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant='outline' className={cn('gap-2', selectedCount > 0 && 'border-primary/40 bg-primary/5')}>
          <IconPlaceholder
            lucide='TagsIcon'
            tabler='IconTags'
            hugeicons='TagsIcon'
            phosphor='TagIcon'
            remixicon='RiPriceTag3Line'
            className='size-4'
          />
          {FIELD_LABELS[field]}
          {selectedCount > 0 && <Badge variant='secondary'>{selectedCount}</Badge>}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='start' className={cn('w-25', field === 'owner' && 'w-36')}>
        <DropdownMenuGroup>
          {valueOptions.map(option => (
            <DropdownMenuCheckboxItem
              key={option}
              checked={values.includes(option)}
              onCheckedChange={checked => toggleValue(option, !!checked)}
              onSelect={event => event.preventDefault()}
            >
              {option}
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const LaunchOperationsDataTable = ({ data }: { data: LaunchItem[] }) => {
  const [rows, setRows] = useState(data)
  const [columnFilters, setColumnFilters] = useState<ColumnFilters>({})
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [bulkOwner, setBulkOwner] = useState<OwnerName>('Carlos Santos')
  const [bulkStage, setBulkStage] = useState<LaunchItem['stage']>('Review')
  const [visibleColumns, setVisibleColumns] = useState(DEFAULT_VISIBLE_COLUMNS)
  const [columnOrder, setColumnOrder] = useState(DEFAULT_COLUMN_ORDER)
  const [sort, setSort] = useState<SortState>({ column: 'renewal', direction: 'asc' })
  const [density, setDensity] = useState<Density>('compact')
  const [movableColumns, setMovableColumns] = useState(true)
  const [showHealthCopy, setShowHealthCopy] = useState(true)
  const [pageSize, setPageSize] = useState(7)
  const [pageIndex, setPageIndex] = useState(0)

  const filteredRows = useMemo(() => {
    const activeFilters = Object.entries(columnFilters).filter(([, values]) => values?.length)

    return rows.filter(item => {
      const facetMatch = activeFilters.every(([field, values]) =>
        values?.includes(String(getFieldValue(item, field as FieldId)))
      )

      return facetMatch
    })
  }, [columnFilters, rows])

  const sortedRows = useMemo(() => {
    if (!sort) return filteredRows

    return [...filteredRows].sort((a, b) => {
      const aValue = getColumnValue(a, sort.column)
      const bValue = getColumnValue(b, sort.column)
      const direction = sort.direction === 'asc' ? 1 : -1

      if (typeof aValue === 'number' && typeof bValue === 'number') return (aValue - bValue) * direction

      return String(aValue).localeCompare(String(bValue)) * direction
    })
  }, [filteredRows, sort])

  const pageCount = Math.max(1, Math.ceil(sortedRows.length / pageSize))
  const safePageIndex = Math.min(pageIndex, pageCount - 1)
  const paginatedRows = sortedRows.slice(safePageIndex * pageSize, safePageIndex * pageSize + pageSize)
  const visibleOrderedColumns = columnOrder.filter(column => visibleColumns[column])
  const selectedCount = selectedIds.length
  const allVisibleSelected = paginatedRows.length > 0 && paginatedRows.every(item => selectedIds.includes(item.id))
  const blockedCount = rows.filter(item => item.risk === 'Critical' || item.risk === 'High').length
  const dueSoonCount = rows.filter(item => getDaysUntil(item.renewalDate) <= 30).length

  const atRiskArr = rows
    .filter(item => item.risk === 'Critical' || item.risk === 'High')
    .reduce((total, item) => total + item.arr, 0)

  const activeFacetCount = Object.values(columnFilters).reduce((total, values) => total + (values?.length ?? 0), 0)
  const hasFilters = activeFacetCount > 0
  const startRow = sortedRows.length ? safePageIndex * pageSize + 1 : 0
  const endRow = Math.min((safePageIndex + 1) * pageSize, sortedRows.length)

  const moveColumn = (column: ColumnId, direction: -1 | 1) => {
    if (!movableColumns) return

    setColumnOrder(prev => {
      const next = [...prev]
      const index = next.indexOf(column)
      const targetIndex = index + direction

      if (index === -1 || targetIndex < 0 || targetIndex >= next.length) return prev
      ;[next[index], next[targetIndex]] = [next[targetIndex], next[index]]

      return next
    })
  }

  const clearFilters = () => {
    setColumnFilters({})
  }

  const applyUpdates = () => {
    setRows(current =>
      current.map(item =>
        selectedIds.includes(item.id) ? { ...item, owner: OWNERS[bulkOwner], stage: bulkStage } : item
      )
    )
    setSelectedIds([])
  }

  const toggleAllVisible = (checked: boolean) => {
    setSelectedIds(current => {
      const visibleIds = paginatedRows.map(item => item.id)

      if (!checked) return current.filter(id => !visibleIds.includes(id))

      return Array.from(new Set([...current, ...visibleIds]))
    })
  }

  const renderCell = (item: LaunchItem, column: ColumnId) => {
    if (column === 'account') {
      const owner = getOwner(item.owner)

      return (
        <div className='flex min-w-0 items-center gap-3'>
          <Avatar size='lg' className='size-9'>
            <AvatarImage src={owner.avatar} alt={owner.name} />
            <AvatarFallback>{owner.name.slice(0, 2)}</AvatarFallback>
          </Avatar>
          <div className='min-w-0'>
            <div className='truncate font-medium'>{owner.name}</div>
            <div className='text-muted-foreground mt-0.5 flex items-center gap-1 text-xs'>
              <span className='truncate'>{item.account}</span>
              <span>•</span>
              <span>{item.segment}</span>
            </div>
          </div>
        </div>
      )
    }

    if (column === 'renewal') {
      const days = getDaysUntil(item.renewalDate)

      return (
        <div>
          <div
            className={cn(
              'font-medium',
              days <= 14 && 'text-destructive',
              days > 14 && days <= 30 && 'text-amber-600 dark:text-amber-400'
            )}
          >
            {days > 0 ? `Launch in ${days}d` : `${Math.abs(days)}d late`}
          </div>
          <div className='text-muted-foreground text-xs'>{formatDate(item.renewalDate)}</div>
        </div>
      )
    }

    if (column === 'arr') {
      return (
        <div>
          <div className='font-medium tabular-nums'>{formatCurrency(item.arr)}</div>
          <div className='text-xs text-emerald-600 tabular-nums dark:text-emerald-400'>
            {formatCurrency(item.upside)} reserve
          </div>
        </div>
      )
    }

    if (column === 'health') {
      return (
        <div className='space-y-1'>
          <div className='flex items-center gap-2'>
            <span className='bg-muted h-1.5 w-24 overflow-hidden rounded-full'>
              <span
                className={cn(
                  'block h-full rounded-full',
                  item.health >= 80 && 'bg-emerald-500',
                  item.health >= 55 && item.health < 80 && 'bg-amber-500',
                  item.health < 55 && 'bg-destructive'
                )}
                style={{ width: `${item.health}%` }}
              />
            </span>
            <span className='text-muted-foreground text-xs tabular-nums'>{item.health}%</span>
          </div>
          {showHealthCopy && (
            <div className='text-muted-foreground text-xs'>
              {item.health >= 80 ? 'Ready' : item.health >= 55 ? 'Watching' : 'Blocked'}
            </div>
          )}
        </div>
      )
    }

    if (column === 'stage') {
      return (
        <Badge variant='outline' className={cn('rounded px-1.5 py-0.5', STAGE_STYLES[item.stage])}>
          <span className='mr-1 size-1.5 rounded-full bg-current' />
          {item.stage}
        </Badge>
      )
    }

    if (column === 'risk') {
      return <Badge className={cn('rounded px-1.5 py-0.5', RISK_STYLES[item.risk])}>{item.risk}</Badge>
    }

    return item[column]
  }

  return (
    <div className='overflow-hidden rounded-lg'>
      <div className='flex items-start justify-between gap-2 border-b px-5 py-4 max-sm:flex-col sm:gap-4'>
        <div>
          <h3 className='text-base font-semibold'>Launch Operations</h3>
          <p className='text-muted-foreground text-sm'>
            {dueSoonCount} launches in 30d, {blockedCount} escalated, {formatCurrency(atRiskArr)} budget watched.
          </p>
        </div>
        <Button className='gap-1.5'>
          <IconPlaceholder
            lucide='PlusIcon'
            tabler='IconPlus'
            hugeicons='PlusSignIcon'
            phosphor='PlusIcon'
            remixicon='RiAddLine'
            className='size-4'
          />
          New launch
        </Button>
      </div>

      <div className='flex flex-col gap-3 border-b p-3 md:flex-row md:items-center md:justify-between'>
        <div className='flex min-w-0 flex-wrap items-center gap-2'>
          {(['owner', 'stage', 'risk', 'segment'] as FieldId[]).map(field => (
            <TagFilter
              key={field}
              data={rows}
              field={field}
              values={columnFilters[field] ?? []}
              onChange={values => {
                setPageIndex(0)
                setColumnFilters(current => {
                  const next = { ...current }

                  if (values.length) next[field] = values
                  else delete next[field]

                  return next
                })
              }}
            />
          ))}

          {hasFilters && (
            <Button variant='outline' onClick={clearFilters}>
              Clear filters
            </Button>
          )}
        </div>

        <Popover>
          <PopoverTrigger asChild>
            <Button variant='outline' className='gap-2'>
              <IconPlaceholder
                lucide='SlidersHorizontalIcon'
                tabler='IconAdjustmentsHorizontal'
                hugeicons='Settings02Icon'
                phosphor='SlidersHorizontalIcon'
                remixicon='RiEqualizerLine'
                className='size-4'
              />
              Settings
            </Button>
          </PopoverTrigger>
          <PopoverContent align='end' className='p-0 sm:w-86'>
            <div className='space-y-4 p-3'>
              <div>
                <div className='text-muted-foreground text-xs font-medium tracking-wide uppercase'>Table</div>
                <div className='mt-3 space-y-3'>
                  <div className='flex items-center justify-between gap-4'>
                    <span className='text-sm'>Density</span>
                    <Select
                      value={density}
                      onValueChange={(value: string | null) => value && setDensity(value as Density)}
                    >
                      <SelectTrigger className='h-8 w-36'>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent align='end'>
                        <SelectGroup>
                          <SelectItem value='compact'>Compact</SelectItem>
                          <SelectItem value='comfortable'>Comfortable</SelectItem>
                          <SelectItem value='spacious'>Spacious</SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className='flex items-center justify-between gap-4'>
                    <span className='text-sm'>Movable columns</span>
                    <Switch checked={movableColumns} onCheckedChange={setMovableColumns} />
                  </div>
                  <div className='flex items-center justify-between gap-4'>
                    <span className='text-sm'>Readiness labels</span>
                    <Switch checked={showHealthCopy} onCheckedChange={setShowHealthCopy} />
                  </div>
                </div>
              </div>
              <div className='border-t pt-4'>
                <div className='text-muted-foreground text-xs font-medium tracking-wide uppercase'>Display columns</div>
                <div className='mt-3 grid grid-cols-2 gap-2'>
                  {DEFAULT_COLUMN_ORDER.map(column => (
                    <label
                      key={column}
                      className='flex items-center gap-2 rounded-md border px-2 py-1.5 text-sm max-sm:max-w-35'
                    >
                      <Checkbox
                        checked={visibleColumns[column]}
                        onCheckedChange={value =>
                          setVisibleColumns(current => ({
                            ...current,
                            [column]: visibleOrderedColumns.length === 1 && !value ? true : !!value
                          }))
                        }
                        aria-label={`Toggle ${COLUMN_LABELS[column]}`}
                      />
                      <span>{COLUMN_LABELS[column]}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      {selectedCount > 0 && (
        <div className='bg-muted/30 flex flex-col gap-3 border-b px-4 py-3 lg:flex-row lg:items-center lg:justify-between'>
          <div className='text-sm'>
            <Badge variant='outline' className='rounded-sm'>
              {selectedCount} selected
            </Badge>
            <span className='text-muted-foreground ml-2'>Update owner or phase.</span>
          </div>
          <div className='flex flex-wrap items-center gap-2'>
            <Select
              value={bulkOwner}
              onValueChange={(value: string | null) => value && setBulkOwner(value as OwnerName)}
            >
              <SelectTrigger className='h-8 w-38'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent align='end'>
                <SelectGroup>
                  {Object.values(OWNERS).map(owner => (
                    <SelectItem key={owner.name} value={owner.name}>
                      {owner.name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
            <Select
              value={bulkStage}
              onValueChange={(value: string | null) => value && setBulkStage(value as LaunchItem['stage'])}
            >
              <SelectTrigger className='h-8 w-38'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent align='end'>
                <SelectGroup>
                  {Array.from(new Set(rows.map(item => item.stage))).map(stage => (
                    <SelectItem key={stage} value={stage}>
                      {stage}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
            <Button variant='outline' onClick={() => setSelectedIds([])}>
              Deselect
            </Button>
            <Button onClick={applyUpdates}>Apply updates</Button>
          </div>
        </div>
      )}

      <Table className='min-w-280 border-0'>
        <TableHeader>
          <TableRow className='hover:bg-transparent has-aria-expanded:bg-transparent'>
            <TableHead className='w-10'>
              <Checkbox
                checked={allVisibleSelected}
                onCheckedChange={value => toggleAllVisible(!!value)}
                aria-label='Select visible launches'
              />
            </TableHead>
            {visibleOrderedColumns.map(column => (
              <TableHead key={column} className={COLUMN_WIDTHS[column]}>
                <ColumnHeaderMenu
                  column={column}
                  columnOrder={visibleOrderedColumns}
                  movableColumns={movableColumns}
                  sort={sort}
                  onSortChange={setSort}
                  onMove={moveColumn}
                />
              </TableHead>
            ))}
            <TableHead className='w-24 text-center'>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {paginatedRows.map(item => (
            <TableRow
              key={item.id}
              className={cn(
                density === 'compact' && 'h-12',
                density === 'comfortable' && 'h-14',
                density === 'spacious' && 'h-16'
              )}
            >
              <TableCell>
                <Checkbox
                  checked={selectedIds.includes(item.id)}
                  onCheckedChange={value =>
                    setSelectedIds(current =>
                      value ? [...current, item.id] : current.filter(selectedId => selectedId !== item.id)
                    )
                  }
                  aria-label={`Select ${item.account}`}
                />
              </TableCell>
              {visibleOrderedColumns.map(column => (
                <TableCell key={column}>{renderCell(item, column)}</TableCell>
              ))}
              <TableCell className='text-center'>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant='ghost' size='icon' className='size-7' aria-label={`Open ${item.account}`}>
                      <IconPlaceholder
                        lucide='EllipsisVerticalIcon'
                        tabler='IconDotsVertical'
                        hugeicons='EllipsisVertical'
                        phosphor='DotsThreeVerticalIcon'
                        remixicon='RiMore2Line'
                        className='size-4'
                      />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align='end' className='w-35'>
                    <DropdownMenuItem>Open account</DropdownMenuItem>
                    <DropdownMenuItem>View launch plan</DropdownMenuItem>
                    <DropdownMenuItem>Create task</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem variant='destructive'>Mark blocked</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <div className='flex flex-col items-center gap-3 border-t px-4 py-3 sm:flex-row sm:justify-between'>
        <div className='flex items-center gap-2 text-sm'>
          <span className='text-muted-foreground'>Rows per page</span>
          <Select
            value={String(pageSize)}
            onValueChange={(value: string | null) => {
              setPageSize(Number(value ?? 8))
              setPageIndex(0)
            }}
          >
            <SelectTrigger className='h-8 w-17.5'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent align='start' className='min-w-17.5'>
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

        <div className='flex items-center justify-center gap-4 sm:justify-end'>
          <span className='text-muted-foreground text-sm'>
            {startRow} - {endRow} of {sortedRows.length}
          </span>
          <div className='flex items-center gap-1'>
            <Button
              variant='ghost'
              size='icon'
              className='size-8'
              disabled={safePageIndex === 0}
              onClick={() => setPageIndex(index => Math.max(index - 1, 0))}
              aria-label='Previous page'
            >
              <IconPlaceholder
                lucide='ChevronLeftIcon'
                tabler='IconChevronLeft'
                hugeicons='ArrowLeft01Icon'
                phosphor='CaretLeftIcon'
                remixicon='RiArrowLeftSLine'
                className='size-4'
              />
            </Button>
            {Array.from({ length: pageCount }).map((_, index) => (
              <Button
                key={index}
                variant={safePageIndex === index ? 'secondary' : 'ghost'}
                size='icon'
                className='size-8'
                onClick={() => setPageIndex(index)}
              >
                {index + 1}
              </Button>
            ))}
            <Button
              variant='ghost'
              size='icon'
              className='size-8'
              disabled={safePageIndex === pageCount - 1}
              onClick={() => setPageIndex(index => Math.min(index + 1, pageCount - 1))}
              aria-label='Next page'
            >
              <IconPlaceholder
                lucide='ChevronRightIcon'
                tabler='IconChevronRight'
                hugeicons='ArrowRight01Icon'
                phosphor='CaretRightIcon'
                remixicon='RiArrowRightSLine'
                className='size-4'
              />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LaunchOperationsDataTable
