'use client'

// Third-party Imports
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'

// Component Imports
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'

// Util Imports
import { cn } from '@/lib/utils'

export interface BudgetCategoryPoint {
  category: string
  limit: number
  spent: number
}

export interface BudgetVsActualChartProps {
  title?: string
  description?: string
  data: BudgetCategoryPoint[]
  className?: string
}

const chartConfig = {
  limit: { label: 'Budgeted', color: 'var(--chart-2)' },
  spent: { label: 'Spent', color: 'var(--chart-1)' }
} satisfies ChartConfig

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 1
})

const BudgetVsActualChart = ({
  title = 'Budgeted vs Actual',
  description = 'Per-category comparison for this month',
  data,
  className
}: BudgetVsActualChartProps) => {
  const chartData = data.slice().sort((a, b) => b.limit - a.limit)

  return (
    <Card className={cn('justify-between', className)}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className='h-full max-h-75 min-h-50 w-full'>
          <BarChart accessibilityLayer data={chartData} margin={{ top: 12, left: -2, right: 8, bottom: 2 }}>
            <CartesianGrid vertical={false} strokeDasharray='5' stroke='var(--border)' />
            {/* Angled so long category names ("Miscellaneous") never collide, however narrow the card gets */}
            <XAxis
              dataKey='category'
              tickLine={false}
              tickMargin={8}
              axisLine={false}
              interval={0}
              tick={{ fontSize: 11, fill: 'var(--foreground)' }}
              angle={-35}
              textAnchor='end'
              height={58}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={10}
              width={48}
              domain={[0, (dataMax: number) => Math.ceil(dataMax / 200) * 200]}
              tickCount={5}
              allowDecimals={false}
              tickFormatter={value => currencyFormatter.format(Number(value))}
              tick={{ fill: 'var(--foreground)' }}
            />
            <ChartTooltip cursor={false} content={<ChartTooltipContent className='w-36' />} />
            <Bar dataKey='limit' fill='var(--color-limit)' radius={4} />
            <Bar dataKey='spent' fill='var(--color-spent)' radius={4} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

export default BudgetVsActualChart
