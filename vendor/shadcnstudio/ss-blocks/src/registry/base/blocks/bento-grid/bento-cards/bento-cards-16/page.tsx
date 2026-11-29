import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-16/bento-cards-16'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Choose your UI primitives'
          description='Build on Base UI or Radix UI primitives with the same components either way.'
          illustrationPosition='bottom'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
