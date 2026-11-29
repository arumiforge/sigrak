import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-48/bento-cards-48'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Ship with confidence'
          description='Watch checks pass, reviews land and your pull request merge into main, all from one live view.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
