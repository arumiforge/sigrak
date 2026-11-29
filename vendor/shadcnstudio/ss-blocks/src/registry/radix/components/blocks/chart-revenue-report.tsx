'use client'

import type { TooltipContentProps } from 'recharts'
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { type ChartConfig, ChartContainer, ChartTooltip } from '@/components/ui/chart'
import { CircularProgress } from '@/components/ui/circular-progress'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

const listItems = ['Export', 'Filter', 'Refresh']

const computeRevenueData = [
  { month: 'January', revenue: 3921 },
  { month: 'February', revenue: 5823 },
  { month: 'March', revenue: 7645 },
  { month: 'April', revenue: 7342 },
  { month: 'May', revenue: 9541 },
  { month: 'June', revenue: 10823 },
  { month: 'July', revenue: 12921 },
  { month: 'August', revenue: 13645 },
  { month: 'September', revenue: 14432 },
  { month: 'October', revenue: 15700 },
  { month: 'November', revenue: 17001 },
  { month: 'December', revenue: 19500 }
]

const SALES_GOAL = 20000

const valueFormatter = (value: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value)

type RevenuePayload = {
  dataKey: string
  value: number
  color?: string
}

const CustomTooltip = ({ payload, active, label }: TooltipContentProps) => {
  if (!active || !payload?.length) return null

  const categoryPayload = payload[0] as RevenuePayload

  if (!categoryPayload) return null

  const progressValue = Math.min((categoryPayload.value / SALES_GOAL) * 100, 100)

  return (
    <div className='bg-background border-border w-52 rounded-lg border shadow-md'>
      <div className='border-border flex items-center justify-between border-b px-3 py-2'>
        <p className='text-muted-foreground text-sm'>{label}</p>
        <div className='flex items-center gap-1'>
          <span className='text-foreground text-sm font-medium'>{progressValue.toFixed(1)}%</span>
          <CircularProgress
            value={progressValue}
            size={20}
            circleStrokeWidth={3}
            progressStrokeWidth={3}
            progressClassName='stroke-chart-2'
          />
        </div>
      </div>
      <div className='flex items-center gap-2 px-3 py-2'>
        <span className='bg-chart-2 size-2.5 shrink-0 rounded-sm' aria-hidden />
        <p className='flex w-full items-center justify-between'>
          <span className='text-foreground text-sm font-medium'>{valueFormatter(categoryPayload.value)}</span>
          <span className='text-muted-foreground text-sm'>Revenue</span>
        </p>
      </div>
    </div>
  )
}

const computeRevenueConfig = {
  revenue: {
    label: 'Revenue',
    color: 'var(--chart-2)'
  }
} satisfies ChartConfig

const RevenueReportCard = ({ className }: { className?: string }) => {
  return (
    <Card className={className}>
      <CardHeader className='flex justify-between border-b'>
        <div className='flex flex-col gap-1'>
          <span className='text-lg font-semibold'>Revenue Report</span>
          <span className='text-muted-foreground text-sm'>Monthly Revenue Data</span>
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
      <CardContent className='flex flex-1'>
        <ChartContainer config={computeRevenueConfig} className='max-h-85 min-h-60 w-full'>
          <BarChart accessibilityLayer data={computeRevenueData} margin={{ top: 20, left: -15 }}>
            <CartesianGrid vertical={false} strokeDasharray='4' stroke='var(--border)' />
            <XAxis
              dataKey='month'
              tickLine={false}
              tickMargin={10}
              minTickGap={20}
              axisLine={false}
              tickFormatter={value => value.slice(0, 3)}
              tick={{ fill: 'var(--muted-foreground)' }}
            />
            <YAxis
              domain={[0, 20000]}
              ticks={[0, 5000, 10000, 15000, 20000]}
              tickFormatter={value => `$${value / 1000}K`}
              tickLine={false}
              tickMargin={8}
              axisLine={false}
              tick={{ fill: 'var(--muted-foreground)' }}
            />
            <ChartTooltip defaultIndex={2} cursor={false} content={props => <CustomTooltip {...props} />} />
            <Bar dataKey='revenue' fill='var(--color-revenue)' radius={[4, 4, 0, 0]} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

export default RevenueReportCard
