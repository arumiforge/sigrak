import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-27/bento-cards-27'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Answers that stream in live'
          description='Watch replies appear token by token, with stop and regenerate controls built in.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
