'use client'

import BentoCard from '@/components/shadcn-studio/blocks/bento-cards-02/bento-cards-02'

const BentoCardsPreview = () => {
  return (
    <div className='mx-auto max-w-lg px-4 py-8 sm:px-6 sm:py-16 lg:px-8'>
      <div className='h-95'>
        <BentoCard
          title='Go from idea to working result'
          description='Turn a rough idea into a prompt, generate code with AI, and see the result.'
        />
      </div>
    </div>
  )
}

export default BentoCardsPreview
