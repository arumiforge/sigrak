import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-09/bento-cards-09'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Sync themes with Figma'
          description='Import from your project or Figma, then export all of your themes back out in one go, keeping design and code in sync.'
          illustrationPosition='bottom'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
