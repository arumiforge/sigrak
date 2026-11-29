import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-52/bento-cards-52'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Tap to pay, anywhere'
          description='Accept contactless payments with instant authorization, built-in fraud checks and live settlement.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
