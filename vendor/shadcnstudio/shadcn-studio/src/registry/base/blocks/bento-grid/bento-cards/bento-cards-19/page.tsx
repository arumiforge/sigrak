import BentoCard from '@/registry/base/components/blocks/bento-cards-19/bento-cards-19'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Two rings, two speeds'
          description='Outer and inner dashed rings orbit in opposite directions around your core.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
