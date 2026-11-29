import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-44/bento-cards-44'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Trade with the pulse'
          description='Follow every tick with live candles, volume and a watchlist that never sleeps.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
