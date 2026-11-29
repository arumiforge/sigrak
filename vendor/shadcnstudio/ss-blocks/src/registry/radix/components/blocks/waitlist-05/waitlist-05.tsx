'use client'

import { useEffect, useState, Fragment } from 'react'

import { AnimatePresence, motion } from 'motion/react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

import Logo from '@/components/shadcn-studio/logo'

type NavigationItem = {
  title: string
  href: string
}[]

const Waitlist = ({ navigationData }: { navigationData: NavigationItem }) => {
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
    <>
      {/* Header */}
      <header className='bg-background sticky top-0 z-50'>
        <div className='mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6'>
          <a href='#'>
            <Logo className='gap-3' />
          </a>

          <div className='text-muted-foreground flex items-center gap-6 font-medium max-md:hidden'>
            {navigationData.map((item, index) => (
              <a key={index} href={item.href} className='hover:text-primary'>
                {item.title}
              </a>
            ))}
          </div>

          <div className='flex items-center gap-4'>
            <Button className='max-md:hidden' size='lg' asChild>
              <a href='#'>Early access</a>
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger className='md:hidden' asChild>
                <Button variant='secondary' size='icon'>
                  <IconPlaceholder
                    lucide='MenuIcon'
                    tabler='IconMenu2'
                    hugeicons='Menu01Icon'
                    phosphor='ListIcon'
                    remixicon='RiMenuLine'
                  />
                  <span className='sr-only'>Menu</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end' className='w-56'>
                <DropdownMenuGroup>
                  {navigationData.map((item, index) => (
                    <DropdownMenuItem key={index}>
                      <a href={item.href}>{item.title}</a>
                    </DropdownMenuItem>
                  ))}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className='not-data-[variant=destructive]:focus:**:text-primary-foreground bg-transparent!'>
                    <Button className='grow' asChild>
                      <a href='#'>Early access</a>
                    </Button>
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <section className='relative flex min-h-screen flex-col overflow-hidden'>
        <div className='absolute inset-0 -z-1 flex p-0'>
          <img
            src='https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/waitlist/image-11.png'
            alt='Background Image'
            className='inset-0 object-cover opacity-60 dark:hidden'
          />
          <img
            src='https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/waitlist/image-11-dark.png'
            alt='Background Image'
            className='inset-0 hidden object-cover dark:inline-block'
          />
        </div>

        {/* Main content */}
        <div className='relative mx-auto flex h-full max-w-7xl grow py-8 max-sm:px-4 sm:py-16 lg:py-24'>
          <div className='z-3 flex flex-col justify-between text-center'>
            <div className='flex flex-col items-center text-center'>
              <Badge variant='secondary' className='bg-primary/10 relative mb-4 h-auto gap-1 px-3 py-1 lg:mb-1.5'>
                <IconPlaceholder
                  lucide='UsersIcon'
                  tabler='IconUsers'
                  hugeicons='UserMultiple03Icon'
                  phosphor='UsersIcon'
                  remixicon='RiGroupLine'
                  className='size-3'
                />
                2K+ happy users
              </Badge>
              <div className='mb-1.5 flex flex-col items-center lg:gap-13'>
                <h1 className='text-2xl font-semibold sm:text-4xl md:text-5xl lg:text-7xl lg:leading-31.25 xl:text-8xl'>
                  Get ready to
                </h1>
                <h1 className='text-2xl font-semibold sm:text-4xl md:text-5xl lg:text-7xl lg:leading-31.25 xl:text-8xl'>
                  experience innovation
                </h1>
              </div>
              <p className='text-muted-foreground mb-6 max-w-xs text-xl md:max-w-xl lg:max-w-3xl'>
                We&apos;re preparing to launch our new product. Join the waitlist to get early access, launch updates,
                and priority purchase availability.
              </p>
              <InputGroup className='bg-card mb-6 h-12 w-xs p-1.5 pl-3 shadow-xs md:w-125'>
                <InputGroupInput type='email' placeholder='Enter your email...' required />
                <InputGroupAddon align='inline-end' className='pr-1'>
                  <Button size='lg'>
                    <div className='max-sm:hidden'>Join Waitlist</div>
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
            </div>

            <div className='mx-auto flex w-full max-w-md items-center gap-6 max-lg:flex-wrap max-lg:justify-around md:gap-12 lg:max-w-195'>
              <img
                src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/um-logo.png'
                alt='University of Mississippi'
                className='h-7.5 w-auto shrink-0 object-contain opacity-60 invert dark:invert-0'
              />
              <img
                src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/star-helth-logo.png'
                alt='Star Health'
                className='h-9 w-auto shrink-0 object-contain opacity-60 invert dark:invert-0'
              />
              <img
                src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/dhl-logo.png'
                alt='DHL'
                className='h-4 w-auto shrink-0 object-contain opacity-60 invert dark:invert-0'
              />
              <img
                src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/sense-arena-logo.png'
                alt='Sense Arena'
                className='h-11 w-auto shrink-0 object-contain opacity-60 invert dark:invert-0'
              />
              <img
                src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/shemaroo-logo.png'
                alt='Shemaroo'
                className='h-10 w-auto shrink-0 object-contain opacity-60 invert dark:invert-0'
              />
              <img
                src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/mercedes-benz-logo.png'
                alt='Mercedes Benz'
                className='h-7.5 w-auto shrink-0 object-contain opacity-60 invert dark:invert-0'
              />
            </div>
          </div>
          <div className='ring-border absolute left-1/2 z-4 w-55 -translate-x-1/2 overflow-visible rounded-[24px] border-2 bg-white/40 p-4 shadow-2xl ring-2 backdrop-blur-xs max-md:top-1/2 sm:w-121 md:bottom-[30%] md:h-30.5 md:px-6 md:py-4 lg:top-[28%] xl:top-[25%]'>
            <div className='bg-destructive ring-destructive/40 absolute top-3 right-3 size-3 rounded-full ring-3'></div>
            <div className='flex items-center justify-around gap-3 max-sm:flex-wrap max-sm:justify-around max-sm:gap-4'>
              {timerItems.map((item, index) => {
                return (
                  <Fragment key={index}>
                    <div className='flex flex-col text-center'>
                      <div className='flex justify-center'>
                        {String(item.value)
                          .padStart(2, '0')
                          .split('')
                          .map((digit, digitIndex) => (
                            <div key={digitIndex} className='relative h-10 w-6 overflow-hidden md:h-15.5 md:w-8'>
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
                                  className='text-primary absolute inset-0 flex items-center justify-center text-4xl font-semibold md:text-5xl'
                                >
                                  {digit}
                                </motion.span>
                              </AnimatePresence>
                            </div>
                          ))}
                      </div>
                      <p className='text-primary md:text-xl'>{item.label}</p>
                    </div>
                  </Fragment>
                )
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

export default Waitlist
