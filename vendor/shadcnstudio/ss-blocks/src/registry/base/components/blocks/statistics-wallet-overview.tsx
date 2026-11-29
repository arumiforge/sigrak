'use client'

// React Imports
import type { ReactNode } from 'react'

// Third-party Imports
import { Area, AreaChart } from 'recharts'

// Component Imports
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { ChartContainer, type ChartConfig } from '@/components/ui/chart'

// Util Imports
import { cn } from '@/lib/utils'

export type WalletStatistic = {
  title: string
  amount: number
  lastMonthAmount: number
  icon: ReactNode
  iconClassName: string
  data: number[]
}

const chartConfig = {
  value: { label: 'Balance' }
} satisfies ChartConfig

const formatCurrency = (value: number) => `$${value.toLocaleString('en-US')}`

const StatisticsWalletOverview = ({ statistics, className }: { statistics: WalletStatistic[]; className?: string }) => {
  return (
    <div className={cn('grid gap-6 md:grid-cols-2 lg:grid-cols-3', className)}>
      {statistics.map(({ title, amount, lastMonthAmount, icon, iconClassName, data }, index) => {
        const difference = amount - lastMonthAmount
        const changePercentage = Number(((difference / lastMonthAmount) * 100).toFixed(1))
        const isPositive = changePercentage >= 0
        const chartData = data.map(value => ({ value }))
        const gradientId = `fill-wallet-${index}`
        const toneClassName = isPositive ? 'text-green-600 dark:text-green-400' : 'text-destructive'

        return (
          <Card key={title}>
            <CardContent className='flex flex-col gap-3'>
              <div className='flex items-center gap-3'>
                <div
                  className={cn(
                    'flex aspect-square shrink-0 items-center justify-center self-stretch rounded-md text-white shadow-md ring-1 ring-white/25 ring-inset',
                    iconClassName
                  )}
                >
                  {icon}
                </div>
                <div className='flex flex-1 flex-col'>
                  <span className='text-muted-foreground text-sm leading-tight'>{title}</span>
                  <span className='text-xl leading-tight font-semibold'>{formatCurrency(amount)}</span>
                </div>
                <Badge
                  className={cn(
                    'border-none text-xs',
                    isPositive
                      ? 'bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400'
                      : 'bg-destructive/10 text-destructive'
                  )}
                >
                  {isPositive ? '+' : ''}
                  {changePercentage}%
                </Badge>
              </div>
              <p className='text-muted-foreground text-sm'>
                <span className={cn('font-medium', toneClassName)}>
                  {isPositive ? '+' : '-'}
                  {formatCurrency(Math.abs(difference))}
                </span>{' '}
                vs last month ({formatCurrency(lastMonthAmount)})
              </p>
              <ChartContainer config={chartConfig} className={cn('h-16 w-full', toneClassName)}>
                <AreaChart data={chartData} margin={{ top: 8, left: 0, right: 6, bottom: 0 }}>
                  <defs>
                    <linearGradient id={gradientId} x1='0' y1='0' x2='0' y2='1'>
                      <stop offset='0%' stopColor='currentColor' stopOpacity={0.3} />
                      <stop offset='100%' stopColor='currentColor' stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Area
                    dataKey='value'
                    type='monotone'
                    fill={`url(#${gradientId})`}
                    stroke='currentColor'
                    strokeWidth={2}
                    strokeLinecap='round'
                    dot={({ cx, cy, index }) =>
                      index === chartData.length - 1 ? (
                        <circle
                          key='last-point'
                          cx={cx}
                          cy={cy}
                          r={3.5}
                          fill='currentColor'
                          className='stroke-card'
                          strokeWidth={2}
                        />
                      ) : (
                        <g key={index} />
                      )
                    }
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ChartContainer>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}

export default StatisticsWalletOverview
