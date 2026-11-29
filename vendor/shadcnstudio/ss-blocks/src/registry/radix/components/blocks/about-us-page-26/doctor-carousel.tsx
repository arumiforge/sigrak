'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'

// Third-party Imports
import Autoplay from 'embla-carousel-autoplay'

// Type Imports
import type { DoctorProfile } from '@/components/shadcn-studio/blocks/about-us-page-26/about-us-page-26'
import type { CarouselApi } from '@/components/ui/carousel'

// Component Imports
import { Card, CardContent } from '@/components/ui/card'
import { Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

const DoctorCarousel = ({ doctorProfiles }: { doctorProfiles: DoctorProfile[] }) => {
  const [imageApi, setImageApi] = useState<CarouselApi>()
  const [contentApi, setContentApi] = useState<CarouselApi>()
  const [contentHeight, setContentHeight] = useState<number>()
  const [autoplay] = useState(() => Autoplay({ delay: 4000, stopOnInteraction: false }))
  const cardRef = useRef<HTMLDivElement>(null)
  const wrapperRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!imageApi || !contentApi) return

    const syncContent = () => contentApi.scrollNext()

    imageApi.on('select', syncContent)

    return () => {
      imageApi.off('select', syncContent)
    }
  }, [imageApi, contentApi])

  useEffect(() => {
    if (!contentApi) return

    const updateHeight = () => {
      const container = contentApi.containerNode()

      container.style.height = 'auto'

      const heights = contentApi.slideNodes().map(node => node.scrollHeight)

      container.style.height = ''

      const cardStyle = cardRef.current ? getComputedStyle(cardRef.current) : null
      const cardPaddingY = cardStyle ? parseFloat(cardStyle.paddingTop) + parseFloat(cardStyle.paddingBottom) : 0

      setContentHeight(Math.max(...heights) + cardPaddingY)
    }

    updateHeight()
    contentApi.on('resize', updateHeight)
    contentApi.on('reInit', updateHeight)

    const resizeObserver = new ResizeObserver(updateHeight)

    if (wrapperRef.current) resizeObserver.observe(wrapperRef.current)

    return () => {
      contentApi.off('resize', updateHeight)
      contentApi.off('reInit', updateHeight)
      resizeObserver.disconnect()
    }
  }, [contentApi])

  return (
    <div
      ref={wrapperRef}
      className='grid grid-cols-1 gap-6 md:grid-cols-5'
      style={contentHeight ? ({ '--doctor-content-h': `${contentHeight}px` } as CSSProperties) : undefined}
    >
      <Carousel
        setApi={setImageApi}
        opts={{ loop: true }}
        plugins={[autoplay]}
        onMouseEnter={autoplay.stop}
        onMouseLeave={() => autoplay.reset()}
        className='md:col-span-2'
      >
        <CarouselContent>
          {doctorProfiles.map(doctor => (
            <CarouselItem key={doctor.name}>
              <img
                src={doctor.image}
                alt={doctor.name}
                className='aspect-square size-full rounded-lg object-cover object-top md:aspect-auto md:h-(--doctor-content-h,23.375rem)'
              />
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>

      <Card ref={cardRef} className='h-(--doctor-content-h,23.375rem) shadow-none ring-0 md:col-span-3'>
        <CardContent className='h-full'>
          <Carousel
            setApi={setContentApi}
            orientation='vertical'
            opts={{ loop: true, watchDrag: false }}
            className='flex h-full'
          >
            <CarouselContent className='mt-0 h-full gap-6'>
              {doctorProfiles.map(doctor => (
                <CarouselItem key={doctor.name} className='pt-0'>
                  <div className='flex h-full flex-col justify-between gap-18.5'>
                    <p className='text-muted-foreground text-base'>{doctor.bio}</p>

                    <Card className='bg-primary/10'>
                      <CardContent className='flex flex-col gap-6'>
                        <div className='flex gap-1.5'>
                          <IconPlaceholder
                            lucide='QuoteIcon'
                            tabler='IconQuote'
                            hugeicons='QuoteDownIcon'
                            phosphor='QuotesIcon'
                            remixicon='RiDoubleQuotesR'
                            className='text-primary size-6 rotate-180'
                          />
                          <p className='text-foreground text-base italic'>{doctor.quote}</p>
                        </div>
                        <p className='text-primary text-lg font-semibold'>
                          {doctor.name} — {doctor.role}
                        </p>
                      </CardContent>
                    </Card>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
        </CardContent>
      </Card>
    </div>
  )
}

export default DoctorCarousel
