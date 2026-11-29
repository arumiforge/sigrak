import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-13/bento-cards-13'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Copy a prompt, build anywhere'
          description='Copy one prompt and send it straight to V0, Bolt, or Lovable to start building.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
