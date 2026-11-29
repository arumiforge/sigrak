'use client'

// React Imports
import { useState } from 'react'

// Third-party Imports
import Autoplay from 'embla-carousel-autoplay'

// Components Imports
import type { CarouselItems } from './hero-section-43'
import { Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel'
import { MotionPreset } from '@/components/ui/motion-preset'

const HeroTestimonialCarousel = ({ carouselData }: { carouselData: CarouselItems[] }) => {
  const [autoplay] = useState(() => Autoplay({ delay: 3000, stopOnInteraction: false }))

  return (
    <MotionPreset fade slide={{ direction: 'down', offset: 75 }} transition={{ duration: 0.45 }} delay={0.5}>
      <Carousel
        opts={{ loop: true }}
        plugins={[autoplay]}
        onMouseEnter={autoplay.stop}
        onMouseLeave={() => autoplay.reset()}
        className='w-full max-w-lg'
      >
        <CarouselContent>
          {carouselData.map((item, i) => (
            <CarouselItem key={i}>
              <div className='flex items-center gap-4 rounded-4xl bg-white/15 p-4 backdrop-blur-lg'>
                <div className='size-22 shrink-0 overflow-hidden rounded-2xl'>
                  <img src={item.avatar} alt={item.name} className='size-full object-cover' />
                </div>
                <p className='text-lg font-medium text-white'>&ldquo;{item.quote}&rdquo;</p>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </MotionPreset>
  )
}

export default HeroTestimonialCarousel
