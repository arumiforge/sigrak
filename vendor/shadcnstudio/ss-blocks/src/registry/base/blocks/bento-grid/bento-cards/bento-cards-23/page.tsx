import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-23/bento-cards-23'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Showcase your best work'
          description='Put your gallery front and center with a smooth, always-moving reel of images.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
