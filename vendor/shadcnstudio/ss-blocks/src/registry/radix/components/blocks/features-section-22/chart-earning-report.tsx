'use client'

import type { ReactNode } from 'react'

import { Bar, BarChart, XAxis } from 'recharts'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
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

type Props = {
  title: string
  subTitle: string
  statData: {
    icon: ReactNode
    title: string
    department: string
    value: string
    trend: string
    percentage: number
    iconClassName?: string
  }[]
  chartData: {
    day: string
    earning: number
    fill: string
  }[]
  className?: string
}

const earningReportChartConfig = {
  earning: {
    label: 'Earning'
  }
} satisfies ChartConfig

const EarningReportCard = ({ title, subTitle, statData, chartData, className }: Props) => {
  return (
    <Card className={cn('rounded-xl py-6 shadow-none', className)}>
      <CardHeader className='flex justify-between px-6'>
        <div className='flex flex-col gap-1'>
          <span className='text-lg font-semibold'>{title}</span>
          <span className='text-muted-foreground text-sm'>{subTitle}</span>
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
      <CardContent className='flex flex-1 flex-col justify-between gap-6 px-6 text-base'>
        <div className='flex flex-col gap-6'>
          {statData.map((earning, index) => (
            <div key={index} className='flex items-center justify-between gap-2'>
              <div className='flex items-center justify-between gap-2'>
                <Avatar size='lg' className='rounded-sm after:border-0'>
                  <AvatarFallback
                    className={cn('bg-primary/10 text-primary shrink-0 rounded-sm *:size-5', earning.iconClassName)}
                  >
                    {earning.icon}
                  </AvatarFallback>
                </Avatar>
                <div className='flex flex-col gap-0.5'>
                  <span className='font-medium'>{earning.title}</span>
                  <span className='text-muted-foreground text-sm'>{earning.department}</span>
                </div>
              </div>
              <div className='flex items-center justify-between gap-2'>
                <span className='text-muted-foreground'>{earning.value}</span>
                <div className='flex items-center gap-1'>
                  {earning.trend === 'up' ? (
                    <IconPlaceholder
                      lucide='ChevronUpIcon'
                      tabler='IconChevronUp'
                      hugeicons='ArrowUp01Icon'
                      phosphor='CaretUpIcon'
                      remixicon='RiArrowUpSLine'
                      className='size-4'
                    />
                  ) : (
                    <IconPlaceholder
                      lucide='ChevronDownIcon'
                      tabler='IconChevronDown'
                      hugeicons='ArrowDown01Icon'
                      phosphor='CaretDownIcon'
                      remixicon='RiArrowDownSLine'
                      className='size-4'
                    />
                  )}
                  <span className='text-sm'>{earning.percentage}%</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <ChartContainer config={earningReportChartConfig} className='h-45 w-full text-sm uppercase'>
          <BarChart
            accessibilityLayer
            data={chartData}
            barSize={36}
            margin={{
              top: 7,
              left: -4,
              right: -4
            }}
          >
            <XAxis
              dataKey='day'
              tickLine={false}
              tickMargin={5.5}
              axisLine={false}
              tickFormatter={value => value.slice(0, 2)}
              tick={{ fill: 'var(--muted-foreground)' }}
            />
            <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel className='normal-case' />} />
            <Bar dataKey='earning' radius={8} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

export default EarningReportCard
