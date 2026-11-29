import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-31/bento-cards-31'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Conversations that keep flowing'
          description='Keep every exchange moving as new messages land and earlier ones fade away.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
