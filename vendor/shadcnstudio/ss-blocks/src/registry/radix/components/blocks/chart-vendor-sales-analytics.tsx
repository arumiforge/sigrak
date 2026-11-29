'use client'

// React Imports
import { useState } from 'react'

// Third-party Imports
import { Area, AreaChart, Legend, Tooltip, XAxis, YAxis } from 'recharts'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { type ChartConfig, ChartContainer } from '@/components/ui/chart'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

// Util Imports
import { cn } from '@/lib/utils'

// Types
export interface SalesRangeOption {
  label: string
  value: string
}

export interface SalesChartPoint {
  label: string
  current: number
  previous: number
}

export interface SalesRangeData {
  currentLabel: string
  previousLabel: string
  data: SalesChartPoint[]
}

export interface SalesMetric {
  label: string
  value: string
  bg: string
  text: string
}

export interface SalesAnalyticsChartProps {
  title?: string
  dateRangeOptions: SalesRangeOption[]
  metrics: SalesMetric[]
  chartDataByRange: Record<string, SalesRangeData>
  className?: string
}

const salesChartConfig = {
  current: {
    label: 'Current',
    color: 'var(--chart-1)'
  },
  previous: {
    label: 'Previous',
    color: 'var(--chart-2)'
  }
} satisfies ChartConfig

const SalesAnalyticsChart = ({
  title = 'Sales Analytics',
  dateRangeOptions,
  metrics,
  chartDataByRange,
  className
}: SalesAnalyticsChartProps) => {
  const [range, setRange] = useState<SalesRangeOption>(dateRangeOptions[dateRangeOptions.length - 1])

  const { data, currentLabel, previousLabel } = chartDataByRange[range.value]

  return (
    <Card className={className}>
      <CardHeader className='flex flex-row items-center justify-between'>
        <span className='text-lg font-medium'>{title}</span>
        <DropdownMenu>
          <DropdownMenuTrigger asChild className='p-3'>
            <Button variant='outline'>
              <IconPlaceholder
                lucide='CalendarIcon'
                tabler='IconCalendar'
                hugeicons='Calendar04Icon'
                phosphor='CalendarBlankIcon'
                remixicon='RiCalendarLine'
                className='size-3.5'
              />
              {range.label}
              <IconPlaceholder
                lucide='ChevronDownIcon'
                tabler='IconChevronDown'
                hugeicons='ArrowDown01Icon'
                phosphor='CaretDownIcon'
                remixicon='RiArrowDownSLine'
                className='size-3.5'
              />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end'>
            {dateRangeOptions.map(option => (
              <DropdownMenuItem key={option.value} onClick={() => setRange(option)}>
                {option.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>
      <CardContent className='gap-0 space-y-6'>
        <div className='grid grid-cols-2 gap-4 md:grid-cols-4'>
          {metrics.map(metric => (
            <div key={metric.label} className={cn('rounded-lg p-4 text-center', metric.bg)}>
              <div className={cn('text-xl font-bold', metric.text)}>{metric.value}</div>
              <div className='text-muted-foreground text-sm'>{metric.label}</div>
            </div>
          ))}
        </div>
        <ChartContainer config={salesChartConfig} className='aspect-auto h-60 w-full'>
          <AreaChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id='fillCurrent' x1='0' y1='0' x2='0' y2='1'>
                <stop offset='5%' stopColor='var(--color-current)' stopOpacity={0.3} />
                <stop offset='95%' stopColor='var(--color-current)' stopOpacity={0.05} />
              </linearGradient>
              <linearGradient id='fillPrevious' x1='0' y1='0' x2='0' y2='1'>
                <stop offset='5%' stopColor='var(--color-previous)' stopOpacity={0.5} />
                <stop offset='95%' stopColor='var(--color-previous)' stopOpacity={0.05} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey='label'
              tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              width={32}
              tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
              axisLine={false}
              tickLine={false}
              tickFormatter={value => (value >= 1000 ? `${value / 1000}k` : String(value))}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'var(--background)',
                borderColor: 'var(--border)',
                borderRadius: 'var(--radius)',
                color: 'var(--foreground)'
              }}
              labelStyle={{ color: 'var(--foreground)' }}
              formatter={(value, name) => [
                `$${Number(value).toLocaleString()}`,
                name === 'current' ? currentLabel : previousLabel
              ]}
            />
            <Legend
              verticalAlign='top'
              align='right'
              iconType='circle'
              iconSize={8}
              formatter={(name: string) => (name === 'current' ? currentLabel : previousLabel)}
            />
            <Area
              type='monotone'
              dataKey='previous'
              stroke='var(--color-previous)'
              fill='url(#fillPrevious)'
              strokeWidth={2}
            />
            <Area
              type='monotone'
              dataKey='current'
              stroke='var(--color-current)'
              fill='url(#fillCurrent)'
              strokeWidth={2}
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

export default SalesAnalyticsChart
