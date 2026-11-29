'use client'

import { Bar, BarChart, CartesianGrid, XAxis } from 'recharts'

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

const listItems = ['Share', 'Refresh']

const ticketsChartData = [
  { month: 'January', resolved: 980, pending: 540, escalated: 120 },
  { month: 'February', resolved: 1540, pending: 820, escalated: 200 },
  { month: 'March', resolved: 1200, pending: 710, escalated: 175 },
  { month: 'April', resolved: 2100, pending: 960, escalated: 230 },
  { month: 'May', resolved: 870, pending: 490, escalated: 95 },
  { month: 'June', resolved: 650, pending: 380, escalated: 80 },
  { month: 'July', resolved: 1750, pending: 830, escalated: 145 },
  { month: 'August', resolved: 1300, pending: 620, escalated: 110 },
  { month: 'September', resolved: 920, pending: 510, escalated: 130 },
  { month: 'October', resolved: 1080, pending: 590, escalated: 105 }
]

const ticketsChartConfig = {
  resolved: {
    label: 'Resolved',
    color: 'var(--chart-2)'
  },
  pending: {
    label: 'Pending',
    color: 'var(--chart-4)'
  },
  escalated: {
    label: 'Escalated',
    color: 'var(--chart-1)'
  }
} satisfies ChartConfig

const TargetCompletionsCard = ({ className }: { className?: string }) => {
  return (
    <Card className={className}>
      <CardHeader className='flex justify-between border-b'>
        <div className='flex flex-col gap-1'>
          <span className='text-lg font-semibold'>Support Tickets</span>
          <span className='text-muted-foreground text-sm'>Monthly Ticket Resolution</span>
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
        <ChartContainer config={ticketsChartConfig} className='min-h-40 w-full flex-1'>
          <BarChart
            accessibilityLayer
            data={ticketsChartData}
            margin={{
              top: 7,
              left: -4,
              right: -4
            }}
          >
            <XAxis
              dataKey='month'
              tickLine={false}
              tickMargin={5.5}
              axisLine={false}
              tickFormatter={value => value.slice(0, 3)}
              tick={{ fill: 'var(--muted-foreground)' }}
            />
            <CartesianGrid strokeDasharray='4' stroke='var(--border)' vertical={false} />
            <ChartTooltip
              cursor={false}
              defaultIndex={4}
              content={
                <ChartTooltipContent
                  className='w-50 gap-0 overflow-hidden p-0'
                  hideIndicator
                  formatter={(value, name, item, index) => {
                    if (index !== 0) return null

                    const total = item.payload.resolved + item.payload.pending + item.payload.escalated

                    const rows: { key: keyof typeof ticketsChartConfig; color: string }[] = [
                      { key: 'resolved', color: 'var(--color-resolved)' },
                      { key: 'pending', color: 'var(--color-pending)' },
                      { key: 'escalated', color: 'var(--color-escalated)' }
                    ]

                    return (
                      <div className='w-full border-b'>
                        {rows.map(({ key, color }) => {
                          const val = item.payload[key] as number
                          const pct = total > 0 ? ((val / total) * 100).toFixed(1) : '0.0'

                          return (
                            <div key={key} className='flex items-stretch border-b last:border-b-0'>
                              <div className='w-1 shrink-0 self-stretch' style={{ backgroundColor: color }} />
                              <div className='flex flex-1 items-center justify-between px-3 py-2'>
                                <span className='text-muted-foreground text-xs'>{ticketsChartConfig[key].label}</span>
                                <span className='text-foreground text-sm font-semibold'>
                                  {val} <span className='text-muted-foreground text-xs font-normal'>({pct}%)</span>
                                </span>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )
                  }}
                  labelFormatter={label => label}
                  labelClassName='border-b px-3 py-2 font-semibold text-sm'
                />
              }
            />
            <Bar dataKey='resolved' stackId='a' fill='var(--color-resolved)' />
            <Bar dataKey='pending' stackId='a' fill='var(--color-pending)' />
            <Bar dataKey='escalated' stackId='a' fill='var(--color-escalated)' />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

export default TargetCompletionsCard
