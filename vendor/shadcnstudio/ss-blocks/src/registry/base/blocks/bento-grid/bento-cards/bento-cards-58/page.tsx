import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-58/bento-cards-58'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Design together, live'
          description='Every cursor, selection and edit shows up for the whole team in real time, so nobody waits on a handoff.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
