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
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

// Util Imports
import { cn } from '@/lib/utils'

type Period = 'week' | 'month' | 'year'

type PeriodStatistic = {
  value: number
  previous: number
  caption: string
  data: number[]
}

export type SupportStatistic = {
  title: string
  icon: ReactNode
  periods: Record<Period, PeriodStatistic>
}

type StatisticsSupportHealthProps = {
  title: string
  description: string
  statistics: SupportStatistic[]
  footerTexts: Record<Period, string>
  footerIcon: ReactNode
  actionIcon: ReactNode
  className?: string
}

const periodOptions: { value: Period; label: string }[] = [
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: 'year', label: 'Year' }
]

const chartConfig = {
  value: { label: 'Tickets' }
} satisfies ChartConfig

const getChange = (value: number, previous: number) =>
  previous === 0 ? 0 : Number((((value - previous) / previous) * 100).toFixed(1))

const iconToneClassName = (change: number) =>
  change > 0
    ? 'bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400'
    : change < 0
      ? 'bg-destructive/10 text-destructive'
      : 'bg-muted text-muted-foreground'

const badgeToneClassName = (change: number) =>
  change > 0
    ? 'bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400'
    : change < 0
      ? 'bg-destructive/10 text-destructive'
      : 'bg-muted text-muted-foreground'

const chartToneClassName = (change: number) =>
  change > 0 ? 'text-green-600 dark:text-green-400' : change < 0 ? 'text-destructive' : 'text-muted-foreground'

const StatisticsSupportHealth = ({
  title,
  description,
  statistics,
  footerTexts,
  footerIcon,
  actionIcon,
  className
}: StatisticsSupportHealthProps) => {
  const [period, setPeriod] = useState<Period>('week')

  return (
    <Card className={cn('bg-muted/50 gap-0 p-1', className)}>
      <Card className='gap-0 overflow-hidden py-0'>
        <div className='relative flex flex-wrap items-start justify-between gap-4 px-4 pt-4 pb-5'>
          <div
            aria-hidden
            className='text-foreground/12 pointer-events-none absolute inset-0 bg-[radial-gradient(circle,currentColor_0.75px,transparent_0.75px)] mask-[linear-gradient(to_bottom,black,transparent)] bg-size-[6px_6px]'
          />
          <div className='relative flex flex-col gap-1'>
            <h3 className='font-semibold'>{title}</h3>
            <p className='text-muted-foreground text-sm'>{description}</p>
          </div>
          <Tabs className='relative' value={period} onValueChange={value => setPeriod(value as Period)}>
            <TabsList>
              {periodOptions.map(({ value, label }) => (
                <TabsTrigger key={value} value={value}>
                  {label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>
        <div className='grid gap-3 px-4 pb-4 sm:grid-cols-2 lg:grid-cols-4'>
          {statistics.map(({ title, icon, periods }, index) => {
            const { value, previous, caption, data } = periods[period]
            const change = getChange(value, previous)
            const gradientId = `fill-support-${index}`

            return (
              <Card key={title} className='gap-0 py-0'>
                <CardContent className='flex flex-col gap-3 p-4'>
                  <div className='flex items-center gap-2.5'>
                    <div
                      className={cn(
                        'flex size-8 shrink-0 items-center justify-center rounded-md',
                        iconToneClassName(change)
                      )}
                    >
                      {icon}
                    </div>
                    <span className='text-muted-foreground flex-1 truncate text-sm'>{title}</span>
                    <Badge className={cn('border-none px-2 text-xs', badgeToneClassName(change))}>
                      {change > 0 ? '+' : ''}
                      {change.toFixed(1)}%
                    </Badge>
                  </div>
                  <div className='flex flex-col gap-1'>
                    <span className='text-2xl leading-none font-semibold tracking-tight tabular-nums'>
                      {value.toLocaleString('en-US')}
                    </span>
                    <p className='text-muted-foreground text-xs'>
                      <span className='text-foreground font-medium'>{caption}</span> ·{' '}
                      {previous.toLocaleString('en-US')} last {period}
                    </p>
                  </div>
                  <ChartContainer config={chartConfig} className={cn('h-12 w-full', chartToneClassName(change))}>
                    <AreaChart
                      data={data.map(point => ({ value: point }))}
                      margin={{ top: 4, left: 0, right: 0, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id={gradientId} x1='0' y1='0' x2='0' y2='1'>
                          <stop offset='0%' stopColor='currentColor' stopOpacity={0.3} />
                          <stop offset='100%' stopColor='currentColor' stopOpacity={0.02} />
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
                </CardContent>
              </Card>
            )
          })}
        </div>
      </Card>
      <div className='flex flex-wrap items-center justify-between gap-4 px-3 py-3'>
        <p className='text-muted-foreground flex items-center gap-2 text-sm'>
          {footerIcon}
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

export default StatisticsSupportHealth
