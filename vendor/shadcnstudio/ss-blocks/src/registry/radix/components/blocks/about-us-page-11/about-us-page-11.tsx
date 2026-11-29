'use client'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { Avatar, AvatarFallback, AvatarImage, AvatarGroup } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'

import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/global-tooltip'

type Avatar = {
  src: string
  fallback: string
  name: string
}

type Logo = {
  image: string
  alt: string
}

const AboutUs = ({ avatars, logos }: { avatars: Avatar[]; logos: Logo[] }) => {
  return (
    <section className='relative overflow-hidden py-8 sm:py-16 lg:py-24'>
      {/* Background Ripple Effect */}
      <div className='relative mx-auto max-w-7xl space-y-12 px-4 sm:px-6 md:space-y-16 lg:space-y-24 lg:px-8'>
        <div className='space-y-4 text-center'>
          <h2 className='text-2xl font-semibold md:text-3xl lg:text-4xl'>
            We Are More{' '}
            <span className='relative'>
              Than a Brand for Mission
              <span className='bg-primary absolute bottom-0 left-0 h-px w-full max-sm:hidden'></span>
            </span>{' '}
            in Motion
          </h2>
          <p className='text-muted-foreground max-w-6xl text-xl'>
            We&apos;re a passionate team united by a common goal - to create meaningful solutions that make a real
            impact. From humble beginnings to ambitious visions, our journey is driven by innovation, trust, and a
            commitment to excellence.
          </p>

          <div className='flex justify-center gap-4'>
            <Button size='lg' className='group' asChild>
              <a href='#'>
                Learn more
                <IconPlaceholder
                  lucide='ArrowRightIcon'
                  tabler='IconArrowRight'
                  hugeicons='ArrowRight02Icon'
                  phosphor='ArrowRightIcon'
                  remixicon='RiArrowRightLine'
                  className='transition-transform duration-200 group-hover:translate-x-0.5'
                />
              </a>
            </Button>
            <Button size='lg' variant='outline' asChild>
              <a href='#'>Free trial</a>
            </Button>
          </div>
        </div>

        <div className='grid grid-cols-1 items-center gap-16 lg:grid-cols-2'>
          <img
            src='https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/about-us/image-45.png'
            alt='Image'
            className='h-full max-h-91 min-h-52 w-full rounded-lg object-cover'
          />

          <div className='space-y-6 max-lg:text-center'>
            <h3 className='text-xl font-semibold'>
              We&apos;re all about creating awesome resources that help you succeed!
            </h3>
            <p className='text-muted-foreground'>
              We understand the immense importance of high-quality educational materials in fostering effective learning
              experiences. That&apos;s why we are deeply committed to supporting educators in their vital roles. Our
              mission is to provide our users with exceptional resources, comprehensive tools, and steadfast support,
              ensuring they have everything they need to thrive in their teaching endeavors. We believe that by
              empowering educators with the best materials and assistance, we can significantly enhance the learning
              journey for students everywhere.
            </p>
            <div className='flex flex-col gap-4 max-lg:items-center max-lg:justify-center'>
              <p className='text-muted-foreground text-xs'>Trusted by Founders and Entrepreneurs all over the world</p>

              <AvatarGroup className='*:data-[slot=tooltip-trigger]:ring-ring *:data-[slot=tooltip-trigger]:ring-1'>
                <TooltipProvider>
                  {avatars.map((avatar, index) => (
                    <Tooltip key={index}>
                      <TooltipTrigger>
                        <Avatar size='lg' className='transition-all duration-300 ease-in-out hover:z-1 hover:scale-105'>
                          <AvatarImage src={avatar.src} alt={avatar.name} />
                          <AvatarFallback className='text-xs'>{avatar.fallback}</AvatarFallback>
                        </Avatar>
                      </TooltipTrigger>
                      <TooltipContent>{avatar.name}</TooltipContent>
                    </Tooltip>
                  ))}
                </TooltipProvider>
              </AvatarGroup>
            </div>
          </div>
        </div>

        <div className='flex flex-wrap items-center justify-center gap-9'>
          {logos.map((logo, index) => (
            <img key={index} src={logo.image} alt={logo.alt} className='h-7' />
          ))}
        </div>
      </div>
    </section>
  )
}

export default AboutUs
