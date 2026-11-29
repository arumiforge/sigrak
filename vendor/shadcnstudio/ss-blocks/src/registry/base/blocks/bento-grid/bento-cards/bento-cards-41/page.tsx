import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-41/bento-cards-41'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Capture tasks in seconds'
          description='Type it, hit enter, and it lands on the board, ready to move forward.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
