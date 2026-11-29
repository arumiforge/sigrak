'use client'

import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'

const AnnouncementBannerPage = () => {
  const [isVisible, setIsVisible] = useState(true)

  if (!isVisible) return null

  return (
    <div className='flex h-150 items-start justify-center p-8'>
      <div className='bg-background mt-auto flex w-242 items-center justify-between gap-2 rounded-md border px-5 py-4 max-md:flex-col max-md:items-start sm:gap-4'>
        <div className='flex items-center gap-2 max-sm:flex-col max-sm:items-start'>
          <IconPlaceholder
            lucide='CookieIcon'
            tabler='IconCookie'
            hugeicons='CookieIcon'
            phosphor='CookieIcon'
            remixicon='RiCookieLine'
            className='size-6.5 max-sm:size-5'
          />
          <h4 className='font-medium sm:text-xl'>We use cookies to enhance experience.</h4>
        </div>
        <div className='flex items-center gap-4 max-sm:flex-col max-sm:items-start'>
          <a href='#' className='text-sm font-medium text-nowrap underline underline-offset-3'>
            Cookie settings
          </a>
          <div className='flex items-center gap-4'>
            <Button variant='secondary' onClick={() => setIsVisible(false)}>
              Reject all
            </Button>
            <Button onClick={() => setIsVisible(false)}>Accept all</Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AnnouncementBannerPage
