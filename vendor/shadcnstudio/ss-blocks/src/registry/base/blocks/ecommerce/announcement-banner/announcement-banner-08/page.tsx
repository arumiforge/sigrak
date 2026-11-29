'use client'

import { useState } from 'react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { InputGroup, InputGroupInput, InputGroupAddon } from '@/components/ui/input-group'

const AnnouncementBannerPage = () => {
  const [email, setEmail] = useState('')

  return (
    <div className='flex h-150 items-start justify-center'>
      <div className='mt-auto w-full bg-green-800'>
        <div className='flex flex-wrap items-center justify-between gap-2 px-4 py-4 max-md:flex-col max-md:items-start sm:gap-4 sm:px-6 lg:px-40'>
          <div className='flex items-center gap-2 max-sm:flex-col max-sm:items-start sm:gap-4'>
            <Badge className='h-auto border-0 bg-white px-3 py-1 leading-3.5 text-green-800'>Only for first 100</Badge>
            <h4 className='font-medium text-white sm:text-xl'>
              Don&apos;t Miss Out! Enter Your Email to Join the Event!
            </h4>
          </div>
          <div className='w-full space-y-2 sm:max-w-72'>
            <InputGroup className='input-lg rounded-full border-0 bg-white dark:bg-white'>
              <InputGroupInput
                id='email'
                type='email'
                placeholder='Enter Your email address...'
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                className='rounded-full pr-2! pl-2.5 placeholder:text-sm'
              />
              <InputGroupAddon align='inline-end' className='pr-3.75'>
                <Button
                  className='rounded-full border-0 bg-green-800 px-2.5! py-1 text-xs font-medium text-white hover:bg-green-900'
                  size='xs'
                  type='submit'
                >
                  Join Now
                </Button>
                <span className='sr-only'>Submit email</span>
              </InputGroupAddon>
            </InputGroup>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AnnouncementBannerPage
