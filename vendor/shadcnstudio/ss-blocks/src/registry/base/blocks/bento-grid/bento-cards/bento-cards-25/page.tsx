import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-25/bento-cards-25'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Customize every detail'
          description='Let users explore and tweak every design token from one simple, visual control.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
