'use client'

import { useId, useRef, useState } from 'react'

import Autoplay from 'embla-carousel-autoplay'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import Heart from '@/assets/svg/heart'

import { Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Rating } from '@/components/ui/rating'

type ProductOverviewProps = {
  product: {
    title: string
    subtitle: string
    description: string
    price: number
    originalPrice: number
    rating: number
    reviews: number
    deliveryDate: string

    colors: {
      value: string
      className: string
      images: {
        src: string
        alt: string
      }[]
    }[]
  }
}

function ProductOverview({ product }: ProductOverviewProps) {
  const id = useId()

  const [selectedColor, setSelectedColor] = useState(product.colors[0].value)

  const [favorite, setFavorite] = useState(false)

  const handleClick = () => {
    setFavorite(!favorite)
  }

  const discount = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)

  const activeImages = product.colors.find(color => color.value === selectedColor)?.images ?? product.colors[0].images

  const plugin = useRef(
    Autoplay({
      delay: 3000,
      stopOnInteraction: false,
      stopOnFocusIn: false
    })
  )

  const productFeatures = [
    {
      icon: (
        <IconPlaceholder
          lucide='HeadphonesIcon'
          tabler='IconHeadphones'
          hugeicons='HeadphonesIcon'
          phosphor='HeadphonesIcon'
          remixicon='RiHeadphoneLine'
          className='size-5 shrink-0'
        />
      ),
      title: 'Smart Listening',
      desc: 'Intelligent noise control adjusts automatically to your environment.'
    },
    {
      icon: (
        <IconPlaceholder
          lucide='BluetoothIcon'
          tabler='IconBluetooth'
          hugeicons='BluetoothIcon'
          phosphor='BluetoothIcon'
          remixicon='RiBluetoothLine'
          className='size-5 shrink-0'
        />
      ),
      title: 'Multipoint Connection',
      desc: 'Seamlessly switch two connected devices without interruptions.'
    },
    {
      icon: (
        <IconPlaceholder
          lucide='ShieldCheckIcon'
          tabler='IconShieldCheck'
          hugeicons='ShieldCheck'
          phosphor='ShieldCheckIcon'
          remixicon='RiShieldCheckLine'
          className='size-5 shrink-0'
        />
      ),
      title: 'All-Day Comfort',
      desc: 'Ergonomically designed ear cushions for extended listening.'
    },
    {
      icon: (
        <IconPlaceholder
          lucide='MicIcon'
          tabler='IconMicrophone'
          hugeicons='Mic01Icon'
          phosphor='MicrophoneIcon'
          remixicon='RiMicLine'
          className='size-5 shrink-0'
        />
      ),
      title: 'Customizable Sound',
      desc: 'Fine-tune equalizer settings and audio profiles to match preferences.'
    }
  ]

  const productDetails = [
    {
      icon: (
        <IconPlaceholder
          lucide='VolumeXIcon'
          tabler='IconVolumeOff'
          hugeicons='VolumeMute02Icon'
          phosphor='SpeakerSlashIcon'
          remixicon='RiVolumeMuteLine'
          className='size-5'
        />
      ),
      title: 'Adaptive Noise Cancelling',
      desc: 'Blocks distractions and keeps you focused.'
    },
    {
      icon: (
        <IconPlaceholder
          lucide='AudioLinesIcon'
          tabler='IconWaveSine'
          hugeicons='AudioWave01Icon'
          phosphor='WaveformIcon'
          remixicon='RiPulseLine'
          className='size-5'
        />
      ),
      title: 'Premium Sound Quality',
      desc: 'Hi-Res audio with deep bass.'
    },
    {
      icon: (
        <IconPlaceholder
          lucide='BatteryIcon'
          tabler='IconBattery'
          hugeicons='BatteryEmptyIcon'
          phosphor='BatteryEmptyIcon'
          remixicon='RiBatteryLine'
          className='size-5'
        />
      ),
      title: '40-Hour Battery Life',
      desc: 'Music that keeps up with you.'
    }
  ]

  return (
    <section className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl sm:px-6 lg:px-8'>
        <div className='space-y-8 p-6'>
          <div className='grid gap-8 lg:grid-cols-6'>
            {/* LEFT CARD WITH CAROUSEL */}
            <div className='relative overflow-hidden lg:col-span-4'>
              <img
                src='https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-overview/image-35.png'
                alt='background'
                className='rounded-xl md:h-175 xl:h-160.5 dark:hidden'
              />
              <img
                src='https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-overview/image-35-dark.png'
                alt='background'
                className='hidden rounded-xl md:h-175 xl:h-160.5 dark:block'
              />
              <div className='absolute -top-[65%] -right-[40%] grid md:inset-x-0 md:top-[20%] md:grid-cols-2'>
                {/* Content */}

                <div className='flex flex-col justify-center gap-6 pl-6 max-md:hidden lg:max-w-xs'>
                  <h1 className='text-2xl leading-tight font-bold md:text-3xl lg:text-4xl'>{product.title}</h1>

                  <p className='text-muted-foreground'>{product.description}</p>

                  <div className='space-y-6'>
                    {productDetails.map((detail, i) => {
                      return (
                        <div className='flex items-start gap-4' key={i}>
                          <div className='bg-background rounded-full p-3'>{detail.icon}</div>

                          <div>
                            <h4 className='font-semibold'>{detail.title}</h4>

                            <p className='text-muted-foreground text-sm'>{detail.desc}</p>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* Carousel */}

                <div className='relative flex items-center justify-center'>
                  <Carousel opts={{ loop: true }} plugins={[plugin.current]}>
                    <CarouselContent>
                      {activeImages.map((image, index) => (
                        <CarouselItem key={index}>
                          <div className='flex aspect-square items-center justify-center'>
                            <img
                              src={image.src}
                              alt={image.alt}
                              className='max-h-full max-w-full object-contain max-sm:size-50'
                            />
                          </div>
                        </CarouselItem>
                      ))}
                    </CarouselContent>
                  </Carousel>
                </div>
              </div>
            </div>

            {/* RIGHT CARD */}

            <Card className='h-fit p-6 lg:col-span-2'>
              <h2 className='text-lg font-semibold md:text-xl xl:text-2xl'>{product.subtitle}</h2>

              <div className='flex items-center gap-2'>
                <Rating readOnly variant='yellow' size={24} value={product.rating} precision={0.5} />
                <span className='text-muted-foreground font-medium'>{product.reviews} Reviews</span>
              </div>

              <Separator />

              <div className='flex flex-wrap items-center gap-3'>
                <span className='text-3xl font-bold'>${product.price}</span>

                <span className='text-muted-foreground line-through'>${product.originalPrice}</span>

                <Badge className='rounded-sm bg-green-600/10 text-green-600 uppercase focus-visible:ring-green-600/20 focus-visible:outline-none dark:bg-green-400/10 dark:text-green-400 dark:focus-visible:ring-green-400/40 [a&]:hover:bg-green-600/5 dark:[a&]:hover:bg-green-400/5'>
                  {discount}% OFF
                </Badge>
              </div>

              <div className='space-y-3'>
                <p className='font-medium'>Color</p>

                <RadioGroup value={selectedColor} onValueChange={setSelectedColor} className='flex gap-3'>
                  {product.colors.map(color => (
                    <label key={color.value} className='size-8 cursor-pointer'>
                      <RadioGroupItem
                        value={color.value}
                        id={`${id}-${color.value}`}
                        className='sr-only hidden after:absolute after:inset-0'
                      />

                      <div
                        className={`size-8 rounded-full border-2 ${color.className} ${
                          selectedColor === color.value ? 'ring-2 ring-yellow-600 ring-offset-2' : 'border-border'
                        }`}
                      />
                    </label>
                  ))}
                </RadioGroup>
              </div>

              <Card className='bg-green-600/10 p-4 ring-0 dark:bg-green-400/10'>
                <div className='flex gap-3'>
                  <IconPlaceholder
                    lucide='TruckIcon'
                    tabler='IconTruck'
                    hugeicons='TruckIcon'
                    phosphor='TruckIcon'
                    remixicon='RiTruckLine'
                    className='size-5 text-green-600/80 dark:text-green-400/80'
                  />

                  <div>
                    <p className='font-medium text-green-600/80 dark:text-green-400/80'>
                      Get it by {product.deliveryDate}
                    </p>

                    <p className='text-sm text-green-600/80 dark:text-green-400/80'>Free shipping on orders over $50</p>
                  </div>
                </div>
              </Card>

              <div className='space-y-3'>
                <Button size='lg' className='w-full'>
                  <IconPlaceholder
                    lucide='ShoppingCartIcon'
                    tabler='IconShoppingCart'
                    hugeicons='ShoppingCart01Icon'
                    phosphor='ShoppingCartSimpleIcon'
                    remixicon='RiShoppingCartLine'
                  />
                  Add to Cart
                </Button>

                <Button variant='outline' size='lg' className='w-full' onClick={handleClick}>
                  {favorite ? (
                    <Heart className='fill-destructive stroke-destructive' />
                  ) : (
                    <Heart className='stroke-black dark:stroke-white' />
                  )}
                  Add to favorite
                </Button>
              </div>

              <div className='grid grid-cols-3 gap-4 text-center text-sm'>
                <div>
                  <p className='font-medium'>Returns</p>

                  <p className='text-muted-foreground'>30 Days</p>
                </div>

                <div>
                  <p className='font-medium'>Warranty</p>

                  <p className='text-muted-foreground'>2 Years</p>
                </div>

                <div>
                  <p className='font-medium'>Checkout</p>

                  <p className='text-muted-foreground'>Protected</p>
                </div>
              </div>
            </Card>
          </div>

          {/* FEATURES STRIP */}

          <div className='grid grid-cols-2 gap-4 rounded-xl bg-[#f3e9e1] p-6 lg:grid-cols-4 dark:bg-[#251f1d]'>
            {productFeatures.map((feature, i) => {
              return (
                <div className='flex gap-4 max-lg:flex-col' key={i}>
                  {feature.icon}

                  <div>
                    <h4 className='font-semibold'>{feature.title}</h4>

                    <p className='text-muted-foreground text-sm'>{feature.desc}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

export default ProductOverview
