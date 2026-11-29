import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-34/bento-cards-34'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Prompt with a smarter composer'
          description='Type, attach files and pick a model from one clean, focused input.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
