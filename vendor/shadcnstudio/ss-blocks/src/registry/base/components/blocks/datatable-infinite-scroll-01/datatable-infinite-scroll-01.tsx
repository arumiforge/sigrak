'use client'

import { useEffect, useMemo, useRef, useState } from 'react'

import { useVirtualizer } from '@tanstack/react-virtual'
import { Bar, BarChart, CartesianGrid, XAxis } from 'recharts'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import type { ChartConfig } from '@/components/ui/chart'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

import { useInfiniteRows } from '@/hooks/use-infinite-rows'

import { cn } from '@/lib/utils'

export type TimingPhases = {
  dns: number
  connection: number
  tls: number
  response: number
}

export type Item = {
  id: string
  timestamp: string
  status: number
  method: 'GET' | 'POST' | 'PUT' | 'DELETE'
  host: string
  pathname: string
  latency: number
  region: { code: string; city: string }
  timing: TimingPhases
}

type HistogramBucket = {
  start: string
  total: number
  clientErrors: number
  serverErrors: number
}

type FilterItem = { label: string; value: string }

type InfiniteScrollDatatableProps = {
  endpoint?: string
  pageSize?: number
}

const ROW_HEIGHT = 36
const OVERSCAN = 8
const PREFETCH_ROWS = 10
const SEARCH_DEBOUNCE_MS = 300
const SKELETON_ROWS = 12
const CHART_LABEL_INTERVAL = 7

const histogramChartConfig = {
  success: { label: '2xx', color: 'var(--chart-1)' },
  clientErrors: { label: '4xx', color: 'var(--chart-2)' },
  serverErrors: { label: '5xx', color: 'var(--chart-3)' }
} satisfies ChartConfig

const STATUS_ITEMS: FilterItem[] = [
  { label: 'All status', value: 'all' },
  { label: '2xx Success', value: '2xx' },
  { label: '4xx Client error', value: '4xx' },
  { label: '5xx Server error', value: '5xx' }
]

const METHOD_ITEMS: FilterItem[] = [
  { label: 'All methods', value: 'all' },
  { label: 'GET', value: 'GET' },
  { label: 'POST', value: 'POST' },
  { label: 'PUT', value: 'PUT' },
  { label: 'DELETE', value: 'DELETE' }
]

const COLUMNS = [
  { label: '', className: 'w-10' },
  { label: 'Date', className: 'w-56' },
  { label: 'Status', className: 'w-24' },
  { label: 'Method', className: 'w-28' },
  { label: 'Host', className: 'w-48' },
  { label: 'Pathname', className: 'w-52' },
  { label: 'Latency', className: 'w-32' },
  { label: 'Region', className: 'w-56' },
  { label: 'Timing Phases', className: 'w-56' }
]

const TIMING_PHASES: { key: keyof TimingPhases; label: string; className: string }[] = [
  { key: 'dns', label: 'DNS', className: 'bg-green-600 dark:bg-green-400' },
  { key: 'connection', label: 'Connection', className: 'bg-cyan-400' },
  { key: 'tls', label: 'TLS', className: 'bg-sky-600 dark:bg-sky-400' },
  { key: 'response', label: 'Response', className: 'bg-violet-600 dark:bg-violet-400' }
]

const dateTimeFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
  timeZone: 'UTC'
})

const dayFormatter = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })

const formatDateTime = (value: string) => dateTimeFormatter.format(new Date(value)).replace(/, (\d{2}:)/, ' $1')

const getStatusTone = (status: number) => {
  if (status >= 500)
    return { text: 'text-destructive', indicator: 'bg-destructive', row: 'bg-destructive/5 hover:bg-destructive/10' }

  if (status >= 400) {
    return { text: 'text-orange-500', indicator: 'bg-orange-500', row: 'bg-orange-500/5 hover:bg-orange-500/10' }
  }

  return { text: 'text-green-600 dark:text-green-400', indicator: 'bg-muted-foreground/15', row: '' }
}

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
    <SelectTrigger className={className} aria-label={label}>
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

const RequestHistogram = ({ buckets }: { buckets: HistogramBucket[] | null }) => {
  if (buckets === null) return <Skeleton className='h-32 w-full' />

  const chartData = buckets.map(bucket => ({
    start: bucket.start,
    success: bucket.total - bucket.clientErrors - bucket.serverErrors,
    clientErrors: bucket.clientErrors,
    serverErrors: bucket.serverErrors
  }))

  return (
    <div className='space-y-2'>
      <div className='flex items-center justify-between gap-3'>
        <span className='text-muted-foreground text-sm'>Requests over time</span>
        <div className='flex items-center gap-4 text-sm'>
          {Object.entries(histogramChartConfig).map(([key, item]) => (
            <span key={key} className='flex items-center gap-1.5'>
              <span className='size-2.5 rounded-xs' style={{ backgroundColor: item.color }} />
              {item.label}
            </span>
          ))}
        </div>
      </div>
      <ChartContainer config={histogramChartConfig} className='h-32 w-full'>
        <BarChart accessibilityLayer data={chartData} margin={{ top: 4, left: 12, right: 12 }} barCategoryGap={2}>
          <CartesianGrid strokeDasharray='4' stroke='var(--border)' vertical={false} />
          <XAxis
            dataKey='start'
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            interval={CHART_LABEL_INTERVAL}
            tickFormatter={(value: string) => dayFormatter.format(new Date(value))}
            tick={{ fill: 'var(--muted-foreground)' }}
          />
          <ChartTooltip
            cursor={false}
            content={
              <ChartTooltipContent
                labelFormatter={(_, payload) => {
                  const start = payload[0]?.payload?.start as string | undefined

                  return start ? formatDateTime(start) : ''
                }}
              />
            }
          />
          <Bar dataKey='success' stackId='requests' fill='var(--color-success)' />
          <Bar dataKey='clientErrors' stackId='requests' fill='var(--color-clientErrors)' />
          <Bar dataKey='serverErrors' stackId='requests' fill='var(--color-serverErrors)' radius={[2, 2, 0, 0]} />
        </BarChart>
      </ChartContainer>
    </div>
  )
}

const InfiniteScrollDatatable = ({
  endpoint = '/api/datatable-infinite-scroll',
  pageSize = 30
}: InfiniteScrollDatatableProps) => {
  const [search, setSearch] = useState('')
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [method, setMethod] = useState('all')
  const [histogram, setHistogram] = useState<HistogramBucket[] | null>(null)

  const scrollRef = useRef<HTMLDivElement>(null)

  const params = useMemo(() => {
    const next: Record<string, string> = {}

    if (query) next.q = query
    if (status !== 'all') next.status = status
    if (method !== 'all') next.method = method

    return next
  }, [query, status, method])

  const { rows, total, hasMore, isLoading, error, loadMore } = useInfiniteRows<Item>({
    endpoint,
    params,
    limit: pageSize
  })

  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: OVERSCAN
  })

  useEffect(() => {
    const timeout = setTimeout(() => setQuery(search.trim().toLowerCase()), SEARCH_DEBOUNCE_MS)

    return () => clearTimeout(timeout)
  }, [search])

  useEffect(() => {
    const controller = new AbortController()
    const searchParams = new URLSearchParams({ ...params, view: 'histogram' })

    setHistogram(null)

    fetch(`${endpoint}?${searchParams.toString()}`, { signal: controller.signal })
      .then(response => (response.ok ? response.json() : Promise.reject(new Error('Histogram request failed'))))
      .then((result: { buckets: HistogramBucket[] }) => setHistogram(result.buckets))
      .catch(() => {
        if (!controller.signal.aborted) setHistogram([])
      })

    return () => controller.abort()
  }, [endpoint, params])

  const virtualRows = virtualizer.getVirtualItems()
  const lastVisibleIndex = virtualRows[virtualRows.length - 1]?.index ?? -1

  useEffect(() => {
    if (error || isLoading || !hasMore) return

    if (rows.length - 1 - lastVisibleIndex <= PREFETCH_ROWS) void loadMore()
  }, [error, isLoading, hasMore, rows.length, lastVisibleIndex, loadMore])

  const paddingTop = virtualRows[0]?.start ?? 0
  const paddingBottom = virtualRows.length ? virtualizer.getTotalSize() - virtualRows[virtualRows.length - 1].end : 0

  const isInitialLoading = isLoading && rows.length === 0
  const isEmpty = !isLoading && !error && rows.length === 0
  const hasInitialError = Boolean(error) && rows.length === 0

  const totalPages = Math.max(1, Math.ceil((total ?? rows.length) / pageSize))
  const currentPage = Math.min(Math.floor((virtualizer.range?.startIndex ?? 0) / pageSize) + 1, totalPages)

  const goToPage = (page: number) => {
    if (rows.length === 0) return

    virtualizer.scrollToIndex(Math.min((page - 1) * pageSize, rows.length - 1), { align: 'start' })
  }

  const hasFilters = Boolean(query) || status !== 'all' || method !== 'all'

  return (
    <div className='w-full'>
      <div className='bg-sidebar flex flex-wrap items-center justify-between gap-3 rounded-t-xl border-b p-4'>
        <div>
          <h3 className='font-medium'>Request logs</h3>
          <p className='text-muted-foreground text-sm'>Live traffic across all regions for the last 14 days.</p>
        </div>

        <div className='flex flex-wrap items-center gap-2'>
          <InputGroup className='bg-background w-56'>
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
              placeholder='Search path, host, region...'
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </InputGroup>
          <FilterSelect
            items={STATUS_ITEMS}
            value={status}
            onChange={setStatus}
            label='Filter by status'
            className='bg-background w-40'
          />
          <FilterSelect
            items={METHOD_ITEMS}
            value={method}
            onChange={setMethod}
            label='Filter by method'
            className='bg-background w-36'
          />
        </div>
      </div>

      <div className='border-b p-4'>
        <RequestHistogram buckets={histogram} />
      </div>

      {/* The Table primitive wraps <table> in its own overflow container, which would swallow the sticky header. */}
      <div
        ref={scrollRef}
        tabIndex={0}
        aria-busy={isLoading}
        className='h-[28rem] overflow-auto focus-visible:outline-none **:data-[slot=table-container]:overflow-visible'
      >
        <Table className='min-w-[1100px] table-fixed font-mono text-sm'>
          <TableHeader>
            <TableRow className='h-10 hover:bg-transparent'>
              {COLUMNS.map(column => (
                <TableHead
                  key={column.label || 'indicator'}
                  className={cn(
                    'bg-muted text-muted-foreground sticky top-0 z-10 border-r font-sans shadow-[inset_0_-1px_0_var(--border)] last:border-r-0',
                    column.className
                  )}
                >
                  {column.label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {isInitialLoading &&
              Array.from({ length: SKELETON_ROWS }, (_, index) => (
                <TableRow key={index} className='h-9'>
                  {COLUMNS.map(column => (
                    <TableCell key={column.label || 'indicator'} className='border-r py-0 last:border-r-0'>
                      <Skeleton className={cn('h-4', column.label ? 'w-3/4' : 'size-2.5')} />
                    </TableCell>
                  ))}
                </TableRow>
              ))}

            {isEmpty && (
              <TableRow className='hover:bg-transparent'>
                <TableCell colSpan={COLUMNS.length} className='h-64 text-center font-sans'>
                  <p className='font-medium'>No requests found</p>
                  <p className='text-muted-foreground text-sm'>
                    {hasFilters ? 'No logs match these filters. Try adjusting them.' : 'No requests were logged yet.'}
                  </p>
                </TableCell>
              </TableRow>
            )}

            {hasInitialError && (
              <TableRow className='hover:bg-transparent'>
                <TableCell colSpan={COLUMNS.length} className='h-64 text-center font-sans'>
                  <p className='font-medium'>Couldn&apos;t load request logs</p>
                  <p className='text-muted-foreground mb-3 text-sm'>{error}</p>
                  <Button variant='outline' size='sm' onClick={() => void loadMore()}>
                    Try again
                  </Button>
                </TableCell>
              </TableRow>
            )}

            {rows.length > 0 && paddingTop > 0 && (
              <TableRow aria-hidden className='border-0 hover:bg-transparent' style={{ height: paddingTop }}>
                <TableCell colSpan={COLUMNS.length} className='p-0' />
              </TableRow>
            )}

            {virtualRows.map(virtualRow => {
              const row = rows[virtualRow.index]
              const tone = getStatusTone(row.status)
              const timingTotal = TIMING_PHASES.reduce((sum, phase) => sum + row.timing[phase.key], 0)

              return (
                <TableRow key={row.id} className={cn('h-9', tone.row)}>
                  <TableCell className='border-r py-0 pl-3'>
                    <span className={cn('block size-2.5 rounded-[3px]', tone.indicator)} />
                  </TableCell>
                  <TableCell className='border-r py-0'>{formatDateTime(row.timestamp)}</TableCell>
                  <TableCell className={cn('border-r py-0', tone.text)}>{row.status}</TableCell>
                  <TableCell className='text-muted-foreground border-r py-0'>{row.method}</TableCell>
                  <TableCell className='truncate border-r py-0'>{row.host}</TableCell>
                  <TableCell className='truncate border-r py-0'>{row.pathname}</TableCell>
                  <TableCell className='border-r py-0'>
                    {row.latency.toLocaleString('en-US')}
                    <span className='text-muted-foreground'>ms</span>
                  </TableCell>
                  <TableCell className='truncate border-r py-0'>
                    {row.region.code} <span className='text-muted-foreground text-xs'>{row.region.city}</span>
                  </TableCell>
                  <TableCell className='py-0'>
                    <div
                      className='flex h-3.5 w-full overflow-hidden rounded-xs'
                      role='img'
                      aria-label={TIMING_PHASES.map(phase => `${phase.label} ${row.timing[phase.key]}ms`).join(', ')}
                    >
                      {TIMING_PHASES.map(phase => (
                        <div
                          key={phase.key}
                          title={`${phase.label}: ${row.timing[phase.key]}ms`}
                          className={cn('h-full', phase.className)}
                          style={{ width: `${(row.timing[phase.key] / timingTotal) * 100}%` }}
                        />
                      ))}
                    </div>
                  </TableCell>
                </TableRow>
              )
            })}

            {rows.length > 0 && paddingBottom > 0 && (
              <TableRow aria-hidden className='border-0 hover:bg-transparent' style={{ height: paddingBottom }}>
                <TableCell colSpan={COLUMNS.length} className='p-0' />
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className='bg-sidebar text-muted-foreground flex flex-wrap items-center justify-between gap-3 rounded-b-xl border-t px-4 py-3 text-sm'>
        <div className='flex items-center gap-3'>
          <span>
            Showing {rows.length.toLocaleString('en-US')}
            {total !== null && ` of ${total.toLocaleString('en-US')}`} requests
          </span>
        </div>

        <div className='flex items-center gap-3'>
          <span aria-live='polite'>
            Page {currentPage} of {totalPages.toLocaleString('en-US')}
          </span>
          <div className='flex items-center gap-1'>
            <Button
              variant='outline'
              size='icon'
              className='bg-background size-8'
              disabled={currentPage <= 1}
              onClick={() => goToPage(currentPage - 1)}
            >
              <IconPlaceholder
                lucide='ChevronLeftIcon'
                tabler='IconChevronLeft'
                hugeicons='ArrowLeft01Icon'
                phosphor='CaretLeftIcon'
                remixicon='RiArrowLeftSLine'
                aria-hidden='true'
              />
              <span className='sr-only'>Previous page</span>
            </Button>
            <Button
              variant='outline'
              size='icon'
              className='bg-background size-8'
              disabled={currentPage >= totalPages}
              onClick={() => goToPage(currentPage + 1)}
            >
              <IconPlaceholder
                lucide='ChevronRightIcon'
                tabler='IconChevronRight'
                hugeicons='ArrowRight01Icon'
                phosphor='CaretRightIcon'
                remixicon='RiArrowRightSLine'
                aria-hidden='true'
              />
              <span className='sr-only'>Next page</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default InfiniteScrollDatatable
