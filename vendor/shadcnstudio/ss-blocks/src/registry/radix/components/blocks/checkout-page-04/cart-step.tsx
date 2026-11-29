'use client'

import { Fragment, useState } from 'react'

import {
  Button as AriaButton,
  Group as AriaGroup,
  Input as AriaInput,
  NumberField as AriaNumberField
} from 'react-aria-components'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert'
import type { OrderItemType, StepperType } from '@/components/shadcn-studio/blocks/checkout-page-04/checkout-page-04'
import { Rating } from '@/components/ui/rating'
import { Card, CardContent } from '@/components/ui/card'

const CartStep = ({ data, stepper }: { data: OrderItemType[]; stepper: StepperType }) => {
  const [isAlertVisible, setIsAlertVisible] = useState(true)
  const [items, setItems] = useState<OrderItemType[]>(data)

  const handleRemoveItem = (indexToRemove: number) => {
    setItems(currentItems => currentItems.filter((_, index) => index !== indexToRemove))
  }

  return (
    <div className='grid grid-cols-1 gap-6 lg:grid-cols-8'>
      <div className='flex flex-col gap-6 lg:col-span-5'>
        {isAlertVisible && (
          <Alert className='flex justify-between border-none bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400'>
            <IconPlaceholder
              lucide='CheckCheckIcon'
              tabler='IconChecks'
              hugeicons='TickDouble02Icon'
              phosphor='ChecksIcon'
              remixicon='RiCheckDoubleLine'
            />
            <div className='flex flex-1 flex-col gap-0.5'>
              <AlertTitle>Available Offers</AlertTitle>
              <AlertDescription className='text-green-600/80 dark:text-green-400/80'>
                - 10% instant Discount on Bank of America Corp Bank and credit cards
              </AlertDescription>
              <AlertDescription className='text-green-600/80 dark:text-green-400/80'>
                - 25% cashback voucher of up to $60 on first ever Paypal Transaction. TCA
              </AlertDescription>
            </div>
            <Button
              className='size-5 cursor-pointer px-0! text-green-600 dark:text-green-400'
              variant='link'
              onClick={() => setIsAlertVisible(false)}
            >
              <IconPlaceholder
                lucide='XIcon'
                tabler='IconX'
                hugeicons='Cancel01Icon'
                phosphor='XIcon'
                remixicon='RiCloseLine'
                className='size-5'
              />
              <span className='sr-only'>Close</span>
            </Button>
          </Alert>
        )}
        <p className='text-lg font-semibold'>
          My Shopping Bag ({items.length} item{items.length === 1 ? '' : 's'})
        </p>
        <Card className='flex flex-col'>
          {items.length === 0 ? (
            <p className='text-muted-foreground px-6 text-base'>Your shopping cart is empty.</p>
          ) : (
            items.map((item, index) => (
              <Fragment key={index}>
                <CardContent className='relative flex items-center gap-4 max-sm:flex-col sm:gap-6'>
                  <img src={item.image} alt={item.title} className='w-23' />
                  <div className='flex flex-1 flex-col items-start gap-3 max-sm:items-center'>
                    <div className='flex flex-col items-start gap-3 max-sm:items-center'>
                      <p className='text-lg font-semibold'>{item.title}</p>
                      <div className='flex flex-wrap items-center gap-1.5 max-sm:justify-center'>
                        <span className='text-muted-foreground text-base font-medium'>Sold by:</span>
                        <span className='text-lg font-semibold'>{item.soldBy}</span>
                        <Badge className='h-5.5 rounded-md border-none bg-green-600/10 font-normal text-green-600 focus-visible:ring-green-600/20 focus-visible:outline-none dark:bg-green-400/10 dark:text-green-400 dark:focus-visible:ring-green-400/40 [a&]:hover:bg-green-600/5 dark:[a&]:hover:bg-green-400/5'>
                          In stock
                        </Badge>
                      </div>
                    </div>

                    <Rating readOnly variant='yellow' size={24} value={item.rating} precision={0.5} />

                    <AriaNumberField defaultValue={1} minValue={0} aria-label='Quantity'>
                      <AriaGroup className='dark:bg-input/30 border-input data-focus-within:border-ring data-focus-within:ring-ring/50 data-focus-within:has-aria-invalid:ring-destructive/20 dark:data-focus-within:has-aria-invalid:ring-destructive/40 data-focus-within:has-aria-invalid:border-destructive relative inline-flex h-8 min-w-0 items-center overflow-hidden rounded-md border bg-transparent text-sm whitespace-nowrap transition-[color] outline-none data-disabled:pointer-events-none data-disabled:cursor-not-allowed data-disabled:opacity-50 data-focus-within:ring-[3px]'>
                        <AriaButton
                          slot='decrement'
                          className='bg-primary/10 hover:bg-primary/20 ml-3 flex size-5 items-center justify-center rounded transition-[color] disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50'
                        >
                          <IconPlaceholder
                            lucide='MinusIcon'
                            tabler='IconMinus'
                            hugeicons='MinusSignIcon'
                            phosphor='MinusIcon'
                            remixicon='RiSubtractLine'
                            className='size-3'
                          />
                          <span className='sr-only'>Decrement</span>
                        </AriaButton>
                        <AriaInput className='selection:bg-primary selection:text-primary-foreground w-15 px-3 py-2 text-center tabular-nums outline-none' />
                        <AriaButton
                          slot='increment'
                          className='bg-primary/10 hover:bg-primary/20 mr-3 flex size-5 items-center justify-center rounded transition-[color] disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50'
                        >
                          <IconPlaceholder
                            lucide='PlusIcon'
                            tabler='IconPlus'
                            hugeicons='PlusSignIcon'
                            phosphor='PlusIcon'
                            remixicon='RiAddLine'
                            className='size-3'
                          />
                          <span className='sr-only'>Increment</span>
                        </AriaButton>
                      </AriaGroup>
                    </AriaNumberField>
                  </div>

                  <div className='flex flex-col items-end justify-start gap-4 max-sm:items-center sm:gap-5 sm:self-start'>
                    <Button
                      className='text-card-foreground size-5.5 cursor-pointer px-0! max-sm:hidden'
                      variant='link'
                      onClick={() => handleRemoveItem(index)}
                    >
                      <IconPlaceholder
                        lucide='XIcon'
                        tabler='IconX'
                        hugeicons='Cancel01Icon'
                        phosphor='XIcon'
                        remixicon='RiCloseLine'
                        className='size-5.5'
                      />
                      <span className='sr-only'>Close</span>
                    </Button>
                    <div className='flex items-center gap-1.5 text-lg'>
                      <span className='font-semibold'>{`$${item.sellingPrice}/`}</span>
                      <span className='text-muted-foreground font-medium line-through'>{`$${item.mrp}`}</span>
                    </div>
                    <Button
                      size='sm'
                      className='bg-primary/10 text-primary hover:bg-primary/20 focus-visible:ring-primary/20'
                    >
                      Move to wishlist
                    </Button>
                  </div>

                  <Button
                    className='text-card-foreground absolute top-0 right-6 size-5.5 px-0! sm:hidden'
                    variant='link'
                    onClick={() => handleRemoveItem(index)}
                  >
                    <IconPlaceholder
                      lucide='XIcon'
                      tabler='IconX'
                      hugeicons='Cancel01Icon'
                      phosphor='XIcon'
                      remixicon='RiCloseLine'
                      className='size-5.5'
                    />
                    <span className='sr-only'>Close</span>
                  </Button>
                </CardContent>
                {index < items.length - 1 && items.length > 1 && <Separator />}
              </Fragment>
            ))
          )}
        </Card>
        <Button variant='outline' className='w-full justify-between' asChild>
          <a href='#'>
            Add more products from wishlist
            <IconPlaceholder
              lucide='ArrowRightIcon'
              tabler='IconArrowRight'
              hugeicons='ArrowRight02Icon'
              phosphor='ArrowRightIcon'
              remixicon='RiArrowRightLine'
            />
          </a>
        </Button>
      </div>
      <div className='flex flex-col gap-6 lg:col-span-3'>
        <Card className='flex flex-col gap-8 rounded-lg shadow-md'>
          <CardContent className='flex flex-col gap-2'>
            <Label htmlFor='multi-step-cart-offer' className='text-lg leading-4.5 font-semibold'>
              Offer
            </Label>
            <div className='flex gap-3'>
              <Input id='multi-step-cart-offer' placeholder='Enter Your Promo Code' className='input-lg' />
              <Button size='lg'>Apply</Button>
            </div>
          </CardContent>
          <CardContent>
            <Card className='bg-muted ring-0'>
              <CardContent className='flex flex-col gap-4'>
                <p className='text-base font-medium'>Buying gift for a loved one?</p>
                <p className='text-muted-foreground text-base'>
                  Gift wrap and personalizes message on card, only for $2
                </p>
                <a href='#' className='text-base font-semibold'>
                  Add gift wrap 🎁
                </a>
              </CardContent>
            </Card>
          </CardContent>
          <Separator className='mx-4 data-horizontal:w-auto' />
          <CardContent className='flex flex-col items-start gap-2'>
            <p className='text-lg font-semibold'>Price Details</p>
            <div className='flex w-full flex-col gap-3'>
              <div className='flex items-center justify-between gap-4'>
                <p className='text-muted-foreground text-base'>Price</p>
                <p className='text-right text-base font-medium'>
                  {`$${items.reduce((acc, item) => acc + item.sellingPrice * item.quantity, 0).toFixed(2)}`}
                </p>
              </div>
              <div className='flex items-center justify-between gap-4'>
                <p className='text-muted-foreground text-base'>Discount</p>
                <p className='text-right text-base font-medium'>-$50.00</p>
              </div>
              <div className='flex items-center justify-between gap-4'>
                <p className='text-muted-foreground text-base'>Delivery Charges</p>
                <p className='text-right text-base font-medium'>Free Delivery</p>
              </div>
              <Separator />
              <div className='flex items-center justify-between gap-4'>
                <p className='text-lg font-semibold'>Total</p>
                <p className='text-right text-lg font-semibold'>
                  {`$${(items.reduce((acc, item) => acc + item.sellingPrice * item.quantity, 0) - 50).toFixed(2)}`}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Button size='lg' onClick={() => stepper.navigation.next()}>
          Place Order
        </Button>
      </div>
    </div>
  )
}

export default CartStep
