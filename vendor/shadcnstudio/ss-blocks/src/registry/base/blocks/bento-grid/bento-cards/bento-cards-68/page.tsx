import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-68/bento-cards-68'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Finish tasks at full speed'
          description='Watch every task take off, cross the checkpoint and land as completed.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
