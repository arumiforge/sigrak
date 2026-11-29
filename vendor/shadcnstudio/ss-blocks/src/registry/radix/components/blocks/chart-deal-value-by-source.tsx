'use client'

// Third-party Imports
import { CartesianGrid, Scatter, ScatterChart, XAxis, YAxis, ZAxis } from 'recharts'

// Component Imports
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent
} from '@/components/ui/chart'

// Util Imports
import { cn } from '@/lib/utils'

// Types
export interface SourceValuePoint {
  key: string
  label: string
  value: number
  days: number
  count: number
  color: string
}

export interface DealValueBySourceChartProps {
  title?: string
  description?: string
  metric: string
  data: SourceValuePoint[]
  className?: string
}

const formatCompactCurrency = (value: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    notation: 'compact',
    maximumFractionDigits: 1
  }).format(value)

const DealValueBySourceChart = ({
  title = 'Value and Speed by Source',
  description = 'Average deal size against days to convert — bubble size is deal count',
  metric,
  data,
  className
}: DealValueBySourceChartProps) => {
  const chartConfig = Object.fromEntries(
    data.map(item => [item.key, { label: item.label, color: item.color }])
  ) satisfies ChartConfig

  return (
    <Card className={cn('gap-4', className)}>
      <CardHeader className='border-b'>
        <CardDescription>{title}</CardDescription>
        <CardTitle className='text-2xl leading-none font-semibold'>{metric}</CardTitle>
        <p className='text-muted-foreground text-xs'>{description}</p>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className='aspect-auto h-72 w-full'>
          <ScatterChart margin={{ left: 2, right: 12, top: 8, bottom: 4 }}>
            <CartesianGrid strokeDasharray='3 3' stroke='var(--border)' />
            <XAxis
              type='number'
              dataKey='value'
              name='Avg deal size'
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
              tickFormatter={value => formatCompactCurrency(Number(value))}
            />
            <YAxis
              type='number'
              dataKey='days'
              name='Days to convert'
              tickLine={false}
              axisLine={false}
              width={28}
              tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
              tickFormatter={value => `${value}d`}
            />
            <ZAxis type='number' dataKey='count' name='Opportunities' range={[80, 480]} />
            <ChartTooltip
              cursor={{ strokeDasharray: '3 3' }}
              content={
                <ChartTooltipContent
                  labelFormatter={(_, payload) => payload?.[0]?.payload?.label ?? ''}
                  formatter={(value, name) =>
                    name === 'Avg deal size'
                      ? `${name}: ${formatCompactCurrency(Number(value))}`
                      : `${name}: ${value}${name === 'Days to convert' ? ' days' : ''}`
                  }
                />
              }
            />
            {data.map(item => (
              <Scatter key={item.key} name={item.label} data={[item]} fill={item.color} fillOpacity={0.75} />
            ))}
            <ChartLegend content={<ChartLegendContent />} />
          </ScatterChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

export default DealValueBySourceChart
