import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-39/bento-cards-39'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Your whole team, in one orbit'
          description='See who is in your workspace at a glance, then expand to meet everyone on your plan.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
