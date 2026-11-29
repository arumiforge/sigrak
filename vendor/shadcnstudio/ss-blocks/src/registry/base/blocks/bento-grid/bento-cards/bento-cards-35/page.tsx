import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-35/bento-cards-35'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Ship from design to production'
          description='One prompt turns your Figma file into deployed code, a database, an API and docs.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
