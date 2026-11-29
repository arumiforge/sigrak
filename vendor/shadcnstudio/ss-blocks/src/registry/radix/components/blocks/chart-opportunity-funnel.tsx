'use client'

// Third-party Imports
import { Funnel, FunnelChart, LabelList } from 'recharts'

// Component Imports
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'

// Util Imports
import { cn } from '@/lib/utils'

// Types
export interface FunnelStage {
  key: string
  label: string
  value: number
  share: number
  fill: string
}

export interface OpportunityFunnelChartProps {
  title?: string
  description?: string
  metric: string
  data: FunnelStage[]
  className?: string
}

const funnelChartConfig = {
  value: {
    label: 'Opportunities'
  }
} satisfies ChartConfig

const OpportunityFunnelChart = ({
  title = 'Stage Funnel',
  description = 'Opportunities that have ever reached each stage',
  metric,
  data,
  className
}: OpportunityFunnelChartProps) => {
  const chartData = data.map(stage => ({ ...stage, caption: `${stage.label} · ${stage.share}%` }))

  return (
    <Card className={cn('gap-4', className)}>
      <CardHeader>
        <CardDescription>{title}</CardDescription>
        <CardTitle className='text-2xl leading-none font-semibold'>{metric}</CardTitle>
        <p className='text-muted-foreground text-xs'>{description}</p>
      </CardHeader>
      <CardContent>
        <ChartContainer config={funnelChartConfig} className='aspect-auto h-64 w-full'>
          <FunnelChart margin={{ top: 4, right: 4, bottom: 4, left: 4 }}>
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  nameKey='label'
                  formatter={(value, _name, item) => `${Number(value)} deals · ${item?.payload?.share ?? 0}%`}
                />
              }
            />
            <Funnel
              dataKey='value'
              data={chartData}
              nameKey='label'
              lastShapeType='rectangle'
              isAnimationActive={false}
              stroke='var(--card)'
            >
              <LabelList
                dataKey='caption'
                position='inside'
                stroke='none'
                className='pointer-events-none fill-white text-xs font-medium'
              />
            </Funnel>
          </FunnelChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

export default OpportunityFunnelChart
