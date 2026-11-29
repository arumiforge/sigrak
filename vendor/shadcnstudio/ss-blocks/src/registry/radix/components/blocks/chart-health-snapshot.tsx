'use client'

import { CartesianGrid, Line, LineChart, XAxis, YAxis } from 'recharts'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'

import { cn } from '@/lib/utils'

// Daily fitness tracking — last 7 days
const fitnessData = [
  { day: 'Mon', steps: 7200, calories: 1840, sleepScore: 3100, activeMinutes: 1200 },
  { day: 'Tue', steps: 9800, calories: 2100, sleepScore: 2600, activeMinutes: 2800 },
  { day: 'Wed', steps: 6400, calories: 1650, sleepScore: 3400, activeMinutes: 900 },
  { day: 'Thu', steps: 11200, calories: 2400, sleepScore: 2900, activeMinutes: 3600 },
  { day: 'Fri', steps: 13500, calories: 2750, sleepScore: 2400, activeMinutes: 4200 },
  { day: 'Sat', steps: 15800, calories: 3100, sleepScore: 3600, activeMinutes: 5800 },
  { day: 'Sun', steps: 10400, calories: 2200, sleepScore: 4000, activeMinutes: 3100 }
]

const chartConfig = {
  steps: {
    label: 'Steps',
    color: 'var(--chart-1)'
  },
  calories: {
    label: 'Calories Burned',
    color: 'var(--chart-2)'
  },
  sleepScore: {
    label: 'Sleep Score',
    color: 'var(--chart-4)'
  },
  activeMinutes: {
    label: 'Active Minutes',
    color: 'var(--chart-3)'
  }
} satisfies ChartConfig

const metricsSummary = [
  {
    label: 'Steps',
    value: '10,400',
    change: '34.2%',
    positive: false,
    color: 'var(--chart-1)'
  },
  {
    label: 'Calories Burned',
    value: '2,200 kcal',
    change: '29.0%',
    positive: false,
    color: 'var(--chart-2)'
  },
  {
    label: 'Sleep Score',
    value: '4,000',
    change: '11.1%',
    positive: true,
    color: 'var(--chart-4)'
  },
  {
    label: 'Active Minutes',
    value: '51 min',
    change: '46.6%',
    positive: false,
    color: 'var(--chart-3)'
  }
]

const ChartHealthSnapshot = ({ className }: { className?: string }) => {
  return (
    <div className={cn('space-y-6', className)}>
      <div className='space-y-1'>
        <h2 className='text-lg font-semibold'>Weekly Health Snapshot</h2>
        <p className='text-muted-foreground'>
          A day-by-day breakdown of your steps, calories, sleep quality, and active time over the past 7 days.
        </p>
      </div>

      <div className='grid grid-cols-1 gap-4 lg:grid-cols-3'>
        <Card className='lg:col-span-2'>
          <CardContent>
            <ChartContainer config={chartConfig} className='h-full min-h-80 w-full'>
              <LineChart
                data={fitnessData}
                margin={{
                  left: -18,
                  right: 12,
                  top: 8,
                  bottom: 0
                }}
              >
                <CartesianGrid strokeDasharray='3 3' stroke='var(--border)' vertical={false} />
                <XAxis
                  dataKey='day'
                  tickLine={false}
                  tickMargin={8}
                  axisLine={false}
                  tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
                />
                <YAxis
                  domain={[0, 18000]}
                  type='number'
                  ticks={[0, 4500, 9000, 13500, 18000]}
                  tickFormatter={value => (value >= 1000 ? `${value / 1000}k` : value)}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
                  tickMargin={8}
                />
                <ChartTooltip cursor={false} content={<ChartTooltipContent className='w-45' hideLabel />} />
                <Line
                  dataKey='steps'
                  type='monotone'
                  stroke='var(--color-steps)'
                  strokeWidth={2.5}
                  dot={false}
                  connectNulls
                />
                <Line
                  dataKey='calories'
                  type='monotone'
                  stroke='var(--color-calories)'
                  strokeWidth={2.5}
                  dot={false}
                  connectNulls
                />
                <Line
                  dataKey='sleepScore'
                  type='monotone'
                  stroke='var(--color-sleepScore)'
                  strokeWidth={2.5}
                  dot={false}
                  connectNulls
                />
                <Line
                  dataKey='activeMinutes'
                  type='monotone'
                  stroke='var(--color-activeMinutes)'
                  strokeWidth={2.5}
                  dot={false}
                  connectNulls
                />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardContent className='flex h-full flex-col gap-4'>
            <div className='flex flex-col gap-3'>
              {metricsSummary.map((item, index) => (
                <div key={index} className='flex items-center gap-3 pb-4 not-last:border-b last:pb-0'>
                  <div className='h-8 w-1 rounded-full' style={{ backgroundColor: item.color }} />
                  <div className='flex flex-1 items-center justify-between'>
                    <div className='flex flex-col'>
                      <span className='text-muted-foreground text-sm font-medium'>{item.label}</span>
                      <span className='text-lg font-semibold'>{item.value}</span>
                    </div>
                    <span
                      className={cn(
                        'flex items-center gap-1 text-sm font-semibold',
                        item.positive ? 'text-green-600 dark:text-green-400' : 'text-red-500 dark:text-red-400'
                      )}
                    >
                      {item.positive ? (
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
                      {item.change}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <Button variant='outline' className='text-primary w-full justify-center gap-2'>
              <IconPlaceholder
                lucide='PlusIcon'
                tabler='IconPlus'
                hugeicons='PlusSignIcon'
                phosphor='PlusIcon'
                remixicon='RiAddLine'
                className='size-4'
              />
              Add metric
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default ChartHealthSnapshot
