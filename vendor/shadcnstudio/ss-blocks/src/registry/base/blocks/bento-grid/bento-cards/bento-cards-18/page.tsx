import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-18/bento-cards-18'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='One ring, six tools'
          description='A single orbiting ring of essential dev tools around your brand center.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
