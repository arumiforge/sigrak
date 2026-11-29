import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import type { OrderItemType, StepperType } from '@/components/shadcn-studio/blocks/multi-step-form-03/multi-step-form'

const AddressStep = ({ data, stepper }: { data: OrderItemType[]; stepper: StepperType }) => {
  return (
    <div className='grid grid-cols-1 gap-6 lg:grid-cols-3'>
      <div className='flex flex-col gap-6 lg:col-span-2'>
        <p className='text-base font-semibold'>Select your preferable address</p>
        <RadioGroup className='justify-items-center gap-6 sm:grid-cols-2' defaultValue='home'>
          <div className='border-input has-data-checked:border-primary/50 relative flex w-full gap-3 rounded-xl border p-4 outline-none'>
            <RadioGroupItem
              value='home'
              id='address-home'
              className='size-5 [&_[data-slot=radio-group-indicator]>span]:size-3'
              aria-describedby='address-home-description'
              aria-label='radio-address-home'
            />
            <div className='flex flex-1 flex-col gap-3.5'>
              <div className='flex flex-wrap items-center justify-between gap-x-4 gap-y-1'>
                <Label htmlFor='address-home' className='text-base font-medium after:absolute after:inset-0'>
                  John Doe (Default)
                </Label>
                <Badge className='h-5.5 rounded-md border-none bg-green-600/10 font-medium text-green-600 focus-visible:ring-green-600/20 focus-visible:outline-none dark:bg-green-400/10 dark:text-green-400'>
                  Home
                </Badge>
              </div>
              <p id='address-home-description' className='text-muted-foreground text-sm'>
                4135 Parkway Street, Los Angeles,90017. Mobile: 1234567890 Card/Cash on delivery available
              </p>
              <Separator className='mt-auto' />
              <div className='flex flex-wrap items-center gap-5'>
                <a href='#' className='text-base font-medium'>
                  Edit
                </a>
                <a href='#' className='text-base font-medium'>
                  Remove
                </a>
              </div>
            </div>
          </div>
          <div className='border-input has-data-checked:border-primary/50 relative flex w-full gap-3 rounded-xl border p-4 outline-none'>
            <RadioGroupItem
              value='office'
              id='address-office'
              className='size-5 [&_[data-slot=radio-group-indicator]>span]:size-3'
              aria-describedby='address-office-description'
              aria-label='radio-address-office'
            />
            <div className='flex flex-1 flex-col gap-3.5'>
              <div className='flex flex-wrap items-center justify-between gap-x-4 gap-y-1'>
                <Label htmlFor='address-office' className='text-base font-medium after:absolute after:inset-0'>
                  ACME Inc.
                </Label>
                <Badge className='h-5.5 rounded-md border-none bg-green-600/10 font-medium text-green-600 focus-visible:ring-green-600/20 focus-visible:outline-none dark:bg-green-400/10 dark:text-green-400 dark:focus-visible:ring-green-400/40 [a&]:hover:bg-green-600/5 dark:[a&]:hover:bg-green-400/5'>
                  Office
                </Badge>
              </div>
              <p id='address-office-description' className='text-muted-foreground text-sm'>
                87 hoffman avenue, New York, NY, 10016 Mobile: 1234567890 Card/Cash on delivery available
              </p>
              <Separator className='mt-auto' />
              <div className='flex flex-wrap items-center gap-5'>
                <a href='#' className='text-base font-medium'>
                  Edit
                </a>
                <a href='#' className='text-base font-medium'>
                  Remove
                </a>
              </div>
            </div>
          </div>
        </RadioGroup>
        <Button className='bg-primary/10 text-primary hover:bg-primary/20 focus-visible:ring-primary/20 dark:focus-visible:ring-primary/40 max-w-35 sm:self-start'>
          Add new address
        </Button>
        <p className='text-base font-medium'>Choose Delivery Speed</p>
        <RadioGroup className='justify-items-center gap-6 sm:grid-cols-3' defaultValue='basic'>
          <div className='border-input has-data-checked:border-primary/50 relative flex w-full flex-col items-center gap-3 rounded-md border p-4 outline-none'>
            <RadioGroupItem
              value='basic'
              id='address-speed-basic'
              className='order-1 size-5 [&_[data-slot=radio-group-indicator]>span]:size-3'
              aria-describedby='basic-description'
              aria-label='radio-basic'
            />
            <div className='grid grow justify-items-center gap-3 pt-5.5'>
              <IconPlaceholder
                lucide='UserIcon'
                tabler='IconUser'
                hugeicons='User02Icon'
                phosphor='UserIcon'
                remixicon='RiUserLine'
                className='size-9 stroke-1'
              />
              <div className='flex flex-col items-center gap-1 text-center'>
                <Label htmlFor='address-speed-basic' className='text-base after:absolute after:inset-0'>
                  Basic
                </Label>
                <p id='basic-description' className='text-muted-foreground text-sm'>
                  Get your product in 1 week
                </p>
              </div>
              <Badge className='absolute top-4 right-4 h-5.5 rounded-md border-none bg-green-600/10 font-medium text-green-600 focus-visible:ring-green-600/20 focus-visible:outline-none dark:bg-green-400/10 dark:text-green-400 dark:focus-visible:ring-green-400/40'>
                Free
              </Badge>
            </div>
          </div>
          <div className='border-input has-data-checked:border-primary/50 relative flex w-full flex-col items-center gap-3 rounded-md border p-4 outline-none'>
            <RadioGroupItem
              value='express'
              id='address-speed-express'
              className='order-1 size-5 after:z-1 [&_[data-slot=radio-group-indicator]>span]:size-3'
              aria-describedby='express-description'
              aria-label='radio-express'
            />
            <div className='grid grow justify-items-center gap-3 pt-5.5'>
              <IconPlaceholder
                lucide='StarIcon'
                tabler='IconStar'
                hugeicons='StarIcon'
                phosphor='StarIcon'
                remixicon='RiStarLine'
                className='size-10 stroke-1'
              />
              <div className='flex flex-col items-center gap-1 text-center'>
                <Label htmlFor='address-speed-express' className='text-base after:absolute after:inset-0'>
                  Express
                </Label>
                <p id='express-description' className='text-muted-foreground text-sm'>
                  Get your product in 3-4 days
                </p>
              </div>
              <Badge className='absolute top-3 right-3.5 h-5.5 rounded-sm border-none bg-amber-600/10 font-medium text-amber-600 focus-visible:ring-amber-600/20 focus-visible:outline-none dark:bg-amber-400/10 dark:text-amber-400 dark:focus-visible:ring-amber-400/40'>
                $10
              </Badge>
            </div>
          </div>
          <div className='border-input has-data-checked:border-primary/50 relative flex w-full flex-col items-center gap-3 rounded-md border p-4 outline-none'>
            <RadioGroupItem
              value='premium'
              id='address-speed-premium'
              className='order-1 size-5 after:z-1 [&_[data-slot=radio-group-indicator]>span]:size-3'
              aria-describedby='premium-description'
              aria-label='radio-premium'
            />
            <div className='grid grow justify-items-center gap-3 pt-5.5'>
              <IconPlaceholder
                lucide='CrownIcon'
                tabler='IconCrown'
                hugeicons='CrownIcon'
                phosphor='CrownIcon'
                remixicon='RiVipCrownLine'
                className='size-10 stroke-1'
              />
              <div className='flex flex-col items-center gap-1 text-center'>
                <Label htmlFor='address-speed-premium' className='text-base after:absolute after:inset-0'>
                  Premium
                </Label>
                <p id='premium-description' className='text-muted-foreground text-sm'>
                  Get your product in 0-1 days
                </p>
              </div>
              <Badge className='absolute top-3 right-3.5 h-5.5 rounded-sm border-none bg-amber-600/10 font-medium text-amber-600 focus-visible:ring-amber-600/20 focus-visible:outline-none dark:bg-amber-400/10 dark:text-amber-400 dark:focus-visible:ring-amber-400/40'>
                $15
              </Badge>
            </div>
          </div>
        </RadioGroup>
      </div>
      <div className='flex flex-col gap-6'>
        <Card>
          <CardHeader className='text-base font-medium'>Estimated Delivery</CardHeader>
          {data.map((item, index) => (
            <CardContent key={index} className='flex items-center gap-6'>
              <img src={item.image} alt={item.title} className='w-20' />
              <div className='flex flex-col items-start gap-1.5'>
                <p className='text-base font-medium'>{item.title}</p>
                <p className='text-muted-foreground text-base'>{item.estimatedDeliveryDate}</p>
              </div>
            </CardContent>
          ))}
          <Separator />
          <CardContent className='flex flex-col items-start gap-3'>
            <p className='text-lg font-medium'>Price Details</p>
            <div className='flex w-full flex-col gap-3'>
              <div className='flex items-center justify-between gap-4'>
                <p className='text-muted-foreground text-base'>Order Total</p>
                <p className='text-right text-base font-medium'>
                  {`$${(data.reduce((acc, item) => acc + item.sellingPrice * item.quantity, 0) - 50).toFixed(2)}`}
                </p>
              </div>
              <div className='flex items-center justify-between gap-4'>
                <p className='text-muted-foreground text-base'>Delivery Charges</p>
                <div className='flex flex-wrap items-center justify-end gap-x-3 gap-y-1'>
                  <Badge className='h-5.5 rounded-md border-none bg-green-600/10 font-medium text-green-600 focus-visible:ring-green-600/20 focus-visible:outline-none dark:bg-green-400/10 dark:text-green-400 dark:focus-visible:ring-green-400/40'>
                    Free
                  </Badge>
                  <p className='text-right text-base font-medium line-through'>$5.00</p>
                </div>
              </div>
              <Separator />
              <div className='flex items-center justify-between gap-4'>
                <p className='text-lg font-medium'>Total</p>
                <p className='text-right text-lg font-semibold'>
                  {`$${(data.reduce((acc, item) => acc + item.sellingPrice * item.quantity, 0) - 50).toFixed(2)}`}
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

export default AddressStep
