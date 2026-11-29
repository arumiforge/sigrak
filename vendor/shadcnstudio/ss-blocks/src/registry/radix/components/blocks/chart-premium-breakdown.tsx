'use client'

// React Imports
import type { ReactNode } from 'react'

// Third-party Imports
import { Cell, Label, Pie, PieChart } from 'recharts'

// Component Imports
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'

export interface PremiumPolicyPoint {
  policyType: 'health' | 'life' | 'vehicle' | 'home' | 'travel'
  label: string
  amount: number
}

export interface PremiumBreakdownChartProps {
  title?: string
  description?: string
  data: PremiumPolicyPoint[]
  icons: Record<PremiumPolicyPoint['policyType'], ReactNode>
  className?: string
}

const chartConfig = {
  health: { label: 'Health', color: 'var(--chart-1)' },
  life: { label: 'Life', color: 'var(--chart-2)' },
  vehicle: { label: 'Vehicle', color: 'var(--chart-3)' },
  home: { label: 'Home', color: 'var(--chart-4)' },
  travel: { label: 'Travel', color: 'var(--chart-5)' }
} satisfies ChartConfig

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 1
})

const PremiumBreakdownChart = ({
  title = 'Premium by Policy Type',
  description = 'Share of annualized premium across your policies',
  data,
  icons,
  className
}: PremiumBreakdownChartProps) => {
  const total = data.reduce((sum, item) => sum + item.amount, 0)

  const chartData = data
    .slice()
    .sort((a, b) => b.amount - a.amount)
    .map(item => ({
      ...item,
      percentage: total === 0 ? 0 : Math.round((item.amount / total) * 100)
    }))

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className='flex flex-row items-center justify-center gap-6 max-sm:flex-col'>
        <ChartContainer config={chartConfig} className='mx-auto aspect-square min-h-45 w-45 shrink-0'>
          <PieChart>
            <ChartTooltip content={<ChartTooltipContent hideLabel />} />
            <Pie
              data={chartData}
              dataKey='amount'
              nameKey='policyType'
              innerRadius={58}
              outerRadius={80}
              strokeWidth={3}
              stroke='var(--card)'
            >
              {chartData.map(entry => (
                <Cell key={entry.policyType} fill={`var(--color-${entry.policyType})`} />
              ))}
              <Label
                content={({ viewBox }) => {
                  if (!viewBox || !('cx' in viewBox) || !('cy' in viewBox)) return null

                  return (
                    <text x={viewBox.cx} y={viewBox.cy} textAnchor='middle' dominantBaseline='middle'>
                      <tspan x={viewBox.cx} y={(viewBox.cy ?? 0) - 8} className='fill-foreground text-lg font-semibold'>
                        {currencyFormatter.format(total)}
                      </tspan>
                      <tspan x={viewBox.cx} y={(viewBox.cy ?? 0) + 12} className='fill-muted-foreground text-xs'>
                        per year
                      </tspan>
                    </text>
                  )
                }}
              />
            </Pie>
          </PieChart>
        </ChartContainer>

        <div className='w-fit space-y-3'>
          {chartData.map(item => (
            <div key={item.policyType} className='flex items-center gap-3'>
              <div
                className='flex size-7 shrink-0 items-center justify-center rounded-md'
                style={{ backgroundColor: chartConfig[item.policyType].color }}
              >
                <span className='text-primary-foreground [&>svg]:size-3.5'>{icons[item.policyType]}</span>
              </div>
              <span className='w-16 text-sm font-medium'>{item.label}</span>
              <span className='text-muted-foreground w-8 text-right text-xs'>{item.percentage}%</span>
              <span className='w-14 text-right text-sm font-medium'>{currencyFormatter.format(item.amount)}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

export default PremiumBreakdownChart
