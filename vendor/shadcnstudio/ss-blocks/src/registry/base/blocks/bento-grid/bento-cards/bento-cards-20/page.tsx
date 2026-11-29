import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-20/bento-cards-20'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Three rings, one ecosystem'
          description='Three concentric orbits of tools and frameworks converge on your central brand.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
