import OiRankingCard from '@/components/shadcn-studio/blocks/widget-component-27/widget-component-27'

const positions = [
  { id: 'tatasteel-165-ce', underlying: 'TATASTEEL', symbol: 'TATASTEEL 165 CE', changePercent: 22.6 },
  { id: 'banknifty-51000-pe', underlying: 'BANKNIFTY', symbol: 'BANKNIFTY 51000 PE', changePercent: 18.7 },
  { id: 'naturalgas-fut', underlying: 'NATURALGAS', symbol: 'NATURALGAS FUT', changePercent: 15.2 },
  { id: 'nifty-25200-ce', underlying: 'NIFTY', symbol: 'NIFTY 25200 CE', changePercent: 12.4 },
  { id: 'silver-fut', underlying: 'SILVER', symbol: 'SILVER FUT', changePercent: 9.1 },
  { id: 'copper-fut', underlying: 'COPPER', symbol: 'COPPER FUT', changePercent: 7.3 }
]

const WidgetCardPreview = () => {
  return (
    <div className='mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-16'>
      <div className='flex justify-center'>
        <OiRankingCard title='Top OI Gainers' positions={positions} className='w-full max-w-150' />
      </div>
    </div>
  )
}

export default WidgetCardPreview
