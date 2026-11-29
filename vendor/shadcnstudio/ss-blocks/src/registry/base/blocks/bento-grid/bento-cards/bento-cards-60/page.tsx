import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-60/bento-cards-60'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Click through your flow'
          description='Wire screens together with interactions, then click any button to play the prototype straight from the canvas.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
