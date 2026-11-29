import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-26/bento-cards-26'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='From views to orders'
          description='Turn product views into purchases and watch the activity flow in live.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
