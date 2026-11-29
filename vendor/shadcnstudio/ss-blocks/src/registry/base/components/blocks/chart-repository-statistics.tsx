'use client'

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { CategoryBar } from '@/components/ui/category-bar'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'

import { cn } from '@/lib/utils'

const releasesPerMonthData = [
  { month: 'Aug', releases: 2 },
  { month: 'Sep', releases: 3 },
  { month: 'Oct', releases: 1 },
  { month: 'Nov', releases: 4 },
  { month: 'Dec', releases: 2 },
  { month: 'Jan', releases: 1 }
]

const releaseChartConfig = {
  releases: {
    label: 'Releases',
    color: 'var(--chart-2)'
  }
} satisfies ChartConfig

export const selectItems = [
  { label: 'Last 3 Months', value: 'last-3-months' },
  { label: 'Last 6 Months', value: 'last-6-months' },
  { label: 'Last Year', value: 'last-year' }
]

const recentReleases = [
  { tag: 'v2.4.0', date: 'Jan 28, 2024', loc: '+1,240 / -380' },
  { tag: 'v2.3.1', date: 'Jan 14, 2024', loc: '+94 / -22' },
  { tag: 'v2.3.0', date: 'Dec 30, 2023', loc: '+870 / -210' },
  { tag: 'v2.2.2', date: 'Dec 12, 2023', loc: '+55 / -18' }
]

const ReleaseCadenceTracker = ({ className }: { className?: string }) => {
  return (
    <Card className={cn('text-base', className)}>
      <CardHeader className='flex justify-between gap-4 max-sm:flex-col sm:items-center'>
        <CardTitle className='font-medium'>Aug 2023 - Jan 2024</CardTitle>
        <Select items={selectItems} defaultValue='last-6-months'>
          <SelectTrigger size='sm' className='w-full sm:w-40 [&>svg]:opacity-100'>
            <SelectValue placeholder='' />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {selectItems.map(item => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </CardHeader>

      <CardContent className='space-y-6'>
        <Separator />

        <div className='overflow-hidden rounded-lg border'>
          <div className='bg-muted border-b px-6 py-4'>
            <span className='text-base font-medium'>Overview</span>
          </div>

          <div className='grid gap-6 p-6 sm:grid-cols-2'>
            <div className='flex flex-col gap-2'>
              <CategoryBar values={[18]} showLabels={false} colors={['bg-chart-2']} />
              <span className='text-muted-foreground text-sm'>
                <span className='text-foreground font-medium'>13</span> Total Releases
              </span>
            </div>
            <div className='flex flex-col gap-2'>
              <CategoryBar values={[3, 10]} showLabels={false} colors={['bg-chart-3', 'bg-chart-5']} />
              <span className='text-muted-foreground text-sm'>
                <span className='text-foreground font-medium'>3</span> Major &nbsp;
                <span className='text-foreground font-medium'>10</span> Minor
              </span>
            </div>
          </div>

          <div className='grid border-t max-lg:divide-y lg:grid-cols-2 lg:divide-x'>
            <div className='grid max-sm:divide-y sm:grid-cols-2 sm:divide-x'>
              <div className='flex flex-col items-center justify-center gap-1 p-4'>
                <div className='flex items-center gap-1'>
                  <IconPlaceholder
                    lucide='TagIcon'
                    tabler='IconTag'
                    hugeicons='Tag01Icon'
                    phosphor='TagIcon'
                    remixicon='RiPriceTag3Line'
                    className='fill-chart-2 size-5 text-white'
                  />
                  <span className='font-medium'>13</span>
                </div>
                <span className='text-sm'>Total Releases</span>
              </div>
              <div className='flex flex-col items-center justify-center gap-1 p-4'>
                <div className='flex items-center gap-1'>
                  <IconPlaceholder
                    lucide='ClockIcon'
                    tabler='IconClock'
                    hugeicons='Clock01Icon'
                    phosphor='ClockIcon'
                    remixicon='RiTimeLine'
                    className='text-chart-3 size-5'
                  />
                  <span className='font-medium'>12d</span>
                </div>
                <span className='text-sm'>Avg Interval</span>
              </div>
            </div>
            <div className='grid max-sm:divide-y sm:grid-cols-2 sm:divide-x'>
              <div className='flex flex-col items-center justify-center gap-1 p-4'>
                <div className='flex items-center gap-1'>
                  <IconPlaceholder
                    lucide='CodeIcon'
                    tabler='IconCode'
                    hugeicons='CodeIcon'
                    phosphor='CodeSimpleIcon'
                    remixicon='RiCodeLine'
                    className='text-chart-5 size-5'
                  />
                  <span className='font-medium'>+4.2k</span>
                </div>
                <span className='text-sm'>Lines Added</span>
              </div>
              <div className='flex flex-col items-center justify-center gap-1 p-4'>
                <div className='flex items-center gap-1'>
                  <IconPlaceholder
                    lucide='CalendarIcon'
                    tabler='IconCalendar'
                    hugeicons='Calendar04Icon'
                    phosphor='CalendarBlankIcon'
                    remixicon='RiCalendarLine'
                    className='text-chart-2 size-5'
                  />
                  <span className='font-medium'>3/mo</span>
                </div>
                <span className='text-sm'>Avg Cadence</span>
              </div>
            </div>
          </div>
        </div>

        <div className='flex items-center gap-4'>
          <Separator className='flex-1' />
          <span className='text-muted-foreground text-sm'>More info</span>
          <Separator className='flex-1' />
        </div>

        <div className='grid gap-6 md:grid-cols-2'>
          <div className='flex flex-col gap-3'>
            <span className='font-medium'>Recent Releases</span>
            <div className='flex flex-col divide-y rounded-lg border'>
              {recentReleases.map(release => (
                <div key={release.tag} className='flex items-center justify-between px-4 py-2.5'>
                  <div className='flex items-center gap-2'>
                    <IconPlaceholder
                      lucide='TagIcon'
                      tabler='IconTag'
                      hugeicons='Tag01Icon'
                      phosphor='TagIcon'
                      remixicon='RiPriceTag3Line'
                      className='text-muted-foreground size-4'
                    />
                    <span className='font-medium'>{release.tag}</span>
                  </div>
                  <div className='flex flex-col items-end gap-0.5'>
                    <span className='text-muted-foreground text-xs'>{release.date}</span>
                    <span className='text-muted-foreground text-xs'>{release.loc}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className='flex flex-col gap-3'>
            <span className='font-medium'>Releases per Month</span>
            <ChartContainer config={releaseChartConfig} className='sm:h-55.5'>
              <BarChart accessibilityLayer data={releasesPerMonthData} barSize={28} margin={{ left: -30, right: 10 }}>
                <CartesianGrid vertical={false} strokeDasharray='4' stroke='var(--border)' />
                <XAxis
                  dataKey='month'
                  axisLine={false}
                  tickLine={false}
                  tickMargin={8}
                  tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tickMargin={8}
                  tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
                  allowDecimals={false}
                />
                <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
                <Bar dataKey='releases' fill='var(--color-releases)' radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default ReleaseCadenceTracker
