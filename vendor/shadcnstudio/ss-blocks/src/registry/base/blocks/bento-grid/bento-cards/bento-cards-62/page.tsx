import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-62/bento-cards-62'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Switch themes in one click'
          description='Preview the same landing page in every theme, then copy the palette you like.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
