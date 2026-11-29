'use client'
import { useEffect, useState } from 'react'

import Heart from '@/assets/svg/heart'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel'
import { cn } from '@/lib/utils'

export type ProductItem = {
  productSrc: string
  productAlt: string
  productLink: string
  brand: string
  name: string
  price: number
  originalPrice: number
  badge?: {
    label: string
    variant: 'new' | 'destructive'
  }
}

type CountdownDuration = {
  days: number
  hours: number
  minutes: number
  seconds: number
}

type ProductProps = {
  heading: string
  promo: {
    title: string
    offerLabel: string
    countdown: CountdownDuration
    ctaLabel: string
    ctaLink: string
  }
  products: ProductItem[]
}

const pad = (value: number) => String(value).padStart(2, '0')

const ProductList = ({ heading, promo, products }: ProductProps) => {
  const [liked, setLiked] = useState<Record<number, boolean>>({})
  const [timeLeft, setTimeLeft] = useState(promo.countdown)

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        let { days, hours, minutes, seconds } = prev

        seconds--

        if (seconds < 0) {
          seconds = 59
          minutes--
        }

        if (minutes < 0) {
          minutes = 59
          hours--
        }

        if (hours < 0) {
          hours = 23
          days--
        }

        if (days < 0) {
          return { days: 0, hours: 0, minutes: 0, seconds: 0 }
        }

        return { days, hours, minutes, seconds }
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  return (
    <section className='px-4 py-8 sm:px-6 sm:py-16 lg:px-8 lg:py-24'>
      <Carousel
        className='mx-auto flex max-w-7xl flex-col gap-8 **:data-[slot=carousel-content]:px-px lg:py-24'
        opts={{
          align: 'start',
          slidesToScroll: 1
        }}
      >
        <div className='flex items-center justify-between'>
          <h2 className='text-2xl font-bold sm:text-3xl'>{heading}</h2>

          <div className='flex items-center gap-2.5'>
            <CarouselPrevious
              variant='link'
              className='static size-7.5 translate-y-0 rounded-lg disabled:opacity-50 [&_svg]:size-6 md:[&_svg]:size-7.5'
            />
            <CarouselNext
              variant='link'
              className='static size-7.5 translate-y-0 rounded-lg disabled:opacity-50 [&_svg]:size-6 md:[&_svg]:size-7.5'
            />
          </div>
        </div>

        <div className='flex flex-col gap-4 sm:flex-row'>
          <div className='w-full shrink-0 sm:w-1/2 lg:w-1/3 xl:w-1/4'>
            <Card className='h-full justify-between gap-4 rounded-md bg-linear-to-br from-[#6AA4E1] to-[#9DC0E2] text-white shadow-none max-sm:py-4 sm:gap-6'>
              <CardHeader className='text-3xl font-bold max-sm:px-4 sm:text-4xl'>{promo.title}</CardHeader>
              <CardContent className='flex flex-col gap-4 max-sm:px-4 sm:gap-6'>
                <div>
                  <p className='mb-2 text-base font-semibold'>{promo.offerLabel}</p>
                  <div className='flex gap-2'>
                    {[
                      { label: 'Day', value: timeLeft.days },
                      { label: 'Hours', value: timeLeft.hours },
                      { label: 'Min', value: timeLeft.minutes },
                      { label: 'Sec', value: timeLeft.seconds }
                    ].map(item => (
                      <div key={item.label} className='flex flex-col items-center gap-1.25'>
                        <div className='text-foreground dark:text-primary-foreground flex size-13.75 items-center justify-center rounded-sm bg-white p-1.5 text-lg font-semibold'>
                          {pad(item.value)}
                        </div>
                        <span className='text-sm font-medium'>{item.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <Button
                  asChild
                  className='bg-destructive hover:bg-destructive/85 group border-destructive w-full text-white'
                >
                  <a href={promo.ctaLink}>
                    {promo.ctaLabel}
                    <IconPlaceholder
                      lucide='ArrowRightIcon'
                      tabler='IconArrowRight'
                      hugeicons='ArrowRight02Icon'
                      phosphor='ArrowRightIcon'
                      remixicon='RiArrowRightLine'
                      className='size-4 transition-all duration-300 group-hover:translate-x-1'
                    />
                  </a>
                </Button>
              </CardContent>
            </Card>
          </div>

          <div className='relative min-w-0 flex-1'>
            <CarouselContent className='-ml-4'>
              {products.map((product, index) => (
                <CarouselItem key={index} className='basis-1/1 px-0.5 py-0.5 pl-4 lg:basis-1/2 xl:basis-1/3'>
                  <Card className='mx-auto h-full pt-0'>
                    <div className='bg-muted relative shrink-0 overflow-hidden rounded-t-xl'>
                      <a href={product.productLink}>
                        <img src={product.productSrc} alt={product.productAlt} className='mx-auto my-2 max-h-65' />
                      </a>

                      {product.badge && (
                        <Badge
                          className={cn(
                            'absolute top-3.5 left-2.5 flex h-5 items-center justify-center rounded-full px-2 text-xs font-medium',
                            product.badge.variant === 'new' && 'bg-green-600 text-white dark:bg-green-400',
                            product.badge.variant === 'destructive' && 'bg-destructive text-white'
                          )}
                        >
                          {product.badge.label}
                        </Badge>
                      )}

                      <Button
                        variant='outline'
                        size='icon'
                        className='bg-background! hover:bg-background/90 absolute top-3.5 right-2.5 size-7.25 rounded-full border-0 shadow-sm'
                        onClick={() =>
                          setLiked(prev => ({
                            ...prev,
                            [index]: !prev[index]
                          }))
                        }
                      >
                        <Heart className={cn('size-5.25', { 'fill-destructive stroke-destructive': liked[index] })} />
                        <span className='sr-only'>{liked[index] ? 'Remove from wishlist' : 'Add to wishlist'}</span>
                      </Button>
                    </div>
                    <CardContent className='flex flex-col'>
                      <a href={product.productLink}>
                        <h3 className='text-lg font-semibold'>{product.brand}</h3>
                      </a>
                      <p className='text-muted-foreground mb-1.5 overflow-hidden text-sm text-nowrap text-ellipsis'>
                        {product.name}
                      </p>
                      <div className='flex items-center gap-1.5 text-sm'>
                        <span className='font-semibold'>${product.price.toFixed(2)}</span>
                        <span className='text-muted-foreground line-through'>${product.originalPrice.toFixed(2)}</span>
                      </div>
                      <Button className='mt-3 w-full'>
                        Add to Cart
                        <IconPlaceholder
                          lucide='ShoppingBagIcon'
                          tabler='IconShoppingBag'
                          hugeicons='ShoppingBag03Icon'
                          phosphor='ShoppingBagOpenIcon'
                          remixicon='RiShoppingBag3Line'
                          className='size-4'
                        />
                      </Button>
                    </CardContent>
                  </Card>
                </CarouselItem>
              ))}
            </CarouselContent>
          </div>
        </div>
      </Carousel>
    </section>
  )
}

export default ProductList
