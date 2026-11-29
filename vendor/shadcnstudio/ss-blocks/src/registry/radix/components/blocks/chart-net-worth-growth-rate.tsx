'use client'

// Third-party Imports
import { Bar, BarChart, CartesianGrid, Cell, ReferenceLine, XAxis, YAxis } from 'recharts'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

// Util Imports
import { cn } from '@/lib/utils'

// Types
const listItems = ['Share', 'Update', 'Refresh']

export interface GrowthRatePoint {
  month: string
  changePercentage: number
}

export interface NetWorthGrowthRateChartProps {
  title?: string
  description?: string
  data: GrowthRatePoint[]
  className?: string
}

const growthRateConfig = {
  changePercentage: {
    label: 'Change'
  }
} satisfies ChartConfig

const NetWorthGrowthRateChart = ({
  title = 'Net Worth Growth Rate',
  description = 'Month-over-month change, last 12 months',
  data,
  className
}: NetWorthGrowthRateChartProps) => {
  return (
    <Card className={cn('gap-4', className)}>
      <CardHeader className='flex justify-between border-b'>
        <div className='flex flex-col gap-1'>
          <span className='text-lg font-semibold'>{title}</span>
          <span className='text-muted-foreground text-sm'>{description}</span>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant='ghost' size='icon' className='text-muted-foreground size-6 rounded-full'>
              <IconPlaceholder
                lucide='EllipsisVerticalIcon'
                tabler='IconDotsVertical'
                hugeicons='EllipsisVertical'
                phosphor='DotsThreeVerticalIcon'
                remixicon='RiMore2Line'
              />
              <span className='sr-only'>Menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end'>
            <DropdownMenuGroup>
              {listItems.map((item, index) => (
                <DropdownMenuItem key={index}>{item}</DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>
      <CardContent>
        <ChartContainer config={growthRateConfig} className='h-65 w-full'>
          <BarChart accessibilityLayer data={data} barSize={40} margin={{ left: -20 }}>
            <CartesianGrid vertical={false} strokeDasharray='4' stroke='var(--border)' />
            <XAxis
              dataKey='month'
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              tick={{ fill: 'var(--muted-foreground)' }}
            />
            <YAxis
              tickFormatter={value => `${value}%`}
              tickLine={false}
              tickMargin={8}
              axisLine={false}
              tick={{ fill: 'var(--muted-foreground)' }}
            />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  hideLabel
                  formatter={value => [`${(value as number) >= 0 ? '+' : ''}${value}%`, ' Change']}
                />
              }
            />
            <ReferenceLine y={0} stroke='var(--border)' />
            <Bar dataKey='changePercentage' radius={4}>
              {data.map((entry, index) => (
                <Cell key={index} fill={entry.changePercentage >= 0 ? 'var(--chart-1)' : 'var(--chart-2)'} />
              ))}
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

export default NetWorthGrowthRateChart
