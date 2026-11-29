import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-03/bento-cards-03'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-lg px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Search across docs and tasks'
          description='Ask once and get answers from your documents and tasks, ready to open.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
