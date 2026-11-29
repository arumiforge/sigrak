import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-17/bento-cards-17'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Orbit your brand ecosystem'
          description='Two rotating logo rings orbit your central brand, showcasing integrations dynamically.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
