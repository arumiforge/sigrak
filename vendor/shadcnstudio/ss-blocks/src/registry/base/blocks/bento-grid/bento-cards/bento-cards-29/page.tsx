import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-29/bento-cards-29'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Run commands with confidence'
          description='Stream build and deploy output line by line, with clear success and error states.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
