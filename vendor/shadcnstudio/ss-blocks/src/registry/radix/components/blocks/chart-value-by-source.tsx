'use client'

import { CartesianGrid, Scatter, ScatterChart, XAxis, YAxis, ZAxis } from 'recharts'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent
} from '@/components/ui/chart'

import { cn } from '@/lib/utils'

const formatCompactCurrency = (value: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    notation: 'compact',
    maximumFractionDigits: 1
  }).format(value)

const valueBySourceData = [
  { source: 'inbound', label: 'Inbound', value: 42000, days: 34, count: 46, fill: 'var(--chart-1)' },
  { source: 'outbound', label: 'Outbound', value: 58000, days: 62, count: 38, fill: 'var(--chart-2)' },
  { source: 'referral', label: 'Referral', value: 96000, days: 41, count: 24, fill: 'var(--chart-3)' },
  { source: 'event', label: 'Event', value: 71000, days: 55, count: 20, fill: 'var(--chart-4)' },
  { source: 'partner', label: 'Partner', value: 118000, days: 70, count: 12, fill: 'var(--chart-5)' }
]

const valueBySourceConfig = Object.fromEntries(
  valueBySourceData.map(item => [item.source, { label: item.label, color: item.fill }])
) satisfies ChartConfig

const ChartValueBySource = ({ className }: { className?: string }) => {
  return (
    <Card className={cn('gap-4', className)}>
      <CardHeader className='border-b'>
        <CardDescription>Value and speed by source</CardDescription>
        <CardTitle className='text-2xl leading-none font-semibold'>{formatCompactCurrency(77000)}</CardTitle>
        <p className='text-muted-foreground text-xs'>Average deal size against days to convert</p>
      </CardHeader>
      <CardContent>
        <ChartContainer config={valueBySourceConfig} className='aspect-auto h-58 w-full'>
          <ScatterChart margin={{ left: 4, right: 12, top: 8, bottom: 4 }}>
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
              width={40}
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
            {valueBySourceData.map(item => (
              <Scatter key={item.source} name={item.label} data={[item]} fill={item.fill} fillOpacity={0.75} />
            ))}
            <ChartLegend content={<ChartLegendContent />} />
          </ScatterChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

export default ChartValueBySource
