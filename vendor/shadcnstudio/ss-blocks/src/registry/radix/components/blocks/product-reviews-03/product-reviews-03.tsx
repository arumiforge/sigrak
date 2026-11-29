'use client'

import { useEffect, useState } from 'react'

import { Separator } from '@/components/ui/separator'
import { Avatar } from '@/components/ui/avatar'
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from '@/components/ui/carousel'
import { Rating } from '@/components/ui/rating'

import { cn } from '@/lib/utils'
import { Card, CardContent } from '@/components/ui/card'

type ProductReviewsProps = {
  reviewItems: {
    id: number
    name: string
    description: string
    rating: number
    date: string
    image: string
    iconImage: string
    iconDarkImage: string
    iconName: string
    discountedPrice: number
    price: number
  }[]
}

const ProductReviews = ({ reviewItems }: ProductReviewsProps) => {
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
      <div className='mx-auto px-4 sm:max-w-7xl sm:px-6 lg:px-8'>
        <h2 className='mb-12 text-center text-3xl font-semibold'>What People Are Saying</h2>
        <Carousel
          setApi={setApi}
          opts={{
            align: 'start',
            slidesToScroll: 1
          }}
        >
          <CarouselContent>
            {reviewItems.map(item => (
              <CarouselItem key={`${item.name}-${item.id}`} className='ps-6 sm:basis-1/2'>
                <div className='border-base-content/20 bg-base-100 grid overflow-hidden rounded-xl border lg:grid-cols-2'>
                  <img
                    src={item.image}
                    alt={item.name}
                    className='h-full w-full object-cover max-lg:rounded-t-xl lg:rounded-s-xl'
                  />
                  <Card className='gap-6 py-6 shadow-none ring-0'>
                    <CardContent className='space-y-6 px-6'>
                      <h4 className='text-xl font-semibold'>{item.name}</h4>
                      <p className='text-muted-foreground text-base'>{item.description}</p>
                      <Rating readOnly variant='yellow' size={24} value={item.rating} precision={0.5} />
                      <span className='text-base font-semibold'>{item.date}</span>
                    </CardContent>
                    <CardContent className='px-6'>
                      <Separator />
                    </CardContent>
                    <CardContent className='px-6'>
                      <div className='inline-flex items-center gap-4'>
                        <Avatar className='size-15 rounded-full'>
                          <img src={item.iconImage} alt='Samantha Green' className='dark:hidden' />
                          <img src={item.iconDarkImage} alt='Samantha Green' className='hidden dark:block' />
                        </Avatar>
                        <div className='space-y-0.5'>
                          <h4 className='text-base font-semibold'>{item.iconName}</h4>
                          <div className='flex items-center gap-2'>
                            <span className='text-muted-foreground text-base'>${item.discountedPrice}</span>
                            <span className='text-muted-foreground text-base line-through'>${item.price}</span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>

          <div className='mt-12 flex items-center justify-center gap-2'>
            {Array.from({ length: count }).map((_, index) => (
              <button
                key={`slide-indicator-${index}`}
                type='button'
                className={cn(
                  'size-3 cursor-pointer rounded-full transition-colors',
                  index === current ? 'bg-primary' : 'bg-muted'
                )}
                onClick={() => api?.scrollTo(index)}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </Carousel>
      </div>
    </section>
  )
}

export default ProductReviews
