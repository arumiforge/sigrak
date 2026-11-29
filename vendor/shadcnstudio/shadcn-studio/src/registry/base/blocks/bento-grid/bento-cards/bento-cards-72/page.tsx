import BentoCard from '@/registry/base/components/blocks/bento-cards-72/bento-cards-72'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Get paid, start to finish'
          description="Send an invoice, track when it's viewed and see it paid, all in one place."
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
