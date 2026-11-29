'use client'

import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts'

import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

import { cn } from '@/lib/utils'

const ProfitAndLossData = [
  { month: 'January', profitAndLoss: 37000 },
  { month: 'February', profitAndLoss: 33000 },
  { month: 'March', profitAndLoss: 35000 },
  { month: 'April', profitAndLoss: 36700 },
  { month: 'May', profitAndLoss: 38500 },
  { month: 'June', profitAndLoss: 42574 },
  { month: 'July', profitAndLoss: 42323 },
  { month: 'August', profitAndLoss: 38069 },
  { month: 'September', profitAndLoss: 41696 },
  { month: 'October', profitAndLoss: 44536 },
  { month: 'November', profitAndLoss: 45656 },
  { month: 'December', profitAndLoss: 47232 }
]

const ProfitAndLossConfig = {
  profitAndLoss: {
    label: 'P&L'
  }
} satisfies ChartConfig

const StockData = [
  {
    name: 'Alience',
    shares: 130,
    value: 41000,
    percentage: -37.5
  },
  {
    name: 'Foogle',
    shares: 80,
    value: 32000,
    percentage: 25.4
  },
  {
    name: 'Mike',
    shares: 15,
    value: 35000,
    percentage: 130.4
  }
]

const MutualFundData = [
  {
    name: 'Hippon India Equity Fund',
    avgNav: 25.36,
    investedAmount: 5000,
    return: 12.5
  },
  {
    name: 'JCJC Prudential Small Cap Fund',
    avgNav: 15.42,
    investedAmount: 3000,
    return: -50
  },
  {
    name: 'Janguard Flexi Cap Fund',
    avgNav: 445.42,
    investedAmount: 25000,
    return: -10
  }
]

const PAndLCard = ({ className }: { className?: string }) => {
  return (
    <Card className={className}>
      <CardHeader className='flex flex-col gap-1'>
        <span className='text-muted-foreground text-base'>P&L</span>
        <span className='text-2xl font-semibold'>$50,232</span>
      </CardHeader>
      <CardContent>
        <ChartContainer config={ProfitAndLossConfig} className='min-h-48 w-full'>
          <AreaChart
            data={ProfitAndLossData}
            margin={{
              left: 10,
              right: 10,
              top: 20,
              bottom: 5
            }}
            className='stroke-3'
          >
            <defs>
              <linearGradient id='fillProfitAndLoss' x1='0' y1='0' x2='0' y2='1'>
                <stop offset='5%' stopColor='var(--chart-2)' stopOpacity={0.4} />
                <stop offset='95%' stopColor='var(--chart-2)' stopOpacity={0.05} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray='5 4' vertical={false} />
            <YAxis hide domain={[28000, 48000]} />
            <XAxis
              dataKey='month'
              tickLine={false}
              tickMargin={8}
              axisLine={false}
              minTickGap={15}
              tickFormatter={value => value.slice(0, 3)}
              tick={{ fill: 'var(--muted-foreground)' }}
            />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent formatter={value => [`$${value as number} P&L`]} />}
            />
            <Area
              dataKey='profitAndLoss'
              type='linear'
              fill='url(#fillProfitAndLoss)'
              stroke='var(--chart-2)'
              strokeWidth={2}
              baseValue={28000}
              isAnimationActive={false}
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
      <CardContent>
        <Tabs defaultValue='stocks' className='flex-1 gap-4'>
          <TabsList variant='line' className='w-full justify-start gap-0 rounded-none border-b p-0'>
            <TabsTrigger
              value='stocks'
              className='flex-0 rounded-none border-0 px-4 group-data-[orientation=horizontal]/tabs:after:-bottom-px'
            >
              Stocks
            </TabsTrigger>
            <TabsTrigger
              value='mutualFunds'
              className='flex-0 rounded-none border-0 px-4 group-data-[orientation=horizontal]/tabs:after:-bottom-px'
            >
              Mutual Funds
            </TabsTrigger>
          </TabsList>

          <TabsContent value='stocks' className='flex flex-col justify-between gap-2 text-base'>
            {StockData.map(stock => (
              <div key={stock.name} className='flex flex-col pb-2 not-last:border-b'>
                <div className='flex items-center justify-between'>
                  <span className='font-medium'>{stock.name}</span>
                  <span className={cn('text-sm', stock.percentage > 0 ? 'text-green-600' : 'text-red-600')}>
                    {stock.percentage > 0 ? '+' : ''}
                    {stock.percentage}%
                  </span>
                </div>
                <div className='text-muted-foreground flex justify-between text-sm'>
                  <span>{stock.shares} shares</span>
                  <span className='font-medium'>${stock.value}</span>
                </div>
              </div>
            ))}
          </TabsContent>

          <TabsContent value='mutualFunds' className='flex flex-col justify-between gap-2 text-base'>
            {MutualFundData.map(fund => (
              <div key={fund.name} className='flex flex-col pb-2 not-last:border-b'>
                <div className='flex items-center justify-between'>
                  <span className='font-medium'>{fund.name}</span>
                  <span className={cn('text-sm', fund.return > 0 ? 'text-green-600' : 'text-red-600')}>
                    {fund.return > 0 ? '+' : ''}
                    {fund.return}%
                  </span>
                </div>
                <div className='text-muted-foreground flex justify-between text-sm'>
                  <span>avg. NAV {fund.avgNav}</span>
                  <span className='font-medium'>${fund.investedAmount}</span>
                </div>
              </div>
            ))}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}

export default PAndLCard
