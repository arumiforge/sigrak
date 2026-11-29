import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-51/bento-cards-51'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Know who changed what'
          description='Hover any line to see who wrote it, when and why. Every change traces back to its commit.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
