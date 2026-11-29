'use client'

import { Funnel, FunnelChart, LabelList } from 'recharts'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'

import { cn } from '@/lib/utils'

const stageFunnelData = [
  { stage: 'new', label: 'New', share: 100, fill: 'var(--chart-1)' },
  { stage: 'screening', label: 'Screening', share: 87, fill: 'var(--chart-2)' },
  { stage: 'meeting', label: 'Meeting', share: 72, fill: 'var(--chart-3)' },
  { stage: 'proposal', label: 'Proposal', share: 54, fill: 'var(--chart-4)' },
  { stage: 'customer', label: 'Customer', share: 38, fill: 'var(--chart-5)' }
].map(item => ({ ...item, caption: `${item.label} · ${item.share}%` }))

const stageFunnelConfig = {
  share: {
    label: 'Opportunities'
  }
} satisfies ChartConfig

const ChartStageFunnel = ({ className }: { className?: string }) => {
  return (
    <Card className={cn('gap-4', className)}>
      <CardHeader>
        <CardDescription>Stage funnel</CardDescription>
        <CardTitle className='text-2xl leading-none font-semibold'>120</CardTitle>
        <p className='text-muted-foreground text-xs'>Opportunities that have ever reached each stage</p>
      </CardHeader>
      <CardContent>
        <ChartContainer config={stageFunnelConfig} className='aspect-auto h-64 w-full'>
          <FunnelChart margin={{ top: 4, right: 4, bottom: 4, left: 4 }}>
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  nameKey='label'
                  formatter={(_value, _name, item) => `${item?.payload?.share ?? 0}%`}
                />
              }
            />
            <Funnel
              dataKey='share'
              data={stageFunnelData}
              nameKey='label'
              lastShapeType='rectangle'
              isAnimationActive={false}
              stroke='var(--card)'
            >
              <LabelList dataKey='caption' position='inside' stroke='none' className='fill-white text-xs font-medium' />
            </Funnel>
          </FunnelChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

export default ChartStageFunnel
