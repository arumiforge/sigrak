'use client'

import { useRef } from 'react'

import Autoplay from 'embla-carousel-autoplay'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel'
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import {
  BeamConnection,
  ConnectionBeam
} from '@/components/shadcn-studio/illustrations/beam-illustrations/beam-connection'

import { cn } from '@/lib/utils'

const themes = [
  {
    name: 'Default',
    img: 'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-105.png'
  },
  {
    name: 'Clean Slate',
    img: 'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-108.png'
  },
  {
    name: 'Ghibli Studio',
    img: 'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-107.png'
  },
  {
    name: 'Marvel',
    img: 'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-106.png'
  },
  {
    name: 'Summer',
    img: 'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-109.png'
  },
  {
    name: 'Claude',
    img: 'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-110.png'
  }
]

const ThemeToggleIllustration = () => {
  const div1Ref = useRef<HTMLDivElement>(null)
  const div2Ref = useRef<HTMLDivElement>(null)
  const div3Ref = useRef<HTMLDivElement>(null)
  const span1Ref = useRef<HTMLSpanElement>(null)
  const span2Ref = useRef<HTMLSpanElement>(null)
  const span3Ref = useRef<HTMLSpanElement>(null)

  return (
    <BeamConnection className='flex w-full max-w-118 flex-1 items-center gap-4 max-sm:flex-col sm:justify-between'>
      {({ containerRef, active }) => (
        <>
          <div className='flex gap-36.5 sm:flex-col sm:gap-15.5'>
            <div
              ref={div2Ref}
              className='bg-background z-2 flex size-10.5 items-center justify-center gap-3 rounded-xl border font-medium whitespace-nowrap shadow-sm dark:bg-white dark:text-black'
            >
              <IconPlaceholder
                lucide='SunMediumIcon'
                tabler='IconSunLow'
                hugeicons='Sun01Icon'
                phosphor='SunDimIcon'
                remixicon='RiSunLine'
                className='size-5 shrink-0'
              />
            </div>
            <div
              ref={div3Ref}
              className='dark:bg-background dark:text-foreground z-2 flex size-10.5 items-center justify-center gap-3 rounded-xl border bg-black font-medium whitespace-nowrap text-white shadow-sm'
            >
              <IconPlaceholder
                lucide='MoonIcon'
                tabler='IconMoon'
                hugeicons='Moon02Icon'
                phosphor='MoonIcon'
                remixicon='RiMoonLine'
                className='size-5 shrink-0'
              />
            </div>
          </div>

          <div className='flex gap-23 sm:flex-col sm:gap-12.75'>
            <span ref={span1Ref} className='size-0.5' />
            <span ref={span2Ref} className='size-0.5' />
            <span ref={span3Ref} className='size-0.5' />
          </div>

          <div ref={div1Ref} className='relative flex items-center sm:h-52.5'>
            <Carousel
              opts={{
                align: 'center',
                loop: true,
                slidesToScroll: 1
              }}
              orientation='vertical'
              plugins={[Autoplay({ delay: 3000, stopOnInteraction: false })]}
              className='sm:bg-card z-2'
            >
              <CarouselContent className='z-2 max-h-50 sm:-mt-7'>
                {themes.map(theme => (
                  <CarouselItem key={theme.name} className={cn('sm:basis-1/2 sm:pt-7')}>
                    <div className='bg-card flex items-center gap-3 rounded-xl border px-3 py-2'>
                      <div className='size-6.25 shrink-0 rounded border'>
                        <img src={theme.img} alt={theme.name} className='h-full w-full rounded object-contain' />
                      </div>
                      <span className='whitespace-nowrap'>{theme.name}</span>
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <div className='from-card pointer-events-none absolute inset-x-0 -top-2 h-[30%] bg-linear-to-b to-transparent max-sm:hidden' />
              <div className='from-card pointer-events-none absolute inset-x-0 -bottom-2 h-[30%] bg-linear-to-t to-transparent' />
            </Carousel>
          </div>

          <ConnectionBeam
            containerRef={containerRef}
            fromRef={div1Ref}
            toRef={span2Ref}
            startYOffset={-80}
            className='text-primary z-0 sm:hidden'
            duration={4}
            active={active}
          />
          <ConnectionBeam
            containerRef={containerRef}
            fromRef={div1Ref}
            toRef={span2Ref}
            className='text-primary z-0 max-sm:hidden'
            duration={4}
            active={active}
          />
          <ConnectionBeam
            containerRef={containerRef}
            fromRef={span2Ref}
            toRef={span1Ref}
            className='text-primary z-0 max-sm:hidden'
            duration={4}
            active={active}
          />
          <ConnectionBeam
            containerRef={containerRef}
            fromRef={span2Ref}
            toRef={span1Ref}
            className='text-primary z-0 sm:hidden'
            duration={4}
            active={active}
          />
          <ConnectionBeam
            containerRef={containerRef}
            fromRef={span2Ref}
            toRef={span3Ref}
            className='text-primary z-0 max-sm:hidden'
            duration={4}
            active={active}
          />
          <ConnectionBeam
            containerRef={containerRef}
            fromRef={span2Ref}
            toRef={span3Ref}
            reverse
            className='text-primary z-0 sm:hidden'
            duration={4}
            active={active}
          />
          <ConnectionBeam
            containerRef={containerRef}
            fromRef={span1Ref}
            toRef={div2Ref}
            className='text-primary z-0 max-sm:hidden'
            duration={4}
            active={active}
          />
          <ConnectionBeam
            containerRef={containerRef}
            fromRef={span1Ref}
            toRef={div2Ref}
            reverse
            className='text-primary z-0 sm:hidden'
            duration={4}
            active={active}
          />
          <ConnectionBeam
            containerRef={containerRef}
            fromRef={span3Ref}
            toRef={div3Ref}
            className='text-primary z-0 max-sm:hidden'
            duration={4}
            active={active}
          />
          <ConnectionBeam
            containerRef={containerRef}
            fromRef={span3Ref}
            toRef={div3Ref}
            reverse
            className='text-primary z-0 sm:hidden'
            duration={4}
            active={active}
          />
        </>
      )}
    </BeamConnection>
  )
}

export type BentoCardProps = {
  title: string
  description: string
  illustrationPosition?: 'top' | 'bottom'
  className?: string
}

const BentoCard = ({ title, description, illustrationPosition = 'top', className }: BentoCardProps) => {
  const illustrationSlot = (
    <div
      aria-hidden='true'
      className='relative flex min-h-0 flex-1 items-start justify-center overflow-hidden sm:items-center'
    >
      <ThemeToggleIllustration />
      <div
        className={cn(
          'from-card pointer-events-none absolute inset-x-0 z-10 h-12 to-transparent sm:hidden',
          illustrationPosition === 'top' ? 'bottom-0 bg-linear-to-t' : 'top-0 bg-linear-to-b'
        )}
      />
    </div>
  )

  return (
    <Card className={cn('size-full min-h-0 overflow-hidden', className)}>
      <CardContent className='flex h-full min-h-0 flex-col gap-6'>
        {illustrationPosition === 'top' && illustrationSlot}
        <div className='flex shrink-0 flex-col gap-2'>
          <CardTitle className='text-lg font-semibold'>{title}</CardTitle>
          <CardDescription className='text-sm'>{description}</CardDescription>
        </div>
        {illustrationPosition === 'bottom' && illustrationSlot}
      </CardContent>
    </Card>
  )
}

export default BentoCard
