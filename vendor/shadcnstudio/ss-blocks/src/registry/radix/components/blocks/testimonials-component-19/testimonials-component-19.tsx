'use client'

import { useEffect, useState } from 'react'

import Autoplay from 'embla-carousel-autoplay'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi
} from '@/components/ui/carousel'

import { BounceButton } from '@/components/ui/bounce-button'
import { MotionPreset } from '@/components/ui/motion-preset'
import { cn } from '@/lib/utils'

export type TestimonialItem = {
  avatar: string
  name: string
  role: string
  company: string
  content: string
  className: string
}

const TestimonialsComponent = ({ testimonials }: { testimonials: TestimonialItem[] }) => {
  const [api, setApi] = useState<CarouselApi>()
  const [current, setCurrent] = useState(0)
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!api) {
      return
    }

    const handleResize = () => {
      setCount(api.scrollSnapList().length)
    }

    window.addEventListener('resize', handleResize)
    handleResize()
    setCurrent(api.selectedScrollSnap())

    api.on('select', () => {
      setCurrent(api.selectedScrollSnap())
    })

    return () => {
      window.removeEventListener('resize', handleResize)
    }
  }, [api])

  return (
    <section className='py-8 sm:py-16 lg:py-24'>
      <Carousel
        className='mx-auto max-w-7xl space-y-12 px-4 sm:space-y-16 sm:px-6 lg:space-y-24 lg:px-8'
        opts={{
          align: 'start'
        }}
        plugins={[
          Autoplay({
            delay: 2000,
            stopOnInteraction: false,
            stopOnFocusIn: false
          })
        ]}
        setApi={setApi}
      >
        <div className='flex justify-between gap-4 gap-x-11 max-sm:flex-col sm:items-center'>
          <div className='space-y-4'>
            <MotionPreset fade blur slide={{ offset: 50 }} transition={{ duration: 0.5 }}>
              <Badge variant='outline' className='h-auto text-sm font-normal'>
                Testimonials
              </Badge>
            </MotionPreset>

            <MotionPreset
              component='h2'
              className='text-2xl font-semibold sm:text-3xl lg:text-4xl'
              fade
              blur
              slide={{ offset: 50 }}
              delay={0.3}
              transition={{ duration: 0.5 }}
            >
              Real Stories,{' '}
              <span className='relative z-1'>
                Real People
                <span
                  className='from-primary absolute bottom-0 left-0 -z-1 h-0.5 w-full rounded-full bg-linear-to-r to-transparent'
                  aria-hidden='true'
                />
              </span>
            </MotionPreset>

            <MotionPreset
              component='p'
              className='text-muted-foreground text-xl'
              fade
              blur
              slide={{ offset: 50 }}
              delay={0.6}
              transition={{ duration: 0.5 }}
            >
              Check out what our awesome clients are saying about us!
            </MotionPreset>
          </div>

          <MotionPreset
            className='flex items-center gap-4 sm:gap-7'
            fade
            blur
            delay={0.3}
            slide={{ direction: 'right', offset: 50 }}
            transition={{ duration: 0.5 }}
          >
            <CarouselPrevious
              size='icon'
              variant='default'
              className='disabled:bg-primary/10 disabled:text-primary static translate-y-0 disabled:opacity-100'
            />
            <CarouselNext
              size='icon'
              variant='default'
              className='disabled:bg-primary/10 disabled:text-primary static translate-y-0 disabled:opacity-100'
            />
          </MotionPreset>
        </div>

        {/* Right Testimonial Carousel */}
        <MotionPreset
          className='space-y-12'
          fade
          blur
          slide={{ direction: 'down', offset: 50 }}
          transition={{ duration: 0.5 }}
          delay={0.9}
        >
          <CarouselContent className='py-3 sm:-ml-6'>
            {testimonials.map((testimonial, index) => (
              <CarouselItem key={index} className='sm:basis-1/2 sm:pl-6 md:basis-1/3 lg:basis-1/4'>
                <Card
                  className={cn(
                    'h-full py-6 ring-0 transition-all duration-300',
                    testimonial.className,
                    index % 2 === 0 ? 'hover:rotate-0 sm:-rotate-2' : 'hover:rotate-0 sm:rotate-1'
                  )}
                >
                  <CardContent className='space-y-6 px-6'>
                    <div className='flex gap-2'>
                      <Avatar size='lg'>
                        <AvatarImage src={testimonial.avatar} alt={testimonial.name} />
                        <AvatarFallback className='text-xs'>{testimonial.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className='space-y-0.5'>
                        <h4 className='text-base font-medium'>{testimonial.name}</h4>
                        <p className='text-muted-foreground text-xs'>
                          {testimonial.role} at{' '}
                          <span className='text-card-foreground font-semibold'>{testimonial.company}</span>
                        </p>
                      </div>
                    </div>
                    <p className='text-muted-foreground text-base'>&quot;{testimonial.content}&quot;</p>
                  </CardContent>
                </Card>
              </CarouselItem>
            ))}
          </CarouselContent>

          <div className='flex items-center justify-center gap-1'>
            {Array.from({ length: count }).map((_, index) => (
              <button
                key={index}
                className={cn(
                  'size-2.5 cursor-pointer rounded-full transition-colors',
                  index === current ? 'bg-primary' : 'bg-primary/20'
                )}
                onClick={() => api?.scrollTo(index)}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </MotionPreset>

        <MotionPreset
          className='text-center'
          fade
          blur
          slide={{ direction: 'down', offset: 50 }}
          transition={{ duration: 0.5 }}
          delay={1.2}
        >
          <BounceButton size='lg'>
            <a href='#'>More customer stories</a>
          </BounceButton>
        </MotionPreset>
      </Carousel>
    </section>
  )
}

export default TestimonialsComponent
