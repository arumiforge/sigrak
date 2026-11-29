'use client'

import { CartesianGrid, Line, LineChart, ReferenceLine, XAxis, YAxis } from 'recharts'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartTooltip,
  ChartTooltipContent
} from '@/components/ui/chart'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Separator } from '@/components/ui/separator'

import { cn } from '@/lib/utils'

const listItems = ['Share', 'Update', 'Refresh']

// Usage chart data
const usageChartData = [
  { date: 'Jan', previous: 5000, active: 3000 },
  { date: 'Feb', previous: 8000, active: 5500 },
  { date: 'Mar', previous: 12000, active: 8000 },
  { date: 'Apr', previous: 18000, active: 12000 },
  { date: 'May', previous: 28000, active: 22000 },
  { date: 'Jun', previous: 32000, active: 32000 },
  { date: 'Jul', previous: 35000, active: 38000 },
  { date: 'Aug', previous: 42000, active: 48000 },
  { date: 'Sep', previous: 52000, active: 55000 },
  { date: 'Oct', previous: 68000, active: 62000 },
  { date: 'Nov', previous: 85000, active: 72000 },
  { date: 'Dec', previous: 95000, active: null }
]

const usageChartConfig = {
  previous: {
    label: 'Previous Period',
    color: 'var(--chart-2)'
  },
  active: {
    label: 'Active Period',
    color: 'var(--chart-1)'
  }
} satisfies ChartConfig

const USAGE_LIMIT = 98000

const UsageLimit = ({ className }: { className?: string }) => {
  return (
    <Card className={cn(className)}>
      <CardHeader className='flex justify-between'>
        <div className='flex flex-col gap-1'>
          <span className='text-lg font-semibold'>Usage Limit</span>
          <span className='text-muted-foreground text-sm'>Monthly usage comparison</span>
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
      <CardContent className='space-y-6'>
        <ChartContainer config={usageChartConfig} className='h-full max-h-110 min-h-88 w-full'>
          <LineChart
            data={usageChartData}
            margin={{
              left: 7,
              right: 12,
              top: 24
            }}
          >
            <CartesianGrid strokeDasharray='3 3' stroke='var(--border)' vertical={false} />
            <XAxis
              dataKey='date'
              tickLine={false}
              tickMargin={8}
              axisLine={false}
              tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
            />
            <YAxis
              domain={[0, 120000]}
              type='number'
              ticks={[0, 30000, 60000, 90000, 120000]}
              tickFormatter={value => `$${value / 1000},000`}
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
              tickMargin={8}
            />
            <ReferenceLine
              y={USAGE_LIMIT}
              stroke='var(--destructive)'
              strokeDasharray='5 5'
              strokeWidth={2}
              label={{
                value: `Usage limit: $${USAGE_LIMIT.toLocaleString()}`,
                position: 'top',
                fill: 'var(--destructive)',
                fontSize: 12,
                offset: 10
              }}
            />
            <ChartTooltip cursor={false} content={<ChartTooltipContent className='w-45' hideLabel />} />
            <Line
              dataKey='previous'
              type='monotone'
              stroke='var(--color-previous)'
              strokeWidth={2}
              dot={false}
              connectNulls
            />
            <Line
              dataKey='active'
              type='monotone'
              stroke='var(--color-active)'
              strokeWidth={2}
              dot={false}
              connectNulls={false}
            />
            <ChartLegend
              content={() => (
                <div className='mt-6 border-t pt-6'>
                  <div className='bg-muted/30 flex items-center justify-center gap-x-6 gap-y-1 rounded-lg border px-6 py-3 shadow-sm max-sm:flex-col'>
                    {Object.entries(usageChartConfig).map(([key, config], index) => (
                      <div key={key} className='flex items-center gap-2'>
                        {index > 0 && <Separator orientation='vertical' className='mr-4 h-6! max-sm:hidden' />}
                        <div className='h-1 w-5 rounded-full' style={{ backgroundColor: config.color }} />
                        <span className='text-sm font-medium'>{config.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            />
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

export default UsageLimit
