'use client'

import React from 'react'

import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Separator } from '@/components/ui/separator'

import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Card, CardContent } from '@/components/ui/card'
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

export type TabItem = {
  value: string
  label: string
  views: string
  change: string
  trend: 'up' | 'down'
}

export type totalIncomeChartItem = {
  day: string
  incomes: number
}

export type onlineSalesChartItem = {
  day: string
  incomes: number
}

export type dailySalesChartItem = {
  day: string
  incomes: number
}

export type estimatedRevenueChartItem = {
  day: string
  incomes: number
}

export type PerformanceCardProps = {
  className?: string
  tabs: TabItem[]
  totalIncomeChartData: totalIncomeChartItem[]
  onlineSalesChartData: onlineSalesChartItem[]
  dailySalesChartData2: dailySalesChartItem[]
  estimatedRevenueChartData: estimatedRevenueChartItem[]
  defaultTab?: string
}

const totalIncomeChartConfig = {
  incomes: {
    label: 'Incomes'
  }
} satisfies ChartConfig

const PerformanceCard = ({
  className,
  tabs,
  defaultTab = 'views',
  totalIncomeChartData,
  onlineSalesChartData,
  dailySalesChartData2,
  estimatedRevenueChartData
}: PerformanceCardProps) => {
  // Map tab values to their chart data
  const chartDataMap: Record<string, typeof totalIncomeChartData> = {
    views: totalIncomeChartData,
    'watch-time': onlineSalesChartData,
    subscribers: dailySalesChartData2,
    'estimated-revenue': estimatedRevenueChartData
  }

  return (
    <Card className={className}>
      <Tabs defaultValue={defaultTab} data-horizontal className='w-full gap-0'>
        <Card className='bg-background py-0 shadow-none ring-0'>
          <ScrollArea className='bg-background rounded-t-lg p-0 sm:w-auto'>
            <TabsList className='bg-background h-auto w-full p-0 group-data-horizontal/tabs:h-27'>
              {tabs.map((tab, index) => (
                <React.Fragment key={tab.value}>
                  {index > 0 && <Separator className='min-h-27!' orientation='vertical' />}
                  <TabsTrigger
                    value={tab.value}
                    className='data-active:border-primary dark:data-active:border-primary flex min-h-27 min-w-35 flex-col items-center gap-1 rounded-none border-0 border-t-5 border-transparent px-4 py-3 group-data-horizontal/tabs:after:h-0 group-data-horizontal/tabs:after:border-none focus-visible:z-1 data-active:shadow-none md:min-w-40'
                  >
                    <p className='text-muted-foreground text-xs font-normal md:text-sm'>{tab.label}</p>
                    <div className='flex items-center gap-1.75'>
                      <span className='text-foreground text-xl font-medium md:text-3xl'>{tab.views}</span>
                      <Avatar className='size-5 md:size-6'>
                        <AvatarFallback
                          className={`shrink-0 text-white ${tab.trend === 'up' ? 'bg-green-600' : 'bg-destructive'}`}
                        >
                          {tab.trend === 'up' ? (
                            <IconPlaceholder
                              lucide='ArrowUpIcon'
                              tabler='IconArrowUp'
                              hugeicons='ArrowUp02Icon'
                              phosphor='ArrowUpIcon'
                              remixicon='RiArrowUpLine'
                              className='size-4'
                            />
                          ) : (
                            <IconPlaceholder
                              lucide='ArrowDownIcon'
                              tabler='IconArrowDown'
                              hugeicons='ArrowDown02Icon'
                              phosphor='ArrowDownIcon'
                              remixicon='RiArrowDownLine'
                              className='size-4'
                            />
                          )}
                        </AvatarFallback>
                      </Avatar>
                    </div>
                    <p className='text-muted-foreground text-xs font-normal md:text-sm'>{tab.change}</p>
                  </TabsTrigger>
                </React.Fragment>
              ))}
            </TabsList>
            <ScrollBar orientation='horizontal' />
          </ScrollArea>
        </Card>

        <Separator />

        <CardContent className='p-0'>
          {tabs.map(tab => (
            <TabsContent key={tab.value} value={tab.value} className='mt-0'>
              <div className='mt-4 space-y-4 p-6 pt-0'>
                <ChartContainer config={totalIncomeChartConfig} className='max-h-80 min-h-48 w-full'>
                  <AreaChart
                    data={chartDataMap[tab.value]}
                    margin={{
                      left: 0,
                      right: 12,
                      top: 15,
                      bottom: 12
                    }}
                    className='stroke-2 max-sm:-ml-3'
                  >
                    <defs>
                      <linearGradient id={`fill-${tab.value}`} x1='0' y1='0' x2='0' y2='1'>
                        <stop offset='20%' stopColor='var(--primary)' stopOpacity={0.5} />
                        <stop offset='80%' stopColor='var(--primary)' stopOpacity={0.1} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray='3' stroke='var(--border)' vertical={false} />
                    <XAxis dataKey='day' tickLine={false} tickMargin={18} axisLine={false} tick={{ fontSize: 16 }} />
                    <YAxis
                      domain={[0, 100000]}
                      type='number'
                      ticks={[0, 20000, 40000, 60000, 80000, 100000]}
                      tickFormatter={value => (value === 0 ? '0' : `${value / 1000}k`)}
                      axisLine={false}
                      tickLine={false}
                      tickMargin={8}
                      tick={{ fontSize: 16 }}
                    />
                    <ChartTooltip
                      cursor={false}
                      content={
                        <ChartTooltipContent
                          hideLabel
                          formatter={value => [`$${((value as number) / 1000).toFixed(1)}k`, ' Income']}
                        />
                      }
                    />
                    <Area
                      dataKey='incomes'
                      type='linear'
                      fill={`url(#fill-${tab.value})`}
                      strokeWidth='2'
                      stroke='var(--primary)'
                      stackId='a'
                    />
                  </AreaChart>
                </ChartContainer>
              </div>
            </TabsContent>
          ))}
        </CardContent>
      </Tabs>
    </Card>
  )
}

export default PerformanceCard
