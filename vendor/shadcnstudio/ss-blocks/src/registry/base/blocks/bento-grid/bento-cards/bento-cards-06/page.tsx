import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-06/bento-cards-06'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Export enriched data'
          description='Pick fields like industry, headcount, and work mail and export them to a CSV.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
