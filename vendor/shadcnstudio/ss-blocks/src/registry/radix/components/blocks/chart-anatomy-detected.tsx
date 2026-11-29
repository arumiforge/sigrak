'use client'

import { Bar, BarChart, CartesianGrid, type TooltipContentProps } from 'recharts'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { type ChartConfig, ChartContainer, ChartTooltip } from '@/components/ui/chart'

import { cn } from '@/lib/utils'

type Props = {
  title: string
  subTitle: string
  chartData: {
    views: number
    fill: string
  }[]
  productReach: number
  predictedValue: number
  className?: string
}

const userViewsChartConfig = {
  views: {
    label: 'new user viewed'
  }
} satisfies ChartConfig

const CustomTooltip = ({ active, payload }: Partial<TooltipContentProps<number, string>>) => {
  if (active && payload && payload.length) {
    return (
      <div className='bg-primary text-primary-foreground mx-2 space-y-1 rounded-md px-3 py-1.5 shadow-lg'>
        <div className='text-xs'>{payload[0].value?.toLocaleString()}</div>
        <div className='text-xs opacity-70'>new user viewed</div>
      </div>
    )
  }

  return null
}

const AnatomyDetectedCard = ({ title, subTitle, chartData, productReach, predictedValue, className }: Props) => {
  return (
    <Card className={cn('gap-8', className)}>
      <CardHeader className='flex justify-between gap-2'>
        <div className='flex flex-col gap-1'>
          <span className='text-2xl font-semibold'>{title}</span>
          <span className='text-muted-foreground text-sm'>{subTitle}</span>
        </div>
        <Avatar className='size-12 rounded-md after:border-0'>
          <AvatarFallback className='bg-primary/10 text-primary shrink-0 rounded-md'>
            <IconPlaceholder
              lucide='AlertTriangleIcon'
              tabler='IconAlertTriangle'
              hugeicons='Alert02Icon'
              phosphor='WarningIcon'
              remixicon='RiAlertLine'
            />
          </AvatarFallback>
        </Avatar>
      </CardHeader>
      <CardContent className='flex flex-1 flex-col gap-8'>
        <ChartContainer config={userViewsChartConfig} className='min-h-36 w-full flex-1'>
          <BarChart
            accessibilityLayer
            data={chartData}
            barSize={22.5}
            margin={{
              top: 7,
              left: -4,
              right: -4
            }}
          >
            <CartesianGrid strokeDasharray='4' stroke='var(--border)' vertical={false} />
            <ChartTooltip cursor={false} content={<CustomTooltip />} />
            <Bar dataKey='views' radius={2} />
          </BarChart>
        </ChartContainer>
        <div className='flex items-center justify-between gap-2'>
          <div className='flex flex-col gap-1'>
            <span className='text-4xl font-semibold'>{productReach}%</span>
            <span className='text-muted-foreground text-sm'>Prediction {predictedValue}%</span>
          </div>
          <Button variant='outline' size='sm' className='rounded-full'>
            See details
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

export default AnatomyDetectedCard
