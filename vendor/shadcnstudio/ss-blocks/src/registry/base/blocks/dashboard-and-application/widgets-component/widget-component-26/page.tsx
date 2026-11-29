import TopOptionPositionsCard from '@/components/shadcn-studio/blocks/widget-component-26/widget-component-26'

const positions = [
  {
    id: 'tatasteel-165-ce',
    symbol: 'TATASTEEL 165 CE',
    underlying: 'TATASTEEL',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/tata-steel.png',
    avatarClassName: 'bg-sky-600/10 text-sky-600 dark:bg-sky-400/10 dark:text-sky-400',
    lots: 1,
    expiry: 'Aug 27, 2026',
    invested: '$24,000.00',
    pnl: '$14,396.55',
    isPositive: true
  },
  {
    id: 'nifty-25200-ce',
    symbol: 'NIFTY 25200 CE',
    underlying: 'NIFTY',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/nifty.png',
    avatarClassName: 'bg-foreground/10 text-foreground',
    lots: 3,
    expiry: 'Aug 27, 2026',
    invested: '$21,375.00',
    pnl: '$6,216.28',
    isPositive: true
  },
  {
    id: 'banknifty-52000-ce',
    symbol: 'BANKNIFTY 52000 CE',
    underlying: 'BANKNIFTY',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/bank-nifty.png',
    avatarClassName: 'bg-blue-600/10 text-blue-600 dark:bg-blue-400/10 dark:text-blue-400',
    lots: 4,
    expiry: 'Aug 27, 2026',
    invested: '$18,600.00',
    pnl: '$2,656.46',
    isPositive: true
  },
  {
    id: 'finnifty-24500-ce',
    symbol: 'FINNIFTY 24500 CE',
    underlying: 'FINNIFTY',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/fin-nifty.png',
    avatarClassName: 'bg-purple-600/10 text-purple-600 dark:bg-purple-400/10 dark:text-purple-400',
    lots: 5,
    expiry: 'Aug 27, 2026',
    invested: '$12,860.00',
    pnl: '-$3,291.28',
    isPositive: false
  }
]

const WidgetCardPreview = () => {
  return (
    <div className='mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-16'>
      <div className='flex justify-center'>
        <TopOptionPositionsCard title='Top Call Positions' positions={positions} className='w-full max-w-150' />
      </div>
    </div>
  )
}

export default WidgetCardPreview
