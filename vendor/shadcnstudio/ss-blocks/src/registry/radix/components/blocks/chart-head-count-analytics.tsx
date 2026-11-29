'use client'

import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, XAxis, YAxis } from 'recharts'
import type { TooltipContentProps } from 'recharts'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { type ChartConfig, ChartContainer, ChartTooltip } from '@/components/ui/chart'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

const listItems = ['Export', 'Filter', 'Refresh']

type HeadcountDataPoint = {
  month: string
  hires: number
  engineering: number
  design: number
  sales: number
  operations: number
}

const headcountData: HeadcountDataPoint[] = [
  { month: 'January', hires: 12, engineering: 42, design: 15, sales: 28, operations: 15 },
  { month: 'February', hires: 8, engineering: 38, design: 18, sales: 30, operations: 14 },
  { month: 'March', hires: 15, engineering: 45, design: 12, sales: 25, operations: 18 },
  { month: 'April', hires: 10, engineering: 35, design: 20, sales: 32, operations: 13 },
  { month: 'May', hires: 18, engineering: 50, design: 14, sales: 22, operations: 14 },
  { month: 'June', hires: 14, engineering: 40, design: 16, sales: 27, operations: 17 },
  { month: 'July', hires: 22, engineering: 48, design: 13, sales: 24, operations: 15 },
  { month: 'August', hires: 17, engineering: 44, design: 17, sales: 26, operations: 13 },
  { month: 'September', hires: 11, engineering: 36, design: 19, sales: 31, operations: 14 },
  { month: 'October', hires: 20, engineering: 46, design: 11, sales: 29, operations: 14 },
  { month: 'November', hires: 25, engineering: 52, design: 15, sales: 20, operations: 13 },
  { month: 'December', hires: 30, engineering: 55, design: 12, sales: 18, operations: 15 }
]

const headcountConfig = {
  hires: {
    label: 'New Hires',
    color: 'var(--chart-2)'
  }
} satisfies ChartConfig

const PieTooltip = ({ active, payload }: Partial<TooltipContentProps<number, string>>) => {
  if (!active || !payload?.length) return null

  const data = payload[0]?.payload as HeadcountDataPoint | undefined

  if (!data) return null

  const pieData = [
    { name: 'Engineering', value: data.engineering, fill: 'var(--chart-1)' },
    { name: 'Design', value: data.design, fill: 'var(--chart-3)' },
    { name: 'Sales', value: data.sales, fill: 'var(--chart-4)' },
    { name: 'Operations', value: data.operations, fill: 'var(--chart-5)' }
  ]

  const total = pieData.reduce((sum, d) => sum + d.value, 0)

  return (
    <div className='bg-background border-border w-fit rounded-xl border p-3 shadow-lg sm:min-w-45'>
      <div className='mb-2 flex items-center justify-between gap-4'>
        <p className='text-muted-foreground text-sm'>{data.month.slice(0, 3)} 26</p>
        <p className='text-foreground text-sm font-semibold'>+{data.hires} hires</p>
      </div>
      <div className='mx-auto size-30 max-sm:hidden'>
        <PieChart width={120} height={120}>
          <Pie
            data={pieData}
            dataKey='value'
            nameKey='name'
            startAngle={100}
            endAngle={-260}
            cx={55}
            cy={55}
            outerRadius={52}
          >
            {pieData.map((entry, index) => (
              <Cell key={index} fill={entry.fill} />
            ))}
          </Pie>
        </PieChart>
      </div>
      <div className='mt-2 flex flex-col gap-1.5'>
        {pieData.map(m => (
          <div key={m.name} className='flex items-center gap-1.5'>
            <span
              className='inline-block h-2 w-2 shrink-0 rounded-full max-sm:hidden'
              style={{ backgroundColor: m.fill }}
            />
            <span className='text-muted-foreground text-xs'>{m.name}</span>
            <span className='text-foreground ml-auto pl-3 text-xs font-medium tabular-nums'>
              {total > 0 ? ((m.value / total) * 100).toFixed(1) : 0}%
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

const HeadcountAnalyticsCard = ({ className }: { className?: string }) => {
  return (
    <Card className={className}>
      <CardHeader className='flex justify-between border-b'>
        <div className='flex flex-col gap-1'>
          <span className='text-lg font-semibold'>HR Headcount</span>
          <span className='text-muted-foreground text-sm'>Monthly new hires by department</span>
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
        <ChartContainer config={headcountConfig} className='max-h-85 min-h-60 w-full'>
          <BarChart
            accessibilityLayer
            data={headcountData}
            margin={{
              top: 20,
              left: -30
            }}
          >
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
              domain={[0, 40]}
              ticks={[0, 10, 20, 30, 40]}
              tickFormatter={value => `${value}`}
              tick={{ fill: 'var(--muted-foreground)' }}
              tickLine={false}
              tickMargin={8}
              axisLine={false}
            />
            <ChartTooltip defaultIndex={4} cursor={false} content={<PieTooltip />} />
            <Bar dataKey='hires' fill='var(--color-hires)' radius={[4, 4, 0, 0]} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

export default HeadcountAnalyticsCard
