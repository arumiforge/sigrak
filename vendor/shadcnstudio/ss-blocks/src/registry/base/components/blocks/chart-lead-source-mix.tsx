'use client'

import { Label, Pie, PieChart } from 'recharts'

import { Card, CardContent, CardDescription, CardFooter, CardHeader } from '@/components/ui/card'
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'

import { cn } from '@/lib/utils'

const sourceMixData = [
  { source: 'inbound', label: 'Inbound', count: 42, percentage: 35, fill: 'var(--chart-1)' },
  { source: 'outbound', label: 'Outbound', count: 30, percentage: 25, fill: 'var(--chart-2)' },
  { source: 'referral', label: 'Referral', count: 20, percentage: 17, fill: 'var(--chart-3)' },
  { source: 'event', label: 'Event', count: 16, percentage: 13, fill: 'var(--chart-4)' },
  { source: 'partner', label: 'Partner', count: 12, percentage: 10, fill: 'var(--chart-5)' }
]

const totalOpportunities = sourceMixData.reduce((sum, item) => sum + item.count, 0)

const sourceMixConfig = {
  count: {
    label: 'Opportunities'
  },
  inbound: { label: 'Inbound', color: 'var(--chart-1)' },
  outbound: { label: 'Outbound', color: 'var(--chart-2)' },
  referral: { label: 'Referral', color: 'var(--chart-3)' },
  event: { label: 'Event', color: 'var(--chart-4)' },
  partner: { label: 'Partner', color: 'var(--chart-5)' }
} satisfies ChartConfig

const ChartLeadSourceMix = ({ className }: { className?: string }) => {
  return (
    <Card className={cn('gap-4', className)}>
      <CardHeader className='border-b'>
        <CardDescription>Lead source mix</CardDescription>
        <p className='text-muted-foreground text-xs'>Every opportunity by origin</p>
      </CardHeader>
      <CardContent className='flex items-center gap-6 max-sm:flex-col'>
        <ChartContainer config={sourceMixConfig} className='aspect-square h-40 shrink-0'>
          <PieChart margin={{ top: 0, bottom: 0, left: 0, right: 0 }}>
            <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel nameKey='label' />} />
            <Pie data={sourceMixData} dataKey='count' nameKey='label' innerRadius={48} outerRadius={68} strokeWidth={4}>
              <Label
                content={({ viewBox }) => {
                  if (viewBox && 'cx' in viewBox && 'cy' in viewBox) {
                    return (
                      <text x={viewBox.cx} y={viewBox.cy} textAnchor='middle' dominantBaseline='middle'>
                        <tspan x={viewBox.cx} y={viewBox.cy} className='fill-foreground text-2xl font-semibold'>
                          {totalOpportunities}
                        </tspan>
                        <tspan x={viewBox.cx} y={(viewBox.cy ?? 0) + 20} className='fill-muted-foreground text-xs'>
                          opportunities
                        </tspan>
                      </text>
                    )
                  }
                }}
              />
            </Pie>
          </PieChart>
        </ChartContainer>
        <div className='flex w-full flex-col gap-3'>
          {sourceMixData.map(item => (
            <div key={item.source} className='flex items-center justify-between gap-2 text-sm'>
              <div className='flex items-center gap-2'>
                <span className='size-2.5 shrink-0 rounded-full' style={{ backgroundColor: item.fill }} />
                <span>{item.label}</span>
              </div>
              <div className='text-muted-foreground flex items-center gap-2'>
                <span className='text-foreground w-6 text-right font-medium'>{item.count}</span>
                <span className='w-12 text-right'>({item.percentage}%)</span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
      <CardFooter className='flex flex-col items-stretch gap-2 border-t'>
        <span className='text-muted-foreground text-xs'>Distribution</span>
        <div className='flex h-2 w-full overflow-hidden rounded-full'>
          {sourceMixData.map(item => (
            <span
              key={item.source}
              className='h-full'
              style={{ width: `${item.percentage}%`, backgroundColor: item.fill }}
            />
          ))}
        </div>
      </CardFooter>
    </Card>
  )
}

export default ChartLeadSourceMix
