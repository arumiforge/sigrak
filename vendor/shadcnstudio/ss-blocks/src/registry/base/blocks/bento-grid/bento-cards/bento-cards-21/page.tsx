import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-21/bento-cards-21'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Track the market in real time'
          description='Follow prices and percentage changes across stocks and crypto in one live ticker.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
