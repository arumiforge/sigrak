'use client'

import { useEffect, useRef } from 'react'

import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import { Marquee } from '@/components/shadcn-studio/illustrations/marquee/marquee'

import { cn } from '@/lib/utils'

const brandLogos = [
  {
    image: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/microsoft-icon.png',
    alt: 'Microsoft'
  },
  {
    image: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/google-logo.png',
    alt: 'Google'
  },
  {
    image: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/amazon-logo.png',
    alt: 'Amazon'
  },
  {
    image: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/ola-icon.png',
    alt: 'Ola'
  },
  {
    image: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/paypal.png',
    alt: 'Paypal'
  },
  {
    image: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/hubspot-logo.png',
    alt: 'Hubspot'
  },
  {
    image: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/deloitte-logo.png',
    alt: 'Deloitte'
  },
  {
    image: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/huawei-icon-circle.png',
    alt: 'Huawei'
  },
  {
    image: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/evernote-icon-bw.png',
    alt: 'Evernote'
  },
  {
    image: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/walmart-logo.png',
    alt: 'Walmart'
  },
  {
    image: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/fedex-logo.png',
    alt: 'Fedex'
  },
  {
    image: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/airbnb-icon-circle.png',
    alt: 'Airbnb'
  }
]

const half = Math.ceil(brandLogos.length / 2)
const logoRows = [brandLogos.slice(0, half), brandLogos.slice(half)]

const LogoCardIllustration = () => {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current

    if (!container) return

    const handleMouseMove = (ev: MouseEvent) => {
      const all = container.querySelectorAll('.card')

      all.forEach(e => {
        const blob = e.querySelector('.blob') as HTMLElement
        const fblob = e.querySelector('.fake-blob') as HTMLElement

        if (!blob || !fblob) return

        const rec = fblob.getBoundingClientRect()

        blob.style.opacity = '0.8'

        blob.animate(
          [
            {
              transform: `translate(${ev.clientX - rec.left - 24 - rec.width / 2}px, ${
                ev.clientY - rec.top - 24 - rec.height / 2
              }px)`
            }
          ],
          {
            duration: 300,
            fill: 'forwards'
          }
        )
      })
    }

    window.addEventListener('mousemove', handleMouseMove)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
    }
  }, [])

  return (
    <div ref={containerRef} className='w-full max-w-xl space-y-8 overflow-hidden'>
      {logoRows.map((row, rowIndex) => (
        <Marquee
          key={rowIndex}
          pauseOnHover
          duration={25}
          gap={1}
          reverse={rowIndex === 1}
          className='mask-[linear-gradient(to_right,transparent,black_5%,black_95%,transparent)] p-0'
        >
          {row.map((logo, logoIndex) => (
            <div
              key={`${logo.image}-${logoIndex}`}
              className='card relative h-16 shrink-0 overflow-hidden rounded-xl p-px'
            >
              <Card className='bg-muted h-full items-center justify-center rounded-xl px-7 py-6'>
                <CardContent className='p-0'>
                  <img
                    src={`${logo.image}?height=64&format=auto`}
                    alt={logo.alt}
                    loading='lazy'
                    className='h-6 w-auto shrink-0'
                  />
                </CardContent>
              </Card>
              <div className='blob bg-primary absolute top-0 left-0 -z-1 size-40 rounded-full opacity-0 blur-2xl transition-all duration-300 ease-in-out' />
              <div className='fake-blob absolute top-0 left-0 -z-1 [display:hidden] size-30 rounded-full' />
            </div>
          ))}
        </Marquee>
      ))}
    </div>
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
    <div aria-hidden='true' className='flex min-h-0 flex-1 items-center justify-center overflow-hidden'>
      <LogoCardIllustration />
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
