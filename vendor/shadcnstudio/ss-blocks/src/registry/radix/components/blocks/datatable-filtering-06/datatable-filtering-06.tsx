'use client'

import type { ReactNode } from 'react'
import { useEffect, useMemo, useState } from 'react'

import { toast } from 'sonner'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

import { cn } from '@/lib/utils'

export type ExceptionItem = {
  id: string
  control: string
  program: 'Identity' | 'Payments' | 'Data Platform' | 'Marketplace' | 'Edge Network'
  region: 'US' | 'EU' | 'APAC' | 'LATAM'
  owner: 'Platform Ops' | 'Security' | 'Compliance' | 'Data Team' | 'Product'
  severity: 'Low' | 'Medium' | 'High' | 'Critical'
  exposure: number
  evidence: number
  due: string
  status: 'Approved' | 'In review' | 'Needs evidence' | 'Expired'
}

type FieldId = 'program' | 'region' | 'owner' | 'severity' | 'status' | 'exposure'
type Operator = 'is' | 'isNot' | 'anyOf' | 'noneOf' | 'gte' | 'lte'
type Combinator = 'and' | 'or'
type ColumnId = 'control' | 'program' | 'region' | 'severity' | 'exposure' | 'owner' | 'due' | 'status'
type SortState = { column: ColumnId; direction: 'asc' | 'desc' } | null

type FilterRule = {
  id: string
  field: FieldId
  operator: Operator
  value: string
}

type FilterGroup = {
  id: string
  combinator: Combinator
  rules: FilterRule[]
}

const FIELD_LABELS: Record<FieldId, string> = {
  program: 'Program',
  region: 'Region',
  owner: 'Owner',
  severity: 'Severity',
  status: 'Status',
  exposure: 'Exposure'
}

const FIELD_ICONS: Record<FieldId, ReactNode> = {
  program: (
    <IconPlaceholder
      lucide='PanelsTopLeftIcon'
      tabler='IconLayoutDashboard'
      hugeicons='DashboardSquare01Icon'
      phosphor='SquaresFourIcon'
      remixicon='RiDashboardLine'
      className='size-4'
    />
  ),
  region: (
    <IconPlaceholder
      lucide='Globe2Icon'
      tabler='IconWorld'
      hugeicons='GlobalIcon'
      phosphor='GlobeHemisphereWestIcon'
      remixicon='RiGlobalLine'
      className='size-4'
    />
  ),
  owner: (
    <IconPlaceholder
      lucide='UsersIcon'
      tabler='IconUsers'
      hugeicons='UserGroupIcon'
      phosphor='UsersIcon'
      remixicon='RiTeamLine'
      className='size-4'
    />
  ),
  severity: (
    <IconPlaceholder
      lucide='ShieldAlertIcon'
      tabler='IconShieldExclamation'
      hugeicons='ShieldEnergyIcon'
      phosphor='ShieldWarningIcon'
      remixicon='RiShieldFlashLine'
      className='size-4'
    />
  ),
  status: (
    <IconPlaceholder
      lucide='ActivityIcon'
      tabler='IconActivity'
      hugeicons='Pulse01Icon'
      phosphor='PulseIcon'
      remixicon='RiPulseLine'
      className='size-4'
    />
  ),
  exposure: (
    <IconPlaceholder
      lucide='GaugeIcon'
      tabler='IconGauge'
      hugeicons='DashboardSpeed02Icon'
      phosphor='GaugeIcon'
      remixicon='RiSpeedUpLine'
      className='size-4'
    />
  )
}

const FIELD_OPTIONS: { label: string; value: FieldId }[] = [
  { label: 'Program', value: 'program' },
  { label: 'Region', value: 'region' },
  { label: 'Owner', value: 'owner' },
  { label: 'Severity', value: 'severity' },
  { label: 'Status', value: 'status' },
  { label: 'Exposure', value: 'exposure' }
]

const SELECT_OPERATORS: { label: string; value: Operator }[] = [
  { label: 'is', value: 'is' },
  { label: 'is not', value: 'isNot' },
  { label: 'any of', value: 'anyOf' },
  { label: 'none of', value: 'noneOf' }
]

const NUMBER_OPERATORS: { label: string; value: Operator }[] = [
  { label: 'at least', value: 'gte' },
  { label: 'at most', value: 'lte' },
  { label: 'is', value: 'is' }
]

const STATUS_STYLES: Record<ExceptionItem['status'], string> = {
  Approved: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-300',
  'In review': 'bg-sky-500/10 text-sky-600 dark:text-sky-300',
  'Needs evidence': 'bg-amber-500/10 text-amber-600 dark:text-amber-300',
  Expired: 'bg-destructive/10 text-destructive'
}

const SEVERITY_STYLES: Record<ExceptionItem['severity'], string> = {
  Low: 'bg-muted text-muted-foreground',
  Medium: 'bg-sky-500/10 text-sky-600 dark:text-sky-300',
  High: 'bg-amber-500/10 text-amber-600 dark:text-amber-300',
  Critical: 'bg-destructive/10 text-destructive'
}

const PAGE_SIZE_ITEMS = [
  { label: '7', value: '7' },
  { label: '10', value: '10' },
  { label: '15', value: '15' }
]

const DEFAULT_PAGE_SIZE = 7

const COLUMN_LABELS: Record<ColumnId, string> = {
  control: 'Control',
  program: 'Program',
  region: 'Region',
  severity: 'Severity',
  exposure: 'Exposure',
  owner: 'Owner',
  due: 'Due',
  status: 'Status'
}

const COLUMN_WIDTHS: Record<ColumnId, string> = {
  control: 'w-70',
  program: 'w-38',
  region: 'w-28',
  severity: 'w-34',
  exposure: 'w-44',
  owner: 'w-36',
  due: 'w-34',
  status: 'w-36'
}

const DEFAULT_COLUMN_ORDER: ColumnId[] = [
  'control',
  'program',
  'region',
  'severity',
  'exposure',
  'owner',
  'due',
  'status'
]

const createRule = (field: FieldId = 'region'): FilterRule => ({
  id: `${field}-${Date.now()}-${Math.random().toString(36).slice(2)}`,
  field,
  operator: field === 'exposure' ? 'gte' : 'is',
  value: ''
})

const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })

const getFieldValue = (item: ExceptionItem, field: FieldId) => String(item[field])

const getColumnValue = (item: ExceptionItem, column: ColumnId) => {
  if (column === 'control') return item.control
  if (column === 'due') return item.due

  return item[column]
}

const getOperators = (field: FieldId) => (field === 'exposure' ? NUMBER_OPERATORS : SELECT_OPERATORS)

const matchesRule = (item: ExceptionItem, rule: FilterRule) => {
  if (!rule.value) return true

  if (rule.field === 'exposure') {
    const itemValue = item.exposure
    const filterValue = Number(rule.value)

    if (Number.isNaN(filterValue)) return true
    if (rule.operator === 'lte') return itemValue <= filterValue
    if (rule.operator === 'is') return itemValue === filterValue

    return itemValue >= filterValue
  }

  const itemValue = getFieldValue(item, rule.field)

  if (rule.operator === 'isNot' || rule.operator === 'noneOf') return itemValue !== rule.value

  return itemValue === rule.value
}

const matchesGroup = (item: ExceptionItem, group: FilterGroup) => {
  if (!group.rules.length) return true

  const results = group.rules.map(rule => matchesRule(item, rule))

  return group.combinator === 'and' ? results.every(Boolean) : results.some(Boolean)
}

const filterData = (
  data: ExceptionItem[],
  search: string,
  rules: FilterRule[],
  groups: FilterGroup[],
  combinator: Combinator
) => {
  const query = search.trim().toLowerCase()

  return data.filter(item => {
    const searchMatch =
      !query ||
      item.control.toLowerCase().includes(query) ||
      item.owner.toLowerCase().includes(query) ||
      item.program.toLowerCase().includes(query)

    const topRuleResults = rules.map(rule => matchesRule(item, rule))
    const groupResults = groups.map(group => matchesGroup(item, group))
    const allResults = [...topRuleResults, ...groupResults]

    const filterMatch =
      !allResults.length || (combinator === 'and' ? allResults.every(Boolean) : allResults.some(Boolean))

    return searchMatch && filterMatch
  })
}

const getValueOptions = (data: ExceptionItem[], field: FieldId, rules: FilterRule[], currentRuleId: string) => {
  if (field === 'exposure') return []

  const connectedRules = rules.filter(rule => rule.id !== currentRuleId && rule.value)

  const facetedData = connectedRules.length
    ? data.filter(item => connectedRules.every(rule => matchesRule(item, rule)))
    : data

  return Array.from(new Set(facetedData.map(item => getFieldValue(item, field)))).sort()
}

const ColumnHeaderMenu = ({
  column,
  columnOrder,
  sort,
  onSortChange,
  onMove
}: {
  column: ColumnId
  columnOrder: ColumnId[]
  sort: SortState
  onSortChange: (sort: SortState) => void
  onMove: (column: ColumnId, direction: -1 | 1) => void
}) => {
  const currentIndex = columnOrder.indexOf(column)
  const canMoveLeft = currentIndex > 0
  const canMoveRight = currentIndex < columnOrder.length - 1
  const isSorted = sort?.column === column ? sort.direction : null

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant='ghost'
          size='sm'
          className='w-full min-w-0 justify-start gap-1.5 bg-transparent px-0! font-medium hover:bg-transparent aria-expanded:bg-transparent dark:hover:bg-transparent'
        >
          <span className='min-w-0 truncate'>{COLUMN_LABELS[column]}</span>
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
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='start' className='w-44'>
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
              lucide='ChevronLeftIcon'
              tabler='IconChevronLeft'
              hugeicons='ArrowLeft01Icon'
              phosphor='CaretLeftIcon'
              remixicon='RiArrowLeftSLine'
              className='size-4'
            />
            <span>Move to left</span>
          </DropdownMenuItem>
          <DropdownMenuItem disabled={!canMoveRight} onClick={() => onMove(column, 1)}>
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
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const FilterRuleRow = ({
  rule,
  data,
  siblingRules,
  onChange,
  onRemove
}: {
  rule: FilterRule
  data: ExceptionItem[]
  siblingRules: FilterRule[]
  onChange: (rule: FilterRule) => void
  onRemove: () => void
}) => {
  const operators = getOperators(rule.field)
  const valueOptions = getValueOptions(data, rule.field, siblingRules, rule.id)

  return (
    <div className='flex gap-2 max-sm:flex-wrap'>
      <Select
        value={rule.field}
        onValueChange={(value: string | null) => {
          if (!value) return

          const nextField = value as FieldId

          onChange({
            ...rule,
            field: nextField,
            operator: nextField === 'exposure' ? 'gte' : 'is',
            value: ''
          })
        }}
      >
        <SelectTrigger className='h-8 gap-2'>
          {FIELD_ICONS[rule.field]}
          <SelectValue />
        </SelectTrigger>
        <SelectContent align='start'>
          <SelectGroup>
            {FIELD_OPTIONS.map(field => (
              <SelectItem key={field.value} value={field.value}>
                <span className='flex items-center gap-2'>{field.label}</span>
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>

      <Select
        value={rule.operator}
        onValueChange={(value: string | null) => value && onChange({ ...rule, operator: value as Operator, value: '' })}
      >
        <SelectTrigger className='h-8'>
          <SelectValue />
        </SelectTrigger>
        <SelectContent align='start'>
          <SelectGroup>
            {operators.map(operator => (
              <SelectItem key={operator.value} value={operator.value}>
                {operator.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>

      {rule.field === 'exposure' ? (
        <Input
          type='number'
          min={0}
          max={100}
          placeholder='Exposure score'
          value={rule.value}
          onChange={event => onChange({ ...rule, value: event.target.value })}
          className='h-8'
        />
      ) : (
        <Select value={rule.value} onValueChange={(value: string | null) => onChange({ ...rule, value: value ?? '' })}>
          <SelectTrigger className='h-8'>
            <SelectValue placeholder={`Any ${FIELD_LABELS[rule.field].toLowerCase()}`} />
          </SelectTrigger>
          <SelectContent align='start'>
            <SelectGroup>
              {valueOptions.map(value => (
                <SelectItem key={value} value={value}>
                  {value}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      )}

      <Button variant='secondary' size='icon' className='ml-auto size-8' aria-label='Remove filter' onClick={onRemove}>
        <IconPlaceholder
          lucide='XIcon'
          tabler='IconX'
          hugeicons='Cancel01Icon'
          phosphor='XIcon'
          remixicon='RiCloseLine'
          className='size-4'
        />
      </Button>
    </div>
  )
}

const FilterBuilder = ({
  data,
  open,
  onOpenChange,
  rootCombinator,
  onRootCombinatorChange,
  rules,
  onRulesChange,
  groups,
  onGroupsChange
}: {
  data: ExceptionItem[]
  open: boolean
  onOpenChange: (open: boolean) => void
  rootCombinator: Combinator
  onRootCombinatorChange: (value: Combinator) => void
  rules: FilterRule[]
  onRulesChange: (rules: FilterRule[]) => void
  groups: FilterGroup[]
  onGroupsChange: (groups: FilterGroup[]) => void
}) => {
  const [isMobile, setIsMobile] = useState(false)
  const activeCount = rules.length + groups.reduce((total, group) => total + group.rules.length, 0)
  const rootFacetingRules = rootCombinator === 'and' ? rules : []

  const addRule = () => onRulesChange([...rules, createRule()])

  const addGroup = () =>
    onGroupsChange([
      ...groups,
      {
        id: `group-${Date.now()}`,
        combinator: 'and',
        rules: [createRule('severity')]
      }
    ])

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 767px)')
    const updateIsMobile = () => setIsMobile(mediaQuery.matches)

    updateIsMobile()
    mediaQuery.addEventListener('change', updateIsMobile)

    return () => mediaQuery.removeEventListener('change', updateIsMobile)
  }, [])

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <Button variant='outline' className='gap-2'>
          <IconPlaceholder
            lucide='ListFilterIcon'
            tabler='IconFilter'
            hugeicons='FilterIcon'
            phosphor='FunnelSimpleIcon'
            remixicon='RiFilter3Line'
            className='size-4'
          />
          Filter
          {activeCount > 0 && <Badge variant='secondary'>{activeCount}</Badge>}
        </Button>
      </PopoverTrigger>
      <PopoverContent align={isMobile ? 'start' : 'end'} className='w-[min(calc(100vw-2rem),450px)] p-0'>
        <div className='space-y-4 p-4'>
          {!activeCount ? (
            <div className='flex min-h-45 flex-col items-center justify-center gap-2 text-center'>
              <div className='bg-muted flex size-10 items-center justify-center rounded-full'>
                <IconPlaceholder
                  lucide='ListFilterIcon'
                  tabler='IconFilter'
                  hugeicons='FilterIcon'
                  phosphor='FunnelSimpleIcon'
                  remixicon='RiFilter3Line'
                  className='text-muted-foreground size-4'
                />
              </div>
              <div className='font-medium'>No filters yet</div>
              <div className='text-muted-foreground text-sm'>
                Add connected filters or group rules to narrow exceptions.
              </div>
              <div className='mt-2 flex flex-wrap justify-center gap-2'>
                <Button variant='outline' size='sm' className='gap-1.5' onClick={addRule}>
                  <IconPlaceholder
                    lucide='PlusIcon'
                    tabler='IconPlus'
                    hugeicons='PlusSignIcon'
                    phosphor='PlusIcon'
                    remixicon='RiAddLine'
                    className='size-3.5'
                  />
                  Add condition
                </Button>
                <Button variant='outline' size='sm' className='gap-1.5' onClick={addGroup}>
                  <IconPlaceholder
                    lucide='FolderPlusIcon'
                    tabler='IconFolderPlus'
                    hugeicons='FolderAddIcon'
                    phosphor='FolderPlusIcon'
                    remixicon='RiFolderAddLine'
                    className='size-3.5'
                  />
                  Add group
                </Button>
              </div>
            </div>
          ) : (
            <div className='space-y-3'>
              <div className='flex flex-wrap gap-2'>
                <div className='flex flex-col gap-2 sm:flex-row sm:items-center'>
                  <span className='text-sm font-medium'>Match</span>
                  <Button
                    variant='outline'
                    size='sm'
                    className='w-fit gap-1.5'
                    onClick={() => onRootCombinatorChange(rootCombinator === 'and' ? 'or' : 'and')}
                  >
                    {rootCombinator === 'and' ? 'All' : 'Any'}
                    <IconPlaceholder
                      lucide='RefreshCwIcon'
                      tabler='IconRefresh'
                      hugeicons='RefreshIcon'
                      phosphor='ArrowsClockwiseIcon'
                      remixicon='RiRefreshLine'
                      className='size-3.5'
                    />
                  </Button>
                  <span className='text-sm font-medium'>conditions</span>
                </div>
                <div className='text-muted-foreground text-xs sm:ml-auto'>
                  Connected values update from the active rule set
                </div>
              </div>

              {rules.length > 0 && (
                <div className='space-y-2 rounded-lg border p-3'>
                  <div className='text-muted-foreground text-xs font-medium'>Conditions</div>
                  {rules.map(rule => (
                    <FilterRuleRow
                      key={rule.id}
                      rule={rule}
                      data={data}
                      siblingRules={rootFacetingRules}
                      onChange={next => onRulesChange(rules.map(item => (item.id === rule.id ? next : item)))}
                      onRemove={() => onRulesChange(rules.filter(item => item.id !== rule.id))}
                    />
                  ))}
                </div>
              )}

              {groups.map(group => (
                <div key={group.id} className='bg-muted/20 space-y-3 rounded-lg border border-l-4 p-3'>
                  <div className='flex flex-wrap items-center gap-2'>
                    <span className='text-sm font-medium'>Group matches</span>
                    <Button
                      variant='outline'
                      size='sm'
                      onClick={() =>
                        onGroupsChange(
                          groups.map(item =>
                            item.id === group.id
                              ? { ...item, combinator: item.combinator === 'and' ? 'or' : 'and' }
                              : item
                          )
                        )
                      }
                    >
                      {group.combinator === 'and' ? 'All' : 'Any'}
                    </Button>
                    <Button
                      variant='secondary'
                      size='sm'
                      className='ml-auto'
                      onClick={() => onGroupsChange(groups.filter(item => item.id !== group.id))}
                    >
                      Remove group
                    </Button>
                  </div>
                  <div className='space-y-2'>
                    {group.rules.map(rule => (
                      <FilterRuleRow
                        key={rule.id}
                        rule={rule}
                        data={data}
                        siblingRules={group.combinator === 'and' ? group.rules : []}
                        onChange={next =>
                          onGroupsChange(
                            groups.map(item =>
                              item.id === group.id
                                ? {
                                    ...item,
                                    rules: item.rules.map(groupRule => (groupRule.id === rule.id ? next : groupRule))
                                  }
                                : item
                            )
                          )
                        }
                        onRemove={() =>
                          onGroupsChange(
                            groups.map(item =>
                              item.id === group.id
                                ? { ...item, rules: item.rules.filter(groupRule => groupRule.id !== rule.id) }
                                : item
                            )
                          )
                        }
                      />
                    ))}
                  </div>
                  <Button
                    variant='outline'
                    size='sm'
                    className='gap-1.5'
                    onClick={() =>
                      onGroupsChange(
                        groups.map(item =>
                          item.id === group.id ? { ...item, rules: [...item.rules, createRule()] } : item
                        )
                      )
                    }
                  >
                    <IconPlaceholder
                      lucide='PlusIcon'
                      tabler='IconPlus'
                      hugeicons='PlusSignIcon'
                      phosphor='PlusIcon'
                      remixicon='RiAddLine'
                      className='size-3.5'
                    />
                    Add condition
                  </Button>
                </div>
              ))}
            </div>
          )}

          {activeCount > 0 && (
            <div className='flex flex-wrap items-center gap-2 border-t pt-3'>
              <Button variant='outline' size='sm' className='gap-1.5' onClick={addRule}>
                <IconPlaceholder
                  lucide='PlusIcon'
                  tabler='IconPlus'
                  hugeicons='PlusSignIcon'
                  phosphor='PlusIcon'
                  remixicon='RiAddLine'
                  className='size-3.5'
                />
                Condition
              </Button>
              <Button variant='outline' size='sm' className='gap-1.5' onClick={addGroup}>
                <IconPlaceholder
                  lucide='FolderPlusIcon'
                  tabler='IconFolderPlus'
                  hugeicons='FolderAddIcon'
                  phosphor='FolderPlusIcon'
                  remixicon='RiFolderAddLine'
                  className='size-3.5'
                />
                Group
              </Button>
              <Button
                variant='secondary'
                size='sm'
                className='ml-auto'
                onClick={() => {
                  onRulesChange([])
                  onGroupsChange([])
                }}
              >
                Clear all
              </Button>
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}

const ExceptionReviewDatatable = ({ data }: { data: ExceptionItem[] }) => {
  const [items, setItems] = useState(data)
  const [search, setSearch] = useState('')
  const [filterOpen, setFilterOpen] = useState(false)
  const [rootCombinator, setRootCombinator] = useState<Combinator>('and')
  const [rules, setRules] = useState<FilterRule[]>([])
  const [groups, setGroups] = useState<FilterGroup[]>([])

  const [visibleColumns, setVisibleColumns] = useState<Record<ColumnId, boolean>>(
    () => Object.fromEntries(DEFAULT_COLUMN_ORDER.map(column => [column, true])) as Record<ColumnId, boolean>
  )

  const [columnOrder, setColumnOrder] = useState<ColumnId[]>(DEFAULT_COLUMN_ORDER)
  const [sort, setSort] = useState<SortState>(null)
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)
  const [pageIndex, setPageIndex] = useState(0)

  const updateExceptionStatus = (id: string, status: ExceptionItem['status']) => {
    setItems(prev => prev.map(item => (item.id === id ? { ...item, status } : item)))
  }

  const requestEvidence = (item: ExceptionItem) => {
    updateExceptionStatus(item.id, 'Needs evidence')
    toast.success(`Requested evidence for "${item.control}"`)
  }

  const approveException = (item: ExceptionItem) => {
    updateExceptionStatus(item.id, 'Approved')
    toast.success(`Approved "${item.control}"`)
  }

  const archiveException = (item: ExceptionItem) => {
    setItems(prev => prev.filter(entry => entry.id !== item.id))
    toast.success(`Archived "${item.control}"`)
  }

  const filteredData = useMemo(
    () => filterData(items, search, rules, groups, rootCombinator),
    [groups, items, rootCombinator, rules, search]
  )

  const sortedData = useMemo(() => {
    if (!sort) return filteredData

    return [...filteredData].sort((a, b) => {
      const aValue = getColumnValue(a, sort.column)
      const bValue = getColumnValue(b, sort.column)
      const direction = sort.direction === 'asc' ? 1 : -1

      if (typeof aValue === 'number' && typeof bValue === 'number') return (aValue - bValue) * direction

      return String(aValue).localeCompare(String(bValue)) * direction
    })
  }, [filteredData, sort])

  const orderedVisibleColumns = columnOrder.filter(column => visibleColumns[column])

  const moveColumn = (column: ColumnId, direction: -1 | 1) => {
    setColumnOrder(prev => {
      const next = [...prev]
      const index = next.indexOf(column)
      const targetIndex = index + direction

      if (index === -1 || targetIndex < 0 || targetIndex >= next.length) return prev
      ;[next[index], next[targetIndex]] = [next[targetIndex], next[index]]

      return next
    })
  }

  const pageCount = Math.max(1, Math.ceil(sortedData.length / pageSize))
  const safePageIndex = Math.min(pageIndex, pageCount - 1)
  const visibleData = sortedData.slice(safePageIndex * pageSize, safePageIndex * pageSize + pageSize)
  const activeFilterCount = rules.length + groups.reduce((total, group) => total + group.rules.length, 0)
  const highExposureCount = items.filter(item => item.exposure >= 80).length
  const startRow = sortedData.length ? safePageIndex * pageSize + 1 : 0
  const endRow = Math.min((safePageIndex + 1) * pageSize, sortedData.length)
  const hasColumnVisibilityChanges = DEFAULT_COLUMN_ORDER.some(column => !visibleColumns[column])
  const hasColumnOrderChanges = DEFAULT_COLUMN_ORDER.some((column, index) => columnOrder[index] !== column)

  const hasTableChanges =
    search.length > 0 ||
    activeFilterCount > 0 ||
    rootCombinator !== 'and' ||
    hasColumnVisibilityChanges ||
    hasColumnOrderChanges ||
    sort !== null ||
    pageSize !== DEFAULT_PAGE_SIZE ||
    pageIndex !== 0

  const resetTable = () => {
    setSearch('')
    setFilterOpen(false)
    setRootCombinator('and')
    setRules([])
    setGroups([])
    setVisibleColumns(
      Object.fromEntries(DEFAULT_COLUMN_ORDER.map(column => [column, true])) as Record<ColumnId, boolean>
    )
    setColumnOrder(DEFAULT_COLUMN_ORDER)
    setSort(null)
    setPageSize(DEFAULT_PAGE_SIZE)
    setPageIndex(0)
  }

  const renderCell = (item: ExceptionItem, column: ColumnId) => {
    if (column === 'control') {
      return (
        <div className='flex min-w-0 items-center gap-2'>
          <div className='bg-muted flex size-8 shrink-0 items-center justify-center rounded-md'>
            {
              FIELD_ICONS[
                item.program === 'Edge Network' ? 'region' : item.program === 'Data Platform' ? 'program' : 'severity'
              ]
            }
          </div>
          <div className='min-w-0'>
            <div className='truncate font-medium'>{item.control}</div>
            <div className='text-muted-foreground text-xs'>{item.id}</div>
          </div>
        </div>
      )
    }

    if (column === 'severity') {
      return <Badge className={cn('rounded px-1.5 py-0.5', SEVERITY_STYLES[item.severity])}>{item.severity}</Badge>
    }

    if (column === 'exposure') {
      return (
        <div className='flex items-center gap-2'>
          <span className='bg-muted h-1.5 w-18 overflow-hidden rounded-full'>
            <span
              className={cn(
                'block h-full rounded-full',
                item.exposure >= 80 && 'bg-destructive',
                item.exposure >= 60 && item.exposure < 80 && 'bg-amber-500',
                item.exposure < 60 && 'bg-emerald-500'
              )}
              style={{ width: `${item.exposure}%` }}
            />
          </span>
          <span className='text-sm tabular-nums'>{item.exposure}%</span>
        </div>
      )
    }

    if (column === 'due') return formatDate(item.due)

    if (column === 'status') {
      return <Badge className={cn('rounded px-1.5 py-0.5', STATUS_STYLES[item.status])}>{item.status}</Badge>
    }

    return item[column]
  }

  return (
    <div className='overflow-hidden rounded-lg border'>
      <div className='flex items-start justify-between gap-4 border-b px-4 py-3'>
        <div>
          <h3 className='text-sm font-semibold'>Exception review</h3>
          <p className='text-muted-foreground text-xs'>
            {items.length} controls • {highExposureCount} high exposure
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
          New exception
        </Button>
      </div>

      <div className='flex flex-col gap-3 border-b p-3 md:flex-row md:items-center md:justify-between'>
        <div className='relative w-full sm:max-w-57'>
          <IconPlaceholder
            lucide='SearchIcon'
            tabler='IconSearch'
            hugeicons='Search01Icon'
            phosphor='MagnifyingGlassIcon'
            remixicon='RiSearchLine'
            className='text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2'
          />
          <Input
            value={search}
            onChange={event => {
              setSearch(event.target.value)
              setPageIndex(0)
            }}
            placeholder='Search controls or owners...'
            className='h-9 pl-9'
          />
        </div>
        <div className='flex items-center gap-2 max-sm:flex-wrap'>
          <FilterBuilder
            data={data}
            open={filterOpen}
            onOpenChange={setFilterOpen}
            rootCombinator={rootCombinator}
            onRootCombinatorChange={setRootCombinator}
            rules={rules}
            onRulesChange={next => {
              setRules(next)
              setPageIndex(0)
            }}
            groups={groups}
            onGroupsChange={next => {
              setGroups(next)
              setPageIndex(0)
            }}
          />
          {hasTableChanges && (
            <Button variant='outline' className='gap-2' onClick={resetTable}>
              <IconPlaceholder
                lucide='RotateCcwIcon'
                tabler='IconRefresh'
                hugeicons='RefreshIcon'
                phosphor='ArrowCounterClockwiseIcon'
                remixicon='RiRefreshLine'
                className='size-4'
              />
              Clear filter
            </Button>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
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
            </DropdownMenuTrigger>
            <DropdownMenuContent align='start' className='w-48'>
              {DEFAULT_COLUMN_ORDER.map(column => (
                <DropdownMenuCheckboxItem
                  key={column}
                  checked={visibleColumns[column]}
                  onCheckedChange={value =>
                    setVisibleColumns(prev => ({
                      ...prev,
                      [column]: orderedVisibleColumns.length === 1 && !value ? true : !!value
                    }))
                  }
                  onSelect={event => event.preventDefault()}
                >
                  {COLUMN_LABELS[column]}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <Table className='min-w-250 border-0'>
        <TableHeader>
          <TableRow className='hover:bg-transparent'>
            {orderedVisibleColumns.map(column => (
              <TableHead key={column} className={COLUMN_WIDTHS[column]}>
                <ColumnHeaderMenu
                  column={column}
                  columnOrder={orderedVisibleColumns}
                  sort={sort}
                  onSortChange={next => {
                    setSort(next)
                    setPageIndex(0)
                  }}
                  onMove={moveColumn}
                />
              </TableHead>
            ))}
            <TableHead className='w-24 text-center'>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {visibleData.map(item => (
            <TableRow key={item.id}>
              {orderedVisibleColumns.map(column => (
                <TableCell key={column}>{renderCell(item, column)}</TableCell>
              ))}
              <TableCell className='text-center'>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant='ghost' size='icon-sm' aria-label={`Open ${item.control}`}>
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
                  <DropdownMenuContent align='end' className='w-44'>
                    <DropdownMenuItem
                      onClick={() =>
                        toast.message(`${item.id} · ${item.control}`, {
                          description: `${item.status} · ${item.evidence}% evidence · ${item.exposure}% exposure`
                        })
                      }
                    >
                      <IconPlaceholder
                        lucide='EyeIcon'
                        tabler='IconEye'
                        hugeicons='ViewIcon'
                        phosphor='EyeIcon'
                        remixicon='RiEyeLine'
                        className='size-4'
                      />
                      <span>View details</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      disabled={item.status === 'Approved' || item.status === 'Expired'}
                      onClick={() => requestEvidence(item)}
                    >
                      <IconPlaceholder
                        lucide='FileTextIcon'
                        tabler='IconFileText'
                        hugeicons='File01Icon'
                        phosphor='FileTextIcon'
                        remixicon='RiFileTextLine'
                        className='size-4'
                      />
                      <span>Request evidence</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem disabled={item.status !== 'In review'} onClick={() => approveException(item)}>
                      <IconPlaceholder
                        lucide='CheckCircleIcon'
                        tabler='IconCircleCheck'
                        hugeicons='CheckmarkCircle01Icon'
                        phosphor='CheckCircleIcon'
                        remixicon='RiCheckboxCircleLine'
                        className='size-4'
                      />
                      <span>Approve exception</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem variant='destructive' onClick={() => archiveException(item)}>
                      <IconPlaceholder
                        lucide='ArchiveIcon'
                        tabler='IconArchive'
                        hugeicons='ArchiveIcon'
                        phosphor='ArchiveIcon'
                        remixicon='RiArchiveLine'
                        className='size-4'
                      />
                      Archive
                    </DropdownMenuItem>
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
              setPageSize(Number(value ?? DEFAULT_PAGE_SIZE))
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
          {activeFilterCount > 0 && (
            <span className='text-muted-foreground text-xs'>{activeFilterCount} filters active</span>
          )}
        </div>

        <div className='flex items-center justify-center gap-4 sm:justify-end'>
          <span className='text-muted-foreground text-sm'>
            {startRow} - {endRow} of {sortedData.length}
          </span>
          <div className='flex items-center gap-1'>
            <Button
              variant='ghost'
              size='icon'
              aria-label='Previous page'
              className='size-8'
              disabled={safePageIndex === 0}
              onClick={() => setPageIndex(index => Math.max(index - 1, 0))}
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
              aria-label='Next page'
              className='size-8'
              disabled={safePageIndex === pageCount - 1}
              onClick={() => setPageIndex(index => Math.min(index + 1, pageCount - 1))}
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

export default ExceptionReviewDatatable
