'use client'

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'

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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

import { cn } from '@/lib/utils'

const listItems = ['Share', 'Refresh']

const ratioData = [
  { day: 'Feb 01', activeUsers: 0, churned: 0 },
  { day: 'Feb 02', activeUsers: 0, churned: 0 },
  { day: 'Feb 03', activeUsers: 0, churned: 0 },
  { day: 'Feb 04', activeUsers: 0, churned: 0 },
  { day: 'Feb 05', activeUsers: 0, churned: 0 },
  { day: 'Feb 06', activeUsers: 0, churned: 0 },
  { day: 'Feb 07', activeUsers: 0, churned: 0 },
  { day: 'Feb 08', activeUsers: 0, churned: 0 },
  { day: 'Feb 09', activeUsers: 0, churned: 0 },
  { day: 'Feb 10', activeUsers: 0, churned: 0 },
  { day: 'Feb 11', activeUsers: 0, churned: 0 },
  { day: 'Feb 12', activeUsers: 0, churned: 0 },
  { day: 'Feb 13', activeUsers: 0, churned: 0 },
  { day: 'Feb 14', activeUsers: 0, churned: 0 },
  { day: 'Feb 15', activeUsers: 0, churned: 0 },
  { day: 'Feb 16', activeUsers: 0, churned: 0 },
  { day: 'Feb 17', activeUsers: 0, churned: 0 },
  { day: 'Feb 18', activeUsers: 0, churned: 0 },
  { day: 'Feb 19', activeUsers: 0, churned: 0 },
  { day: 'Feb 20', activeUsers: 0, churned: 0 },
  { day: 'Feb 21', activeUsers: 0, churned: 0 },
  { day: 'Feb 22', activeUsers: 0, churned: 0 },
  { day: 'Feb 23', activeUsers: 0, churned: 0 },
  { day: 'Feb 24', activeUsers: 0, churned: 0 },
  { day: 'Feb 25', activeUsers: 0, churned: 0 },
  { day: 'Feb 26', activeUsers: 0, churned: 0 },
  { day: 'Feb 27', activeUsers: 0, churned: 0 },
  { day: 'Feb 28', activeUsers: 0, churned: 0 }
]

const ratioConfig = {
  activeUsers: {
    label: 'Active Users',
    color: 'var(--chart-2)'
  },
  churned: {
    label: 'Churned',
    color: 'var(--chart-1)'
  }
} satisfies ChartConfig

const sourceData = [
  { day: 'Feb 01', organic: 0, referral: 0, paid: 0 },
  { day: 'Feb 02', organic: 0, referral: 0, paid: 0 },
  { day: 'Feb 03', organic: 0, referral: 0, paid: 0 },
  { day: 'Feb 04', organic: 0, referral: 0, paid: 0 },
  { day: 'Feb 05', organic: 0, referral: 0, paid: 0 },
  { day: 'Feb 06', organic: 0, referral: 0, paid: 0 },
  { day: 'Feb 07', organic: 0, referral: 0, paid: 0 },
  { day: 'Feb 08', organic: 0, referral: 0, paid: 0 },
  { day: 'Feb 09', organic: 0, referral: 0, paid: 0 },
  { day: 'Feb 10', organic: 0, referral: 0, paid: 0 },
  { day: 'Feb 11', organic: 0, referral: 0, paid: 0 },
  { day: 'Feb 12', organic: 0, referral: 0, paid: 0 },
  { day: 'Feb 13', organic: 0, referral: 0, paid: 0 },
  { day: 'Feb 14', organic: 0, referral: 0, paid: 0 },
  { day: 'Feb 15', organic: 0, referral: 0, paid: 0 },
  { day: 'Feb 16', organic: 0, referral: 0, paid: 0 },
  { day: 'Feb 17', organic: 0, referral: 0, paid: 0 },
  { day: 'Feb 18', organic: 0, referral: 0, paid: 0 },
  { day: 'Feb 19', organic: 0, referral: 0, paid: 0 },
  { day: 'Feb 20', organic: 0, referral: 0, paid: 0 },
  { day: 'Feb 21', organic: 0, referral: 0, paid: 0 },
  { day: 'Feb 22', organic: 0, referral: 0, paid: 0 },
  { day: 'Feb 23', organic: 0, referral: 0, paid: 0 },
  { day: 'Feb 24', organic: 0, referral: 0, paid: 0 },
  { day: 'Feb 25', organic: 0, referral: 0, paid: 0 },
  { day: 'Feb 26', organic: 0, referral: 0, paid: 0 },
  { day: 'Feb 27', organic: 0, referral: 0, paid: 0 },
  { day: 'Feb 28', organic: 0, referral: 0, paid: 0 }
]

const sourceConfig = {
  organic: {
    label: 'Organic',
    color: 'var(--chart-2)'
  },
  referral: {
    label: 'Referral',
    color: 'var(--chart-5)'
  },
  paid: {
    label: 'Paid',
    color: 'var(--chart-3)'
  }
} satisfies ChartConfig

const EmptyState = ({ className }: { className?: string }) => {
  return (
    <Card className={cn('gap-4', className)}>
      <CardHeader className='flex justify-between border-b'>
        <div className='flex flex-col gap-1'>
          <span className='text-lg font-semibold'>User Activity</span>
          <span className='text-muted-foreground text-sm'>Track your active users and churn over the month</span>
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
        <Tabs defaultValue='ratio' className='gap-6'>
          <div className='flex justify-between gap-4 max-sm:flex-col sm:items-center'>
            <TabsList className='bg-muted group-data-horizontal/tabs:h-9.5 max-sm:w-full'>
              <TabsTrigger value='ratio' className='px-5'>
                Ratio
              </TabsTrigger>
              <TabsTrigger value='projects' className='px-5'>
                Source
              </TabsTrigger>
            </TabsList>

            <div className='flex items-center gap-1.5'>
              <span className='relative flex size-2.5'>
                <span className='absolute inline-flex h-full w-full animate-ping rounded-full bg-green-600 opacity-75 dark:bg-green-400'></span>
                <span className='relative inline-flex size-2.5 rounded-full bg-green-600 dark:bg-green-400'></span>
              </span>
              <span className='text-muted-foreground text-sm'>Recently Updated</span>
            </div>
          </div>

          <TabsContent value='ratio' className='flex flex-col gap-6'>
            <div className='flex items-center gap-8'>
              <div className='flex flex-col'>
                <div className='flex items-center gap-2'>
                  <span className='bg-chart-2 size-3 rounded-xs' />
                  <span className='text-xl font-medium'>--</span>
                </div>
                <span className='text-muted-foreground text-sm'>Active users</span>
              </div>
              <div className='flex flex-col'>
                <div className='flex items-center gap-2'>
                  <span className='bg-chart-1 size-3 rounded-xs' />
                  <span className='text-xl font-medium'>--</span>
                </div>
                <span className='text-muted-foreground text-sm'>Churned</span>
              </div>
            </div>

            <ChartContainer config={ratioConfig} className='max-h-75 min-h-40 w-full'>
              <BarChart accessibilityLayer data={ratioData} margin={{ left: -15 }}>
                <CartesianGrid vertical={false} strokeDasharray='4' stroke='var(--border)' />
                <XAxis dataKey='day' tickLine={false} tickMargin={10} minTickGap={20} axisLine={false} />
                <YAxis
                  domain={[0, 1600]}
                  ticks={[0, 400, 800, 1200, 1600]}
                  tickFormatter={value => value}
                  tickLine={false}
                  tickMargin={8}
                  axisLine={false}
                />
                <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
                <Bar dataKey='activeUsers' stackId='a' fill='var(--color-activeUsers)' />
                <Bar dataKey='churned' stackId='a' fill='var(--color-churned)' />
              </BarChart>
            </ChartContainer>
          </TabsContent>

          <TabsContent value='projects' className='flex flex-col gap-6'>
            <div className='flex items-center gap-8'>
              <div className='flex flex-col'>
                <div className='flex items-center gap-2'>
                  <span className='bg-chart-2 size-3 rounded-xs' />
                  <span className='text-xl font-medium'>--</span>
                </div>
                <span className='text-muted-foreground text-sm'>Organic</span>
              </div>
              <div className='flex flex-col'>
                <div className='flex items-center gap-2'>
                  <span className='bg-chart-5 size-3 rounded-xs' />
                  <span className='text-xl font-medium'>--</span>
                </div>
                <span className='text-muted-foreground text-sm'>Referral</span>
              </div>
              <div className='flex flex-col'>
                <div className='flex items-center gap-2'>
                  <span className='bg-chart-3 size-3 rounded-xs' />
                  <span className='text-xl font-medium'>--</span>
                </div>
                <span className='text-muted-foreground text-sm'>Paid</span>
              </div>
            </div>

            <ChartContainer config={sourceConfig} className='max-h-75 min-h-40 w-full'>
              <BarChart accessibilityLayer data={sourceData} margin={{ left: -15 }}>
                <CartesianGrid vertical={false} strokeDasharray='4' stroke='var(--border)' />
                <XAxis dataKey='day' tickLine={false} tickMargin={10} axisLine={false} />
                <YAxis
                  domain={[0, 1600]}
                  ticks={[0, 400, 800, 1200, 1600]}
                  tickFormatter={value => value}
                  tickLine={false}
                  tickMargin={8}
                  axisLine={false}
                />
                <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
                <Bar dataKey='organic' stackId='a' fill='var(--color-organic)' />
                <Bar dataKey='referral' stackId='a' fill='var(--color-referral)' />
                <Bar dataKey='paid' stackId='a' fill='var(--color-paid)' />
              </BarChart>
            </ChartContainer>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}

export default EmptyState
