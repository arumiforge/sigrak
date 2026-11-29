'use client'

import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts'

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

const listItems = ['Share', 'Refresh']

const niftyWeeklyData = [
  { month: 'January', points: 25200 },
  { month: 'February', points: 25400 },
  { month: 'March', points: 25450 },
  { month: 'April', points: 25700 },
  { month: 'May', points: 25550 },
  { month: 'June', points: 25550 }
]

const niftyWeeklyConfig = {
  points: {
    label: 'Points'
  }
} satisfies ChartConfig

const NiftyNews = [
  {
    title: 'FII selling in Nifty 50, should you be worried?',
    description:
      'Foreign Institutional Investors (FII) have been selling off their holdings in the Nifty 50 index, which has raised concerns among investors. The selling pressure from FIIs can lead to a decline in the index, affecting the overall market sentiment. It is important for investors to monitor the situation closely and consider their investment strategies accordingly.',
    link: '#'
  },
  {
    title: 'Nifty 50 hits new high, what does it mean for investors?',
    description:
      'The Nifty 50 index has recently hit a new high, signaling strong market performance. This can be attributed to various factors such as positive corporate earnings, economic growth, and investor confidence. For investors, this could mean potential opportunities for gains, but it is also important to be cautious and consider the overall market conditions before making investment decisions.',
    link: '#'
  }
]

const nasdaqWeeklyData = [
  { month: 'January', points: 21600 },
  { month: 'February', points: 22100 },
  { month: 'March', points: 22400 },
  { month: 'April', points: 23900 },
  { month: 'May', points: 22800 },
  { month: 'June', points: 22550 }
]

const nasdaqWeeklyConfig = {
  points: {
    label: 'Points'
  }
} satisfies ChartConfig

const NasdaqNews = [
  {
    title: 'Tech stocks lead NASDAQ rally, what to expect next?',
    description:
      'The NASDAQ index has been on a rally, driven primarily by strong performance in the technology sector. This surge can be attributed to factors such as innovation, increased demand for tech products and services, and positive earnings reports from major tech companies. Investors should keep an eye on market trends and company performance to make informed decisions about their investments in the NASDAQ.',
    link: '#'
  },
  {
    title: 'NASDAQ volatility increases, how should investors react?',
    description:
      'The NASDAQ index has experienced increased volatility recently, which can be attributed to various factors such as economic uncertainty, geopolitical tensions, and changes in monetary policy. For investors, it is crucial to stay informed about market developments and consider diversifying their portfolios to mitigate risks associated with volatility in the NASDAQ.',
    link: '#'
  }
]

const nikkeiWeeklyData = [
  { month: 'January', points: 44500 },
  { month: 'February', points: 44006 },
  { month: 'March', points: 44800 },
  { month: 'April', points: 43500 },
  { month: 'May', points: 45822 },
  { month: 'June', points: 47350 }
]

const nikkeiWeeklyConfig = {
  points: {
    label: 'Points'
  }
} satisfies ChartConfig

const NikkeiNews = [
  {
    title: "Nikkei 225 sees significant gains, what's driving the growth?",
    description:
      'The Nikkei 225 index has seen significant gains recently, driven by factors such as strong corporate earnings, economic recovery, and positive investor sentiment. The growth in the Nikkei can also be attributed to increased demand for Japanese products and services, as well as favorable government policies. Investors should consider these factors when evaluating their investment strategies in the Japanese market.',
    link: '#'
  },
  {
    title: 'Nikkei 225 faces challenges amid global economic uncertainty',
    description:
      'The Nikkei 225 index is facing challenges due to global economic uncertainty, which can be attributed to factors such as trade tensions, geopolitical risks, and changes in monetary policy. This uncertainty can lead to increased volatility in the Nikkei, affecting investor confidence and market performance. It is important for investors to stay informed about global economic developments and consider diversifying their portfolios to mitigate risks associated with the Nikkei 225.',
    link: '#'
  }
]

const IndexAlertsCard = ({ className }: { className?: string }) => {
  return (
    <Card className={className}>
      <CardHeader className='flex justify-between'>
        <div className='flex flex-col gap-1'>
          <div className='flex items-center gap-2'>
            <IconPlaceholder
              lucide='ChartColumnBigIcon'
              tabler='IconChartBar'
              hugeicons='ChartColumnBigIcon'
              phosphor='ChartBar'
              remixicon='RiBarChart2Line'
              className='size-6'
            />
            <span className='text-lg font-semibold'>Indices Alerts</span>
          </div>

          <span className='text-muted-foreground text-sm'>
            Check this week&apos;s performance of your selected indices and take necessary actions to achieve your
            targets.
          </span>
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
      <CardContent>
        <Tabs defaultValue='nifty-50' className='flex-1 gap-6'>
          <TabsList variant='line' className='w-full justify-start gap-0 rounded-none py-0'>
            <TabsTrigger
              value='nifty-50'
              className='flex-0 rounded-none border-0 px-3 group-data-[orientation=horizontal]/tabs:after:bottom-0'
            >
              Nifty 50
            </TabsTrigger>
            <TabsTrigger
              value='nasdaq'
              className='flex-0 rounded-none border-0 px-3 group-data-[orientation=horizontal]/tabs:after:bottom-0'
            >
              NASDAQ
            </TabsTrigger>
            <TabsTrigger
              value='nikkei'
              className='flex-0 rounded-none border-0 px-3 group-data-[orientation=horizontal]/tabs:after:bottom-0'
            >
              NIKKEI
            </TabsTrigger>
          </TabsList>

          <TabsContent value='nifty-50' className='flex flex-col justify-between gap-6 text-base'>
            <ChartContainer config={niftyWeeklyConfig} className='h-48 w-full'>
              <AreaChart
                data={niftyWeeklyData}
                margin={{
                  left: 15,
                  right: 15,
                  top: 20,
                  bottom: 5
                }}
                className='stroke-3'
              >
                <defs>
                  <linearGradient id='fillNiftySales' x1='0' y1='0' x2='0' y2='1'>
                    <stop offset='5%' stopColor='var(--chart-2)' stopOpacity={0.4} />
                    <stop offset='95%' stopColor='var(--chart-2)' stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray='3 3' vertical={false} />
                <YAxis hide domain={[25000, 26000]} />
                <XAxis
                  dataKey='month'
                  tickLine={false}
                  tickMargin={8}
                  axisLine={false}
                  tickFormatter={value => value.slice(0, 3)}
                  tick={{ fill: 'var(--muted-foreground)' }}
                />
                <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
                <Area
                  dataKey='points'
                  type='linear'
                  fill='url(#fillNiftySales)'
                  stroke='var(--chart-2)'
                  strokeWidth={2}
                  baseValue={25000}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ChartContainer>
            <div className='flex flex-col gap-2'>
              {NiftyNews.map((news, index) => (
                <a
                  key={index}
                  href={news.link}
                  className='hover:bg-muted bg-muted/70 rounded-md p-4 transition-colors duration-300'
                >
                  <h4 className='font-medium'>{news.title}</h4>
                  <p className='text-muted-foreground line-clamp-2 text-sm'>{news.description}</p>
                </a>
              ))}
            </div>
          </TabsContent>

          <TabsContent value='nasdaq' className='flex flex-col justify-between gap-6 text-base'>
            <ChartContainer config={nasdaqWeeklyConfig} className='h-48 w-full'>
              <AreaChart
                data={nasdaqWeeklyData}
                margin={{
                  left: 15,
                  right: 15,
                  top: 20,
                  bottom: 5
                }}
                className='stroke-3'
              >
                <defs>
                  <linearGradient id='fillNasdaqSales' x1='0' y1='0' x2='0' y2='1'>
                    <stop offset='5%' stopColor='var(--chart-2)' stopOpacity={0.4} />
                    <stop offset='95%' stopColor='var(--chart-2)' stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray='3 3' vertical={false} />
                <YAxis hide domain={[21600, 24000]} />
                <XAxis
                  dataKey='month'
                  tickLine={false}
                  tickMargin={8}
                  axisLine={false}
                  tickFormatter={value => value.slice(0, 3)}
                  tick={{ fill: 'var(--muted-foreground)' }}
                />
                <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
                <Area
                  dataKey='points'
                  type='linear'
                  fill='url(#fillNasdaqSales)'
                  stroke='var(--chart-2)'
                  strokeWidth={2}
                  baseValue={21600}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ChartContainer>
            <div className='flex flex-col gap-2'>
              {NasdaqNews.map((news, index) => (
                <a
                  key={index}
                  href={news.link}
                  className='hover:bg-muted bg-muted/70 rounded-md p-4 transition-colors duration-300'
                >
                  <h4 className='font-medium'>{news.title}</h4>
                  <p className='text-muted-foreground line-clamp-2 text-sm'>{news.description}</p>
                </a>
              ))}
            </div>
          </TabsContent>

          <TabsContent value='nikkei' className='flex flex-col justify-between gap-6 text-base'>
            <ChartContainer config={nikkeiWeeklyConfig} className='h-48 w-full'>
              <AreaChart
                data={nikkeiWeeklyData}
                margin={{
                  left: 15,
                  right: 15,
                  top: 20,
                  bottom: 5
                }}
                className='stroke-3'
              >
                <defs>
                  <linearGradient id='fillNikkeiSales' x1='0' y1='0' x2='0' y2='1'>
                    <stop offset='5%' stopColor='var(--chart-2)' stopOpacity={0.4} />
                    <stop offset='95%' stopColor='var(--chart-2)' stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray='3 3' vertical={false} />
                <YAxis hide domain={[44000, 48000]} />
                <XAxis
                  dataKey='month'
                  tickLine={false}
                  tickMargin={8}
                  axisLine={false}
                  tickFormatter={value => value.slice(0, 3)}
                  tick={{ fill: 'var(--muted-foreground)' }}
                />
                <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
                <Area
                  dataKey='points'
                  type='linear'
                  fill='url(#fillNikkeiSales)'
                  stroke='var(--chart-2)'
                  strokeWidth={2}
                  baseValue={43000}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ChartContainer>
            <div className='flex flex-col gap-2'>
              {NikkeiNews.map((news, index) => (
                <a
                  key={index}
                  href={news.link}
                  className='hover:bg-muted bg-muted/70 rounded-md p-4 transition-colors duration-300'
                >
                  <h4 className='font-medium'>{news.title}</h4>
                  <p className='text-muted-foreground line-clamp-2 text-sm'>{news.description}</p>
                </a>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}

export default IndexAlertsCard
