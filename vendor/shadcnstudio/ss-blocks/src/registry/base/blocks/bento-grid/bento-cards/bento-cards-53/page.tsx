import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-53/bento-cards-53'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Board in one scan'
          description='Verify check-in, security and seat in a single scan, with live boarding status for every passenger.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
