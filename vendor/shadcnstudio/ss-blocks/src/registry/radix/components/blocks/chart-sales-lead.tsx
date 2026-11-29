'use client'

import { Area, AreaChart, CartesianGrid, XAxis } from 'recharts'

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

import { cn } from '@/lib/utils'

const listItems = ['Share', 'Update', 'Refresh']

const salesLeadsData = [
  { month: 'January', success: 222, fail: 0 },
  { month: 'February', success: 450, fail: 0 },
  { month: 'March', success: 350, fail: 0 },
  { month: 'April', success: 550, fail: 50 },
  { month: 'May', success: 450, fail: 0 },
  { month: 'June', success: 350, fail: 0 },
  { month: 'July', success: 450, fail: 0 },
  { month: 'August', success: 550, fail: 180 },
  { month: 'September', success: 650, fail: 200 },
  { month: 'October', success: 750, fail: 250 },
  { month: 'November', success: 680, fail: 210 },
  { month: 'December', success: 824, fail: 240 }
]

const salesLeadsConfig = {
  success: {
    label: 'Success',
    color: 'var(--chart-2)'
  },
  fail: {
    label: 'Fail',
    color: 'var(--chart-1)'
  }
} satisfies ChartConfig

const SalesLeadCard = ({ className }: { className?: string }) => {
  return (
    <Card className={cn('gap-4', className)}>
      <CardHeader className='flex justify-between border-b'>
        <div className='flex flex-col gap-1'>
          <span className='text-lg font-semibold'>Sales Lead</span>
          <span className='text-muted-foreground text-sm'>Sales leads performance chart</span>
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
      <CardContent className='flex flex-col gap-4'>
        <div className='grid gap-6 sm:grid-cols-3'>
          <div className='flex items-center gap-2'>
            <span className='bg-chart-2 h-14 w-1 rounded-sm' />
            <div className='flex flex-col'>
              <span className='text-xl font-medium'>6276</span>
              <span className='text-muted-foreground text-sm'>Successful Sales</span>
            </div>
          </div>
          <div className='flex items-center gap-2'>
            <span className='bg-chart-1 h-14 w-1 rounded-sm' />
            <div className='flex flex-col'>
              <span className='text-xl font-medium'>1080</span>
              <span className='text-muted-foreground text-sm'>Failed Sales</span>
            </div>
          </div>
          <div className='flex items-center gap-2'>
            <span className='bg-chart-3 h-14 w-1 rounded-sm' />
            <div className='flex flex-col'>
              <span className='text-xl font-medium'>7356</span>
              <span className='text-muted-foreground text-sm'>Total</span>
            </div>
          </div>
        </div>
        <ChartContainer config={salesLeadsConfig} className='aspect-auto h-81.25 w-full min-w-60'>
          <AreaChart
            margin={{
              left: 15,
              right: 15,
              top: 20,
              bottom: 5
            }}
            data={salesLeadsData}
          >
            <defs>
              <linearGradient id='fillSuccess' x1='0' y1='0' x2='0' y2='1'>
                <stop offset='5%' stopColor='var(--color-success)' stopOpacity={0.8} />
                <stop offset='95%' stopColor='var(--color-success)' stopOpacity={0.1} />
              </linearGradient>
              <linearGradient id='fillFail' x1='0' y1='0' x2='0' y2='1'>
                <stop offset='5%' stopColor='var(--color-fail)' stopOpacity={0.8} />
                <stop offset='95%' stopColor='var(--color-fail)' stopOpacity={0.1} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray='5 4' stroke='var(--border)' vertical={false} />
            <XAxis
              dataKey='month'
              tickLine={false}
              axisLine={false}
              minTickGap={20}
              tickFormatter={value => value.slice(0, 3)}
              tick={{ fill: 'var(--muted-foreground)' }}
            />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  className='w-45'
                  labelFormatter={label => label}
                  formatter={(value, name, item, index) => {
                    // Only render once for the first item
                    if (index !== 0) return null

                    return (
                      <>
                        {/* Success */}
                        <div className='flex w-full items-center gap-2'>
                          <div
                            className='size-2.5 shrink-0 rounded-xs'
                            style={{ backgroundColor: 'var(--color-success)' }}
                          />
                          <span className='flex-1'>{salesLeadsConfig.success.label}</span>
                          <span className='text-foreground font-mono font-medium tabular-nums'>
                            {item.payload.success}
                          </span>
                        </div>
                        {/* Fail */}
                        <div className='flex w-full items-center gap-2'>
                          <div
                            className='size-2.5 shrink-0 rounded-xs'
                            style={{ backgroundColor: 'var(--color-fail)' }}
                          />
                          <span className='flex-1'>{salesLeadsConfig.fail.label}</span>
                          <span className='text-foreground font-mono font-medium tabular-nums'>
                            {item.payload.fail}
                          </span>
                        </div>
                        {/* Total */}
                        <div className='text-foreground mt-1.5 flex w-full items-center border-t pt-1.5 text-xs font-medium'>
                          <span className='flex-1'>Total</span>
                          <span className='text-foreground font-mono font-medium tabular-nums'>
                            {item.payload.success + item.payload.fail}
                          </span>
                        </div>
                      </>
                    )
                  }}
                />
              }
            />
            <Area
              dataKey='fail'
              type='bump'
              fill='url(#fillFail)'
              stroke='var(--color-fail)'
              strokeWidth={2}
              stackId='a'
            />
            <Area
              dataKey='success'
              type='bump'
              fill='url(#fillSuccess)'
              stroke='var(--color-success)'
              strokeWidth={2}
              stackId='a'
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

export default SalesLeadCard
