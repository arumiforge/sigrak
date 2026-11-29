'use client'

import { useEffect } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

import { MotionPreset } from '@/components/ui/motion-preset'

type Integration = {
  name: string
  description: string
  image: string
  alt: string
}[]

const AppIntegration = ({ integrations }: { integrations: Integration }) => {
  useEffect(() => {
    const all = document.querySelectorAll('.card')

    const handleMouseMove = (ev: MouseEvent) => {
      all.forEach(e => {
        const blob = e.querySelector('.blob') as HTMLElement
        const fblob = e.querySelector('.fake-blob') as HTMLElement

        if (!blob || !fblob) return

        const rec = fblob.getBoundingClientRect()

        blob.style.opacity = '0.8'

        blob.animate(
          [
            {
              transform: `translate(${
                ev.clientX - rec.left - 24 - rec.width / 2
              }px, ${ev.clientY - rec.top - 24 - rec.height / 2}px)`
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
    <section className='bg-muted py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        {/* Header Section */}
        <div className='mb-12 space-y-4 text-center sm:mb-16 lg:mb-24'>
          <MotionPreset
            component='h2'
            className='text-2xl font-semibold md:text-3xl lg:text-4xl'
            fade
            slide={{ direction: 'down', offset: 50 }}
            blur
            transition={{ duration: 0.5 }}
          >
            Discover our integration
          </MotionPreset>

          <MotionPreset
            component='p'
            className='text-muted-foreground text-xl'
            fade
            blur
            slide={{ direction: 'down', offset: 50 }}
            delay={0.3}
            transition={{ duration: 0.5 }}
          >
            Join 50,000+ companies transforming their industries with us.
          </MotionPreset>
        </div>

        <div className='grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'>
          {integrations.map((integration, index) => (
            <MotionPreset
              key={index}
              className='card group bg-foreground/10 relative h-full overflow-hidden rounded-xl p-px transition-all duration-300 ease-in-out'
              fade
              blur
              transition={{ duration: 0.8 }}
              delay={0.6 + index * 0.1}
            >
              <Card className='group-hover:bg-card/90 ring-none shadow-none'>
                <CardHeader>
                  <div className='flex size-14.5 shrink-0 items-center justify-center rounded-full border'>
                    <img src={integration.image} alt={integration.alt} className='size-8.5' />
                  </div>
                </CardHeader>
                <CardContent className='text-2xl font-medium'>{integration.name}</CardContent>
                <CardContent className='text-muted-foreground text-base xl:text-lg'>
                  {integration.description}
                </CardContent>
              </Card>
              <div className='blob bg-primary absolute top-0 left-0 -z-1 size-62.5 rounded-full opacity-0 blur-2xl transition-all duration-300 ease-in-out' />
              <div className='fake-blob absolute top-0 left-0 -z-1 [display:hidden] size-40 rounded-full' />
            </MotionPreset>
          ))}

          {/* More Card */}
          <MotionPreset fade blur transition={{ duration: 0.8 }} delay={1.1}>
            <Card className='group hover:bg-primary hover:text-primary-foreground h-full shadow-none ring-0 transition-all duration-300'>
              <CardContent className='flex h-full flex-col justify-between gap-6'>
                <CardTitle className='text-2xl font-medium'>Explore 24+ More</CardTitle>
                <div className='flex items-center justify-between gap-4'>
                  <p className='text-base xl:text-lg'>Unlock powerful tools</p>
                  <Button
                    className='bg-primary/10 text-primary group-hover:bg-primary-foreground group-hover:text-primary hover:bg-primary-foreground! hover:text-primary! transition-all duration-300'
                    size='icon'
                    render={<a href='#' />}
                    nativeButton={false}
                  >
                    <IconPlaceholder
                      lucide='ChevronRightIcon'
                      tabler='IconChevronRight'
                      hugeicons='ArrowRight01Icon'
                      phosphor='CaretRightIcon'
                      remixicon='RiArrowRightSLine'
                    />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </MotionPreset>
        </div>
      </div>
    </section>
  )
}

export default AppIntegration
