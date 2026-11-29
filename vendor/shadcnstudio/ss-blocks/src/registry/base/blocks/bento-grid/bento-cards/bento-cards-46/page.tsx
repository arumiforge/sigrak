import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-46/bento-cards-46'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Track every delivery'
          description='Watch each driver move across the map, with an ETA that updates as they go.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
