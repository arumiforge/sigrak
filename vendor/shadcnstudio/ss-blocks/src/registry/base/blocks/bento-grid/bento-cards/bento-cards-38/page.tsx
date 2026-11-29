import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-38/bento-cards-38'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='One source of truth for tokens'
          description='Designers and developers share the same tokens, so design and code never drift apart.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
