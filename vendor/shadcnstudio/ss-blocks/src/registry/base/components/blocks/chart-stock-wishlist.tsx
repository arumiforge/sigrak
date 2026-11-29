'use client'

import { Area, AreaChart, XAxis, YAxis } from 'recharts'

import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { type ChartConfig, ChartContainer } from '@/components/ui/chart'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

import { cn } from '@/lib/utils'

// Crypto market data
const chartData = [
  { date: 'Mar 2, 2026', BTC: 91200, ETH: 3420, SOL: 182.0, DOGE: 0.412, AVAX: 38.5, DOT: 9.4 },
  { date: 'Mar 3, 2026', BTC: 92800, ETH: 3380, SOL: 185.4, DOGE: 0.408, AVAX: 37.9, DOT: 9.7 },
  { date: 'Mar 4, 2026', BTC: 94100, ETH: 3310, SOL: 188.7, DOGE: 0.401, AVAX: 37.2, DOT: 10.0 },
  { date: 'Mar 5, 2026', BTC: 93500, ETH: 3290, SOL: 191.2, DOGE: 0.395, AVAX: 36.8, DOT: 10.3 },
  { date: 'Mar 6, 2026', BTC: 95300, ETH: 3260, SOL: 194.8, DOGE: 0.389, AVAX: 36.1, DOT: 10.5 },
  { date: 'Mar 7, 2026', BTC: 96700, ETH: 3240, SOL: 196.3, DOGE: 0.382, AVAX: 35.6, DOT: 10.8 },
  { date: 'Mar 8, 2026', BTC: 98200, ETH: 3195, SOL: 199.1, DOGE: 0.374, AVAX: 35.0, DOT: 11.2 }
]

const tabs = [
  {
    name: 'Trending',
    stocks: [
      {
        ticker: 'BTC',
        description: 'Bitcoin',
        value: 98200,
        change: '+7.68%',
        changeType: 'positive' as const
      },
      {
        ticker: 'ETH',
        description: 'Ethereum',
        value: 3195,
        change: '-6.57%',
        changeType: 'negative' as const
      },
      {
        ticker: 'SOL',
        description: 'Solana',
        value: 199.1,
        change: '+9.40%',
        changeType: 'positive' as const
      }
    ]
  },
  {
    name: 'Altcoins',
    stocks: [
      {
        ticker: 'DOGE',
        description: 'Dogecoin',
        value: 0.374,
        change: '-9.22%',
        changeType: 'negative' as const
      },
      {
        ticker: 'AVAX',
        description: 'Avalanche',
        value: 35.0,
        change: '-9.09%',
        changeType: 'negative' as const
      },
      {
        ticker: 'DOT',
        description: 'Polkadot',
        value: 9.4,
        change: '+3.15%',
        changeType: 'positive' as const
      }
    ]
  }
]

const chartConfig = {} satisfies ChartConfig

type StockCardProps = {
  ticker: string
  description: string
  value: number
  change: string
  changeType: 'positive' | 'negative'
}

const StockCard = ({ ticker, description, value, change, changeType }: StockCardProps) => {
  const isPositive = changeType === 'positive'
  const chartColor = isPositive ? 'var(--color-green-500)' : 'var(--destructive)'
  const textColor = isPositive ? 'text-green-600 dark:text-green-400' : 'text-destructive'

  const values = chartData.map(d => d[ticker as keyof typeof d] as number)
  const minValue = Math.min(...values)
  const maxValue = Math.max(...values)
  const padding = (maxValue - minValue) * 0.1
  const yAxisDomain: [number, number] = [minValue - padding, maxValue + padding]

  return (
    <div className='flex items-center justify-between py-3'>
      <div className='flex flex-col gap-0.5'>
        <span className='text-muted-foreground text-sm font-medium'>{description}</span>
        <div className='flex items-baseline gap-2'>
          <span className='text-base font-semibold'>${value}</span>
          <span className={cn('text-xs font-medium', textColor)}>{change}</span>
        </div>
      </div>

      <ChartContainer config={chartConfig} className='pointer-events-none h-12 w-30'>
        <AreaChart data={chartData} margin={{ top: 2, right: 0, bottom: 2, left: 0 }}>
          <defs>
            <linearGradient id={`gradient-${ticker}`} x1='0' y1='0' x2='0' y2='1'>
              <stop offset='0%' stopColor={chartColor} stopOpacity={0.3} />
              <stop offset='100%' stopColor={chartColor} stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis dataKey='date' hide />
          <YAxis domain={yAxisDomain} hide />
          <Area
            dataKey={ticker}
            type='monotone'
            fill={`url(#gradient-${ticker})`}
            stroke={chartColor}
            strokeWidth={1.5}
            dot={false}
            activeDot={false}
          />
        </AreaChart>
      </ChartContainer>
    </div>
  )
}

const ChartStockWatchlistTabs = ({ className }: { className?: string }) => {
  const totalValue = 38452.8
  const totalChange = -612.4
  const totalChangePercent = -1.57

  return (
    <Card className={cn('w-full max-w-md', className)}>
      <CardHeader>
        <p className='text-muted-foreground text-sm'>Crypto Portfolio</p>
        <p className='text-2xl font-semibold'>${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
        <p
          className={cn(
            'text-sm font-medium',
            totalChange >= 0 ? 'text-green-600 dark:text-green-400' : 'text-destructive'
          )}
        >
          {totalChange >= 0 ? '+' : ''}${totalChange.toFixed(2)} ({totalChangePercent}%){' '}
          <span className='text-muted-foreground'>Today</span>
        </p>
      </CardHeader>

      <CardContent>
        <Tabs defaultValue={tabs[0].name.toLowerCase().replace(' ', '-')} className='w-full'>
          <TabsList className='w-full'>
            {tabs.map(tab => (
              <TabsTrigger key={tab.name} value={tab.name.toLowerCase().replace(' ', '-')}>
                {tab.name}
              </TabsTrigger>
            ))}
          </TabsList>

          {tabs.map(tab => (
            <TabsContent key={tab.name} value={tab.name.toLowerCase().replace(' ', '-')}>
              <div className='divide-y'>
                {tab.stocks.map(stock => (
                  <StockCard key={stock.ticker} {...stock} />
                ))}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </CardContent>
    </Card>
  )
}

export default ChartStockWatchlistTabs
