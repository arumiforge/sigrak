'use client'

import { useState } from 'react'

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import PersonalDetails from '@/components/shadcn-studio/blocks/checkout-page-03/personal-details'
import ShippingAdress from '@/components/shadcn-studio/blocks/checkout-page-03/shipping-address'
import PaymentInfo from '@/components/shadcn-studio/blocks/checkout-page-03/payment-info'

type CartItem = {
  id: number
  name: string
  description: string
  price: number
  image: string
}[]

const Checkout = ({ cartItems }: { cartItems: CartItem }) => {
  const [activeAccordionItem, setActiveAccordionItem] = useState<string[]>(['item-1'])

  const setAccordionItem = (value: string) => setActiveAccordionItem([value])

  const AccordionItems = [
    {
      title: 'Your Personal Details',
      content: <PersonalDetails setActiveAccordionItem={setAccordionItem} />
    },
    {
      title: 'Shipping Address',
      content: <ShippingAdress setActiveAccordionItem={setAccordionItem} />
    },
    {
      title: 'Payment Info',
      content: <PaymentInfo />
    }
  ]

  const subtotal = cartItems.reduce((sum, item) => sum + item.price, 0)
  const shippingCost = 10.66
  const discount = 9.0
  const total = subtotal + shippingCost - discount

  return (
    <section className='bg-muted py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        <div className='grid grid-cols-1 gap-6 md:grid-cols-4 lg:grid-cols-5'>
          <div className='space-y-6 md:col-span-2 lg:col-span-2'>
            {/* Coupon Code */}
            <Card className='shadow-none'>
              <CardHeader className='gap-2'>
                <CardTitle className='text-xl font-semibold'>Coupon Code</CardTitle>
                <CardDescription className='text-base'>Enter code to get discount instantly</CardDescription>
              </CardHeader>
              <Separator />
              <CardContent className='flex gap-3'>
                <Input type='text' placeholder='Add discount code' className='input-lg' />
                <Button size='lg'>Apply</Button>
              </CardContent>
            </Card>

            {/* Shopping Cart */}
            <Card className='shadow-none'>
              <CardHeader className='gap-1.5'>
                <CardTitle className='text-xl font-semibold'>Shopping Cart</CardTitle>
                <CardDescription className='text-base'>You have {cartItems.length} items in your cart</CardDescription>
              </CardHeader>
              <Separator />
              <CardContent className='flex flex-col gap-9'>
                {cartItems.map(item => (
                  <div key={item.id} className='flex items-center justify-between gap-4'>
                    <div className='flex h-full items-center gap-4'>
                      <img src={item.image} alt={item.name} className='size-15.5 rounded-sm object-cover' />
                      <div className='flex flex-col gap-1'>
                        <p className='text-base font-medium'>{item.name}</p>
                        <p className='text-muted-foreground text-base'>{item.description}</p>
                      </div>
                    </div>
                    <div className='sm:text-end'>
                      <span className='text-lg font-semibold'>${item.price.toFixed(2)}</span>
                    </div>
                  </div>
                ))}
              </CardContent>

              <Separator />

              <CardContent className='space-y-3.5'>
                <div className='flex items-center justify-between gap-3'>
                  <span className='text-lg'>Subtotal</span>
                  <span className='text-lg font-medium'>${subtotal.toFixed(2)}</span>
                </div>
                <div className='flex items-center justify-between gap-3'>
                  <span className='text-lg'>Shipping Cost (+)</span>
                  <span className='text-lg font-medium'>${shippingCost.toFixed(2)}</span>
                </div>
                <div className='flex items-center justify-between gap-3'>
                  <span className='text-lg'>Discount (-)</span>
                  <span className='text-lg font-medium'>${discount.toFixed(2)}</span>
                </div>
              </CardContent>

              <Separator />

              <CardContent className='space-y-6'>
                <div className='flex items-center justify-between gap-3'>
                  <span className='text-lg font-medium'>Total Payable</span>
                  <span className='text-lg font-semibold'>${total.toFixed(2)}</span>
                </div>
                <Button className='w-full' size='lg'>
                  Place Order
                </Button>
                <p className='text-muted-foreground text-base'>
                  By placing your order, you agree to our company{' '}
                  <a href='#' className='text-card-foreground font-semibold hover:underline'>
                    Privacy Policy
                  </a>{' '}
                  and{' '}
                  <a href='#' className='text-card-foreground font-semibold hover:underline'>
                    Conditions of use
                  </a>
                  .
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Order Summary */}
          <div className='md:col-span-2 lg:col-span-3'>
            <Card className='shadow-none'>
              <CardContent>
                <Accordion
                  className='w-full space-y-2 rounded-md border-0'
                  value={activeAccordionItem}
                  onValueChange={setActiveAccordionItem}
                >
                  {AccordionItems.map((item, index) => (
                    <AccordionItem key={index} value={`item-${index + 1}`} className='rounded-md border!'>
                      <AccordionTrigger className='items-center px-5 py-4 text-lg font-medium'>
                        {item.title}
                      </AccordionTrigger>
                      <AccordionContent className='px-5 pb-4'>{item.content}</AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Checkout
