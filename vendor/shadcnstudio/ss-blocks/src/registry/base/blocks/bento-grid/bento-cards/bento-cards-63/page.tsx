import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-63/bento-cards-63'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Watch your savings grow'
          description='Track every deposit and milestone as your goal fills up, right from your phone.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
