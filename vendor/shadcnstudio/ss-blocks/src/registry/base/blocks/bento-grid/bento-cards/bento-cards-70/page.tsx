import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-70/bento-cards-70'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Publish in one click'
          description='Watch your site build, deploy and go live with its domain and scores, all from a single click.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
