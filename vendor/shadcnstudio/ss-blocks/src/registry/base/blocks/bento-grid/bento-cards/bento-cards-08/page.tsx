import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-08/bento-cards-08'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-lg px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Route telemetry to any destination'
          description='Split telemetry between S3 and your SIEM, with live throughput rates for each.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
