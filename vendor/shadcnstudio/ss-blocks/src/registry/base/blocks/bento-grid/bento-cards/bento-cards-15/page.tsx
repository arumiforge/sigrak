import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-15/bento-cards-15'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-lg px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Plug into your stack'
          description='Bring Shadcn, React, Next.js, and Claude together in one connected workflow.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
