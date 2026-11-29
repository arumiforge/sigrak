import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-42/bento-cards-42'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Revenue, at a glance'
          description='Track growth with live charts, trends and goals in one dashboard tile.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
