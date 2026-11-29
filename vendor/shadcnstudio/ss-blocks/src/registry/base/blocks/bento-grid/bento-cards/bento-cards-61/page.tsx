import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-61/bento-cards-61'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Draw curves with the pen'
          description='Drag anchors and handles to reshape a vector path, with every point and coordinate updating live as you draw.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
