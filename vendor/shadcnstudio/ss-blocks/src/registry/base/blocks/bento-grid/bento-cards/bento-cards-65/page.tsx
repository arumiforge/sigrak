import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-65/bento-cards-65'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Meet without the friction'
          description='Join the call, follow live captions and keep everyone in view, all in one window.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
