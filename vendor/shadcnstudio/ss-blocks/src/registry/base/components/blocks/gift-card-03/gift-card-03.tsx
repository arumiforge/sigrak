'use client'

import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'

const GiftCard = () => {
  const [selectedAmount, setSelectedAmount] = useState('50')
  const [selectedImage, setSelectedImage] = useState(1)

  const giftCardImages = [
    {
      amount: '20',
      image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/gift-card/image-08.png'
    },
    {
      amount: '50',
      image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/gift-card/image-07.png'
    },
    {
      amount: '100',
      image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/gift-card/image-09.png'
    },
    {
      amount: '200',
      image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/gift-card/image-10.png'
    }
  ]

  const handleAmountSelect = (amount: string) => {
    setSelectedAmount(amount)
    const imageIndex = giftCardImages.findIndex(card => card.amount === amount)

    if (imageIndex !== -1) {
      setSelectedImage(imageIndex)
    }
  }

  const handleImageSelect = (index: number) => {
    setSelectedImage(index)
    setSelectedAmount(giftCardImages[index].amount)
  }

  return (
    <Card className='w-full max-w-228.75'>
      <CardContent>
        <div className='grid gap-6 md:grid-cols-2'>
          {/* Left side - Image Gallery */}
          <div className='space-y-2'>
            <div className='bg-muted overflow-hidden rounded-md'>
              <img
                src={giftCardImages[selectedImage].image}
                alt={`Gift Card $${giftCardImages[selectedImage].amount}`}
                className='h-auto w-full md:h-60.5'
              />
            </div>
            <div className='grid grid-cols-4 gap-2'>
              {giftCardImages.map((card, index) => (
                <button
                  key={card.amount}
                  onClick={() => handleImageSelect(index)}
                  className={`bg-muted overflow-hidden rounded-sm transition-all ${
                    selectedImage === index ? 'outline-primary outline-1' : 'outline-0'
                  }`}
                >
                  <img src={card.image} alt={`Gift Card $${card.amount}`} className='h-full w-full' />
                </button>
              ))}
            </div>
          </div>

          {/* Right side - Product Details */}
          <div className='flex flex-col justify-between gap-4'>
            <div className='space-y-3'>
              <h1 className='text-3xl font-semibold'>Gift Cards for Meaningful Moments</h1>
              <p className='text-muted-foreground text-base'>
                Elevate your style with our Classic Leather Jacket! Crafted from premium leather, this timeless piece
                combines durability with a sleek design, perfect.
              </p>
              <div className='space-y-2'>
                <h3 className='text-base font-medium'>Select amount :</h3>
                <div className='flex flex-wrap gap-3'>
                  {['20', '50', '100', '200'].map(amount => (
                    <Button
                      key={amount}
                      variant={selectedAmount === amount ? 'default' : 'secondary'}
                      onClick={() => handleAmountSelect(amount)}
                      size='sm'
                      className='h-6 rounded-md px-2 text-xs'
                    >
                      $ {amount}
                    </Button>
                  ))}
                  <Button
                    variant={selectedAmount === 'custom' ? 'default' : 'secondary'}
                    onClick={() => setSelectedAmount('custom')}
                    size='sm'
                    className='h-6 rounded-md px-2 text-xs'
                  >
                    Custom amount
                  </Button>
                </div>
                {selectedAmount === 'custom' && (
                  <div className='mt-3'>
                    <Input type='number' placeholder='Enter custom amount' maxLength={4} className='h-9' />
                  </div>
                )}
              </div>
            </div>

            <Button className='mt-auto w-full text-base font-medium' size='lg'>
              <IconPlaceholder
                lucide='ShoppingCartIcon'
                tabler='IconShoppingCart'
                hugeicons='ShoppingCart01Icon'
                phosphor='ShoppingCartSimpleIcon'
                remixicon='RiShoppingCartLine'
                className='h-4 w-4'
              />
              Add to cart
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default GiftCard
