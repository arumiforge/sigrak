'use client'

import { useEffect, useState } from 'react'

import Autoplay from 'embla-carousel-autoplay'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from '@/components/ui/carousel'

import { cn } from '@/lib/utils'

const data = [
  {
    title: 'Order canceled',
    time: '10:00 AM',
    icon: (
      <IconPlaceholder
        lucide='TriangleAlertIcon'
        tabler='IconAlertTriangle'
        hugeicons='AlertIcon'
        phosphor='WarningIcon'
        remixicon='RiAlertLine'
      />
    )
  },
  {
    title: 'Payment successful',
    time: '09:13 PM',
    icon: (
      <IconPlaceholder
        lucide='BadgeCheckIcon'
        tabler='IconRosetteDiscountCheck'
        hugeicons='CheckmarkBadge02Icon'
        phosphor='SealCheckIcon'
        remixicon='RiVerifiedBadgeLine'
      />
    )
  },
  {
    title: '3 new order placed',
    time: '12:24 AM',
    icon: (
      <IconPlaceholder
        lucide='ShoppingCartIcon'
        tabler='IconShoppingCart'
        hugeicons='ShoppingCart01Icon'
        phosphor='ShoppingCartSimpleIcon'
        remixicon='RiShoppingCartLine'
      />
    )
  },
  {
    title: 'Payment successful',
    time: '09:30 PM',
    icon: (
      <IconPlaceholder
        lucide='BadgeCheckIcon'
        tabler='IconRosetteDiscountCheck'
        hugeicons='CheckmarkBadge02Icon'
        phosphor='SealCheckIcon'
        remixicon='RiVerifiedBadgeLine'
      />
    )
  },
  {
    title: '2 new orders placed',
    time: '04:12 PM',
    icon: (
      <IconPlaceholder
        lucide='ShoppingCartIcon'
        tabler='IconShoppingCart'
        hugeicons='ShoppingCart01Icon'
        phosphor='ShoppingCartSimpleIcon'
        remixicon='RiShoppingCartLine'
      />
    )
  },
  {
    title: 'Payment successful',
    time: '03:45 PM',
    icon: (
      <IconPlaceholder
        lucide='BadgeCheckIcon'
        tabler='IconRosetteDiscountCheck'
        hugeicons='CheckmarkBadge02Icon'
        phosphor='SealCheckIcon'
        remixicon='RiVerifiedBadgeLine'
      />
    )
  }
]

const StayInformed = () => {
  const [api, setApi] = useState<CarouselApi>()
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    if (!api) {
      return
    }

    setCurrent(api.selectedScrollSnap())

    api.on('select', () => {
      setCurrent(api.selectedScrollSnap())
    })
  }, [api])

  return (
    <div className='min-h-52 flex-1'>
      <Carousel
        setApi={setApi}
        opts={{
          align: 'center',
          loop: true,
          slidesToScroll: 1
        }}
        plugins={[Autoplay({ delay: 2500, stopOnInteraction: false })]}
        orientation='vertical'
        className='relative'
      >
        <CarouselContent className='-mt-1 max-h-52 items-center'>
          {data.map((item, index) => (
            <CarouselItem
              key={index}
              className={cn('z-1 w-full max-w-60 cursor-grab pt-1 select-none active:cursor-grabbing', {
                'z-10': index === current
              })}
            >
              <div
                className={cn(
                  'bg-background flex scale-100 items-center gap-3 rounded-md border px-4 py-2 transition-transform duration-500',
                  {
                    'origin-center scale-115 shadow-lg': index === current
                  }
                )}
              >
                <Avatar className='size-9 rounded-sm after:border-0'>
                  <AvatarFallback className='bg-primary/10 *:[svg]:text-primary rounded-sm *:[svg]:size-6 *:[svg]:stroke-1'>
                    {item.icon}
                  </AvatarFallback>
                </Avatar>
                <div className='flex flex-col'>
                  <span className='text-base font-medium'>{item.title}</span>
                  <span className='text-muted-foreground text-sm font-light'>{item.time}</span>
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <div className='from-card pointer-events-none absolute inset-x-0 top-0 h-8 bg-linear-to-b to-transparent' />
        <div className='from-card pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-linear-to-t to-transparent' />
      </Carousel>
    </div>
  )
}

export default StayInformed
