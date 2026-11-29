'use client'

import { useState } from 'react'

import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts'

import { format } from 'date-fns'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import StatsCard from './stats-card'

const listItems = ['Export', 'Schedule', 'Refresh']

const subscribersData = [
  { timestamp: new Date('2026-02-01').getTime(), subscribers: 8 },
  { timestamp: new Date('2026-02-02').getTime(), subscribers: 7 },
  { timestamp: new Date('2026-02-03').getTime(), subscribers: 9 },
  { timestamp: new Date('2026-02-04').getTime(), subscribers: 11 },
  { timestamp: new Date('2026-02-05').getTime(), subscribers: 14 },
  { timestamp: new Date('2026-02-06').getTime(), subscribers: 12 },
  { timestamp: new Date('2026-02-07').getTime(), subscribers: 10 },
  { timestamp: new Date('2026-02-08').getTime(), subscribers: 6 },
  { timestamp: new Date('2026-02-09').getTime(), subscribers: 9 },
  { timestamp: new Date('2026-02-10').getTime(), subscribers: 15 },
  { timestamp: new Date('2026-02-11').getTime(), subscribers: 18 },
  { timestamp: new Date('2026-02-12').getTime(), subscribers: 21 },
  { timestamp: new Date('2026-02-13').getTime(), subscribers: 16 },
  { timestamp: new Date('2026-02-14').getTime(), subscribers: 24 },
  { timestamp: new Date('2026-02-15').getTime(), subscribers: 22 },
  { timestamp: new Date('2026-02-16').getTime(), subscribers: 20 },
  { timestamp: new Date('2026-02-17').getTime(), subscribers: 19 },
  { timestamp: new Date('2026-02-18').getTime(), subscribers: 15 },
  { timestamp: new Date('2026-02-19').getTime(), subscribers: 23 },
  { timestamp: new Date('2026-02-20').getTime(), subscribers: 26 },
  { timestamp: new Date('2026-02-21').getTime(), subscribers: 28 },
  { timestamp: new Date('2026-02-22').getTime(), subscribers: 21 },
  { timestamp: new Date('2026-02-23').getTime(), subscribers: 24 },
  { timestamp: new Date('2026-02-24').getTime(), subscribers: 30 },
  { timestamp: new Date('2026-02-25').getTime(), subscribers: 29 },
  { timestamp: new Date('2026-02-26').getTime(), subscribers: 25 },
  { timestamp: new Date('2026-02-27').getTime(), subscribers: 32 },
  { timestamp: new Date('2026-02-28').getTime(), subscribers: 34 }
]

const subscribersChartConfig = {
  subscribers: { label: 'Subscribers', color: 'var(--chart-5)' }
} satisfies ChartConfig

const articleReadsData = [
  { timestamp: new Date('2026-02-01').getTime(), reads: 4.8 },
  { timestamp: new Date('2026-02-02').getTime(), reads: 5.2 },
  { timestamp: new Date('2026-02-03').getTime(), reads: 4.5 },
  { timestamp: new Date('2026-02-04').getTime(), reads: 3.9 },
  { timestamp: new Date('2026-02-05').getTime(), reads: 5.6 },
  { timestamp: new Date('2026-02-06').getTime(), reads: 6.1 },
  { timestamp: new Date('2026-02-07').getTime(), reads: 7.2 },
  { timestamp: new Date('2026-02-08').getTime(), reads: 11.4 },
  { timestamp: new Date('2026-02-09').getTime(), reads: 9.8 },
  { timestamp: new Date('2026-02-10').getTime(), reads: 8.6 },
  { timestamp: new Date('2026-02-11').getTime(), reads: 8.1 },
  { timestamp: new Date('2026-02-12').getTime(), reads: 6.0 },
  { timestamp: new Date('2026-02-13').getTime(), reads: 5.5 },
  { timestamp: new Date('2026-02-14').getTime(), reads: 9.2 },
  { timestamp: new Date('2026-02-15').getTime(), reads: 10.4 },
  { timestamp: new Date('2026-02-16').getTime(), reads: 9.6 },
  { timestamp: new Date('2026-02-17').getTime(), reads: 7.4 },
  { timestamp: new Date('2026-02-18').getTime(), reads: 8.2 },
  { timestamp: new Date('2026-02-19').getTime(), reads: 7.6 },
  { timestamp: new Date('2026-02-20').getTime(), reads: 9.0 },
  { timestamp: new Date('2026-02-21').getTime(), reads: 10.8 },
  { timestamp: new Date('2026-02-22').getTime(), reads: 12.2 },
  { timestamp: new Date('2026-02-23').getTime(), reads: 11.4 },
  { timestamp: new Date('2026-02-24').getTime(), reads: 12.0 },
  { timestamp: new Date('2026-02-25').getTime(), reads: 10.2 },
  { timestamp: new Date('2026-02-26').getTime(), reads: 8.4 },
  { timestamp: new Date('2026-02-27').getTime(), reads: 11.0 },
  { timestamp: new Date('2026-02-28').getTime(), reads: 10.4 }
]

const articleReadsChartConfig = {
  reads: { label: 'Reads', color: 'var(--chart-5)' }
} satisfies ChartConfig

const subscriberArticlesData = [
  { name: 'How We Scaled to 1M Users Without Breaking a Sweat', value: 4821 },
  { name: 'The Pragmatic Guide to Design Systems in 2026', value: 4102 },
  { name: 'Stop Using useEffect for Everything', value: 3874 },
  { name: 'Building a SaaS from Zero: Month 6 Update', value: 3201 },
  { name: 'CSS Grid vs Flexbox: When to Use Which', value: 2988 },
  { name: 'My Honest Review of AI Coding Tools After 6 Months', value: 2754 },
  { name: "TypeScript Tricks Most Developers Don't Know", value: 2401 },
  { name: 'The Hidden Cost of Microservices', value: 2188 },
  { name: 'A Deep Dive into React Server Components', value: 1932 },
  { name: 'Why I Switched from Vercel to Fly.io', value: 1740 },
  { name: 'PostgreSQL Performance Tips for Indie Hackers', value: 1502 },
  { name: 'Open Source Burnout: What Nobody Talks About', value: 1281 }
]

const subscriberReferrersData = [
  { name: 'newsletter.tldrnewsletter.com', value: 5812 },
  { name: 'twitter.com', value: 4920 },
  { name: 'hackernews.ycombinator.com', value: 3804 },
  { name: 'linkedin.com', value: 2711 },
  { name: 'reddit.com/r/webdev', value: 1840 },
  { name: 'devto.dev', value: 1204 },
  { name: 'bytebytego.com', value: 980 },
  { name: 'hashnode.com', value: 741 },
  { name: 'medium.com', value: 612 },
  { name: 'producthunt.com', value: 388 },
  { name: 'discord.gg/webdev', value: 291 }
]

const readsArticlesData = [
  { name: 'How We Scaled to 1M Users Without Breaking a Sweat', value: 28410 },
  { name: 'The Pragmatic Guide to Design Systems in 2026', value: 24780 },
  { name: 'Stop Using useEffect for Everything', value: 22104 },
  { name: 'Building a SaaS from Zero: Month 6 Update', value: 19320 },
  { name: 'CSS Grid vs Flexbox: When to Use Which', value: 17640 },
  { name: 'My Honest Review of AI Coding Tools After 6 Months', value: 15900 },
  { name: "TypeScript Tricks Most Developers Don't Know", value: 14210 },
  { name: 'The Hidden Cost of Microservices', value: 13080 },
  { name: 'A Deep Dive into React Server Components', value: 11540 },
  { name: 'Why I Switched from Vercel to Fly.io', value: 10020 },
  { name: 'PostgreSQL Performance Tips for Indie Hackers', value: 8760 },
  { name: 'Open Source Burnout: What Nobody Talks About', value: 7430 }
]

const readsReferrersData = [
  { name: 'newsletter.tldrnewsletter.com', value: 32104 },
  { name: 'twitter.com', value: 28460 },
  { name: 'hackernews.ycombinator.com', value: 21880 },
  { name: 'linkedin.com', value: 14920 },
  { name: 'reddit.com/r/webdev', value: 10340 },
  { name: 'devto.dev', value: 7810 },
  { name: 'bytebytego.com', value: 5940 },
  { name: 'hashnode.com', value: 4320 },
  { name: 'medium.com', value: 3480 },
  { name: 'producthunt.com', value: 2170 },
  { name: 'discord.gg/webdev', value: 1640 }
]

const tabData = [
  {
    title: 'Subscribers',
    value: '34K',
    tabValue: 'subscribers',
    chartData: subscribersData,
    chartConfig: subscribersChartConfig,
    categoriesData: [
      {
        title: 'Top articles',
        value: 'subscribers',
        data: subscriberArticlesData
      },
      {
        title: 'Top referrers',
        value: 'subscribers',
        data: subscriberReferrersData
      }
    ]
  },
  {
    title: 'Article reads',
    value: '186K',
    tabValue: 'article-reads',
    chartData: articleReadsData,
    chartConfig: articleReadsChartConfig,
    categoriesData: [
      {
        title: 'Top articles',
        value: 'reads',
        data: readsArticlesData
      },
      {
        title: 'Top referrers',
        value: 'reads',
        data: readsReferrersData
      }
    ]
  }
]

const ContentPlatformAnalyticsCard = ({ className }: { className?: string }) => {
  const [activeTab, setActiveTab] = useState(tabData[0].tabValue)

  const activeData = tabData.find(d => d.tabValue === activeTab) ?? tabData[0]

  return (
    <Card className={className}>
      <CardHeader className='flex justify-between'>
        <div className='flex flex-col gap-1'>
          <span className='text-lg font-semibold'>Content analytics</span>
          <span className='text-muted-foreground text-sm'>Track your blog and newsletter performance.</span>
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
      <CardContent className='space-y-6'>
        <div className='overflow-hidden rounded-xl border'>
          <Tabs defaultValue={tabData[0].tabValue} onValueChange={setActiveTab} className='flex-1 gap-6'>
            <TabsList variant='line' className='h-20! w-full justify-start gap-0 rounded-none border-b p-0'>
              {tabData.map(tab => (
                <TabsTrigger
                  key={tab.tabValue}
                  value={tab.tabValue}
                  className='border-r-border! flex h-full flex-0 flex-col gap-0.5 rounded-none border-0 border-r px-6 group-data-[orientation=horizontal]/tabs:after:bottom-0 max-sm:flex-1 max-sm:last:border-r-0!'
                >
                  <span>{tab.title}</span>
                  <span className='text-2xl font-semibold'>{tab.value}</span>
                </TabsTrigger>
              ))}
            </TabsList>

            {tabData.map((tab, i) => (
              <TabsContent key={tab.tabValue} value={tab.tabValue} className='flex flex-col gap-6 pb-6'>
                <ChartContainer config={tab.chartConfig} className='h-90 w-full'>
                  <AreaChart
                    data={tab.chartData as Record<string, unknown>[]}
                    margin={{ left: -10, right: 43, top: 20, bottom: 5 }}
                    className='stroke-3'
                  >
                    <defs>
                      <linearGradient id={`fillArea-${i}`} x1='0' y1='0' x2='0' y2='1'>
                        <stop offset='5%' stopColor='var(--chart-2)' stopOpacity={0.6} />
                        <stop offset='95%' stopColor='var(--chart-2)' stopOpacity={0.05} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray='3 3' vertical={false} />
                    <XAxis
                      dataKey={d => format(d.timestamp, 'MMM d')}
                      tickLine={false}
                      tickMargin={8}
                      axisLine={false}
                      minTickGap={10}
                      tick={{ fill: 'var(--muted-foreground)' }}
                    />
                    <YAxis
                      domain={[0, 'auto']}
                      tickFormatter={v =>
                        tab.tabValue === 'subscribers'
                          ? String(v)
                          : v >= 1000
                            ? `${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 1)}k`
                            : String(v)
                      }
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
                      tickMargin={8}
                    />
                    <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
                    <Area
                      dataKey={Object.keys(tab.chartConfig)[0]}
                      type='linear'
                      fill={`url(#fillArea-${i})`}
                      stroke='var(--chart-2)'
                      strokeWidth={2}
                      baseValue={0}
                      isAnimationActive={false}
                    />
                  </AreaChart>
                </ChartContainer>
              </TabsContent>
            ))}
          </Tabs>
        </div>

        <div className='grid gap-6 md:grid-cols-2'>
          {activeData.categoriesData.map(category => (
            <StatsCard
              key={category.title}
              title={category.title}
              cardData={category.data}
              value={category.value}
              activeCustomers={856}
              churnedCustomers={144}
              progressValue={86}
              className='w-full'
            />
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

export default ContentPlatformAnalyticsCard
