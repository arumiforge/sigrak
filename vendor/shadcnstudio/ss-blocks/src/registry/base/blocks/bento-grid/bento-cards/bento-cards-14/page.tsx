import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-14/bento-cards-14'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Connect your design workflow'
          description='Link your logo and design files to every Figma workflow tool from one place.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
