'use client'

import type { TooltipContentProps } from 'recharts'
import { Bar, BarChart, CartesianGrid, RadialBar, RadialBarChart, XAxis, YAxis } from 'recharts'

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

type StoreDataPoint = {
  month: string
  orders: number
  fulfillment: number
  returns: number
  reviews: number
  repeatBuyers: number
}

const storeAnalyticsData: StoreDataPoint[] = [
  { month: 'January', orders: 1240, fulfillment: 94, returns: 6, reviews: 72, repeatBuyers: 41 },
  { month: 'February', orders: 980, fulfillment: 91, returns: 9, reviews: 68, repeatBuyers: 37 },
  { month: 'March', orders: 1420, fulfillment: 96, returns: 4, reviews: 80, repeatBuyers: 49 },
  { month: 'April', orders: 1185, fulfillment: 93, returns: 7, reviews: 75, repeatBuyers: 44 },
  { month: 'May', orders: 1560, fulfillment: 97, returns: 3, reviews: 85, repeatBuyers: 53 },
  { month: 'June', orders: 1340, fulfillment: 95, returns: 5, reviews: 78, repeatBuyers: 47 },
  { month: 'July', orders: 1680, fulfillment: 98, returns: 2, reviews: 88, repeatBuyers: 58 },
  { month: 'August', orders: 1450, fulfillment: 94, returns: 6, reviews: 76, repeatBuyers: 50 },
  { month: 'September', orders: 1290, fulfillment: 92, returns: 8, reviews: 70, repeatBuyers: 43 },
  { month: 'October', orders: 1720, fulfillment: 97, returns: 3, reviews: 90, repeatBuyers: 61 },
  { month: 'November', orders: 2100, fulfillment: 95, returns: 5, reviews: 92, repeatBuyers: 68 },
  { month: 'December', orders: 2450, fulfillment: 96, returns: 4, reviews: 95, repeatBuyers: 74 }
]

const storeAnalyticsConfig = {
  orders: {
    label: 'Orders',
    color: 'var(--chart-2)'
  }
} satisfies ChartConfig

type RadialMetric = {
  name: string
  value: number
  fill: string
  max: number
  unit: string
}

const RadialTooltip = ({ active, payload }: Partial<TooltipContentProps<number, string>>) => {
  if (!active || !payload?.length) return null

  const data = payload[0]?.payload as StoreDataPoint | undefined

  if (!data) return null

  const metrics: RadialMetric[] = [
    { name: 'Fulfillment', value: data.fulfillment, fill: 'var(--chart-2)', max: 100, unit: '%' },
    { name: 'Returns', value: data.returns, fill: 'var(--chart-1)', max: 100, unit: '%' },
    { name: 'Reviews', value: data.reviews, fill: 'var(--chart-3)', max: 100, unit: '%' },
    { name: 'Repeat Buyers', value: data.repeatBuyers, fill: 'var(--chart-4)', max: 100, unit: '%' }
  ]

  const radialData = metrics.map(m => ({
    name: m.name,
    value: Math.round((m.value / m.max) * 100),
    fill: m.fill
  }))

  return (
    <div className='bg-background border-border rounded-xl border p-2 shadow-lg max-sm:p-3' style={{ maxWidth: 300 }}>
      <p className='text-foreground mb-2 text-center text-sm font-semibold'>{data.month}</p>
      <div className='flex items-center gap-3 max-sm:flex-col'>
        <div style={{ width: 120, height: 120, flexShrink: 0 }}>
          <RadialBarChart
            width={120}
            height={120}
            cx={60}
            cy={60}
            innerRadius={16}
            outerRadius={58}
            barSize={7}
            data={radialData}
            startAngle={90}
            endAngle={-270}
          >
            <RadialBar
              dataKey='value'
              cornerRadius={6}
              background={{ fill: 'var(--muted)' }}
              isAnimationActive={false}
            />
          </RadialBarChart>
        </div>
        <div className='flex flex-col gap-1.5'>
          {metrics.map(m => (
            <div key={m.name} className='flex items-center gap-1.5'>
              <span className='inline-block size-2 shrink-0 rounded-full' style={{ backgroundColor: m.fill }} />
              <span className='text-muted-foreground text-xs'>{m.name}</span>
              <span className='text-foreground ml-auto pl-3 text-xs font-medium tabular-nums'>
                {m.value}
                {m.unit}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

const EcommerceAnalyticsCard = ({ className }: { className?: string }) => {
  return (
    <Card className={className}>
      <CardHeader className='flex justify-between border-b'>
        <div className='flex flex-col gap-1'>
          <span className='text-lg font-semibold'>Store Analytics</span>
          <span className='text-muted-foreground text-sm'>Monthly Orders Overview</span>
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
        <ChartContainer config={storeAnalyticsConfig} className='max-h-85 min-h-60 w-full'>
          <BarChart accessibilityLayer data={storeAnalyticsData} margin={{ top: 20, left: -10 }}>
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
              domain={[0, 3000]}
              ticks={[0, 750, 1500, 2250, 3000]}
              tickFormatter={value => `${value}`}
              tickLine={false}
              tickMargin={8}
              axisLine={false}
              tick={{ fill: 'var(--muted-foreground)' }}
            />
            <ChartTooltip defaultIndex={4} cursor={false} content={<RadialTooltip />} />
            <Bar dataKey='orders' fill='var(--color-orders)' radius={[4, 4, 0, 0]} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

export default EcommerceAnalyticsCard
