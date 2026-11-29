'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'

// Third-party Imports
import { motion } from 'motion/react'

// Component Imports

import { Badge } from '@/components/ui/badge'
import TextFlip from './text-flip'
import { Avatar, AvatarFallback, AvatarGroup, AvatarImage } from '@/components/ui/avatar'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { Rating } from '@/components/ui/rating'
import { Button } from '@/components/ui/button'
import StatisticsSalesOverviewCard from '@/components/shadcn-studio/blocks/statistics-sales-overview-card'
import StatisticsActivityCard from '@/components/shadcn-studio/blocks/statistics-activity-card'
import OrbitConnections from './orbit-connections'
import type { OrbitItem } from './orbit-connections'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

// Data Imports
import {
  HERO_ORBIT_HEIGHT,
  HERO_ORBIT_WIDTH
} from '@/registry/base/blocks/marketing-ui/hero-section/hero-section-42/page'

export type AvatarItem = {
  src: string
  name: string
  fallback: string
}

type HeroSectionProps = {
  avatars: AvatarItem[]
  orbitItems: OrbitItem[]
}

// Below this, the orbit logos/lines shrink past legibility — clamp scale-down
// here and let the wrapper crop the outer edges instead.
const ORBIT_MIN_SCALE = 0.6

const BrandlyLogo = () => (
  <svg width={54} height={54} viewBox='0 0 32 32' fill='none' xmlns='http://www.w3.org/2000/svg' aria-hidden='true'>
    <circle cx='15.7273' cy='19.2727' r='12.7273' className='fill-primary-foreground' />
    <path
      d='M3 0V19.3854C3 24.6955 6.58162 29 11 29V9.61461C11 4.30448 7.41838 0 3 0Z'
      className='fill-primary-foreground'
    />
    <path
      d='M5 2.5C7 4 8 4.5 9.5 10.5C13 8 16.4819 8.91484 21 10.7556'
      className='stroke-primary'
      strokeWidth={1.5}
      strokeLinecap='round'
    />
    <circle cx='15.8636' cy='18.8636' r='4.86365' className='fill-primary' />
  </svg>
)

const CenterLogo = () => (
  <div className='bg-primary flex size-full items-center justify-center rounded-2xl shadow-lg'>
    <BrandlyLogo />
  </div>
)

const HeroSection = ({ avatars, orbitItems }: HeroSectionProps) => {
  // Orbit lines + logo paths are baked in fixed pixel coordinates (see
  // hero-orbit-paths.ts), so they can't reflow on their own — scale the
  // whole thing down to fit narrower viewports instead of hiding it.
  const orbitContainerRef = useRef<HTMLDivElement>(null)
  const [orbitScale, setOrbitScale] = useState(0)

  useEffect(() => {
    if (!orbitContainerRef.current) return

    const container = orbitContainerRef.current

    const updateScale = () => {
      setOrbitScale(Math.min(1, Math.max(ORBIT_MIN_SCALE, container.clientWidth / HERO_ORBIT_WIDTH)))
    }

    updateScale()

    const observer = new ResizeObserver(updateScale)

    observer.observe(container)
    window.addEventListener('resize', updateScale)

    return () => {
      observer.disconnect()
      window.removeEventListener('resize', updateScale)
    }
  }, [])

  return (
    <section className='overflow-x-hidden pt-30 pb-8 sm:pt-38 sm:pb-16 lg:pt-46 lg:pb-24'>
      {/* Hero text + CTA — constrained to max-w-7xl */}
      <div className='relative z-1 mx-auto flex max-w-7xl flex-col items-center gap-7 px-4 text-center sm:px-6 lg:px-8'>
        <div className='bg-muted flex items-center gap-2.5 rounded-full border p-2 text-sm'>
          <Badge>AI-Powered</Badge>
          <span className='text-muted-foreground'>Solutions for Client Businesses</span>
        </div>

        <h1 className='text-3xl leading-[1.29167] font-bold text-balance sm:text-4xl lg:text-5xl'>
          Innovative{' '}
          <span>
            <TextFlip />
          </span>{' '}
          and Creative
          <br />
          <span>Ideas To Boost 🚀 Your Brand!</span>
        </h1>

        <p className='text-muted-foreground mx-auto max-w-xl text-base'>
          Our trusted agency for designs that captivate and strategies that drive results. We transform ideas into
          unforgettable experiences.
        </p>

        <div className='flex gap-2 max-sm:flex-col max-sm:items-center'>
          <AvatarGroup className='**:data-[slot=avatar]:ring-background -space-x-4 **:data-[slot=avatar]:ring-2'>
            {avatars.map((avatar, index) => (
              <Tooltip key={index}>
                <TooltipTrigger>
                  <Avatar className='size-8 transition-all duration-300 ease-in-out hover:z-1 hover:-translate-y-1 hover:shadow-md'>
                    <AvatarImage src={avatar.src} alt={avatar.name} />
                    <AvatarFallback className='text-xs'>{avatar.fallback}</AvatarFallback>
                  </Avatar>
                </TooltipTrigger>
                <TooltipContent>{avatar.name}</TooltipContent>
              </Tooltip>
            ))}
          </AvatarGroup>
          <div className='space-y-1'>
            <div className='flex items-center gap-0.5 max-sm:justify-center'>
              <Rating readOnly variant='yellow' size={24} value={4.5} precision={0.5} />
              <p className='text-foreground text-base font-medium'>4.5</p>
            </div>
            <span className='text-foreground text-sm'>Trusted by 1000+ Designers & Developers</span>
          </div>
        </div>

        <div className='space-x-4'>
          <Button size='lg' render={<a href='#' />} nativeButton={false} className='rounded-full'>
            Book a Call{' '}
            <IconPlaceholder
              lucide='PhoneCallIcon'
              tabler='IconPhoneCall'
              hugeicons='Call02Icon'
              phosphor='PhoneIcon'
              remixicon='RiPhoneLine'
            />
          </Button>
          <Button
            size='lg'
            variant='secondary'
            className='group rounded-full'
            render={<a href='#' />}
            nativeButton={false}
          >
            View Pricing
            <IconPlaceholder
              lucide='ArrowRightIcon'
              tabler='IconArrowRight'
              hugeicons='ArrowRight02Icon'
              phosphor='ArrowRightIcon'
              remixicon='RiArrowRightLine'
              className='transition-transform duration-200 group-hover:translate-x-0.5'
            />
          </Button>
        </div>

        {/* Floating stat cards */}
        <motion.div
          animate={{ y: [0, -16, 0], opacity: 1 }}
          transition={{
            y: { duration: 2.1, repeat: Infinity, ease: 'easeOut', delay: 1 },
            opacity: { duration: 0.5, delay: 1 }
          }}
          className='absolute top-35 -left-24 scale-35 rotate-[-19deg] xl:top-20 xl:-left-30 xl:scale-50'
        >
          <StatisticsActivityCard className='max-lg:hidden' />
        </motion.div>

        <motion.div
          animate={{ y: [0, -16, 0], opacity: 1 }}
          transition={{
            y: { duration: 2.1, repeat: Infinity, ease: 'easeOut', delay: 1 },
            opacity: { duration: 0.5, delay: 1 }
          }}
          className='absolute top-30 right-4 scale-35 rotate-15 xl:right-0 xl:scale-50'
        >
          <StatisticsSalesOverviewCard className='max-lg:hidden' />
        </motion.div>
      </div>

      {/* Orbit connections — outside max-w-7xl so beams can stretch */}
      <div
        ref={orbitContainerRef}
        className='relative -mt-28 w-full overflow-hidden md:-mt-15 lg:-mt-28'
        style={{ height: HERO_ORBIT_HEIGHT * orbitScale }}
      >
        <div
          className='absolute top-0 left-1/2'
          style={{
            width: HERO_ORBIT_WIDTH,
            transform: `translateX(-50%) scale(${orbitScale})`,
            transformOrigin: 'top center'
          }}
        >
          <OrbitConnections items={orbitItems} centerImage={<CenterLogo />} itemSize={44} centerSize={100} />

          {/* Fade the animated lines out before they hit the section edges */}
          <div className='pointer-events-none absolute -inset-x-10 -inset-y-15 mx-auto max-w-425'>
            <div className='from-background via-background/80 pointer-events-none absolute inset-y-0 left-0 z-6 w-24 bg-linear-to-r to-transparent sm:w-32 lg:w-48' />
            <div className='from-background via-background/80 pointer-events-none absolute inset-y-0 right-0 z-6 w-24 bg-linear-to-l to-transparent sm:w-32 lg:w-48' />
          </div>
        </div>
      </div>
    </section>
  )
}

export default HeroSection
