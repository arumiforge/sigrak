'use client'

// React Imports
import { useState, type ReactNode } from 'react'

// Third-party Imports
import { Area, AreaChart, YAxis } from 'recharts'

// Component Imports
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { ChartContainer, type ChartConfig } from '@/components/ui/chart'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

// Util Imports
import { cn } from '@/lib/utils'

type Period = 'week' | 'month' | '3months'

type Tone = 'green' | 'blue' | 'purple' | 'amber'

type PeriodMetric = {
  value: number
  previous: number
  goal: number
  data: number[]
}

export type PerformanceMetric = {
  title: string
  tone: Tone
  icon: ReactNode
  prefix?: string
  suffix?: string
  decimals?: number
  periods: Record<Period, PeriodMetric>
}

type StatisticsMarketingPerformanceProps = {
  title: string
  description: string
  metrics: PerformanceMetric[]
  footerTexts: Record<Period, string>
  footerIcon: ReactNode
  actionIcon: ReactNode
  className?: string
}

const periodOptions: { value: Period; label: string }[] = [
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: '3months', label: '3 Months' }
]

const chartConfig = {
  value: { label: 'Trend' }
} satisfies ChartConfig

const getChange = (value: number, previous: number) =>
  previous === 0 ? 0 : Number((((value - previous) / previous) * 100).toFixed(1))

const iconToneClassName: Record<Tone, string> = {
  green: 'bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400',
  blue: 'bg-blue-600/10 text-blue-600 dark:bg-blue-400/10 dark:text-blue-400',
  purple: 'bg-purple-600/10 text-purple-600 dark:bg-purple-400/10 dark:text-purple-400',
  amber: 'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400'
}

const sparklineToneClassName: Record<Tone, string> = {
  green: 'text-green-600 dark:text-green-400',
  blue: 'text-blue-600 dark:text-blue-400',
  purple: 'text-purple-600 dark:text-purple-400',
  amber: 'text-amber-600 dark:text-amber-400'
}

const progressToneClassName: Record<Tone, string> = {
  green: '[&_[data-slot=progress-indicator]]:bg-green-600 dark:[&_[data-slot=progress-indicator]]:bg-green-400',
  blue: '[&_[data-slot=progress-indicator]]:bg-blue-600 dark:[&_[data-slot=progress-indicator]]:bg-blue-400',
  purple: '[&_[data-slot=progress-indicator]]:bg-purple-600 dark:[&_[data-slot=progress-indicator]]:bg-purple-400',
  amber: '[&_[data-slot=progress-indicator]]:bg-amber-600 dark:[&_[data-slot=progress-indicator]]:bg-amber-400'
}

const StatisticsMarketingPerformance = ({
  title,
  description,
  metrics,
  footerTexts,
  footerIcon,
  actionIcon,
  className
}: StatisticsMarketingPerformanceProps) => {
  const [period, setPeriod] = useState<Period>('month')

  return (
    <Card className={cn('bg-muted/50 gap-0 p-1', className)}>
      <Card className='gap-0 overflow-hidden py-0'>
        <div className='flex flex-wrap items-start justify-between gap-4 p-5 pb-4'>
          <div className='flex flex-col gap-1'>
            <h3 className='font-semibold'>{title}</h3>
            <p className='text-muted-foreground text-sm'>{description}</p>
          </div>
          <Tabs value={period} onValueChange={value => setPeriod(value as Period)}>
            <TabsList>
              {periodOptions.map(({ value, label }) => (
                <TabsTrigger key={value} value={value}>
                  {label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>
        <div className='grid gap-4 px-5 pb-5 sm:grid-cols-2 xl:grid-cols-4'>
          {metrics.map(({ title, tone, icon, prefix = '', suffix = '', decimals = 0, periods }, index) => {
            const { value, previous, goal, data } = periods[period]
            const change = getChange(value, previous)
            const isPositive = change >= 0
            const goalProgress = Math.min(100, Math.round((value / goal) * 100))
            const gradientId = `fill-performance-${index}`

            return (
              <Card key={title} className='gap-0 py-0'>
                <CardContent className='flex flex-col gap-4 p-5'>
                  <div className='flex items-center gap-3'>
                    <div
                      className={cn(
                        'flex size-9 shrink-0 items-center justify-center rounded-lg ring-1 ring-current/15 ring-inset',
                        iconToneClassName[tone]
                      )}
                    >
                      {icon}
                    </div>
                    <span className='text-muted-foreground flex-1 truncate text-sm font-medium'>{title}</span>
                    <Badge
                      className={cn(
                        'border-none px-2 text-xs tabular-nums',
                        isPositive
                          ? 'bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400'
                          : 'bg-destructive/10 text-destructive'
                      )}
                    >
                      {isPositive ? '+' : ''}
                      {change.toFixed(1)}%
                    </Badge>
                  </div>
                  <div className='flex items-center justify-between gap-3'>
                    <span className='text-3xl leading-none font-semibold tracking-tight tabular-nums'>
                      {prefix}
                      {value.toLocaleString('en-US', {
                        minimumFractionDigits: decimals,
                        maximumFractionDigits: decimals
                      })}
                      {suffix}
                    </span>
                    <ChartContainer
                      config={chartConfig}
                      className={cn('h-10 w-24 shrink-0', sparklineToneClassName[tone])}
                    >
                      <AreaChart
                        data={data.map(point => ({ value: point }))}
                        margin={{ top: 2, left: 0, right: 0, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient id={gradientId} x1='0' y1='0' x2='0' y2='1'>
                            <stop offset='0%' stopColor='currentColor' stopOpacity={0.25} />
                            <stop offset='100%' stopColor='currentColor' stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <YAxis hide domain={['dataMin - 6', 'dataMax + 6']} />
                        <Area
                          dataKey='value'
                          type='monotone'
                          fill={`url(#${gradientId})`}
                          stroke='currentColor'
                          strokeWidth={1.5}
                          dot={false}
                          isAnimationActive={false}
                        />
                      </AreaChart>
                    </ChartContainer>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <div className='flex items-center justify-between text-xs'>
                      <span className='text-muted-foreground'>Goal progress</span>
                      <span className='font-semibold tabular-nums'>{goalProgress}%</span>
                    </div>
                    <Progress
                      value={goalProgress}
                      className={cn('**:data-[slot=progress-track]:h-1.5', progressToneClassName[tone])}
                    />
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </Card>
      <div className='flex flex-wrap items-center justify-between gap-4 px-3 py-3'>
        <p className='text-muted-foreground flex items-center gap-2 text-sm'>
          <span className='flex shrink-0'>{footerIcon}</span>
          {footerTexts[period]}
        </p>
        <Button variant='link' className='text-foreground h-auto p-0! font-semibold'>
          Show full analytics
          {actionIcon}
        </Button>
      </div>
    </Card>
  )
}

export default StatisticsMarketingPerformance
