import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-30/bento-cards-30'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Turn prompts into images'
          description='Describe an idea and watch generated results resolve in seconds.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
