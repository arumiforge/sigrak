import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-33/bento-cards-33'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Collaborate in real time'
          description='See who is online and where they are working as the conversation unfolds.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
