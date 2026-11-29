'use client'

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'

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

const conversionBySourceData = [
  { source: 'Inbound', won: 12, lost: 8 },
  { source: 'Outbound', won: 7, lost: 10 },
  { source: 'Referral', won: 14, lost: 4 },
  { source: 'Event', won: 6, lost: 9 },
  { source: 'Partner', won: 5, lost: 6 }
]

const conversionBySourceConfig = {
  won: { label: 'Won', color: 'var(--chart-1)' },
  lost: { label: 'Lost', color: 'var(--chart-5)' }
} satisfies ChartConfig

const ChartConversionBySource = ({ className }: { className?: string }) => {
  return (
    <Card className={cn('gap-4', className)}>
      <CardHeader>
        <CardDescription>Conversion by source</CardDescription>
        <CardTitle className='text-2xl leading-none font-semibold'>67%</CardTitle>
        <p className='text-muted-foreground text-xs'>Decided opportunities only - open deals count neither way</p>
      </CardHeader>
      <CardContent>
        <ChartContainer config={conversionBySourceConfig} className='aspect-auto h-64 w-full'>
          <BarChart
            data={conversionBySourceData}
            layout='vertical'
            accessibilityLayer
            barCategoryGap='25%'
            margin={{ left: 4, right: 12 }}
          >
            <CartesianGrid strokeDasharray='3 3' stroke='var(--border)' horizontal={false} />
            <XAxis
              type='number'
              tickLine={false}
              axisLine={false}
              allowDecimals={false}
              tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
            />
            <YAxis
              type='category'
              dataKey='source'
              tickLine={false}
              axisLine={false}
              width={64}
              tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
            />
            <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
            <Bar dataKey='won' stackId='outcome' radius={[4, 0, 0, 4]} fill='var(--color-won)' />
            <Bar dataKey='lost' stackId='outcome' radius={[0, 4, 4, 0]} fill='var(--color-lost)' />
            <ChartLegend content={<ChartLegendContent />} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

export default ChartConversionBySource
