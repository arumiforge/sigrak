import BentoCard from '@/registry/base/components/blocks/bento-cards-10/bento-cards-10'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Switch themes instantly'
          description='Toggle light and dark mode and preview every theme as it rotates into view.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
