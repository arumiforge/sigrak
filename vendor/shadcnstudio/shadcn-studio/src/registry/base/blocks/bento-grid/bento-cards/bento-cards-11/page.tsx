import BentoCard from '@/registry/base/components/blocks/bento-cards-11/bento-cards-11'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Install with one command'
          description='Run a single command and watch everything install right in your terminal.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
