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
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

const listItems = ['Export', 'Share', 'Refresh']

const organicChartData = [
  { month: 'January', newUsers: 980, returning: 540, churned: 120 },
  { month: 'February', newUsers: 1540, returning: 820, churned: 200 },
  { month: 'March', newUsers: 1200, returning: 710, churned: 175 },
  { month: 'April', newUsers: 2100, returning: 960, churned: 230 },
  { month: 'May', newUsers: 870, returning: 490, churned: 95 },
  { month: 'June', newUsers: 650, returning: 380, churned: 80 },
  { month: 'July', newUsers: 1750, returning: 830, churned: 145 },
  { month: 'August', newUsers: 1300, returning: 620, churned: 110 },
  { month: 'September', newUsers: 920, returning: 510, churned: 130 },
  { month: 'October', newUsers: 1080, returning: 590, churned: 105 }
]

const paidChartData = [
  { month: 'January', newUsers: 1400, returning: 680, churned: 210 },
  { month: 'February', newUsers: 2300, returning: 1050, churned: 320 },
  { month: 'March', newUsers: 1900, returning: 870, churned: 260 },
  { month: 'April', newUsers: 3100, returning: 1280, churned: 390 },
  { month: 'May', newUsers: 1200, returning: 560, churned: 150 },
  { month: 'June', newUsers: 980, returning: 430, churned: 110 },
  { month: 'July', newUsers: 2500, returning: 1100, churned: 280 },
  { month: 'August', newUsers: 1750, returning: 780, churned: 195 },
  { month: 'September', newUsers: 1350, returning: 640, chirned: 170 },
  { month: 'October', newUsers: 1600, returning: 720, churned: 185 }
]

const referralChartData = [
  { month: 'January', newUsers: 620, returning: 310, churned: 75 },
  { month: 'February', newUsers: 1050, returning: 520, churned: 140 },
  { month: 'March', newUsers: 840, returning: 430, churned: 110 },
  { month: 'April', newUsers: 1480, returning: 730, churned: 185 },
  { month: 'May', newUsers: 530, returning: 270, churned: 60 },
  { month: 'June', newUsers: 390, returning: 200, churned: 45 },
  { month: 'July', newUsers: 1200, returning: 580, churned: 95 },
  { month: 'August', newUsers: 780, returning: 390, churned: 80 },
  { month: 'September', newUsers: 510, returning: 260, churned: 70 },
  { month: 'October', newUsers: 690, returning: 340, churned: 65 }
]

const acquisitionChartConfig = {
  newUsers: {
    label: 'New Users',
    color: 'var(--chart-3)'
  },
  returning: {
    label: 'Returning Users',
    color: 'var(--chart-4)'
  },
  churned: {
    label: 'Churned Users',
    color: 'var(--chart-5)'
  }
} satisfies ChartConfig

const UserAcquisitionCard = ({ className }: { className?: string }) => {
  return (
    <Card className={className}>
      <CardHeader className='flex justify-between'>
        <span className='text-lg font-semibold'>User Acquisition by Channel</span>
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
      <CardContent>
        <Tabs defaultValue='organic' className='flex-1 gap-6'>
          <TabsList variant='line' className='w-full justify-start gap-0 rounded-none border-b p-0'>
            <TabsTrigger
              value='organic'
              className='rounded-none border-0 group-data-[orientation=horizontal]/tabs:after:bottom-0'
            >
              Organic
            </TabsTrigger>
            <TabsTrigger
              value='paid'
              className='rounded-none border-0 group-data-[orientation=horizontal]/tabs:after:bottom-0'
            >
              Paid
            </TabsTrigger>
            <TabsTrigger
              value='referral'
              className='rounded-none border-0 group-data-[orientation=horizontal]/tabs:after:bottom-0'
            >
              Referral
            </TabsTrigger>
          </TabsList>

          <TabsContent value='organic' className='flex flex-col gap-3'>
            <ChartContainer config={acquisitionChartConfig} className='min-h-36 w-full flex-1'>
              <BarChart
                accessibilityLayer
                data={organicChartData}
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
                <ChartTooltip cursor={false} content={<ChartTooltipContent className='min-w-52! p-3' />} />
                <Bar dataKey='newUsers' stackId='a' fill='var(--color-newUsers)' />
                <Bar dataKey='returning' stackId='a' fill='var(--color-returning)' />
                <Bar dataKey='churned' stackId='a' fill='var(--color-churned)' />
              </BarChart>
            </ChartContainer>

            <div>
              <div className='flex items-center justify-between py-3'>
                <div className='flex items-center gap-1.5'>
                  <span className='bg-chart-3 h-1 w-4 rounded-md' />
                  <span className='text-sm'>New Users</span>
                </div>
                <span className='text-sm font-medium'>12,390</span>
              </div>
              <Separator />
              <div className='flex items-center justify-between py-3'>
                <div className='flex items-center gap-1.5'>
                  <span className='bg-chart-4 h-1 w-4 rounded-md' />
                  <span className='text-sm'>Returning</span>
                </div>
                <span className='text-sm font-medium'>6,450</span>
              </div>
              <Separator />
              <div className='flex items-center justify-between py-3'>
                <div className='flex items-center gap-1.5'>
                  <span className='bg-chart-5 h-1 w-4 rounded-md' />
                  <span className='text-sm'>Churned</span>
                </div>
                <span className='text-sm font-medium'>1,390</span>
              </div>
            </div>
          </TabsContent>

          <TabsContent value='paid' className='flex flex-col gap-3'>
            <ChartContainer config={acquisitionChartConfig} className='min-h-36 w-full flex-1'>
              <BarChart
                accessibilityLayer
                data={paidChartData}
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
                <ChartTooltip cursor={false} content={<ChartTooltipContent className='min-w-52! p-3' />} />
                <Bar dataKey='newUsers' stackId='a' fill='var(--color-newUsers)' />
                <Bar dataKey='returning' stackId='a' fill='var(--color-returning)' />
                <Bar dataKey='churned' stackId='a' fill='var(--color-churned)' />
              </BarChart>
            </ChartContainer>

            <div>
              <div className='flex items-center justify-between py-3'>
                <div className='flex items-center gap-1.5'>
                  <span className='bg-chart-3 h-1 w-4 rounded-md' />
                  <span className='text-sm'>New Users</span>
                </div>
                <span className='text-sm font-medium'>18,080</span>
              </div>
              <Separator />
              <div className='flex items-center justify-between py-3'>
                <div className='flex items-center gap-1.5'>
                  <span className='bg-chart-4 h-1 w-4 rounded-md' />
                  <span className='text-sm'>Returning</span>
                </div>
                <span className='text-sm font-medium'>8,110</span>
              </div>
              <Separator />
              <div className='flex items-center justify-between py-3'>
                <div className='flex items-center gap-1.5'>
                  <span className='bg-chart-5 h-1 w-4 rounded-md' />
                  <span className='text-sm'>Churned</span>
                </div>
                <span className='text-sm font-medium'>2,240</span>
              </div>
            </div>
          </TabsContent>

          <TabsContent value='referral' className='flex flex-col gap-3'>
            <ChartContainer config={acquisitionChartConfig} className='min-h-36 w-full flex-1'>
              <BarChart
                accessibilityLayer
                data={referralChartData}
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
                <ChartTooltip cursor={false} content={<ChartTooltipContent className='min-w-52! p-3' />} />
                <Bar dataKey='newUsers' stackId='a' fill='var(--color-newUsers)' />
                <Bar dataKey='returning' stackId='a' fill='var(--color-returning)' />
                <Bar dataKey='churned' stackId='a' fill='var(--color-churned)' />
              </BarChart>
            </ChartContainer>

            <div>
              <div className='flex items-center justify-between py-3'>
                <div className='flex items-center gap-1.5'>
                  <span className='bg-chart-3 h-1 w-4 rounded-md' />
                  <span className='text-sm'>New Users</span>
                </div>
                <span className='text-sm font-medium'>8,090</span>
              </div>
              <Separator />
              <div className='flex items-center justify-between py-3'>
                <div className='flex items-center gap-1.5'>
                  <span className='bg-chart-4 h-1 w-4 rounded-md' />
                  <span className='text-sm'>Returning</span>
                </div>
                <span className='text-sm font-medium'>4,030</span>
              </div>
              <Separator />
              <div className='flex items-center justify-between py-3'>
                <div className='flex items-center gap-1.5'>
                  <span className='bg-chart-5 h-1 w-4 rounded-md' />
                  <span className='text-sm'>Churned</span>
                </div>
                <span className='text-sm font-medium'>925</span>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}

export default UserAcquisitionCard
