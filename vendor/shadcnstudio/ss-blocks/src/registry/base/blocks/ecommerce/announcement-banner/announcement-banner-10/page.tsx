'use client'
import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'

const AnnouncementBannerPage = () => {
  const [isVisible, setIsVisible] = useState(true)

  if (!isVisible) return null

  return (
    <div className='flex h-150 items-start justify-center p-8'>
      <div className='bg-muted mt-auto flex w-242 items-center justify-between gap-4 rounded-md px-5 py-4 max-md:flex-col max-md:items-start'>
        <div className='flex items-center gap-3.75 max-sm:flex-col max-sm:items-start'>
          <Avatar className='size-10.5 after:border-none max-sm:size-8'>
            <AvatarFallback className='bg-primary/10'>
              <IconPlaceholder
                lucide='CookieIcon'
                tabler='IconCookie'
                hugeicons='CookieIcon'
                phosphor='CookieIcon'
                remixicon='RiCookieLine'
                className='text-foreground size-6.5 max-sm:size-5'
              />
            </AvatarFallback>
          </Avatar>
          <h4 className='font-medium sm:text-xl'>
            We use third-party{' '}
            <a href='#' className='underline underline-offset-2'>
              cookies
            </a>{' '}
            in order to personalize your site experience.
          </h4>
        </div>
        <div className='flex gap-4'>
          <Button variant='outline' onClick={() => setIsVisible(false)} className='not-dark:not-hover:bg-white'>
            Decline
          </Button>
          <Button onClick={() => setIsVisible(false)}>Accept</Button>
        </div>
      </div>
    </div>
  )
}

export default AnnouncementBannerPage
