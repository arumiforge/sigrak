import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-05/bento-cards-05'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Export filtered leads'
          description='Filter by title, function, and seniority, then export the leads in one go.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
