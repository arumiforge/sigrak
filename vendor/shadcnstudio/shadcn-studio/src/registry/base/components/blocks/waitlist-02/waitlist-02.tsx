'use client'
import { useEffect, useRef, useState } from 'react'

import Autoplay from 'embla-carousel-autoplay'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { cn } from '@/registry/base/lib/utils'

import Logo from '@/components/layout/logo'

import { Avatar, AvatarFallback, AvatarImage } from '@/registry/base/ui/avatar'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/registry/base/ui/tooltip'
import { Button } from '@/registry/base/ui/button'
import { Input } from '@/registry/base/ui/input'

import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from '@/registry/base/ui/carousel'

const slides = [
  {
    icon: (
      <IconPlaceholder
        lucide='LinkIcon'
        tabler='IconLink'
        hugeicons='Link01Icon'
        phosphor='LinkIcon'
        remixicon='RiLinksLine'
        className='size-4'
      />
    ),
    title: 'Genuine Connections',
    description:
      'Engage with like-minded people, exchange ideas, and build connections that grow naturally over time. These relationships can lead to exciting collaborations.'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='UsersIcon'
        tabler='IconUsers'
        hugeicons='UserMultiple03Icon'
        phosphor='UsersIcon'
        remixicon='RiGroupLine'
        className='size-4'
      />
    ),
    title: 'Thriving Community',
    description:
      'Join a vibrant community of creators, builders, and thinkers. Share your knowledge, learn from others, and grow together in a supportive environment.'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='SparklesIcon'
        tabler='IconSparkles'
        hugeicons='SparklesIcon'
        phosphor='SparkleIcon'
        remixicon='RiSparkling2Line'
        className='size-4'
      />
    ),
    title: 'Endless Opportunities',
    description:
      'Unlock access to exclusive events, resources, and mentorship. Every connection opens a new door to opportunities you never imagined possible.'
  }
]

const avatars = [
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-11.png',
    name: 'Alice Monroe',
    fallback: 'AM'
  },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-12.png',
    name: 'James Carter',
    fallback: 'JC'
  },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-13.png',
    name: 'Sofia Patel',
    fallback: 'SP'
  },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-14.png',
    name: 'Ryan Hughes',
    fallback: 'RH'
  }
]

const Waitlist = () => {
  const plugin = useRef(
    Autoplay({
      delay: 3000,
      stopOnInteraction: false,
      stopOnFocusIn: false
    })
  )

  const [current, setCurrent] = useState(0)
  const [api, setApi] = useState<CarouselApi>()

  useEffect(() => {
    if (!api) return

    setCurrent(api.selectedScrollSnap())
    api.on('select', () => {
      setCurrent(api.selectedScrollSnap())
    })
  }, [api])

  return (
    <div className='bg-muted p-6 xl:py-12'>
      <div className='bg-background mx-auto grid max-w-7xl overflow-hidden rounded-xl lg:grid-cols-2'>
        {/* Left: Image Panel */}
        <div className='relative col-span-1 hidden lg:block'>
          <img
            src='https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/waitlist/image-18.png'
            alt='Team meeting'
            className='w-full object-cover lg:h-180 xl:h-209'
          />
          <div className='from-background to-background/70 absolute inset-x-0 bottom-0 flex h-37.5 flex-col justify-end gap-2.5 bg-linear-to-t py-6'>
            <Carousel
              setApi={setApi}
              plugins={[plugin.current]}
              className='max-h-37.5 w-full'
              onMouseEnter={plugin.current.stop}
              onMouseLeave={plugin.current.reset}
            >
              <CarouselContent>
                {slides.map((slide, index) => (
                  <CarouselItem
                    key={index}
                    className='relative pr-6 pl-10 transition-transform duration-500 ease-in-out'
                  >
                    <div className='mb-2.5 flex items-center gap-2'>
                      <Avatar className='size-7'>
                        <AvatarFallback className='bg-primary text-primary-foreground'>{slide.icon}</AvatarFallback>
                      </Avatar>
                      <span className='text-primary text-xl font-medium'>{slide.title}</span>
                    </div>
                    <p className='text-foreground/60 text-sm'>{slide.description}</p>
                  </CarouselItem>
                ))}
              </CarouselContent>

              <div className='absolute -top-6 right-6 flex justify-center gap-2 py-3'>
                {slides.map((_, index) => (
                  <button
                    key={index}
                    className={cn(
                      'h-0.5 w-4 origin-center cursor-pointer rounded-full transition-all duration-500 ease-in-out',
                      index === current ? 'bg-primary' : 'bg-muted-foreground'
                    )}
                    onClick={() => {
                      api?.scrollTo(index)
                      plugin.current.play()
                    }}
                    aria-label={`Go to slide ${index + 1}`}
                  />
                ))}
              </div>
            </Carousel>
          </div>
        </div>

        {/* Right: Content Panel */}
        <div className='flex w-full flex-col justify-between gap-8 p-4 sm:p-6 lg:col-span-1 lg:border-l-[1.5px] lg:p-12'>
          {/* Logo */}
          <a href='#'>
            <Logo className='gap-3' />
          </a>
          {/* Center content */}
          <div className='w-full'>
            <h1 className='mb-4 text-xl font-semibold md:text-2xl lg:text-3xl xl:text-4xl'>
              Build Meaningful Connections with a Growing Community
            </h1>
            <p className='text-muted-foreground mb-6 text-lg lg:text-xl'>
              We&apos;re opening access gradually to ensure a high-quality experience and meaningful interactions for
              everyone who joins. Your patience and support means alot to us as we grow together.
            </p>
            {/* Email form */}
            <form
              onSubmit={e => {
                e.preventDefault()
              }}
              className='mb-6 flex gap-2.5 max-sm:flex-col'
            >
              <Input
                placeholder='Enter your email address'
                type='email'
                required
                className='input-lg max-sm:w-full sm:max-w-72 sm:flex-1'
              />
              <Button size='lg' className='shrink-0 gap-2' type='submit'>
                Join Waitlist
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
              <div className='flex -space-x-3'>
                {avatars.map((avatar, i) => (
                  <Tooltip key={i}>
                    <TooltipTrigger
                      render={
                        <Avatar className='ring-background size-6 ring-2 transition-all duration-300 ease-in-out hover:z-1 hover:-translate-y-1 hover:shadow-md md:size-8' />
                      }
                    >
                      <AvatarImage src={avatar.src} alt={avatar.name} />
                      <AvatarFallback className='text-xs'>{avatar.fallback}</AvatarFallback>
                    </TooltipTrigger>
                    <TooltipContent>{avatar.name}</TooltipContent>
                  </Tooltip>
                ))}
              </div>
              <p className='text-muted-foreground max-w-55 text-sm'>
                Over <span className='text-foreground'>25,125</span> people joined us and you can be next to
              </p>
            </div>
          </div>
          {/* Footer */}
          <a href='#' className='text-muted-foreground hover:text-foreground text-sm'>
            @shadcn/studio 2026
          </a>
        </div>
      </div>
    </div>
  )
}

export default Waitlist
