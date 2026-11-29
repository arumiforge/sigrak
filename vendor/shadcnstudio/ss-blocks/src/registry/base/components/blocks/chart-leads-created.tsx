'use client'

import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

import { cn } from '@/lib/utils'

const leadsCreatedData = [
  { label: 'Jan', value: 6 },
  { label: 'Feb', value: 4 },
  { label: 'Mar', value: 7 },
  { label: 'Apr', value: 5 },
  { label: 'May', value: 8 },
  { label: 'Jun', value: 6 },
  { label: 'Jul', value: 9 },
  { label: 'Aug', value: 7 },
  { label: 'Sep', value: 11 },
  { label: 'Oct', value: 15 },
  { label: 'Nov', value: 12 },
  { label: 'Dec', value: 21 }
]

const leadsCreatedConfig = {
  value: {
    label: 'Created',
    color: 'var(--chart-1)'
  }
} satisfies ChartConfig

const rangeItems = [{ label: 'Last 12 months', value: 'last-12-months' }]

const ChartLeadsCreated = ({ className }: { className?: string }) => {
  return (
    <Card className={cn('gap-4', className)}>
      <CardHeader className='flex justify-between gap-4 max-sm:flex-col sm:items-center'>
        <div className='flex flex-col gap-1'>
          <CardDescription>Leads created</CardDescription>
          <CardTitle className='text-2xl leading-none font-semibold tabular-nums'>110</CardTitle>
          <p className='text-muted-foreground text-xs'>New opportunities by the month they arrived</p>
        </div>
        <Select items={rangeItems} defaultValue='last-12-months'>
          <SelectTrigger size='sm' className='w-full sm:w-40 [&>svg]:opacity-100'>
            <SelectValue placeholder='' />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {rangeItems.map(item => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent>
        <ChartContainer config={leadsCreatedConfig} className='aspect-auto h-60 w-full'>
          <AreaChart data={leadsCreatedData} accessibilityLayer margin={{ left: -10, right: 12, top: 8 }}>
            <CartesianGrid strokeDasharray='3 3' stroke='var(--border)' vertical={false} />
            <XAxis
              dataKey='label'
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={32}
              allowDecimals={false}
              tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
            />
            <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
            <defs>
              <linearGradient id='leadsCreatedFill' x1='0' y1='0' x2='0' y2='1'>
                <stop offset='5%' stopColor='var(--color-value)' stopOpacity={0.4} />
                <stop offset='95%' stopColor='var(--color-value)' stopOpacity={0.05} />
              </linearGradient>
            </defs>
            <Area
              dataKey='value'
              type='monotone'
              stroke='var(--color-value)'
              fill='url(#leadsCreatedFill)'
              strokeWidth={2}
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

export default ChartLeadsCreated
