'use client'

import { useMemo, useState } from 'react'

import { format } from 'date-fns'

import { CartesianGrid, Line, LineChart, XAxis, YAxis } from 'recharts'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent
} from '@/components/ui/chart'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'

import { cn } from '@/lib/utils'

const revenueData = [
  { timestamp: new Date('2025-01-01').getTime(), product: 45, service: 35 },
  { timestamp: new Date('2025-01-15').getTime(), product: 52, service: 38 },
  { timestamp: new Date('2025-02-01').getTime(), product: 58, service: 42 },
  { timestamp: new Date('2025-02-15').getTime(), product: 55, service: 45 },
  { timestamp: new Date('2025-03-01').getTime(), product: 62, service: 48 },
  { timestamp: new Date('2025-03-15').getTime(), product: 68, service: 52 },
  { timestamp: new Date('2025-04-01').getTime(), product: 72, service: 58 },
  { timestamp: new Date('2025-04-15').getTime(), product: 78, service: 62 },
  { timestamp: new Date('2025-05-01').getTime(), product: 75, service: 65 },
  { timestamp: new Date('2025-05-15').getTime(), product: 82, service: 68 },
  { timestamp: new Date('2025-06-01').getTime(), product: 88, service: 72 },
  { timestamp: new Date('2025-06-15').getTime(), product: 92, service: 75 },
  { timestamp: new Date('2025-07-01').getTime(), product: 85, service: 78 },
  { timestamp: new Date('2025-07-15').getTime(), product: 90, service: 72 },
  { timestamp: new Date('2025-08-01').getTime(), product: 95, service: 68 },
  { timestamp: new Date('2025-08-15').getTime(), product: 102, service: 75 },
  { timestamp: new Date('2025-08-28').getTime(), product: 105, service: 82 },
  { timestamp: new Date('2025-09-02').getTime(), product: 112, service: 88 },
  { timestamp: new Date('2025-09-07').getTime(), product: 108, service: 92 },
  { timestamp: new Date('2025-09-12').getTime(), product: 115, service: 85 },
  { timestamp: new Date('2025-09-17').getTime(), product: 122, service: 78 },
  { timestamp: new Date('2025-09-21').getTime(), product: 128, service: 82 },
  { timestamp: new Date('2025-09-22').getTime(), product: 135, service: 88 },
  { timestamp: new Date('2025-09-23').getTime(), product: 142, service: 95 },
  { timestamp: new Date('2025-09-24').getTime(), product: 138, service: 102 },
  { timestamp: new Date('2025-09-25').getTime(), product: 132, service: 98 },
  { timestamp: new Date('2025-09-26').getTime(), product: 145, service: 105 },
  { timestamp: new Date('2025-09-27').getTime(), product: 152, service: 112 }
]

const chartConfig = {
  product: { label: 'Product Sales', color: 'var(--chart-5)' },
  service: { label: 'Service Revenue', color: 'var(--chart-3)' }
} satisfies ChartConfig

type TimeRange = '7d' | '30d' | 'max'

const DAY_MS = 24 * 60 * 60 * 1000
const NOW = new Date('2025-09-27').getTime()

const cutoffByRange: Record<TimeRange, number> = {
  '7d': NOW - 7 * DAY_MS,
  '30d': NOW - 30 * DAY_MS,
  max: 0
}

const RadioTimeRangeData = [
  { id: '7d', label: 'Last 7d' },
  { id: '30d', label: 'Last 30d' },
  { id: 'max', label: 'Max' }
]

const revenueSummary = [
  { label: 'Total Revenue', value: '$285,420.75', positive: false },
  { label: 'Operating Costs', value: '$142,680.25', positive: false },
  { label: 'Net Income', value: '$142,740.50', positive: false },
  { label: 'Growth Rate', value: '+12.5%', positive: true },
  { label: 'Profit Margin', value: '+50.0%', positive: true },
  { label: 'ROI', value: '+18.9%', positive: true }
]

const ChartRevenuePerformance = ({ className }: { className?: string }) => {
  const [activeTab, setActiveTab] = useState<TimeRange>('7d')

  const chartData = useMemo(() => {
    const cutoff = cutoffByRange[activeTab]
    const dateFormat = 'MMM d'

    return revenueData
      .filter(d => d.timestamp >= cutoff)
      .map(d => ({ ...d, displayDate: format(d.timestamp, dateFormat) }))
  }, [activeTab])

  return (
    <Card className={cn(className)}>
      <CardHeader>
        <CardDescription className='text-base'>Revenue Performance</CardDescription>
        <CardTitle className='text-3xl font-bold'>$285,420.75</CardTitle>
        <p className='text-sm font-medium text-green-600 dark:text-green-400'>
          +$12,840.50 (4.7%) <span className='text-muted-foreground font-normal'>Past 30 days</span>
        </p>
      </CardHeader>

      <CardContent className='space-y-6'>
        <RadioGroup
          defaultValue='7d'
          onValueChange={v => setActiveTab(v as TimeRange)}
          className='bg-muted text-muted-foreground inline-flex h-9 w-fit items-center justify-center gap-0 rounded-lg p-1'
        >
          {RadioTimeRangeData.map(({ id, label }) => (
            <div key={id} className='relative h-full grow'>
              <RadioGroupItem value={id} id={id} className='peer sr-only absolute' />
              <Label
                htmlFor={id}
                className='ring-offset-background peer-focus-visible:ring-ring peer-data-checked:bg-background peer-data-checked:text-foreground inline-flex h-full w-full cursor-pointer items-center justify-center rounded-md px-6 py-1 text-sm font-medium whitespace-nowrap transition-all peer-focus-visible:ring-2 peer-focus-visible:ring-offset-2 peer-focus-visible:outline-none peer-disabled:pointer-events-none peer-disabled:opacity-50 peer-data-checked:shadow'
              >
                {label}
              </Label>
            </div>
          ))}
        </RadioGroup>

        <ChartContainer config={chartConfig} className='h-64 w-full'>
          <LineChart data={chartData} margin={{ top: 8, bottom: 0 }}>
            <CartesianGrid strokeDasharray='3 3' stroke='var(--border)' vertical={false} />
            <XAxis
              dataKey='displayDate'
              tickLine={false}
              tickMargin={8}
              axisLine={false}
              tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
            />
            <YAxis
              domain={[0, 160]}
              ticks={[0, 40, 80, 120, 160]}
              tickFormatter={v => `$${v}k`}
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
              tickMargin={8}
            />
            <ChartTooltip cursor={false} content={<ChartTooltipContent className='w-40' hideLabel />} />
            <Line
              dataKey='product'
              type='monotone'
              stroke='var(--color-product)'
              strokeWidth={2}
              dot={false}
              connectNulls
            />
            <Line
              dataKey='service'
              type='monotone'
              stroke='var(--color-service)'
              strokeWidth={2}
              dot={false}
              connectNulls
            />
            <ChartLegend content={<ChartLegendContent />} />
          </LineChart>
        </ChartContainer>

        <div>
          <h3 className='mb-4 text-base font-semibold'>Revenue Summary</h3>
          <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'>
            {revenueSummary.map((item, i) => (
              <div
                key={i}
                className='flex flex-col gap-1.5 rounded-lg border p-3 transition-all duration-300 ease-out hover:shadow-md'
              >
                <span className='text-muted-foreground text-sm font-medium'>{item.label}</span>
                <div className='flex items-center gap-2'>
                  <span className='text-lg font-medium'>{item.value}</span>
                  {item.positive && (
                    <span className='flex size-6 items-center justify-center rounded-full bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400'>
                      <IconPlaceholder
                        lucide='TrendingUpIcon'
                        tabler='IconTrendingUp'
                        hugeicons='TradeUpIcon'
                        phosphor='TrendUpIcon'
                        remixicon='RiArrowRightUpLongLine'
                        className='size-3.5'
                      />
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default ChartRevenuePerformance
