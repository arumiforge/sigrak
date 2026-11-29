import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-71/bento-cards-71'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Content that updates your site'
          description='Edit a post in the CMS and watch every page that uses it update the moment you publish.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
