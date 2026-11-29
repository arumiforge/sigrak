import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-66/bento-cards-66'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Bring every team together'
          description='See who is online, spotlight a teammate and invite new people in one place.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
