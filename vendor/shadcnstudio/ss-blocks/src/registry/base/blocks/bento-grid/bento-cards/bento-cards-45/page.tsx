import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-45/bento-cards-45'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Track every step'
          description='Follow your order from the kitchen to your door in real time, with live ETA updates and every status change as it happens.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
