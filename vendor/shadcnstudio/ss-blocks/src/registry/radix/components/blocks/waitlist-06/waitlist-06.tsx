'use client'

import React, { useEffect, useState } from 'react'

import { AnimatePresence, motion } from 'motion/react'

import { Badge } from '@/components/ui/badge'
import Logo from '@/assets/svg/logo'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { MotionPreset } from '@/components/ui/motion-preset'
import TwitchIcon from '@/assets/svg/twitch-icon'
import FacebookIcon from '@/assets/svg/facebook-icon'
import InstagramIcon from '@/assets/svg/instagram-icon'

import Sparkle from '@/assets/svg/sparkle'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

type Avatar = {
  src: string
  name: string
  fallback: string
}

interface WaitListProps {
  avatars: Avatar[]
}

const WaitList = ({ avatars }: WaitListProps) => {
  const [timer, setTimer] = useState({
    days: 11,
    hours: 5,
    minutes: 23,
    seconds: 58
  })

  useEffect(() => {
    const timing = setInterval(() => {
      setTimer(prev => {
        let { days, hours, minutes, seconds } = prev

        // Stop at 00:00:00:00
        if (days === 0 && hours === 0 && minutes === 0 && seconds === 0) {
          return prev
        }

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

    return () => clearInterval(timing)
  }, [])

  const timerItems = [
    {
      value: timer.days,
      label: 'Days'
    },
    {
      value: timer.hours,
      label: 'Hours'
    },
    {
      value: timer.minutes,
      label: 'Minutes'
    },
    {
      value: timer.seconds,
      label: 'Seconds'
    }
  ]

  return (
    <section className='relative flex min-h-screen items-center justify-center overflow-hidden'>
      <img
        src='https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/waitlist/image-12.png'
        alt='background-image'
        className='absolute inset-0 h-full w-full object-cover'
      />
      <MotionPreset
        motionProps={{
          animate: { rotate: 360 },
          transition: {
            duration: 30,
            repeat: Infinity,
            ease: 'linear'
          }
        }}
        className='absolute inset-0 flex items-center justify-center'
      >
        <div className='text-muted-foreground absolute size-212 rounded-full border-2 border-dashed opacity-80 max-sm:hidden'>
          <Sparkle className='fill-primary/20 absolute -top-1.5 left-1/2 size-3 -translate-x-1/2' />
          <Sparkle className='fill-primary/20 absolute -bottom-1.5 left-1/2 size-3 -translate-x-1/2' />
          <Sparkle className='fill-primary/20 absolute top-1/2 -left-1.5 size-3 -translate-y-1/2' />
          <Sparkle className='fill-primary/20 absolute top-1/2 -right-1.5 size-3 -translate-y-1/2' />
        </div>
        <motion.div
          animate={{ rotate: -360 }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: 'linear'
          }}
          className='text-muted-foreground absolute size-300 rotate-45 rounded-full border-2 border-dashed opacity-80 max-sm:hidden'
        >
          <Sparkle className='fill-primary/20 absolute -top-1.5 left-1/2 size-3 -translate-x-1/2' />
          <Sparkle className='fill-primary/20 absolute -bottom-1.5 left-1/2 size-3 -translate-x-1/2' />
          <Sparkle className='fill-primary/20 absolute top-1/2 -left-1.5 size-3 -translate-y-1/2' />
          <Sparkle className='fill-primary/20 absolute top-1/2 -right-1.5 size-3 -translate-y-1/2' />
        </motion.div>
        <div className='text-muted-foreground absolute size-375 rotate-90 rounded-full border-2 border-dashed opacity-80 max-sm:hidden'>
          <Sparkle className='fill-primary/20 absolute -top-1.5 left-1/2 size-3 -translate-x-1/2' />
          <Sparkle className='fill-primary/20 absolute -bottom-1.5 left-1/2 size-3 -translate-x-1/2' />
          <Sparkle className='fill-primary/20 absolute top-1/2 -left-1.5 size-3 -translate-y-1/2' />
          <Sparkle className='fill-primary/20 absolute top-1/2 -right-1.5 size-3 -translate-y-1/2' />
        </div>
      </MotionPreset>
      <div className='z-10 mx-auto flex max-w-7xl flex-col items-center justify-center gap-8 px-4'>
        <Badge variant='secondary' className='bg-primary/10 flex h-auto gap-2 p-1 pr-2'>
          <span className='bg-primary-foreground rounded-full'>
            <Logo className='size-6' />
          </span>
          <p className='text-sm font-medium'>WAITLIST</p>
        </Badge>
        <div className='mx-auto flex max-w-xl flex-col items-center justify-center gap-4 text-center'>
          <h2 className='text-xl font-semibold md:text-2xl lg:text-3xl xl:text-4xl'>
            Connect, Collaborate, and Grow with Our Community
          </h2>
          <p className='text-muted-foreground text-lg lg:text-xl'>
            Join a growing network of developers and designers, We&apos;re rolling out access gradually so we can give
            smooth experience.
          </p>
        </div>
        <div className='mx-auto w-full max-w-sm md:max-w-xl'>
          <Card className='gap-4'>
            <CardHeader>
              <div className='mb-4 flex -space-x-3'>
                {avatars.map((avatar, i) => {
                  return (
                    <Tooltip key={i}>
                      <TooltipTrigger asChild>
                        <Avatar className='size-9.5 hover:z-1 hover:-translate-y-1 hover:shadow-md'>
                          <AvatarImage src={avatar.src} alt={avatar.name} />
                          <AvatarFallback>{avatar.fallback}</AvatarFallback>
                        </Avatar>
                      </TooltipTrigger>
                      <TooltipContent>{avatar.name}</TooltipContent>
                    </Tooltip>
                  )
                })}
              </div>
              <CardTitle className='text-lg font-medium'>Join with your account</CardTitle>
              <CardDescription className='text-muted-foreground'>
                Enter your email below to Join with your account
              </CardDescription>
            </CardHeader>
            <CardContent>
              <InputGroup className='mb-6 h-12 gap-2 py-1.5 pl-3'>
                <InputGroupInput type='email' placeholder='Enter your email...' required />
                <InputGroupAddon align='inline-end' className='mr-0 pr-1.5'>
                  <Button size='lg'>
                    Join now
                    <IconPlaceholder
                      lucide='ArrowRightIcon'
                      tabler='IconArrowRight'
                      hugeicons='ArrowRight01Icon'
                      phosphor='ArrowRightIcon'
                      remixicon='RiArrowRightLine'
                    />
                  </Button>
                </InputGroupAddon>
              </InputGroup>
              <div className='flex items-center justify-between max-sm:flex-wrap max-sm:justify-around max-sm:gap-4'>
                {timerItems.map((item, index) => {
                  return (
                    <React.Fragment key={index}>
                      <div className='flex flex-col px-10 text-center'>
                        <div className='flex justify-center'>
                          {String(item.value)
                            .padStart(2, '0')
                            .split('')
                            .map((digit, digitIndex) => (
                              <div key={digitIndex} className='relative h-12 w-6 overflow-hidden'>
                                <AnimatePresence mode='wait'>
                                  <motion.span
                                    key={digit}
                                    initial={{ y: 40 }}
                                    animate={{ y: 0 }}
                                    exit={{ y: -40 }}
                                    transition={{
                                      duration: 0.3,
                                      ease: 'easeOut'
                                    }}
                                    className='absolute inset-0 flex items-center justify-center text-4xl font-semibold'
                                  >
                                    {digit}
                                  </motion.span>
                                </AnimatePresence>
                              </div>
                            ))}
                        </div>
                        <p className='text-muted-foreground'>{item.label}</p>
                      </div>
                      {index !== timerItems.length - 1 && (
                        <Separator orientation='vertical' className='max-sm:hidden' />
                      )}
                    </React.Fragment>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </div>
        <div className='flex items-center gap-4'>
          <p>Follow us on</p>
          <div className='text-muted-foreground *:hover:text-primary flex gap-3 transition-colors duration-300 **:size-5'>
            <a href='#'>
              {' '}
              <TwitchIcon />{' '}
            </a>
            <a href='#'>
              {' '}
              <FacebookIcon />{' '}
            </a>
            <a href='#'>
              {' '}
              <InstagramIcon />{' '}
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

export default WaitList
