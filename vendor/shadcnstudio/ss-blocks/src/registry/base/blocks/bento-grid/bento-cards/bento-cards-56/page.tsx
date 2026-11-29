import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-56/bento-cards-56'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Layouts that adapt as they grow'
          description='Auto layout reflows every child as a frame is resized, so spacing, direction and sizing stay consistent.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
