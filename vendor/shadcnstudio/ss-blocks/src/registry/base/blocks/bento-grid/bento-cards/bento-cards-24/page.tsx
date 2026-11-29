import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-24/bento-cards-24'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Trusted by teams everywhere'
          description='Show the brands that rely on you in a smooth, always-moving reel of logos.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
