import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-47/bento-cards-47'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Code at the speed of thought'
          description='Ask in plain words, review the diff and accept with one key while your AI pair writes the code.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
