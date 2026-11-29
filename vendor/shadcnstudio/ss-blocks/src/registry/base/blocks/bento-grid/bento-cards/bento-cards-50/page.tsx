import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-50/bento-cards-50'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Release without the busywork'
          description='Release notes write themselves from merged pull requests. Bump the version and publish in one click.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
