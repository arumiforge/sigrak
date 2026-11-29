'use client'

import { useMemo, useState } from 'react'

import { format } from 'date-fns'

import type { DateRange } from 'react-day-picker'
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from 'recharts'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent
} from '@/components/ui/chart'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

import { cn } from '@/lib/utils'

const saasTimeSeriesData = [
  { timestamp: new Date('2024-01-01').getTime(), mrr: 8200, activeUsers: 1240, churn: 98 },
  { timestamp: new Date('2024-01-04').getTime(), mrr: 8700, activeUsers: 1380, churn: 91 },
  { timestamp: new Date('2024-01-07').getTime(), mrr: 9100, activeUsers: 1520, churn: 87 },
  { timestamp: new Date('2024-01-10').getTime(), mrr: 9400, activeUsers: 1690, churn: 83 },
  { timestamp: new Date('2024-01-13').getTime(), mrr: 9800, activeUsers: 1870, churn: 79 },
  { timestamp: new Date('2024-01-16').getTime(), mrr: 10300, activeUsers: 2050, churn: 75 },
  { timestamp: new Date('2024-01-19').getTime(), mrr: 10900, activeUsers: 2240, churn: 72 },
  { timestamp: new Date('2024-01-22').getTime(), mrr: 11400, activeUsers: 2460, churn: 68 },
  { timestamp: new Date('2024-01-25').getTime(), mrr: 11800, activeUsers: 2680, churn: 65 },
  { timestamp: new Date('2024-01-28').getTime(), mrr: 12200, activeUsers: 2900, churn: 61 },
  { timestamp: new Date('2024-01-31').getTime(), mrr: 12700, activeUsers: 3140, churn: 58 },
  { timestamp: new Date('2024-02-03').getTime(), mrr: 13100, activeUsers: 3380, churn: 55 },
  { timestamp: new Date('2024-02-06').getTime(), mrr: 13600, activeUsers: 3650, churn: 52 },
  { timestamp: new Date('2024-02-09').getTime(), mrr: 14000, activeUsers: 3920, churn: 49 },
  { timestamp: new Date('2024-02-12').getTime(), mrr: 14500, activeUsers: 4210, churn: 46 },
  { timestamp: new Date('2024-02-15').getTime(), mrr: 14900, activeUsers: 4500, churn: 44 },
  { timestamp: new Date('2024-02-18').getTime(), mrr: 15400, activeUsers: 4820, churn: 41 },
  { timestamp: new Date('2024-02-21').getTime(), mrr: 15900, activeUsers: 5160, churn: 39 },
  { timestamp: new Date('2024-02-24').getTime(), mrr: 16300, activeUsers: 5480, churn: 37 },
  { timestamp: new Date('2024-02-27').getTime(), mrr: 16800, activeUsers: 5820, churn: 35 },
  { timestamp: new Date('2024-02-29').getTime(), mrr: 17200, activeUsers: 6200, churn: 33 }
]

const chartConfig = {
  mrr: { label: 'MRR ($)', color: 'var(--chart-1)' },
  activeUsers: { label: 'Active Users', color: 'var(--chart-2)' },
  churn: { label: 'Churned Users', color: 'var(--chart-3)' }
} satisfies ChartConfig

const DEFAULT_RANGE: DateRange = {
  from: new Date('2024-01-01'),
  to: new Date('2024-02-29')
}

const summaryMetrics = [
  { label: 'Monthly Revenue', value: '$17,200', change: '2.4%', positive: true, color: 'var(--chart-1)' },
  { label: 'Active Users', value: '6,200', change: '6.9%', positive: true, color: 'var(--chart-2)' },
  { label: 'Churned Users', value: '33', change: '10.8%', positive: false, color: 'var(--chart-3)' }
]

const ChartProductGrowthMetrics = ({ className }: { className?: string }) => {
  const [dateRange, setDateRange] = useState<DateRange | undefined>(DEFAULT_RANGE)

  // Filter by date range + format display date in one pass
  const chartData = useMemo(() => {
    const from = dateRange?.from?.getTime()
    const to = dateRange?.to?.getTime()

    return saasTimeSeriesData
      .filter(d => !from || !to || (d.timestamp >= from && d.timestamp <= to))
      .map(d => ({ ...d, displayDate: format(d.timestamp, 'MM-dd') }))
  }, [dateRange])

  const isDefaultRange =
    dateRange?.from?.getTime() === DEFAULT_RANGE.from!.getTime() &&
    dateRange?.to?.getTime() === DEFAULT_RANGE.to!.getTime()

  return (
    <Card className={className}>
      <CardHeader>
        <div className='flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between'>
          <div>
            <CardTitle className='text-lg font-semibold'>Product Growth Metrics</CardTitle>
            <p className='text-muted-foreground mt-1 text-sm'>
              Track MRR, active users, and churn across a custom date window.
            </p>
          </div>

          <div className='flex shrink-0 items-center gap-2 max-sm:flex-row-reverse max-sm:justify-end'>
            {!isDefaultRange && (
              <Button variant='ghost' size='sm' onClick={() => setDateRange(DEFAULT_RANGE)}>
                Reset
              </Button>
            )}

            <Popover>
              <PopoverTrigger
                render={
                  <Button
                    variant='outline'
                    size='sm'
                    className={cn('justify-start text-left font-normal', !dateRange && 'text-muted-foreground')}
                  >
                    <IconPlaceholder
                      lucide='CalendarIcon'
                      tabler='IconCalendar'
                      hugeicons='Calendar04Icon'
                      phosphor='CalendarBlankIcon'
                      remixicon='RiCalendarLine'
                      className='mr-2 size-3.5'
                    />
                    {dateRange?.from && dateRange?.to
                      ? `${format(dateRange.from, 'dd MMM')} – ${format(dateRange.to, 'dd MMM, yyyy')}`
                      : 'Pick a range'}
                  </Button>
                }
              ></PopoverTrigger>
              <PopoverContent className='w-auto p-0 max-sm:h-144' align='end'>
                <Calendar
                  mode='range'
                  defaultMonth={dateRange?.from}
                  selected={dateRange}
                  onSelect={setDateRange}
                  numberOfMonths={2}
                />
              </PopoverContent>
            </Popover>
          </div>
        </div>
      </CardHeader>

      <CardContent className='space-y-5'>
        <div className='grid grid-cols-1 gap-3 max-sm:hidden sm:grid-cols-3'>
          {summaryMetrics.map((metric, i) => (
            <div key={i} className='bg-muted/40 rounded-lg border px-4 py-3'>
              <div className='mb-1 flex items-center gap-2'>
                <span className='size-2 rounded-full' style={{ backgroundColor: metric.color }} />
                <span className='text-muted-foreground text-xs font-medium'>{metric.label}</span>
              </div>
              <div className='flex items-end justify-between'>
                <span className='text-xl font-semibold'>{metric.value}</span>
                <span
                  className={cn(
                    'flex items-center gap-1 text-xs font-semibold',
                    metric.positive ? 'text-green-600 dark:text-green-400' : 'text-red-500 dark:text-red-400'
                  )}
                >
                  {metric.positive ? (
                    <IconPlaceholder
                      lucide='ArrowUpIcon'
                      tabler='IconArrowUp'
                      hugeicons='ArrowUp02Icon'
                      phosphor='ArrowUpIcon'
                      remixicon='RiArrowUpLine'
                      className='size-4'
                    />
                  ) : (
                    <IconPlaceholder
                      lucide='ArrowDownIcon'
                      tabler='IconArrowDown'
                      hugeicons='ArrowDown02Icon'
                      phosphor='ArrowDownIcon'
                      remixicon='RiArrowDownLine'
                      className='size-4'
                    />
                  )}{' '}
                  {metric.change}
                </span>
              </div>
            </div>
          ))}
        </div>

        <ChartContainer config={chartConfig} className='w-full md:h-40 lg:h-48 xl:h-84'>
          <LineChart data={chartData} margin={{ top: 8, left: -17, bottom: 0 }}>
            <CartesianGrid strokeDasharray='3 3' stroke='var(--border)' vertical={false} />
            <XAxis
              dataKey='displayDate'
              tickLine={false}
              tickMargin={8}
              axisLine={false}
              tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
            />
            <YAxis
              domain={[0, 18000]}
              ticks={[0, 4500, 9000, 13500, 18000]}
              tickFormatter={v => (v >= 1000 ? `${v / 1000}k` : v)}
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
              tickMargin={8}
            />
            <ChartTooltip cursor={false} content={<ChartTooltipContent className='w-48' hideLabel />} />
            <Line dataKey='mrr' type='monotone' stroke='var(--color-mrr)' strokeWidth={2} dot={false} connectNulls />
            <Line
              dataKey='activeUsers'
              type='monotone'
              stroke='var(--color-activeUsers)'
              strokeWidth={2}
              dot={false}
              connectNulls
            />
            <Line
              dataKey='churn'
              type='monotone'
              stroke='var(--color-churn)'
              strokeWidth={2}
              dot={false}
              connectNulls
            />
            <ChartLegend content={<ChartLegendContent />} />
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

export default ChartProductGrowthMetrics
