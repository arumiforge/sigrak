'use client'

// React Imports
import { useState } from 'react'

// Third-party Imports
import Autoplay from 'embla-carousel-autoplay'

// Component Imports
import { Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel'
import { Button } from '@/components/ui/button'

export type AboutImage = {
  src: string
  alt: string
}

const AboutUs = ({ images }: { images: AboutImage[] }) => {
  const [autoplay] = useState(() => Autoplay({ delay: 2500, stopOnInteraction: false, stopOnFocusIn: false }))

  return (
    <section className='bg-muted py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl space-y-16 px-4 sm:px-6 lg:px-8'>
        <div className='flex flex-col gap-4'>
          <span className='text-muted-foreground inline-flex w-fit shrink-0 items-center justify-center gap-2 text-base whitespace-nowrap uppercase'>
            <span className='bg-primary size-4 rounded-full' aria-hidden='true' />
            ABOUT PURESKIN
          </span>
          <h2 className='text-2xl font-semibold md:text-3xl lg:text-4xl'>
            Skin Care That Feels Personal, Honest, and Designed Around You
          </h2>
          <p className='text-muted-foreground text-lg'>
            PureSkin brings together expert dermatology, thoughtful consultation, and personalized treatment plans to
            help every patient feel informed, comfortable, and confident in their skin journey.
          </p>
          <Button
            render={<a href='#' />}
            nativeButton={false}
            size='lg'
            className='relative self-start overflow-hidden before:absolute before:inset-0 before:rounded-[inherit] before:bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.5)_50%,transparent_75%,transparent_100%)] before:bg-size-[250%_250%,100%_100%] before:bg-position-[200%_0,0_0] before:bg-no-repeat before:transition-[background-position_0s_ease] before:duration-1000 hover:before:bg-position-[-100%_0,0_0] dark:before:bg-[linear-gradient(45deg,transparent_25%,rgba(0,0,0,0.2)_50%,transparent_75%,transparent_100%)]'
          >
            View More
          </Button>
        </div>

        <Carousel opts={{ loop: true, align: 'start' }} plugins={[autoplay]} className='w-full'>
          <CarouselContent className='-ml-6'>
            {[...images, ...images].map((image, index) => (
              <CarouselItem key={`${image.src}-${index}`} className='basis-full pl-6 sm:basis-1/2 lg:basis-1/3'>
                <img
                  src={`${image.src}?width=800&format=auto`}
                  alt={image.alt}
                  fetchPriority={index === 0 ? 'high' : undefined}
                  loading={index === 0 ? undefined : 'lazy'}
                  className='aspect-4/3 size-full rounded-2xl object-cover'
                />
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
      </div>
    </section>
  )
}

export default AboutUs
