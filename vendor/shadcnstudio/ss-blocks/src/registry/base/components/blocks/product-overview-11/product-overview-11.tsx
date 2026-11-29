'use client'

import { useRef, useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import Heart from '@/assets/svg/heart'
import Discount from '@/assets/svg/discount'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Rating } from '@/components/ui/rating'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

const shareOptions = ['WhatsApp', 'Facebook', 'Twitter', 'LinkedIn']

const zoomLevel = 2

type ZoomImageProps = {
  src: string
  alt: string
  className?: string
}

function ZoomImage({ src, alt, className }: ZoomImageProps) {
  const [isHovering, setIsHovering] = useState(false)
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
  const containerRef = useRef<HTMLDivElement>(null)

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return

    const rect = containerRef.current.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width) * 100
    const y = ((event.clientY - rect.top) / rect.height) * 100

    setMousePosition({ x, y })
  }

  return (
    <div
      ref={containerRef}
      className='relative cursor-zoom-in overflow-visible'
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      onMouseMove={handleMouseMove}
    >
      <img src={src} alt={alt} className={cn('rounded-md object-cover object-top', className)} />

      {isHovering && (
        <div
          className='bg-muted border-border pointer-events-none absolute top-0 left-full z-50 ml-2 hidden size-87.5 overflow-hidden rounded-xl border bg-no-repeat shadow-lg lg:block'
          style={{
            backgroundImage: `url(${src})`,
            backgroundSize: `${100 * zoomLevel}% ${100 * zoomLevel}%`,
            backgroundPosition: `${mousePosition.x}% ${mousePosition.y}%`
          }}
        />
      )}
    </div>
  )
}

type ProductOverviewProps = {
  product: {
    title: string
    description: string
    price: number
    originalPrice: number
    rating: number
    reviews: number

    images: string[]

    colors: {
      name: string
      value: string
    }[]

    sizes: {
      label: string
      note?: string
    }[]
  }
}

function ProductOverview({ product }: ProductOverviewProps) {
  const [selectedColor, setSelectedColor] = useState(0)
  const [selectedSize, setSelectedSize] = useState(0)
  const [favorite, setFavorite] = useState(false)
  const [quantity, setQuantity] = useState(1)
  const [shareDropdownOpen, setShareDropdownOpen] = useState(false)

  const discount = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)

  return (
    <section className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        <div className='grid gap-8 lg:grid-cols-2'>
          {/* IMAGE GALLERY */}
          <div className='grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-2'>
            {product.images.map((image, index) => (
              <ZoomImage
                key={index}
                src={image}
                alt={`${product.title} ${index + 1}`}
                className='w-full md:max-h-56 lg:max-h-74'
              />
            ))}
          </div>

          {/* PRODUCT INFO */}
          <div className='relative h-full'>
            <div className='sticky top-3 h-fit space-y-6'>
              <div className='mb-3.5 flex items-center justify-between'>
                <Badge className='h-5.5 border-0 bg-green-600/10 text-xs font-medium text-green-600 dark:bg-green-400/10 dark:text-green-400'>
                  In Stock
                </Badge>
                <div className='flex gap-3'>
                  <Tooltip>
                    <TooltipTrigger
                      render={
                        <Button
                          variant='secondary'
                          size='icon-sm'
                          aria-label='Compare products'
                          className='bg-muted hover:bg-muted size-7 rounded-[4px]'
                          render={<a href='#' />}
                          nativeButton={false}
                        />
                      }
                    >
                      <IconPlaceholder
                        lucide='GitCompareIcon'
                        tabler='IconGitCompare'
                        hugeicons='GitCompareIcon'
                        phosphor='GitDiffIcon'
                        remixicon='RiExchange2Line'
                        className='size-4'
                      />
                    </TooltipTrigger>
                    <TooltipContent>Compare products</TooltipContent>
                  </Tooltip>
                  <Button
                    variant='secondary'
                    size='icon-sm'
                    className='hover:bg-muted size-7 rounded-[4px]'
                    render={<a href='#' />}
                    nativeButton={false}
                    onClick={() => setFavorite(!favorite)}
                  >
                    {favorite ? (
                      <Heart className='fill-destructive stroke-destructive size-4' />
                    ) : (
                      <Heart className='size-4' />
                    )}
                    <span className='sr-only'>{favorite ? 'Remove from wishlist' : 'Add to wishlist'}</span>
                  </Button>
                  <DropdownMenu open={shareDropdownOpen} onOpenChange={setShareDropdownOpen}>
                    <DropdownMenuTrigger
                      render={
                        <Button
                          variant='secondary'
                          size='icon-sm'
                          aria-label='Share'
                          className={cn(
                            'size-7 rounded-[4px]',
                            shareDropdownOpen ? 'bg-primary text-primary-foreground' : 'bg-muted'
                          )}
                        />
                      }
                    >
                      <IconPlaceholder
                        lucide='Share2Icon'
                        tabler='IconShare'
                        hugeicons='Share08Icon'
                        phosphor='ShareNetworkIcon'
                        remixicon='RiShareLine'
                        className='size-4'
                      />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align='end' className='min-w-36'>
                      <DropdownMenuGroup>
                        {shareOptions.map(option => (
                          <DropdownMenuItem key={option}>{option}</DropdownMenuItem>
                        ))}
                      </DropdownMenuGroup>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
              <div className='mb-7 space-y-1.5'>
                <h1 className='text-3xl font-semibold'>{product.title}</h1>
                <div className='flex items-center gap-3'>
                  <Rating readOnly variant='yellow' size={16} value={product.rating} precision={0.5} />
                  <span className='text-muted-foreground text-sm font-medium'>({product.reviews} Reviews)</span>
                </div>
                <div className='flex items-center gap-1'>
                  <span className='text-2xl font-semibold'>${product.price}</span>
                  <span className='text-muted-foreground text-xl line-through'>${product.originalPrice}</span>
                  <span className='text-sm text-green-600 dark:text-green-400'>({discount}% OFF)</span>
                </div>
              </div>
              <p className='text-muted-foreground text-lg'>{product.description}</p>
              {/* COUPON BANNER */}
              <div className='bg-muted border-border space-y-2.5 rounded-md border p-2.5'>
                <div className='flex justify-between gap-2 max-sm:flex-col sm:items-center'>
                  <div className='flex items-center gap-1'>
                    <p className='text-sm font-semibold'>Unlock Extra Savings Today</p>
                    <Discount className='text-green-600' />
                  </div>
                  <p className='text-sm font-semibold'>
                    Code: <span className='text-green-600 dark:text-green-400'>WELCOME10</span>
                  </p>
                </div>
                <div className='bg-card flex items-center justify-between rounded-sm px-4 py-2.5'>
                  <p className='text-muted-foreground text-xs font-medium'>Apply coupon at checkout</p>
                  <Button variant='link' className='text-muted-foreground h-4 gap-0 p-0! text-xs font-medium'>
                    Show more offers
                    <IconPlaceholder
                      lucide='ChevronRightIcon'
                      tabler='IconChevronRight'
                      hugeicons='ArrowRight01Icon'
                      phosphor='CaretRightIcon'
                      remixicon='RiArrowRightSLine'
                      className='ml-0.5 size-4'
                    />
                  </Button>
                </div>
              </div>
              {/* COLORS */}
              <div className='flex flex-col gap-3'>
                <h4 className='text-lg font-medium'>
                  Color: <span className='text-muted-foreground'>{product.colors[selectedColor]?.name}</span>
                </h4>
                <div className='flex items-center gap-3'>
                  {product.colors.map((color, index) => (
                    <Button
                      key={color.name}
                      variant='ghost'
                      size='icon-sm'
                      aria-label={color.name}
                      style={{
                        backgroundColor: color.value,
                        ...(selectedColor === index && {
                          boxShadow: `0 0 0 2px var(--background), 0 0 0 4px ${color.value}`
                        })
                      }}
                      className={cn(
                        'border-border size-6 rounded-full border p-0 hover:opacity-90',
                        selectedColor === index && 'ring-2 ring-offset-2'
                      )}
                      onClick={() => setSelectedColor(index)}
                    >
                      <span className='sr-only'>{color.name}</span>
                    </Button>
                  ))}
                </div>
              </div>
              {/* SIZES */}
              <div className='flex flex-col gap-4'>
                <div className='flex justify-between'>
                  <h4 className='text-lg font-medium'>Select Size</h4>
                  <Button variant='link' className='h-auto gap-1 p-0! text-sm text-sky-600 dark:text-sky-400'>
                    Size Guide
                    <IconPlaceholder
                      lucide='ChevronRightIcon'
                      tabler='IconChevronRight'
                      hugeicons='ArrowRight01Icon'
                      phosphor='CaretRightIcon'
                      remixicon='RiArrowRightSLine'
                      className='size-5'
                    />
                  </Button>
                </div>
                <div className='flex items-start gap-4'>
                  {product.sizes.map((size, index) => (
                    <div key={size.label} className='flex flex-col items-center gap-1'>
                      <Button
                        variant='outline'
                        size='sm'
                        className={cn(
                          'px-2.5 text-sm font-medium',
                          selectedSize === index &&
                            'text-primary-foreground bg-primary hover:bg-primary dark:text-primary-foreground dark:bg-primary dark:hover:bg-primary hover:text-primary-foreground'
                        )}
                        onClick={() => setSelectedSize(index)}
                      >
                        {size.label}
                      </Button>
                      {size.note && <span className='text-destructive text-sm font-medium'>{size.note}</span>}
                    </div>
                  ))}
                </div>
              </div>
              <p className='mb-4 text-base font-medium'>
                Product not available?{' '}
                <Button
                  variant='link'
                  render={<a href='#' />}
                  nativeButton={false}
                  className='h-auto p-0! text-base font-medium text-green-600 dark:text-green-400'
                >
                  notify me
                </Button>
              </p>
              {/* QUANTITY + ACTIONS */}
              <div className='flex gap-4 max-sm:flex-wrap sm:items-center'>
                <div className='max-sm:w-full'>
                  <div className='border-border flex h-9 w-[48%] items-center rounded-md border px-3 max-sm:justify-between sm:w-32 sm:gap-2'>
                    <Button
                      variant='secondary'
                      size='icon-sm'
                      className='size-5 rounded-[4px]'
                      onClick={() => setQuantity(value => Math.max(1, value - 1))}
                    >
                      <IconPlaceholder
                        lucide='MinusIcon'
                        tabler='IconMinus'
                        hugeicons='MinusSignIcon'
                        phosphor='MinusIcon'
                        remixicon='RiSubtractLine'
                        className='size-3'
                      />
                      <span className='sr-only'>Decrease quantity</span>
                    </Button>
                    <Input
                      value={quantity}
                      onChange={event => {
                        const next = Number(event.target.value)

                        if (!Number.isNaN(next)) setQuantity(Math.max(1, next))
                      }}
                      className='h-8 w-12 border-0 text-center shadow-none focus-visible:ring-0 dark:bg-transparent'
                      aria-label='Quantity'
                    />
                    <Button
                      variant='secondary'
                      size='icon-sm'
                      className='size-5 rounded-[4px]'
                      onClick={() => setQuantity(value => value + 1)}
                    >
                      <IconPlaceholder
                        lucide='PlusIcon'
                        tabler='IconPlus'
                        hugeicons='PlusSignIcon'
                        phosphor='PlusIcon'
                        remixicon='RiAddLine'
                        className='size-3.5'
                      />
                      <span className='sr-only'>Increase quantity</span>
                    </Button>
                  </div>
                </div>
                <Button size='lg' className='flex-1 rounded-lg'>
                  Add to cart
                  <IconPlaceholder
                    lucide='ShoppingBagIcon'
                    tabler='IconShoppingBag'
                    hugeicons='ShoppingBag03Icon'
                    phosphor='ShoppingBagOpenIcon'
                    remixicon='RiShoppingBag3Line'
                    className='size-4'
                  />
                </Button>
                <Button size='lg' variant='outline' className='group ronded-lg flex-1'>
                  Buy now
                  <IconPlaceholder
                    lucide='ArrowRightIcon'
                    tabler='IconArrowRight'
                    hugeicons='ArrowRight02Icon'
                    phosphor='ArrowRightIcon'
                    remixicon='RiArrowRightLine'
                    className='size-4 transition-all duration-300 group-hover:translate-x-1'
                  />
                </Button>
              </div>
              {/* RETURN / EXCHANGE */}
              <div className='border-border rounded-md border'>
                <div className='flex items-center gap-6 px-6 py-4'>
                  <IconPlaceholder
                    lucide='ArrowRightLeftIcon'
                    tabler='IconArrowsLeftRight'
                    hugeicons='ArrowDataTransferHorizontalIcon'
                    phosphor='ArrowsLeftRightIcon'
                    remixicon='RiArrowLeftRightLine'
                    className='size-7.5 shrink-0'
                  />
                  <div className='flex flex-col gap-1'>
                    <p className='text-lg font-medium'>Return or Exchange</p>
                    <p className='text-muted-foreground text-base'>
                      Free 30 Days Delivery{' '}
                      <Button
                        variant='link'
                        render={<a href='#' />}
                        nativeButton={false}
                        className='text-primary h-auto p-0! text-base font-normal underline-offset-3'
                      >
                        Return or Exchange Policy
                      </Button>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default ProductOverview
