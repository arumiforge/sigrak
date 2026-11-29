import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-32/bento-cards-32'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Keep the whole team in sync'
          description='Chat with your team in one thread, with live typing and per-member colors.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
