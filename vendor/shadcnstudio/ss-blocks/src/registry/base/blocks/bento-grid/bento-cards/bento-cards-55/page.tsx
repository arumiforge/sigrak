import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-55/bento-cards-55'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Never miss an incident'
          description='Alerts page the right person, escalate automatically when no one responds, and track every step to resolution.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
