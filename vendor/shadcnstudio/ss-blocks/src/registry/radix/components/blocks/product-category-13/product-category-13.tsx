'use client'

import { useState } from 'react'

import {
  Button as AriaButton,
  Group as AriaGroup,
  Input as AriaInput,
  NumberField as AriaNumberField
} from 'react-aria-components'

import Heart from '@/assets/svg/heart'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Rating } from '@/components/ui/rating'

export type RoomHotspot = {
  id: string
  top: number
  left: number
  featured?: boolean
  product: {
    name: string
    image: string
    imageAlt: string
    imageClassName?: string
    rating: number
    totalReviews: number
    price: number
    description: string
    productLink: string
  }
}

export type ShopTheRoomProps = {
  title: string
  subtitle: string
  roomImage: string
  roomImageAlt: string
  hotspots: RoomHotspot[]
  defaultActiveId?: string
}

const ProductCategory = ({ title, subtitle, roomImage, roomImageAlt, hotspots, defaultActiveId }: ShopTheRoomProps) => {
  const [activeId, setActiveId] = useState<string | null>(defaultActiveId ?? hotspots[0]?.id ?? null)
  const [quantity, setQuantity] = useState(1)
  const [saved, setSaved] = useState(false)

  const activeHotspot = hotspots.find(hotspot => hotspot.id === activeId)

  const handleHotspotClick = (id: string) => {
    setActiveId(current => (current === id ? null : id))
    setQuantity(1)
    setSaved(false)
  }

  return (
    <section className='bg-background min-h-screen py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        <div className='mb-10 space-y-3 text-center sm:mb-8 lg:mb-16'>
          <h2 className='text-3xl font-medium tracking-tight sm:text-4xl lg:text-5xl'>{title}</h2>
          <p className='text-muted-foreground mx-auto text-base sm:text-lg'>{subtitle}</p>
        </div>

        <div className='relative'>
          <div className='relative overflow-hidden rounded-2xl'>
            <img
              src={roomImage}
              alt={roomImageAlt}
              className='aspect-4/3 max-h-[calc(100dvh-22rem)] w-full object-cover sm:aspect-16/10 lg:min-h-137'
            />

            {hotspots.map(hotspot => {
              const isActive = activeId === hotspot.id

              return (
                <button
                  key={hotspot.id}
                  type='button'
                  aria-label={`View ${hotspot.product.name}`}
                  aria-pressed={isActive}
                  onClick={() => handleHotspotClick(hotspot.id)}
                  style={{ top: `${hotspot.top}%`, left: `${hotspot.left}%` }}
                  className={cn(
                    'dark:text-primary-foreground absolute z-10 flex size-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/60 shadow-md transition-all duration-200 focus-visible:outline-none md:size-8',
                    isActive && 'bg-white ring-4 ring-white/40'
                  )}
                >
                  <IconPlaceholder
                    lucide='PlusIcon'
                    tabler='IconPlus'
                    hugeicons='PlusSignIcon'
                    phosphor='PlusIcon'
                    remixicon='RiAddLine'
                    className='size-3.5 md:size-4'
                  />
                </button>
              )
            })}

            {activeHotspot ? (
              <Card className='bg-background absolute top-4 right-4 z-20 hidden w-72 gap-0 overflow-hidden border shadow-xl lg:block'>
                <ProductDetailCard
                  variant='overlay'
                  hotspot={activeHotspot}
                  quantity={quantity}
                  saved={saved}
                  onClose={() => setActiveId(null)}
                  onQuantityChange={setQuantity}
                  onSavedChange={setSaved}
                />
              </Card>
            ) : null}
          </div>

          {activeHotspot ? (
            <Card className='bg-background mt-6 gap-0 overflow-hidden shadow-lg lg:hidden'>
              <ProductDetailCard
                variant='inline'
                hotspot={activeHotspot}
                quantity={quantity}
                saved={saved}
                onClose={() => setActiveId(null)}
                onQuantityChange={setQuantity}
                onSavedChange={setSaved}
              />
            </Card>
          ) : null}
        </div>
      </div>
    </section>
  )
}

const ProductDetailCard = ({
  hotspot,
  quantity,
  saved,
  variant = 'overlay',
  onQuantityChange,
  onSavedChange
}: {
  hotspot: RoomHotspot
  quantity: number
  saved: boolean
  variant?: 'overlay' | 'inline'
  onClose: () => void
  onQuantityChange: (value: number) => void
  onSavedChange: (value: boolean) => void
}) => {
  const { product } = hotspot
  const isInline = variant === 'inline'

  return (
    <CardContent
      className={cn('gap-4', isInline ? 'flex flex-col sm:flex-row sm:items-stretch sm:gap-5' : 'space-y-4')}
    >
      <div
        className={cn(
          'relative overflow-hidden rounded-xl',
          isInline && 'sm:w-2/5 sm:max-w-52 sm:shrink-0 md:max-w-56'
        )}
      >
        <img
          src={product.image}
          alt={product.imageAlt}
          className={cn(
            'aspect-4/3 w-full object-cover',
            isInline && 'sm:aspect-square sm:h-full',
            product.imageClassName
          )}
        />
        <div className='absolute top-2 right-2'>
          <Button
            variant='outline'
            size='icon'
            className={cn('rounded-full bg-white dark:bg-white!', saved && 'text-red-500 hover:text-red-500')}
            onClick={() => onSavedChange(!saved)}
          >
            <Heart className={cn(!saved && 'dark:text-primary-foreground', saved && 'fill-current')} />
          </Button>
        </div>
      </div>

      <div className={cn('flex flex-col gap-3', isInline && 'sm:flex-1 sm:justify-between')}>
        <div className='space-y-3'>
          <h3 className='text-lg font-semibold'>{product.name}</h3>

          <div className='text-muted-foreground flex items-center gap-1.5 text-sm'>
            <Rating readOnly variant='yellow' size={14} value={product.rating} precision={0.1} />
            <span>
              {product.rating} • {product.totalReviews} reviews
            </span>
          </div>

          <p className='text-2xl font-semibold'>${product.price}</p>

          <p
            className={cn('text-muted-foreground text-sm leading-relaxed', isInline && 'line-clamp-3 sm:line-clamp-4')}
          >
            {product.description}
          </p>
        </div>

        <div className='flex items-center justify-between gap-3'>
          <AriaNumberField
            className='flex-1'
            value={quantity}
            onChange={onQuantityChange}
            minValue={1}
            aria-label='Quantity'
          >
            <AriaGroup className='border-input data-focus-within:border-ring data-focus-within:ring-ring/50 relative inline-flex h-9 w-full items-center overflow-hidden rounded-lg border bg-transparent text-sm shadow-xs transition-[color,box-shadow] outline-none data-focus-within:ring-[3px]'>
              <AriaButton
                slot='decrement'
                className='bg-muted text-muted-foreground hover:bg-primary/10 ms-2 flex size-6 items-center justify-center rounded px-1 transition-[color] disabled:pointer-events-none disabled:opacity-50'
              >
                <IconPlaceholder
                  lucide='MinusIcon'
                  tabler='IconMinus'
                  hugeicons='MinusSignIcon'
                  phosphor='MinusIcon'
                  remixicon='RiSubtractLine'
                  className='size-3.5 shrink-0'
                />
                <span className='sr-only'>Decrease quantity</span>
              </AriaButton>
              <AriaInput className='w-full grow px-3 py-2 text-center tabular-nums outline-none' />
              <AriaButton
                slot='increment'
                className='bg-muted hover:bg-primary/10 me-2 flex size-6 items-center justify-center rounded px-1 transition-[color] disabled:pointer-events-none disabled:opacity-50'
              >
                <IconPlaceholder
                  lucide='PlusIcon'
                  tabler='IconPlus'
                  hugeicons='PlusSignIcon'
                  phosphor='PlusIcon'
                  remixicon='RiAddLine'
                  className='size-3.5 shrink-0'
                />
                <span className='sr-only'>Increase quantity</span>
              </AriaButton>
            </AriaGroup>
          </AriaNumberField>
          <Button asChild className='flex-1'>
            <a href={product.productLink}>
              Shop now
              <IconPlaceholder
                lucide='ShoppingBagIcon'
                tabler='IconShoppingBag'
                hugeicons='ShoppingBag03Icon'
                phosphor='ShoppingBagOpenIcon'
                remixicon='RiShoppingBag3Line'
                className='size-4'
              />
            </a>
          </Button>
        </div>
      </div>
    </CardContent>
  )
}

export default ProductCategory
