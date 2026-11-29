import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-73/bento-cards-73'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Let people book you'
          description='Share one link, let guests pick a time and get a confirmation, with no back and forth.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
