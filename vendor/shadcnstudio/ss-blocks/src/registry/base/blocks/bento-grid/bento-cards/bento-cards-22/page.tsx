import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-22/bento-cards-22'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Watch payments land instantly'
          description='See every payment appear the moment it clears, with who paid and how much.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
