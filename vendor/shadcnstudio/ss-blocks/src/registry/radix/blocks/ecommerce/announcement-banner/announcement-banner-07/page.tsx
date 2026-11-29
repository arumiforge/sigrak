'use client'

import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

const AnnouncementBannerPage = () => {
  const [isVisible, setIsVisible] = useState(true)
  const [copied, setCopied] = useState<boolean>(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText('FIRST300')
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch (err) {
      console.error('Failed to copy text: ', err)
    }
  }

  if (!isVisible) return null

  return (
    <div className='flex h-150 items-start justify-center'>
      <div className='relative mt-auto w-full bg-cyan-700'>
        <div className='mx-auto flex flex-wrap items-center justify-between gap-4 px-6 py-4.75 max-md:flex-col max-md:items-start sm:gap-4 lg:px-12 xl:px-24'>
          <div className='flex items-center gap-2 max-sm:flex-col max-sm:items-start sm:gap-4'>
            <p className='mr-6 font-medium text-white sm:text-xl'>
              Use code{' '}
              <Badge
                className='mx-2.5 h-auto cursor-pointer rounded-sm bg-cyan-50 px-3 py-px font-medium text-cyan-700 outline-2 outline-white transition-colors outline-dashed hover:bg-cyan-100 sm:text-lg'
                onClick={handleCopy}
                role='button'
              >
                {copied ? 'Copied!' : 'FIRST300'}
              </Badge>{' '}
              at checkout and enjoy 🥳 $99 off on your first purchase.{' '}
              <a href='#' className='underline underline-offset-3'>
                Start shopping today
              </a>
            </p>
          </div>
          <Button className='bg-white px-3 text-cyan-800 hover:bg-gray-100'>Shop & save today</Button>
          <Button
            variant='ghost'
            size='icon'
            className='hover:text-whit absolute top-4 right-4 h-6 w-6 text-white hover:bg-cyan-800 sm:top-6 xl:top-1/2 xl:right-3 xl:-translate-y-1/2'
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
