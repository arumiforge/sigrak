import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import { Marquee } from '@/components/shadcn-studio/illustrations/marquee/marquee'

import { cn } from '@/lib/utils'

type TickerItem = {
  symbol: string
  price: string
  change: string
  trend: 'up' | 'down'
}

type TickerRow = {
  items: TickerItem[]
  duration?: number
  reverse?: boolean
}

const rows: TickerRow[] = [
  {
    items: [
      { symbol: 'AAPL', price: '$214.03', change: '+1.24%', trend: 'up' },
      { symbol: 'MSFT', price: '$412.67', change: '+0.86%', trend: 'up' },
      { symbol: 'NVDA', price: '$121.79', change: '+2.31%', trend: 'up' },
      { symbol: 'GOOG', price: '$168.52', change: '+0.94%', trend: 'up' },
      { symbol: 'AMZN', price: '$187.40', change: '+1.05%', trend: 'up' },
      { symbol: 'META', price: '$521.18', change: '+1.72%', trend: 'up' }
    ]
  },
  {
    items: [
      { symbol: 'TSLA', price: '$178.32', change: '-2.14%', trend: 'down' },
      { symbol: 'NFLX', price: '$642.95', change: '-0.78%', trend: 'down' },
      { symbol: 'AMD', price: '$142.61', change: '-1.36%', trend: 'down' },
      { symbol: 'INTC', price: '$31.47', change: '-3.02%', trend: 'down' },
      { symbol: 'BA', price: '$196.83', change: '-0.65%', trend: 'down' },
      { symbol: 'DIS', price: '$104.29', change: '-1.19%', trend: 'down' }
    ],
    duration: 50,
    reverse: true
  },
  {
    items: [
      { symbol: 'BTC', price: '$67,412', change: '+3.42%', trend: 'up' },
      { symbol: 'ETH', price: '$3,518', change: '+2.18%', trend: 'up' },
      { symbol: 'SOL', price: '$168.90', change: '+4.05%', trend: 'up' },
      { symbol: 'JPM', price: '$212.36', change: '+0.52%', trend: 'up' },
      { symbol: 'V', price: '$279.14', change: '+0.88%', trend: 'up' },
      { symbol: 'PYPL', price: '$76.21', change: '+1.47%', trend: 'up' }
    ],
    duration: 55
  }
]

const StockTickerIllustration = () => {
  return (
    <div className='group/marquee grid w-full grid-cols-1'>
      {rows.map((row, rowIndex) => (
        <Marquee
          key={rowIndex}
          gap={1.25}
          duration={row.duration}
          reverse={row.reverse}
          className='[.group\/marquee:hover_&>div]:paused mask-[linear-gradient(to_right,transparent,black_5%,black_95%,transparent)] py-2'
        >
          {row.items.map(item => (
            <span
              key={item.symbol}
              className='bg-card flex items-center gap-2 rounded-md border px-3 py-1.5 font-mono text-sm'
            >
              <span className='font-semibold'>{item.symbol}</span>
              <span className='text-muted-foreground'>{item.price}</span>
              <span
                className={cn(
                  'flex items-center gap-0.5 font-medium [&>svg]:size-3.5',
                  item.trend === 'up' ? 'text-green-600 dark:text-green-400' : 'text-destructive'
                )}
              >
                {item.trend === 'up' ? (
                  <IconPlaceholder
                    lucide='TrendingUpIcon'
                    tabler='IconTrendingUp'
                    hugeicons='TradeUpIcon'
                    phosphor='TrendUpIcon'
                    remixicon='RiArrowRightUpLongLine'
                  />
                ) : (
                  <IconPlaceholder
                    lucide='TrendingDownIcon'
                    tabler='IconTrendingDown'
                    hugeicons='TradeDownIcon'
                    phosphor='TrendDownIcon'
                    remixicon='RiArrowRightDownLongLine'
                  />
                )}
                {item.change}
              </span>
            </span>
          ))}
        </Marquee>
      ))}
    </div>
  )
}

export type BentoCardProps = {
  title: string
  description: string
  illustrationPosition?: 'top' | 'bottom'
  className?: string
}

const BentoCard = ({ title, description, illustrationPosition = 'top', className }: BentoCardProps) => {
  const illustrationSlot = (
    <div aria-hidden='true' className='flex min-h-0 flex-1 items-center justify-center overflow-hidden'>
      <StockTickerIllustration />
    </div>
  )

  return (
    <Card className={cn('size-full min-h-0 overflow-hidden', className)}>
      <CardContent className='flex h-full min-h-0 flex-col gap-6'>
        {illustrationPosition === 'top' && illustrationSlot}
        <div className='flex shrink-0 flex-col gap-2'>
          <CardTitle className='text-lg font-semibold'>{title}</CardTitle>
          <CardDescription className='text-sm'>{description}</CardDescription>
        </div>
        {illustrationPosition === 'bottom' && illustrationSlot}
      </CardContent>
    </Card>
  )
}

export default BentoCard
