import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-54/bento-cards-54'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Sign in with a touch'
          description='Passkeys verify the person and the site in one touch, with no passwords to phish, reuse or reset.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
