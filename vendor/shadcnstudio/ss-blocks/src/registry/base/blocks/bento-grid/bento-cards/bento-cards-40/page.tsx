import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-40/bento-cards-40'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Plan work your way'
          description="Drag tasks across the board and watch your team's progress update as you go."
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
