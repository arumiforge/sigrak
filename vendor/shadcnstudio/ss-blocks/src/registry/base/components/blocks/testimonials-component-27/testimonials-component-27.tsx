'use client'

// React Imports
import { useEffect, useState } from 'react'

// Third-party Imports
import Autoplay from 'embla-carousel-autoplay'

// Component Imports
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from '@/components/ui/carousel'
import { MotionPreset } from '@/components/ui/motion-preset'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

// Util Imports
import { cn } from '@/lib/utils'

export type ImageCard = {
  type: 'image'
  image: string
  name: string
  role: string
}

export type TestimonialCard = {
  type: 'testimonial'
  quote: string
  name: string
  role: string
  avatar: string
}

export type StoryCardData = ImageCard | TestimonialCard

// Image / Photo Card
const ImageStoryCard = ({ card }: { card: ImageCard }) => {
  return (
    <Card className='group relative h-full overflow-hidden p-0'>
      <CardContent className='relative h-full p-0'>
        <img
          src={card.image}
          alt={card.name}
          className='absolute size-full object-cover transition-transform duration-500 group-hover:scale-105'
        />

        <div className='from-foreground/80 via-foreground/50 absolute inset-x-0 bottom-0 h-30 bg-linear-to-t to-transparent' />

        <div className='absolute right-3 bottom-3 left-5 flex flex-col items-start gap-0.5'>
          <p className='text-card text-lg font-medium'>{card.name}</p>

          <p className='text-card/70 text-sm'>{card.role}</p>
        </div>

        <Button size='icon' variant='secondary' className='absolute right-5 bottom-5 rounded-full'>
          <IconPlaceholder
            lucide='PlayIcon'
            tabler='IconPlayerPlay'
            hugeicons='PlayIcon'
            phosphor='PlayIcon'
            remixicon='RiPlayLine'
            className='text-primary size-4'
          />
        </Button>
      </CardContent>
    </Card>
  )
}

// Testimonial Card
const QuoteMark = () => (
  <svg width='34' height='29' viewBox='0 0 34 29' fill='none' xmlns='http://www.w3.org/2000/svg'>
    <path
      d='M13.2481 0.00028801L8.25607 15.1683H14.0161V28.5123H7.04527e-05V16.6083L6.33607 0.00028801H13.2481ZM32.2561 0.00028801L27.2641 15.1683H33.1201V28.5123H19.1041V16.6083L25.4401 0.00028801H32.2561Z'
      fill='var(--muted-foreground)'
    />
  </svg>
)

const TestimonialItemCard = ({ card }: { card: TestimonialCard }) => {
  return (
    <div className='h-full'>
      <Card className='border-border flex h-full flex-col justify-between py-6 shadow-none'>
        <CardHeader className='px-6'>
          <QuoteMark />
        </CardHeader>

        <CardContent className='flex flex-col justify-between gap-12 px-6'>
          <p className='text-card-foreground text-base leading-6'>{card.quote}</p>

          <div className='flex min-w-0 items-center gap-3'>
            <img
              src={card.avatar}
              alt={card.name}
              className='size-9 shrink-0 rounded-full object-cover sm:size-10 lg:size-11'
            />

            <div className='min-w-0 flex-1'>
              <p className='text-card-foreground truncate text-lg leading-7 font-medium'>{card.name}</p>

              <p className='text-muted-foreground truncate text-sm leading-5'>{card.role}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Card Renderer
const StoryCard = ({ card }: { card: StoryCardData }) => {
  if (card.type === 'image') {
    return <ImageStoryCard card={card} />
  }

  return <TestimonialItemCard card={card} />
}

const TestimonialsComponent = ({ testimonials }: { testimonials: StoryCardData[] }) => {
  const [api, setApi] = useState<CarouselApi>()
  const [current, setCurrent] = useState(0)
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([])

  useEffect(() => {
    if (!api) return

    const updateCarouselState = () => {
      setCurrent(api.selectedScrollSnap())
      setScrollSnaps(api.scrollSnapList())
    }

    updateCarouselState()

    api.on('select', updateCarouselState)
    api.on('reInit', updateCarouselState)

    return () => {
      api.off('select', updateCarouselState)
      api.off('reInit', updateCarouselState)
    }
  }, [api])

  return (
    <section className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto flex max-w-7xl flex-col gap-6 px-4 sm:px-6 md:gap-12 lg:gap-24 lg:px-8'>
        <MotionPreset
          fade
          slide={{ direction: 'down', offset: 40 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          inView
          inViewOnce
          className='max-w-4xl space-y-4'
        >
          <Badge variant='ghost' className='text-primary p-0 text-sm font-medium uppercase hover:bg-transparent'>
            Testimonial
          </Badge>

          <h2 className='text-2xl font-semibold sm:text-3xl lg:text-4xl'>
            What Our Learners Say About Their Experience
          </h2>

          <p className='text-muted-foreground text-base sm:text-lg'>
            Real feedback from students who’ve learned new skills and grown with our courses. Their success stories
            inspire others to join and thrive.
          </p>

          <Button
            nativeButton={false}
            render={
              <a href='#'>
                View all testimonials
                <IconPlaceholder
                  lucide='ArrowRightIcon'
                  tabler='IconArrowRight'
                  hugeicons='ArrowRight01Icon'
                  phosphor='ArrowRightIcon'
                  remixicon='RiArrowRightLine'
                />
              </a>
            }
          />
        </MotionPreset>

        <MotionPreset
          fade
          slide={{ direction: 'down', offset: 40 }}
          delay={0.15}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          inView
          inViewOnce
          className='w-full'
        >
          <Carousel
            setApi={setApi}
            opts={{ align: 'start', containScroll: 'trimSnaps', slidesToScroll: 1, loop: true }}
            plugins={[Autoplay({ delay: 2000, stopOnInteraction: false })]}
            className='w-full'
          >
            <CarouselContent className='py-1 pr-4 xl:pr-0'>
              {testimonials.map((card, index) => (
                <CarouselItem key={index} className='pl-6 sm:basis-1/2 lg:basis-1/3'>
                  <StoryCard card={card} />
                </CarouselItem>
              ))}
            </CarouselContent>

            <div className='mt-4 flex justify-center gap-2'>
              {scrollSnaps.map((_, index) => (
                <button
                  key={index}
                  type='button'
                  onClick={() => api?.scrollTo(index)}
                  aria-label={`Go to slide ${index + 1}`}
                  className={cn(
                    'size-2.5 rounded-full transition-all duration-300',
                    current === index ? 'bg-primary w-5' : 'bg-primary/30'
                  )}
                />
              ))}
            </div>
          </Carousel>
        </MotionPreset>
      </div>
    </section>
  )
}

export default TestimonialsComponent
