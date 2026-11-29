import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-69/bento-cards-69'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Design once, fit every screen'
          description='Switch between desktop, tablet and phone and watch your page reflow at every breakpoint.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
