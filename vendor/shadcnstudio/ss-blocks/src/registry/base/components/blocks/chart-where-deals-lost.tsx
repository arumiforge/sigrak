'use client'

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'

import { cn } from '@/lib/utils'

const formatCompactCurrency = (value: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    notation: 'compact',
    maximumFractionDigits: 1
  }).format(value)

const whereDealsLostData = [
  { stage: 'New', value: 9800, count: 5 },
  { stage: 'Screening', value: 22400, count: 7 },
  { stage: 'Meeting', value: 41200, count: 9 },
  { stage: 'Proposal', value: 58600, count: 6 }
]

const totalLostValue = whereDealsLostData.reduce((sum, item) => sum + item.value, 0)
const totalLostCount = whereDealsLostData.reduce((sum, item) => sum + item.count, 0)

const whereDealsLostConfig = {
  value: { label: 'Lost value', color: 'var(--chart-5)' }
} satisfies ChartConfig

const ChartWhereDealsLost = ({ className }: { className?: string }) => {
  return (
    <Card className={cn('gap-4', className)}>
      <CardHeader className='border-b'>
        <CardDescription>Where deals are lost</CardDescription>
        <CardTitle className='text-2xl leading-none font-semibold'>{formatCompactCurrency(totalLostValue)}</CardTitle>
        <p className='text-muted-foreground text-xs'>{totalLostCount} lost deals, by the stage they reached</p>
      </CardHeader>
      <CardContent className='h-full'>
        <ChartContainer config={whereDealsLostConfig} className='my-4 aspect-auto h-64 w-full'>
          <BarChart
            data={whereDealsLostData}
            layout='vertical'
            accessibilityLayer
            barCategoryGap='28%'
            margin={{ left: -4, right: 16, top: 4, bottom: 4 }}
          >
            <CartesianGrid strokeDasharray='3 3' stroke='var(--border)' horizontal={false} />
            <XAxis
              type='number'
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
              tickFormatter={value => formatCompactCurrency(Number(value))}
            />
            <YAxis
              type='category'
              dataKey='stage'
              tickLine={false}
              axisLine={false}
              width={72}
              tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
            />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  formatter={(value, _name, item) =>
                    `${formatCompactCurrency(Number(value))} · ${item?.payload?.count ?? 0} deals`
                  }
                />
              }
            />
            <Bar dataKey='value' radius={6} fill='var(--color-value)' maxBarSize={26} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

export default ChartWhereDealsLost
