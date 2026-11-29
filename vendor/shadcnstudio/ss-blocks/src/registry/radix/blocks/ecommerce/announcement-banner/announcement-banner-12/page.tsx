'use client'

import { useState } from 'react'

import { Button } from '@/components/ui/button'

const AnnouncementBannerPage = () => {
  const [isVisible, setIsVisible] = useState(true)

  if (!isVisible) return null

  return (
    <div className='flex h-150 items-start justify-center p-8'>
      <div className='bg-muted mt-auto flex w-242 items-center justify-between gap-4 rounded-md px-5 py-4 max-md:flex-col max-md:items-start'>
        <div>
          <h4 className='text-xl font-semibold'>Start your journey today.</h4>
          <p className='text-muted-foreground text-base'>Unlock full access and enjoy unlimited updates.</p>
        </div>
        <div className='flex gap-4'>
          <Button variant='outline' onClick={() => setIsVisible(false)} className='not-dark:not-hover:bg-white'>
            Try for free
          </Button>
          <Button>Upgrade Now</Button>
        </div>
      </div>
    </div>
  )
}

export default AnnouncementBannerPage
