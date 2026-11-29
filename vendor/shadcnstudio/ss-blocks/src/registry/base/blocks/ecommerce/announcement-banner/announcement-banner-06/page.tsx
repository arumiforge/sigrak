'use client'

import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

const AnnouncementBannerPage = () => {
  const [isVisible, setIsVisible] = useState(true)

  if (!isVisible) return null

  return (
    <div className='flex h-150 items-start justify-center'>
      <div className='relative mt-auto w-full bg-linear-to-r from-violet-600 to-indigo-600'>
        <div className='container mx-auto flex flex-wrap items-center justify-center gap-2 px-5 py-4.75 max-lg:flex-col max-lg:items-start max-lg:pr-10 sm:gap-4 md:gap-6.75'>
          <div className='flex items-center gap-2 text-base font-normal text-wrap text-white max-md:flex-col max-md:items-start sm:gap-4'>
            <Badge className='h-auto rounded-full border-0 bg-red-600 px-3 py-1 text-xs leading-3.5! font-medium text-white hover:bg-red-600'>
              Big Update
            </Badge>
            <p className='font-medium text-white sm:text-xl'>
              Shadcn/Studio featuring New components, Customisable themes & more 🚀
            </p>
          </div>
          <Button className='rounded-md bg-white text-black hover:bg-gray-100'>Shop & save today</Button>
          <Button
            variant='ghost'
            size='icon'
            className='absolute top-4 right-4 size-6 text-white hover:bg-purple-700 hover:text-white sm:top-5 xl:top-1/2 xl:-translate-y-1/2'
            onClick={() => setIsVisible(false)}
          >
            <IconPlaceholder
              lucide='XIcon'
              tabler='IconX'
              hugeicons='Cancel01Icon'
              phosphor='XIcon'
              remixicon='RiCloseLine'
              className='size-4'
            />
            <span className='sr-only'>Close</span>
          </Button>
        </div>
      </div>
    </div>
  )
}

export default AnnouncementBannerPage
