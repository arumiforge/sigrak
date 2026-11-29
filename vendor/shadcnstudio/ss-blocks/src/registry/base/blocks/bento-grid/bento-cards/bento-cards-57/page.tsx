import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-57/bento-cards-57'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='One design, every theme'
          description='Variables and modes restyle a whole design in one switch, so colors and radius never drift between themes.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
