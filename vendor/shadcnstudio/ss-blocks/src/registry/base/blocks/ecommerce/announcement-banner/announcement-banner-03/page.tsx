'use client'

import { useEffect, useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { Button } from '@/components/ui/button'
import { InputGroup, InputGroupInput, InputGroupAddon } from '@/components/ui/input-group'

const AnnouncementBannerPage = () => {
  const [isVisible, setIsVisible] = useState(true)
  const [email, setEmail] = useState('')

  const [timeLeft, setTimeLeft] = useState({
    days: 1,
    hours: 11,
    minutes: 43,
    seconds: 6
  })

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        let { days, hours, minutes, seconds } = prev

        // Countdown logic
        if (seconds > 0) {
          seconds--
        } else if (minutes > 0) {
          minutes--
          seconds = 59
        } else if (hours > 0) {
          hours--
          minutes = 59
          seconds = 59
        } else if (days > 0) {
          days--
          hours = 23
          minutes = 59
          seconds = 59
        }

        return { days, hours, minutes, seconds }
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  if (!isVisible) return null

  return (
    <div className='flex h-150 items-start justify-center'>
      <div className='relative mt-auto w-full overflow-hidden bg-black'>
        <div className='relative container mx-auto flex min-h-34.25 flex-wrap items-center justify-center gap-6 max-md:flex-col sm:pr-24 sm:pl-14 lg:gap-10 xl:justify-between'>
          {/* Left Section - Gift Box Image */}
          <div className='order-3 flex shrink-0 items-center justify-center max-xl:hidden xl:order-0 xl:-mb-8'>
            <img
              src='https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/announcement-banner/image-01.png'
              alt='Gift'
              className='bottom-0 h-full w-60 object-contain'
            />
          </div>

          {/* Center Section - Limited Time Offer & Countdown */}
          <div className='flex flex-wrap items-center gap-6 py-4 max-md:mt-2 xl:order-1'>
            <div className='flex flex-col gap-1.5'>
              <p className='ml-1 text-sm font-semibold text-white'>Limited Time Offer:</p>
              <div className='flex gap-4.5'>
                <div className='w-12.25 text-center'>
                  <div className='mx-auto flex h-8.25 w-8.25 items-center justify-center rounded-md bg-cyan-500'>
                    <span className='text-lg font-medium text-white'>{String(timeLeft.days).padStart(2, '0')}</span>
                  </div>
                  <p className='mt-1 text-xs font-medium text-white'>Days</p>
                </div>
                <div className='w-12.25 text-center'>
                  <div className='mx-auto flex h-8.25 w-8.25 items-center justify-center rounded-md bg-cyan-500'>
                    <span className='text-lg font-medium text-white'>{String(timeLeft.hours).padStart(2, '0')}</span>
                  </div>
                  <p className='mt-1 text-xs font-medium text-white'>Hours</p>
                </div>
                <div className='w-12.25 text-center'>
                  <div className='mx-auto flex h-8.25 w-8.25 items-center justify-center rounded-md bg-cyan-500'>
                    <span className='text-lg font-medium text-white'>{String(timeLeft.minutes).padStart(2, '0')}</span>
                  </div>
                  <p className='mt-1 text-xs font-medium text-white'>Minutes</p>
                </div>
                <div className='w-12.25 text-center'>
                  <div className='mx-auto flex h-8.25 w-8.25 items-center justify-center rounded-md bg-cyan-500'>
                    <span className='text-lg font-medium text-white'>{String(timeLeft.seconds).padStart(2, '0')}</span>
                  </div>
                  <p className='mt-1 text-xs font-medium text-white'>Seconds</p>
                </div>
              </div>
            </div>
          </div>

          {/* 50% OFF Section */}
          <div className='flex flex-col text-center xl:order-2'>
            <h2
              style={{ fontFamily: 'Bebas Neue' }}
              className='overflow-hidden text-6xl leading-[88%] font-normal text-ellipsis text-yellow-300 not-italic'
            >
              50% OFF
            </h2>
            <p className='text-lg text-yellow-300'>Everything In Store</p>
          </div>
          {/* Right Section - Email Input */}
          <div className='flex flex-col gap-2 max-lg:mb-6 max-sm:w-70 xl:order-3'>
            <p className='font-semibold text-white'>Enter Your Email and Get Discount</p>
            <form onSubmit={e => e.preventDefault()}>
              <div className='w-full space-y-2 lg:max-w-68'>
                <InputGroup className='input-lg border-0 bg-white/50 dark:bg-white/50'>
                  <InputGroupInput
                    id='email'
                    type='email'
                    placeholder='Your Email Address..'
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    className='pr-2! pl-2.5 text-white placeholder:text-white'
                  />
                  <InputGroupAddon align='inline-end' className='pr-3.75'>
                    <Button
                      className='border-0 bg-cyan-500 px-2! py-1 text-xs font-medium text-white hover:bg-cyan-600'
                      size='xs'
                      type='submit'
                    >
                      Get Discount
                    </Button>
                    <span className='sr-only'>Submit email</span>
                  </InputGroupAddon>
                </InputGroup>
              </div>
            </form>
          </div>

          {/* Close Button */}
          <Button
            variant='link'
            size='icon'
            className='absolute top-2 right-2 size-7.5 text-white hover:bg-zinc-800 hover:text-white lg:top-5 lg:right-5 xl:top-3 xl:right-3'
            onClick={() => setIsVisible(false)}
          >
            <IconPlaceholder
              lucide='XIcon'
              tabler='IconX'
              hugeicons='Cancel01Icon'
              phosphor='XIcon'
              remixicon='RiCloseLine'
              className='size-5'
            />
            <span className='sr-only'>Close</span>
          </Button>
        </div>
      </div>
    </div>
  )
}

export default AnnouncementBannerPage
