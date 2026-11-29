'use client'

// Third-party Imports
import { PolarAngleAxis, PolarGrid, Radar, RadarChart } from 'recharts'

// Component Imports
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'

export interface DistributionRadarPoint {
  label: string
  investedAmount: number
  percentage: number
}

export interface DistributionRadarChartProps {
  title?: string
  description?: string
  data: DistributionRadarPoint[]
  className?: string
}

const currencyFormatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

const slugify = (label: string) => label.toLowerCase().replace(/[^a-z0-9]+/g, '-')

const chartConfig = {
  percentage: { label: 'Allocation', color: 'var(--chart-1)' }
} satisfies ChartConfig

const DistributionRadarChart = ({
  title = 'Portfolio Distribution',
  description = 'Allocation share by asset class',
  data,
  className
}: DistributionRadarChartProps) => {
  const chartData = data.map(item => ({
    key: slugify(item.label),
    label: item.label,
    percentage: item.percentage,
    investedAmount: item.investedAmount
  }))

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className='text-lg font-semibold'>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className='flex flex-1 items-center justify-center'>
        <ChartContainer config={chartConfig} className='mx-auto aspect-11/9 h-70 max-lg:h-80'>
          <RadarChart data={chartData} margin={{ left: 24, right: 24, top: 8, bottom: 8 }} outerRadius='70%'>
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  hideLabel
                  formatter={(value, _name, item) => (
                    <div className='flex w-full flex-col gap-1'>
                      <div className='flex w-full items-center justify-between gap-4'>
                        <span className='text-muted-foreground'>Allocation</span>
                        <span className='text-foreground font-mono font-medium tabular-nums'>
                          {Number(value).toFixed(1)}%
                        </span>
                      </div>
                      <div className='flex w-full items-center justify-between gap-4'>
                        <span className='text-muted-foreground'>Invested</span>
                        <span className='text-foreground font-mono font-medium tabular-nums'>
                          {currencyFormatter.format(Number(item.payload?.investedAmount ?? 0))}
                        </span>
                      </div>
                    </div>
                  )}
                />
              }
            />
            <PolarAngleAxis dataKey='label' tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} />
            <PolarGrid stroke='var(--border)' />
            <Radar dataKey='percentage' fill='var(--color-percentage)' fillOpacity={0.6} />
          </RadarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

export default DistributionRadarChart
