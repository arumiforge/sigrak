'use client'

import { useEffect, useMemo, useRef, useState } from 'react'

import { useVirtualizer } from '@tanstack/react-virtual'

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
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

import { useInfiniteRows } from '@/hooks/use-infinite-rows'

import { cn } from '@/lib/utils'

export type Environment = 'staging' | 'production'
export type DeploymentStatus = 'succeeded' | 'failed' | 'in-progress' | 'rolled-back'

export type Item = {
  id: string
  service: string
  version: string
  commit: string
  environment: Environment
  status: DeploymentStatus
  region: string
  triggeredBy: { name: string; isBot: boolean; avatar?: string }
  startedAt: string
  durationSeconds: number | null
}

type Summary = {
  total: number
  byStatus: Record<DeploymentStatus, number>
  successRate: number | null
  averageDurationSeconds: number | null
}

type FilterItem = { label: string; value: string }
type ColumnKey = 'service' | 'version' | 'commit' | 'environment' | 'region' | 'triggeredBy' | 'startedAt' | 'duration'
type Density = 'comfortable' | 'compact'

type DeploymentsDatatableProps = {
  endpoint?: string
  pageSize?: number
}

const ROW_HEIGHTS: Record<Density, number> = { comfortable: 60, compact: 40 }
const OVERSCAN = 8
const PREFETCH_ROWS = 10
const SKELETON_ROWS = 10
const FEEDBACK_RESET_MS = 1800
const DEFAULT_SORT = 'started-desc'

const ENVIRONMENT_ITEMS: FilterItem[] = [
  { label: 'All environments', value: 'all' },
  { label: '🧪 Staging', value: 'staging' },
  { label: '🚀 Production', value: 'production' }
]

const STATUS_ITEMS: FilterItem[] = [
  { label: 'All status', value: 'all' },
  { label: 'Succeeded', value: 'succeeded' },
  { label: 'In progress', value: 'in-progress' },
  { label: 'Failed', value: 'failed' },
  { label: 'Rolled back', value: 'rolled-back' }
]

const SERVICE_ITEMS: FilterItem[] = [
  { label: 'All services', value: 'all' },
  ...[
    'web-app',
    'api-gateway',
    'auth-service',
    'billing-service',
    'checkout',
    'notifications',
    'search-indexer',
    'analytics-worker'
  ].map(service => ({ label: service, value: service }))
]

const REGION_ITEMS: FilterItem[] = [
  { label: 'All regions', value: 'all' },
  ...['us-east-1', 'us-west-2', 'eu-west-1', 'eu-central-1', 'ap-south-1', 'ap-southeast-1'].map(region => ({
    label: region,
    value: region
  }))
]

const TRIGGER_ITEMS: FilterItem[] = [
  { label: 'Anyone', value: 'all' },
  { label: 'People', value: 'user' },
  { label: 'Automation', value: 'bot' }
]

const RANGE_ITEMS: FilterItem[] = [
  { label: 'All time', value: 'all' },
  { label: 'Last 24 hours', value: '24h' },
  { label: 'Last 7 days', value: '7d' },
  { label: 'Last 30 days', value: '30d' }
]

const SORT_ITEMS: FilterItem[] = [
  { label: 'Newest first', value: 'started-desc' },
  { label: 'Oldest first', value: 'started-asc' },
  { label: 'Longest duration', value: 'duration-desc' },
  { label: 'Shortest duration', value: 'duration-asc' }
]

const COLUMNS: { key: ColumnKey; label: string; className: string }[] = [
  { key: 'service', label: 'Service', className: 'w-44' },
  { key: 'version', label: 'Version', className: 'w-32' },
  { key: 'commit', label: 'Commit', className: 'w-36' },
  { key: 'environment', label: 'Environment', className: 'w-40' },
  { key: 'region', label: 'Region', className: 'w-36' },
  { key: 'triggeredBy', label: 'Triggered By', className: 'w-52' },
  { key: 'startedAt', label: 'Started', className: 'w-44' },
  { key: 'duration', label: 'Duration', className: 'w-32' }
]

const STATUS_STYLES: Record<DeploymentStatus, { label: string; badge: string; row: string }> = {
  succeeded: {
    label: 'Succeeded',
    badge: 'bg-green-600/10 text-green-600 dark:text-green-400',
    row: ''
  },
  'in-progress': {
    label: 'In progress',
    badge: 'bg-sky-600/10 text-sky-600 dark:text-sky-400',
    row: 'bg-sky-600/5 hover:bg-sky-600/10'
  },
  failed: {
    label: 'Failed',
    badge: 'bg-destructive/10 text-destructive',
    row: 'bg-destructive/5 hover:bg-destructive/10'
  },
  'rolled-back': {
    label: 'Rolled back',
    badge: 'bg-amber-600/10 text-amber-600 dark:text-amber-400',
    row: 'bg-amber-600/5 hover:bg-amber-600/10'
  }
}

const ENVIRONMENT_STYLES: Record<Environment, { emoji: string; label: string; className: string }> = {
  staging: {
    emoji: '🧪',
    label: 'Staging',
    className: 'border-amber-600/30 bg-amber-600/10 text-amber-600 dark:text-amber-400'
  },
  production: {
    emoji: '🚀',
    label: 'Production',
    className: 'border-green-600/30 bg-green-600/10 text-green-600 dark:text-green-400'
  }
}

const AVATAR_PARAMS = '?width=64&format=auto'

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC'
})

const timeFormatter = new Intl.DateTimeFormat('en-US', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
  timeZone: 'UTC'
})

const formatDuration = (seconds: number) => {
  const minutes = Math.floor(seconds / 60)

  return minutes > 0 ? `${minutes}m ${String(seconds % 60).padStart(2, '0')}s` : `${seconds}s`
}

const getInitials = (name: string) =>
  name
    .split(' ')
    .map(part => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

const FilterSelect = ({
  items,
  value,
  onChange,
  label,
  className
}: {
  items: FilterItem[]
  value: string
  onChange: (value: string) => void
  label: string
  className?: string
}) => (
  <Select items={items} value={value} onValueChange={(next: string | null) => onChange(next ?? 'all')}>
    <SelectTrigger size='sm' className={className} aria-label={label}>
      <SelectValue />
    </SelectTrigger>
    <SelectContent alignItemWithTrigger={false}>
      <SelectGroup>
        {items.map(item => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectGroup>
    </SelectContent>
  </Select>
)

const SelectionCheckbox = ({
  checked,
  indeterminate = false,
  onChange,
  label
}: {
  checked: boolean
  indeterminate?: boolean
  onChange: (checked: boolean) => void
  label: string
}) => (
  <Checkbox
    checked={checked}
    indeterminate={indeterminate}
    onCheckedChange={(value: boolean) => onChange(value)}
    aria-label={label}
  />
)

const StatTile = ({
  label,
  value,
  hint,
  dotClassName,
  badgeClassName,
  className
}: {
  label: string
  value: string | null
  hint: string | null
  dotClassName: string
  badgeClassName: string
  className?: string
}) => (
  <div className={cn('flex flex-col gap-2 px-5 py-4', className)}>
    <span className='text-muted-foreground flex items-center gap-2 text-xs'>
      <span className={cn('size-1.5 rounded-full', dotClassName)} aria-hidden />
      {label}
    </span>
    {value === null ? (
      <Skeleton className='h-8 w-20' />
    ) : (
      <span className='text-2xl leading-none font-semibold'>{value}</span>
    )}
    {hint === null ? (
      <Skeleton className='h-5 w-24' />
    ) : (
      <Badge variant='secondary' className={cn('w-fit', badgeClassName)}>
        {hint}
      </Badge>
    )}
  </div>
)

const escapeCsv = (value: string | number | null) => `"${String(value ?? '').replace(/"/g, '""')}"`

const DeploymentsDatatable = ({
  endpoint = '/api/datatable-infinite-scroll-deployments',
  pageSize = 30
}: DeploymentsDatatableProps) => {
  const [filters, setFilters] = useState({
    status: 'all',
    environment: 'all',
    service: 'all',
    region: 'all',
    trigger: 'all',
    range: 'all'
  })

  const [sort, setSort] = useState(DEFAULT_SORT)
  const [density, setDensity] = useState<Density>('comfortable')
  const [hiddenColumns, setHiddenColumns] = useState<ColumnKey[]>([])
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [copiedCommit, setCopiedCommit] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [summary, setSummary] = useState<Summary | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  const scrollRef = useRef<HTMLDivElement>(null)

  const facetParams = useMemo(() => {
    const next: Record<string, string> = {}

    Object.entries(filters).forEach(([key, value]) => {
      if (key !== 'status' && value !== 'all') next[key] = value
    })

    return next
  }, [filters])

  const params = useMemo(() => {
    const next = { ...facetParams }

    if (filters.status !== 'all') next.status = filters.status
    if (sort !== DEFAULT_SORT) next.sort = sort

    return next
  }, [facetParams, filters.status, sort])

  const { rows, total, hasMore, isLoading, error, loadMore } = useInfiniteRows<Item>({
    endpoint,
    params,
    limit: pageSize,
    refreshKey
  })

  const rowHeight = ROW_HEIGHTS[density]

  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => rowHeight,
    overscan: OVERSCAN
  })

  useEffect(() => {
    virtualizer.measure()
  }, [rowHeight, virtualizer])

  useEffect(() => {
    const controller = new AbortController()
    const searchParams = new URLSearchParams({ ...facetParams, view: 'summary' })

    setSummary(null)

    fetch(`${endpoint}?${searchParams.toString()}`, { signal: controller.signal })
      .then(response => (response.ok ? response.json() : Promise.reject(new Error('Summary request failed'))))
      .then((result: Summary) => setSummary(result))
      .catch(() => undefined)

    return () => controller.abort()
  }, [endpoint, facetParams, refreshKey])

  useEffect(() => {
    if (feedback === null) return

    const timeout = setTimeout(() => setFeedback(null), FEEDBACK_RESET_MS)

    return () => clearTimeout(timeout)
  }, [feedback])

  useEffect(() => {
    if (copiedCommit === null) return

    const timeout = setTimeout(() => setCopiedCommit(null), FEEDBACK_RESET_MS)

    return () => clearTimeout(timeout)
  }, [copiedCommit])

  const virtualRows = virtualizer.getVirtualItems()
  const lastVisibleIndex = virtualRows[virtualRows.length - 1]?.index ?? -1

  useEffect(() => {
    if (error || isLoading || !hasMore) return

    if (rows.length - 1 - lastVisibleIndex <= PREFETCH_ROWS) void loadMore()
  }, [error, isLoading, hasMore, rows.length, lastVisibleIndex, loadMore])

  const paddingTop = virtualRows[0]?.start ?? 0
  const paddingBottom = virtualRows.length ? virtualizer.getTotalSize() - virtualRows[virtualRows.length - 1].end : 0

  const visibleColumns = COLUMNS.filter(column => !hiddenColumns.includes(column.key))
  const columnCount = visibleColumns.length + 3

  const isInitialLoading = isLoading && rows.length === 0
  const isEmpty = !isLoading && !error && rows.length === 0
  const hasInitialError = Boolean(error) && rows.length === 0

  const activeFilterCount =
    Object.values(filters).filter(value => value !== 'all').length + (sort !== DEFAULT_SORT ? 1 : 0)

  const loadedIds = rows.map(row => row.id)
  const selectedLoadedCount = loadedIds.filter(id => selectedIds.includes(id)).length
  const allLoadedSelected = loadedIds.length > 0 && selectedLoadedCount === loadedIds.length

  const setFilter = (key: keyof typeof filters, value: string) =>
    setFilters(previous => ({ ...previous, [key]: value }))

  const clearFilters = () => {
    setSort(DEFAULT_SORT)
    setFilters({ status: 'all', environment: 'all', service: 'all', region: 'all', trigger: 'all', range: 'all' })
  }

  const toggleColumn = (key: ColumnKey, visible: boolean) =>
    setHiddenColumns(previous => (visible ? previous.filter(item => item !== key) : [...previous, key]))

  const toggleSelected = (id: string, checked: boolean) =>
    setSelectedIds(previous => (checked ? [...previous, id] : previous.filter(item => item !== id)))

  const toggleAllLoaded = (checked: boolean) =>
    setSelectedIds(previous =>
      checked
        ? [...previous, ...loadedIds.filter(id => !previous.includes(id))]
        : previous.filter(id => !loadedIds.includes(id))
    )

  const toggleSort = (field: 'started' | 'duration') =>
    setSort(previous => (previous === `${field}-desc` ? `${field}-asc` : `${field}-desc`))

  const copyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setFeedback(label)
    } catch {
      setFeedback('Copy failed')
    }
  }

  const copyCommit = async (commit: string) => {
    try {
      await navigator.clipboard.writeText(commit)
      setCopiedCommit(commit)
    } catch {
      setFeedback('Copy failed')
    }
  }

  const exportCsv = () => {
    const source = selectedIds.length > 0 ? rows.filter(row => selectedIds.includes(row.id)) : rows

    const header = [
      'id',
      'service',
      'version',
      'commit',
      'environment',
      'status',
      'region',
      'triggeredBy',
      'startedAt',
      'durationSeconds'
    ]

    const lines = source.map(row =>
      [
        row.id,
        row.service,
        row.version,
        row.commit,
        row.environment,
        row.status,
        row.region,
        row.triggeredBy.name,
        row.startedAt,
        row.durationSeconds
      ]
        .map(escapeCsv)
        .join(',')
    )

    const url = URL.createObjectURL(new Blob([[header.join(','), ...lines].join('\n')], { type: 'text/csv' }))
    const link = document.createElement('a')

    link.href = url
    link.download = 'deployments.csv'
    link.click()
    URL.revokeObjectURL(url)
    setFeedback(`${source.length} deployments exported`)
  }

  const getSortIcon = (field: 'started' | 'duration') => {
    if (sort === `${field}-asc`) return 'asc'
    if (sort === `${field}-desc`) return 'desc'

    return null
  }

  const renderCell = (key: ColumnKey, row: Item) => {
    switch (key) {
      case 'service':
        return <span className='truncate font-medium'>{row.service}</span>
      case 'version':
        return <span className='font-mono'>{row.version}</span>
      case 'commit':
        return (
          <button
            type='button'
            onClick={() => void copyCommit(row.commit)}
            className='text-muted-foreground hover:text-foreground flex items-center gap-1.5 font-mono text-xs transition-colors'
            aria-label={`Copy commit ${row.commit}`}
          >
            {row.commit}
            {copiedCommit === row.commit ? (
              <IconPlaceholder
                lucide='CheckIcon'
                tabler='IconCheck'
                hugeicons='Tick02Icon'
                phosphor='CheckIcon'
                remixicon='RiCheckLine'
                className='size-3.5'
                aria-hidden='true'
              />
            ) : (
              <IconPlaceholder
                lucide='CopyIcon'
                tabler='IconCopy'
                hugeicons='CopyIcon'
                phosphor='CopyIcon'
                remixicon='RiFileCopyLine'
                className='size-3.5'
                aria-hidden='true'
              />
            )}
          </button>
        )

      case 'environment': {
        const style = ENVIRONMENT_STYLES[row.environment]

        return (
          <Badge variant='outline' className={cn('gap-1.5', style.className)}>
            <span aria-hidden>{style.emoji}</span>
            {style.label}
          </Badge>
        )
      }

      case 'region':
        return <span className='text-muted-foreground font-mono text-xs'>{row.region}</span>
      case 'triggeredBy':
        return (
          <div className='flex items-center gap-2'>
            <Avatar className={density === 'compact' ? 'size-6' : 'size-8'}>
              {!row.triggeredBy.isBot && row.triggeredBy.avatar && (
                <AvatarImage
                  src={`${row.triggeredBy.avatar}${AVATAR_PARAMS}`}
                  alt={row.triggeredBy.name}
                  loading='lazy'
                />
              )}
              <AvatarFallback className='text-xs'>
                {row.triggeredBy.isBot ? (
                  <IconPlaceholder
                    lucide='BotIcon'
                    tabler='IconBotId'
                    hugeicons='BotIcon'
                    phosphor='RobotIcon'
                    remixicon='RiRobot2Line'
                    className='size-4'
                    aria-hidden='true'
                  />
                ) : (
                  getInitials(row.triggeredBy.name)
                )}
              </AvatarFallback>
            </Avatar>
            <span className='truncate'>{row.triggeredBy.name}</span>
          </div>
        )
      case 'startedAt':
        return density === 'compact' ? (
          <span className='whitespace-nowrap'>
            {dateFormatter.format(new Date(row.startedAt))}{' '}
            <span className='text-muted-foreground'>{timeFormatter.format(new Date(row.startedAt))}</span>
          </span>
        ) : (
          <div className='leading-tight'>
            <p>{dateFormatter.format(new Date(row.startedAt))}</p>
            <p className='text-muted-foreground text-xs'>{timeFormatter.format(new Date(row.startedAt))} UTC</p>
          </div>
        )
      case 'duration':
        return row.durationSeconds === null ? (
          <span className='flex items-center gap-2 text-sky-600 dark:text-sky-400'>Running</span>
        ) : (
          <span className='font-mono'>{formatDuration(row.durationSeconds)}</span>
        )
    }
  }

  return (
    <div className='bg-sidebar w-full space-y-3 rounded-xl p-3'>
      <div className='flex flex-wrap items-center justify-between gap-3 px-1'>
        <div>
          <h3 className='leading-tight font-semibold'>Deployments</h3>
          <p className='text-muted-foreground text-sm'>
            {rows.length.toLocaleString('en-US')} of {(total ?? 0).toLocaleString('en-US')} loaded
          </p>
        </div>
        <Button onClick={exportCsv} disabled={rows.length === 0}>
          <IconPlaceholder
            lucide='DownloadIcon'
            tabler='IconDownload'
            hugeicons='Download01Icon'
            phosphor='DownloadSimpleIcon'
            remixicon='RiDownload2Line'
          />
          Export
        </Button>
      </div>

      <div className='bg-card overflow-hidden rounded-lg border'>
        <div className='grid grid-cols-1 divide-y border-b sm:grid-cols-6 sm:divide-y-0 lg:grid-cols-5'>
          <StatTile
            label='Total deployments'
            value={summary ? summary.total.toLocaleString('en-US') : null}
            hint={
              summary ? `${(summary.total - summary.byStatus['in-progress']).toLocaleString('en-US')} finished` : null
            }
            dotClassName='bg-sky-600 dark:bg-sky-400'
            badgeClassName='bg-sky-600/10 text-sky-600 dark:text-sky-400'
            className='col-span-1 sm:col-span-2 sm:border-r sm:border-b lg:col-span-1 lg:border-b-0'
          />
          <StatTile
            label='Success rate'
            value={summary ? (summary.successRate === null ? '—' : `${(summary.successRate * 100).toFixed(1)}%`) : null}
            hint={summary ? `${summary.byStatus.succeeded.toLocaleString('en-US')} succeeded` : null}
            dotClassName='bg-green-600 dark:bg-green-400'
            badgeClassName='bg-green-600/10 text-green-600 dark:text-green-400'
            className='col-span-1 sm:col-span-2 sm:border-r sm:border-b lg:col-span-1 lg:border-b-0'
          />
          <StatTile
            label='Failed'
            value={summary ? summary.byStatus.failed.toLocaleString('en-US') : null}
            hint={summary ? `${summary.byStatus['rolled-back'].toLocaleString('en-US')} rolled back` : null}
            dotClassName='bg-destructive'
            badgeClassName='bg-destructive/10 text-destructive'
            className='col-span-1 sm:col-span-2 sm:border-r sm:border-b lg:col-span-1 lg:border-b-0'
          />
          <StatTile
            label='Running now'
            value={summary ? summary.byStatus['in-progress'].toLocaleString('en-US') : null}
            hint={summary ? 'Currently deploying' : null}
            dotClassName='bg-violet-600 dark:bg-violet-400'
            badgeClassName='bg-violet-600/10 text-violet-600 dark:text-violet-400'
            className='col-span-1 sm:col-span-3 sm:border-r lg:col-span-1 lg:border-b-0'
          />
          <StatTile
            label='Avg duration'
            value={
              summary
                ? summary.averageDurationSeconds === null
                  ? '—'
                  : formatDuration(summary.averageDurationSeconds)
                : null
            }
            hint={summary ? 'Per finished deployment' : null}
            dotClassName='bg-amber-600 dark:bg-amber-400'
            badgeClassName='bg-amber-600/10 text-amber-600 dark:text-amber-400'
            className='col-span-1 sm:col-span-3 lg:col-span-1 lg:border-r-0'
          />
        </div>

        <div className='flex flex-wrap items-center justify-between gap-2 p-3 sm:p-4'>
          <div className='flex items-center gap-2'>
            <Popover>
              <PopoverTrigger
                render={
                  <Button variant='outline'>
                    <IconPlaceholder
                      lucide='FilterIcon'
                      tabler='IconFilter'
                      hugeicons='FilterIcon'
                      phosphor='FunnelIcon'
                      remixicon='RiFilter3Line'
                    />
                    Filters
                    {activeFilterCount > 0 && (
                      <Badge className='ml-0.5 h-5 min-w-5 rounded-full px-1.5'>{activeFilterCount}</Badge>
                    )}
                  </Button>
                }
              />
              <PopoverContent
                align='start'
                className='max-h-[calc(100dvh-2rem)] w-80 max-w-[calc(100vw-2rem)] overflow-y-auto'
              >
                <div className='grid gap-3'>
                  {[
                    { key: 'status', label: 'Status', items: STATUS_ITEMS },
                    { key: 'environment', label: 'Environment', items: ENVIRONMENT_ITEMS },
                    { key: 'service', label: 'Service', items: SERVICE_ITEMS },
                    { key: 'region', label: 'Region', items: REGION_ITEMS },
                    { key: 'trigger', label: 'Triggered by', items: TRIGGER_ITEMS },
                    { key: 'range', label: 'Started', items: RANGE_ITEMS }
                  ].map(field => (
                    <div key={field.key} className='grid gap-1.5'>
                      <span className='text-muted-foreground text-xs font-medium'>{field.label}</span>
                      <FilterSelect
                        items={field.items}
                        value={filters[field.key as keyof typeof filters]}
                        onChange={value => setFilter(field.key as keyof typeof filters, value)}
                        label={`Filter by ${field.label.toLowerCase()}`}
                        className='w-full'
                      />
                    </div>
                  ))}
                  <div className='grid gap-1.5'>
                    <span className='text-muted-foreground text-xs font-medium'>Sort by</span>
                    <FilterSelect
                      items={SORT_ITEMS}
                      value={sort}
                      onChange={setSort}
                      label='Sort deployments'
                      className='w-full'
                    />
                  </div>
                  <Button variant='ghost' size='sm' disabled={activeFilterCount === 0} onClick={clearFilters}>
                    Clear all filters
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
          </div>

          <div className='flex flex-wrap items-center justify-end gap-2'>
            <Button variant='outline' onClick={() => setRefreshKey(previous => previous + 1)} disabled={isLoading}>
              <IconPlaceholder
                lucide='RefreshCwIcon'
                tabler='IconRefresh'
                hugeicons='RefreshIcon'
                phosphor='ArrowsClockwiseIcon'
                remixicon='RiRefreshLine'
                className={cn(isLoading && 'animate-spin')}
              />
              Refresh
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button variant='outline'>
                    <IconPlaceholder
                      lucide='Settings2Icon'
                      tabler='IconAdjustmentsHorizontal'
                      hugeicons='SlidersHorizontalIcon'
                      phosphor='SlidersHorizontalIcon'
                      remixicon='RiEqualizerLine'
                    />
                    View
                  </Button>
                }
              />
              <DropdownMenuContent align='end' className='w-48'>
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
                  {COLUMNS.map(column => (
                    <DropdownMenuCheckboxItem
                      key={column.key}
                      checked={!hiddenColumns.includes(column.key)}
                      onCheckedChange={value => toggleColumn(column.key, !!value)}
                      closeOnClick={false}
                    >
                      {column.label}
                    </DropdownMenuCheckboxItem>
                  ))}
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
            <span aria-live='polite' className='text-muted-foreground text-xs'>
              {feedback}
            </span>
          </div>
        </div>

        {selectedIds.length > 0 && (
          <div className='bg-primary/5 text-primary border-primary/20 mx-4 mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm'>
            <span className='font-medium'>{selectedIds.length.toLocaleString('en-US')} selected</span>
            <div className='flex items-center gap-1'>
              <Button
                variant='ghost'
                size='sm'
                onClick={() => void copyText(selectedIds.join('\n'), `${selectedIds.length} IDs copied`)}
              >
                Copy IDs
              </Button>
              <Button variant='ghost' size='sm' onClick={() => setSelectedIds([])}>
                Clear selection
              </Button>
            </div>
          </div>
        )}

        {/* The Table primitive wraps <table> in its own overflow container, which would swallow the sticky header. */}
        <div
          ref={scrollRef}
          tabIndex={0}
          aria-busy={isLoading}
          className='h-[30rem] overflow-auto border-t focus-visible:outline-none **:data-[slot=table-container]:overflow-visible'
        >
          <Table className='min-w-[1250px] table-fixed text-sm'>
            <TableHeader>
              <TableRow className='h-10 hover:bg-transparent'>
                <TableHead className='bg-muted sticky top-0 z-10 w-12 pl-4 font-medium'>
                  <SelectionCheckbox
                    checked={allLoadedSelected}
                    indeterminate={selectedLoadedCount > 0 && !allLoadedSelected}
                    onChange={toggleAllLoaded}
                    label='Select all loaded deployments'
                  />
                </TableHead>
                <TableHead className='bg-muted text-primary sticky top-0 z-10 w-48 font-medium'>
                  Deployment ID
                </TableHead>
                {visibleColumns.map(column => {
                  const sortField =
                    column.key === 'startedAt' ? 'started' : column.key === 'duration' ? 'duration' : null

                  const direction = sortField ? getSortIcon(sortField) : null

                  return (
                    <TableHead
                      key={column.key}
                      className={cn('bg-muted text-primary sticky top-0 z-10 font-medium', column.className)}
                    >
                      {sortField ? (
                        <button
                          type='button'
                          onClick={() => toggleSort(sortField)}
                          className='hover:text-foreground flex items-center gap-1.5'
                        >
                          {column.label}
                          <span aria-hidden className={cn('text-xs', direction ? 'text-foreground' : 'opacity-40')}>
                            {direction === 'asc' ? '↑' : direction === 'desc' ? '↓' : '↕'}
                          </span>
                        </button>
                      ) : (
                        column.label
                      )}
                    </TableHead>
                  )
                })}
                <TableHead className='bg-muted sticky top-0 z-10 w-12 font-medium'>
                  <span className='sr-only'>Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isInitialLoading &&
                Array.from({ length: SKELETON_ROWS }, (_, index) => (
                  <TableRow key={index} style={{ height: rowHeight }}>
                    <TableCell colSpan={columnCount} className='px-4'>
                      <Skeleton className='h-5 w-full' />
                    </TableCell>
                  </TableRow>
                ))}

              {isEmpty && (
                <TableRow className='hover:bg-transparent'>
                  <TableCell colSpan={columnCount} className='h-64 text-center'>
                    <p className='font-medium'>No deployments found</p>
                    <p className='text-muted-foreground mb-3 text-sm'>
                      {activeFilterCount > 0
                        ? 'No deployments match these filters. Try adjusting or clearing them.'
                        : 'Nothing has been deployed yet.'}
                    </p>
                    {activeFilterCount > 0 && (
                      <Button variant='outline' size='sm' onClick={clearFilters}>
                        Clear filters
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              )}

              {hasInitialError && (
                <TableRow className='hover:bg-transparent'>
                  <TableCell colSpan={columnCount} className='h-64 text-center'>
                    <p className='font-medium'>Couldn&apos;t load deployments</p>
                    <p className='text-muted-foreground mb-3 text-sm'>{error}</p>
                    <Button variant='outline' size='sm' onClick={() => void loadMore()}>
                      Try again
                    </Button>
                  </TableCell>
                </TableRow>
              )}

              {rows.length > 0 && paddingTop > 0 && (
                <TableRow aria-hidden className='border-0 hover:bg-transparent' style={{ height: paddingTop }}>
                  <TableCell colSpan={columnCount} className='p-0' />
                </TableRow>
              )}

              {virtualRows.map(virtualRow => {
                const row = rows[virtualRow.index]
                const statusStyle = STATUS_STYLES[row.status]
                const isSelected = selectedIds.includes(row.id)

                return (
                  <TableRow
                    key={row.id}
                    data-state={isSelected ? 'selected' : undefined}
                    className={cn(statusStyle.row, isSelected && 'bg-primary/5')}
                    style={{ height: rowHeight }}
                  >
                    <TableCell className='py-0 pl-4'>
                      <SelectionCheckbox
                        checked={isSelected}
                        onChange={checked => toggleSelected(row.id, checked)}
                        label={`Select deployment ${row.id}`}
                      />
                    </TableCell>
                    <TableCell>
                      <p className='truncate font-mono'>{row.id}</p>
                      <Badge variant='secondary' className={cn('mt-1 h-5 gap-1.5 px-1.5 text-sm', statusStyle.badge)}>
                        {row.status === 'in-progress' && (
                          <span className='size-1.5 animate-pulse rounded-full bg-current' />
                        )}
                        {statusStyle.label}
                      </Badge>
                    </TableCell>
                    {visibleColumns.map(column => (
                      <TableCell key={column.key} className='py-0'>
                        {renderCell(column.key, row)}
                      </TableCell>
                    ))}
                    <TableCell className='py-0'>
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          render={
                            <Button variant='ghost' size='icon' className='size-8'>
                              <IconPlaceholder
                                lucide='EllipsisIcon'
                                tabler='IconDots'
                                hugeicons='MoreHorizontalIcon'
                                phosphor='DotsThreeIcon'
                                remixicon='RiMoreLine'
                                aria-hidden='true'
                              />
                              <span className='sr-only'>Actions for {row.id}</span>
                            </Button>
                          }
                        />
                        <DropdownMenuContent align='end' className='w-50'>
                          <DropdownMenuItem onClick={() => void copyText(row.id, 'Deployment ID copied')}>
                            Copy deployment ID
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => void copyCommit(row.commit)}>
                            Copy commit hash
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => void copyText(row.version, 'Version copied')}>
                            Copy version
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => setFilter('service', row.service)}>
                            Only show {row.service}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                )
              })}

              {rows.length > 0 && paddingBottom > 0 && (
                <TableRow aria-hidden className='border-0 hover:bg-transparent' style={{ height: paddingBottom }}>
                  <TableCell colSpan={columnCount} className='p-0' />
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  )
}

export default DeploymentsDatatable
