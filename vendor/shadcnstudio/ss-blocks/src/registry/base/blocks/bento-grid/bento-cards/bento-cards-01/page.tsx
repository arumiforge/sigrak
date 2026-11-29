import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-01/bento-cards-01'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Distribute data everywhere'
          description='Stream database changes to caches, CDNs, and backups, no extra pipelines.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
