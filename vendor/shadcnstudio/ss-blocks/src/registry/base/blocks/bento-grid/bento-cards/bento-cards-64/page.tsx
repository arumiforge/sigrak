import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-64/bento-cards-64'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Control every room'
          description='Set the temperature and mode for each room and watch your whole home respond.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
