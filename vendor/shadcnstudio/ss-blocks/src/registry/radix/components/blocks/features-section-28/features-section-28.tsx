'use client'

import { useEffect, useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { type CarouselApi, Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel'

import { MatterButton } from '@/components/ui/matter-button'
import { MotionPreset } from '@/components/ui/motion-preset'
import { TextShimmer } from '@/components/shadcn-studio/blocks/text-shimmer'

import { cn } from '@/lib/utils'

type Features = {
  badge: string
  image: string
  quote: string
  link: string
}[]

const Features = ({ featuresData }: { featuresData: Features }) => {
  const [api, setApi] = useState<CarouselApi>()
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    if (!api) {
      return
    }

    setTimeout(() => setCurrent(api.selectedScrollSnap()), 0)
    api.on('select', () => {
      setCurrent(api.selectedScrollSnap())
    })
  }, [api])

  const scrollTo = (index: number) => {
    api?.scrollTo(index)
  }

  return (
    <section className='py-8 sm:py-16 lg:py-24'>
      <Carousel
        className='mx-auto grid max-w-7xl grid-cols-1 gap-12 px-4 sm:px-6 md:grid-cols-2 lg:px-8 xl:gap-24'
        setApi={setApi}
        opts={{
          align: 'start',
          duration: 0
        }}
      >
        <div className='flex flex-col gap-9 md:py-8'>
          <div className='space-y-4'>
            <MotionPreset fade blur slide={{ direction: 'down', offset: 50 }} transition={{ duration: 0.5 }}>
              <TextShimmer className='font-medium uppercase' duration={1.75}>
                Use Cases
              </TextShimmer>
            </MotionPreset>
            <MotionPreset
              component='h2'
              className='text-2xl font-medium sm:text-3xl lg:text-4xl'
              fade
              blur
              delay={0.2}
              slide={{ direction: 'down', offset: 50 }}
              transition={{ duration: 0.5 }}
            >
              Simplifying Household Chores with Robo
            </MotionPreset>
            <MotionPreset
              component='p'
              className='text-muted-foreground text-lg'
              fade
              blur
              delay={0.4}
              slide={{ direction: 'down', offset: 50 }}
              transition={{ duration: 0.5 }}
            >
              Let Robo take care of your everyday home tasks, from cleaning to organizing, so you can enjoy more time
              for yourself and your loved ones.
            </MotionPreset>
          </div>

          <div className='flex flex-wrap gap-3.5'>
            {featuresData.map((item, index) => (
              <MotionPreset
                key={index}
                fade
                blur
                delay={0.6 + index * 0.05}
                slide={{ direction: 'down', offset: 50 }}
                transition={{ duration: 0.5 }}
              >
                <Badge
                  variant={current === index ? 'default' : 'outline'}
                  className='h-6 cursor-pointer rounded-full px-3 py-1 transition-all'
                  onClick={() => scrollTo(index)}
                >
                  {item.badge}
                </Badge>
              </MotionPreset>
            ))}
          </div>

          <MotionPreset
            fade
            blur
            slide={{ direction: 'down', offset: 50 }}
            className='flex flex-1 items-end gap-4'
            delay={1}
            transition={{ duration: 0.5 }}
          >
            <MatterButton
              className='[&>button]:size-10 [&>button]:px-0'
              onClick={() => api?.scrollPrev()}
              disabled={!api?.canScrollPrev()}
            >
              <IconPlaceholder
                lucide='ChevronLeftIcon'
                tabler='IconChevronLeft'
                hugeicons='ArrowLeft01Icon'
                phosphor='CaretLeftIcon'
                remixicon='RiArrowLeftSLine'
                className='size-5'
              />
            </MatterButton>
            <MatterButton
              className='[&>button]:size-10 [&>button]:px-0'
              onClick={() => api?.scrollNext()}
              disabled={!api?.canScrollNext()}
            >
              <IconPlaceholder
                lucide='ChevronRightIcon'
                tabler='IconChevronRight'
                hugeicons='ArrowRight01Icon'
                phosphor='CaretRightIcon'
                remixicon='RiArrowRightSLine'
                className='size-5'
              />
            </MatterButton>
          </MotionPreset>
        </div>

        <MotionPreset fade blur slide={{ direction: 'down', offset: 50 }} transition={{ duration: 0.5 }}>
          <CarouselContent className='sm:-ml-6'>
            {featuresData.map((item, index) => (
              <CarouselItem
                key={index}
                className={cn(
                  'transition-all duration-500 ease-in sm:pl-6 lg:basis-full',
                  current === index ? 'opacity-100' : 'pointer-events-none opacity-0'
                )}
              >
                {/* Image */}
                <a href={item.link} className='group relative block overflow-hidden rounded-t-2xl'>
                  <div className='h-100 md:h-150'>
                    <img src={item.image} alt={item.badge} className='size-full object-cover' />
                  </div>

                  <div className='from-background via-background/90 absolute inset-x-0 bottom-0 bg-gradient-to-t to-transparent p-8 pt-10'>
                    <div className='flex items-end justify-between gap-4'>
                      <p className='lg:text-lg'>{item.quote}</p>
                      <span aria-label='Learn more' className='transition-transform duration-300 group-hover:rotate-45'>
                        <IconPlaceholder
                          lucide='ArrowUpRightIcon'
                          tabler='IconArrowUpRight'
                          hugeicons='ArrowUpRight01Icon'
                          phosphor='ArrowUpRightIcon'
                          remixicon='RiArrowRightUpLine'
                          className='size-8'
                        />
                      </span>
                    </div>
                  </div>
                </a>
              </CarouselItem>
            ))}
          </CarouselContent>
        </MotionPreset>
      </Carousel>
    </section>
  )
}

export default Features
