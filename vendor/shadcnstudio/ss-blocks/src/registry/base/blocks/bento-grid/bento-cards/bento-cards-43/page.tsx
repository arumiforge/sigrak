import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-43/bento-cards-43'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Feel your traffic live'
          description='Watch visitors arrive in real time and see which pages they love.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
