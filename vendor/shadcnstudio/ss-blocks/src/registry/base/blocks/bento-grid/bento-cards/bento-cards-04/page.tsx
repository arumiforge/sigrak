import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-04/bento-cards-04'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Ship on any framework'
          description='Deliver media, functions, and databases from one hub on any framework.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
