'use client'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import Logo from '@/components/shadcn-studio/logo'

import { Marquee } from '@/components/ui/marquee'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

import { Card, CardContent } from '@/components/ui/card'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

type AvatarProps = {
  src: string
  name: string
  fallback: string
}

type ThreadCardProps = {
  username: string
  date: string
  body: string
  image: string
}

type WaitlistProps = {
  threads: ThreadCardProps[]
  avatars: AvatarProps[]
}

function WaitlistCard({ username, date, body, image }: ThreadCardProps) {
  return (
    <Card className='relative h-auto w-75 gap-6 shadow-none'>
      <img src={image} className='h-auto w-auto' />
      <CardContent className='bg-card absolute bottom-0 w-75 p-6'>
        <div className='mb-2 flex items-center gap-2'>
          <img
            src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/thread-icon.png'
            className='size-5.5 rounded-sm'
          />
          <p className='grow text-lg font-medium'>{username}</p>
          <span className='text-muted-foreground text-xs'>{date}</span>
        </div>
        <p className='text-muted-foreground text-base'>{body}</p>
      </CardContent>
    </Card>
  )
}

const Waitlist = ({ threads, avatars }: WaitlistProps) => {
  return (
    <>
      {/* Header */}
      <header className='bg-background sticky top-0 z-50 w-full border-b'>
        <div className='mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-8'>
          <a href='#'>
            <Logo className='gap-3' />
          </a>
          <div className='flex items-center gap-4'>
            <Button className='max-md:hidden' size='lg' render={<a href='#' />} nativeButton={false}>
              Early access
            </Button>
          </div>
        </div>
      </header>
      <div className='relative flex h-full flex-col overflow-hidden'>
        {/* Fade Effect */}
        <div className='from-background absolute inset-y-0 right-0 z-1 w-20.5 bg-linear-to-l to-transparent max-lg:hidden' />
        <div className='from-background absolute inset-x-0 top-0 z-1 h-20.5 bg-linear-to-b to-transparent max-lg:hidden' />
        <div className='from-background absolute inset-x-0 bottom-0 z-1 h-20.5 bg-linear-to-t to-transparent max-lg:hidden' />

        <div className='bg-background mx-auto grid max-w-7xl gap-20 lg:grid-cols-2'>
          {/* Left: Image Panel */}
          <div className='col-span-1 max-lg:mt-24'>
            <div className='flex h-full flex-col gap-6 px-4 md:max-xl:px-8 lg:w-lg lg:justify-center xl:pl-8'>
              <div className='space-y-4'>
                <h1 className='text-xl font-semibold md:text-2xl lg:text-3xl xl:text-5xl'>
                  Connect & Grow with our community
                </h1>
                <p className='text-muted-foreground text-lg lg:text-xl'>
                  We&apos;re onboarding users gradually to maintain reliability, and a high-quality experience for
                  everyone.
                </p>
              </div>

              {/* Email form */}
              <form
                onSubmit={e => {
                  e.preventDefault()
                }}
                className='flex gap-2.5 max-sm:flex-col'
              >
                <Input
                  placeholder='Enter your email address'
                  type='email'
                  required
                  className='input-lg max-sm:w-full sm:max-w-72 sm:flex-1'
                />
                <Button className='shrink-0 gap-2' size='lg' type='submit'>
                  Join Waitlist{' '}
                  <IconPlaceholder
                    lucide='ArrowRightIcon'
                    tabler='IconArrowRight'
                    hugeicons='ArrowRight02Icon'
                    phosphor='ArrowRightIcon'
                    remixicon='RiArrowRightLine'
                    className='size-4'
                  />
                </Button>
              </form>

              {/* Social proof */}
              <div className='flex items-center gap-2'>
                <div className='flex -space-x-4'>
                  {avatars.map((avatar, i) => (
                    <Tooltip key={i}>
                      <TooltipTrigger
                        render={
                          <Avatar className='ring-background ring-2 transition-all duration-300 ease-in-out hover:z-1 hover:-translate-y-1 hover:shadow-md' />
                        }
                      >
                        <AvatarImage src={avatar.src} alt={avatar.name} />
                        <AvatarFallback className='text-xs'>{avatar.fallback}</AvatarFallback>
                      </TooltipTrigger>
                      <TooltipContent>{avatar.name}</TooltipContent>
                    </Tooltip>
                  ))}
                </div>
                <p className='text-muted-foreground max-w-65 text-sm'>
                  Over <span className='text-foreground font-medium'>25,000+</span> people have already joined you could
                  be next.
                </p>
              </div>
            </div>
          </div>

          {/* Right: Content Panel */}
          <div className='relative col-span-1 max-lg:overflow-hidden'>
            {/* Responsive: Fade Effect */}
            <div className='from-background absolute inset-x-0 top-0 z-1 h-10 bg-linear-to-b to-transparent lg:hidden' />
            <div className='from-background absolute inset-x-0 bottom-0 z-1 h-10 bg-linear-to-t to-transparent lg:hidden' />

            <div className='flex max-h-95 sm:rotate-z-16 sm:max-lg:ml-25 md:max-h-121 lg:max-h-dvh'>
              <div className='w-full max-sm:-mt-10'>
                <Marquee pauseOnHover vertical duration={25} gap={1.5} className='mx-auto px-1 max-sm:w-77'>
                  {threads.slice(0, 3).map((item, index) => (
                    <WaitlistCard key={index} {...item} />
                  ))}
                </Marquee>
              </div>

              <div className='-mt-20 w-full max-sm:hidden'>
                <Marquee pauseOnHover vertical duration={25} gap={1.5} reverse>
                  {threads.slice(3, 5).map((item, index) => (
                    <WaitlistCard key={index} {...item} />
                  ))}
                </Marquee>
              </div>

              <div className='w-full max-lg:hidden lg:-mt-20'>
                <Marquee pauseOnHover vertical duration={25} gap={1.5}>
                  {threads.slice(0, 3).map((item, index) => (
                    <WaitlistCard key={index} {...item} />
                  ))}
                </Marquee>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default Waitlist
