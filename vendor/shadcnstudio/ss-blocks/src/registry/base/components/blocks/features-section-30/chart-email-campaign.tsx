'use client'

import { Area, AreaChart, CartesianGrid, XAxis } from 'recharts'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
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
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

import { cn } from '@/lib/utils'

const listItems = ['Export', 'Schedule', 'Refresh']

const deliveryStatsData = [
  { month: 'January', delivered: 4200, bounced: 180 },
  { month: 'February', delivered: 5800, bounced: 1120 },
  { month: 'March', delivered: 5100, bounced: 1195 },
  { month: 'April', delivered: 6300, bounced: 1140 },
  { month: 'May', delivered: 5700, bounced: 1110 },
  { month: 'June', delivered: 6800, bounced: 1160 },
  { month: 'July', delivered: 7200, bounced: 1000 },
  { month: 'August', delivered: 7600, bounced: 1190 },
  { month: 'September', delivered: 8100, bounced: 1220 },
  { month: 'October', delivered: 8900, bounced: 1260 },
  { month: 'November', delivered: 9400, bounced: 1280 },
  { month: 'December', delivered: 10200, bounced: 1310 }
]

const deliveryStatsConfig = {
  delivered: {
    label: 'Delivered',
    color: 'var(--chart-2)'
  },
  bounced: {
    label: 'Bounced',
    color: 'var(--chart-1)'
  }
} satisfies ChartConfig

const engagementData = [
  { month: 'January', opened: 1800, clicked: 0 },
  { month: 'February', opened: 2400, clicked: 0 },
  { month: 'March', opened: 2100, clicked: 0 },
  { month: 'April', opened: 0, clicked: 980 },
  { month: 'May', opened: 2600, clicked: 0 },
  { month: 'June', opened: 3100, clicked: 0 },
  { month: 'July', opened: 3400, clicked: 0 },
  { month: 'August', opened: 3700, clicked: 1200 },
  { month: 'September', opened: 4100, clicked: 1450 },
  { month: 'October', opened: 4600, clicked: 1700 },
  { month: 'November', opened: 4900, clicked: 1820 },
  { month: 'December', opened: 5300, clicked: 2100 }
]

const engagementConfig = {
  opened: {
    label: 'Opened',
    color: 'var(--chart-2)'
  },
  clicked: {
    label: 'Clicked',
    color: 'var(--chart-1)'
  }
} satisfies ChartConfig

const EmailCampaignCard = ({ className }: { className?: string }) => {
  return (
    <Card className={cn('gap-4', className)}>
      <CardHeader className='flex justify-between'>
        <div className='flex flex-col gap-1'>
          <span className='text-lg font-semibold'>Email Campaign</span>
          <span className='text-muted-foreground text-sm'>Campaign performance metrics</span>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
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
            }
          ></DropdownMenuTrigger>
          <DropdownMenuContent align='end'>
            <DropdownMenuGroup>
              {listItems.map((item, index) => (
                <DropdownMenuItem key={index}>{item}</DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>
      <Tabs defaultValue='delivery-stats' className='flex-1 justify-between gap-6'>
        <TabsList variant='line' className='w-full justify-start gap-0 rounded-none border-b'>
          <CardContent className='inline-flex w-fit items-center'>
            <TabsTrigger
              value='delivery-stats'
              className='flex-0 rounded-none border-0 px-4 group-data-[orientation=horizontal]/tabs:after:-bottom-0.75'
            >
              Delivery stats
            </TabsTrigger>
            <TabsTrigger
              value='engagement'
              className='flex-0 rounded-none border-0 px-4 group-data-[orientation=horizontal]/tabs:after:-bottom-0.75'
            >
              Engagement
            </TabsTrigger>
          </CardContent>
        </TabsList>
        <CardContent>
          <TabsContent value='delivery-stats'>
            <div className='flex justify-between gap-4 max-sm:hidden max-sm:flex-col sm:items-center'>
              <div className='flex gap-4 max-sm:flex-col sm:items-center'>
                <div className='flex items-center gap-2'>
                  <span className='bg-chart-2 h-12 w-1 rounded-sm' />
                  <div className='flex flex-col'>
                    <span className='text-xl font-medium'>79,600</span>
                    <span className='text-muted-foreground text-sm'>Emails delivered</span>
                  </div>
                </div>
                <div className='flex items-center gap-2'>
                  <span className='bg-chart-1 h-12 w-1 rounded-sm' />
                  <div className='flex flex-col'>
                    <span className='text-xl font-medium'>1,965</span>
                    <span className='text-muted-foreground text-sm'>Bounced</span>
                  </div>
                </div>
              </div>
              <Badge variant='outline' className='flex h-8.5 items-center gap-1.5 rounded-md py-1.5 text-sm'>
                <span className='font-normal'>Delivery rate</span>
                <Separator orientation='vertical' className='h-5!' />
                <span className='size-1.75 rounded-full bg-green-600 dark:bg-green-400' aria-hidden='true' />
                <span className='font-semibold'>97.6%</span>
              </Badge>
            </div>
            <ChartContainer config={deliveryStatsConfig} className='aspect-auto h-52 w-full xl:h-81.25'>
              <AreaChart
                margin={{
                  left: 15,
                  right: 15,
                  top: 20,
                  bottom: 5
                }}
                data={deliveryStatsData}
              >
                <defs>
                  <linearGradient id='fillDelivered' x1='0' y1='0' x2='0' y2='1'>
                    <stop offset='5%' stopColor='var(--color-delivered)' stopOpacity={0.8} />
                    <stop offset='95%' stopColor='var(--color-delivered)' stopOpacity={0.1} />
                  </linearGradient>
                  <linearGradient id='fillBounced' x1='0' y1='0' x2='0' y2='1'>
                    <stop offset='5%' stopColor='var(--color-bounced)' stopOpacity={0.8} />
                    <stop offset='95%' stopColor='var(--color-bounced)' stopOpacity={0.1} />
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
                  defaultIndex={1}
                  content={
                    <ChartTooltipContent
                      className='w-45'
                      labelFormatter={label => label}
                      formatter={(value, name, item, index) => {
                        // Only render once for the first item
                        if (index !== 0) return null

                        return (
                          <>
                            {/* Delivered */}
                            <div className='flex w-full items-center gap-2'>
                              <div
                                className='size-2.5 shrink-0 rounded-xs'
                                style={{ backgroundColor: 'var(--color-delivered)' }}
                              />
                              <span className='flex-1'>{deliveryStatsConfig.delivered.label}</span>
                              <span className='text-foreground font-mono font-medium tabular-nums'>
                                {item.payload.delivered}
                              </span>
                            </div>
                            {/* Bounced */}
                            <div className='flex w-full items-center gap-2'>
                              <div
                                className='size-2.5 shrink-0 rounded-xs'
                                style={{ backgroundColor: 'var(--color-bounced)' }}
                              />
                              <span className='flex-1'>{deliveryStatsConfig.bounced.label}</span>
                              <span className='text-foreground font-mono font-medium tabular-nums'>
                                {item.payload.bounced}
                              </span>
                            </div>
                          </>
                        )
                      }}
                    />
                  }
                />
                <Area
                  dataKey='bounced'
                  type='linear'
                  fill='url(#fillBounced)'
                  stroke='var(--color-bounced)'
                  strokeWidth={2}
                  stackId='a'
                />
                <Area
                  dataKey='delivered'
                  type='linear'
                  fill='url(#fillDelivered)'
                  stroke='var(--color-delivered)'
                  strokeWidth={2}
                  stackId='a'
                />
              </AreaChart>
            </ChartContainer>
          </TabsContent>

          <TabsContent value='engagement'>
            <div className='flex justify-between gap-4 max-sm:hidden max-sm:flex-col sm:items-center'>
              <div className='flex gap-4 max-sm:flex-col sm:items-center'>
                <div className='flex items-center gap-2'>
                  <span className='bg-chart-2 h-12 w-1 rounded-sm' />
                  <div className='flex flex-col'>
                    <span className='text-xl font-medium'>38,000</span>
                    <span className='text-muted-foreground text-sm'>Emails opened</span>
                  </div>
                </div>
                <div className='flex items-center gap-2'>
                  <span className='bg-chart-1 h-12 w-1 rounded-sm' />
                  <div className='flex flex-col'>
                    <span className='text-xl font-medium'>11,250</span>
                    <span className='text-muted-foreground text-sm'>Links clicked</span>
                  </div>
                </div>
              </div>
              <Badge variant='outline' className='flex h-8.5 items-center gap-1.5 rounded-md py-1.5 text-sm'>
                <span className='font-normal'>Open rate</span>
                <Separator orientation='vertical' className='h-5!' />
                <span className='size-1.75 rounded-full bg-green-600 dark:bg-green-400' aria-hidden='true' />
                <span className='font-semibold'>47.7%</span>
              </Badge>
            </div>
            <ChartContainer config={engagementConfig} className='aspect-auto h-52 w-full xl:h-81.25'>
              <AreaChart
                margin={{
                  left: 15,
                  right: 15,
                  top: 20,
                  bottom: 5
                }}
                data={engagementData}
              >
                <defs>
                  <linearGradient id='fillOpened' x1='0' y1='0' x2='0' y2='1'>
                    <stop offset='5%' stopColor='var(--color-opened)' stopOpacity={0.8} />
                    <stop offset='95%' stopColor='var(--color-opened)' stopOpacity={0.1} />
                  </linearGradient>
                  <linearGradient id='fillClicked' x1='0' y1='0' x2='0' y2='1'>
                    <stop offset='5%' stopColor='var(--color-clicked)' stopOpacity={0.8} />
                    <stop offset='95%' stopColor='var(--color-clicked)' stopOpacity={0.1} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray='5 4' vertical={false} />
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
                            {/* Opened */}
                            <div className='flex w-full items-center gap-2'>
                              <div
                                className='size-2.5 shrink-0 rounded-xs'
                                style={{ backgroundColor: 'var(--color-opened)' }}
                              />
                              <span className='flex-1'>{engagementConfig.opened.label}</span>
                              <span className='text-foreground font-mono font-medium tabular-nums'>
                                {item.payload.opened}
                              </span>
                            </div>
                            {/* Clicked */}
                            <div className='flex w-full items-center gap-2'>
                              <div
                                className='size-2.5 shrink-0 rounded-xs'
                                style={{ backgroundColor: 'var(--color-clicked)' }}
                              />
                              <span className='flex-1'>{engagementConfig.clicked.label}</span>
                              <span className='text-foreground font-mono font-medium tabular-nums'>
                                {item.payload.clicked}
                              </span>
                            </div>
                          </>
                        )
                      }}
                    />
                  }
                />
                <Area
                  dataKey='clicked'
                  type='linear'
                  fill='url(#fillClicked)'
                  stroke='var(--color-clicked)'
                  stackId='a'
                  strokeWidth={2}
                />
                <Area
                  dataKey='opened'
                  type='linear'
                  fill='url(#fillOpened)'
                  stroke='var(--color-opened)'
                  stackId='a'
                  strokeWidth={2}
                />
              </AreaChart>
            </ChartContainer>
          </TabsContent>
        </CardContent>
      </Tabs>
    </Card>
  )
}

export default EmailCampaignCard
