import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-59/bento-cards-59'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='One component, every state'
          description='Switch type, size and state on a component set and watch every variant update instantly in your design.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
