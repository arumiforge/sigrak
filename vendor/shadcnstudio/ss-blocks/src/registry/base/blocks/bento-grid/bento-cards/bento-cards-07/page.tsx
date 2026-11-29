import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-07/bento-cards-07'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-lg px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Filter logs in your pipeline'
          description='Dedupe and drop noisy logs on the way, with live transfer rates as data flows.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
