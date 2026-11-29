import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-49/bento-cards-49'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Resolve conflicts in a click'
          description='See both sides of every conflict and combine them into a clean merge without leaving your flow.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
