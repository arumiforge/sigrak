import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-28/bento-cards-28'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Agents that show their work'
          description='Follow every step as your agent researches, drafts and delivers the result.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
