import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

type OrderSummaryProps = {
  className?: string
  data: {
    id: string
    name: string
    category: string
    size: string
    price: number
    image: string
    quantity: number
  }[]
  customerName: string
  customerMail: string
  customerAddress: string
  customerNote: string
}

const OrderSummary = ({
  className,
  data,
  customerName,
  customerMail,
  customerAddress,
  customerNote
}: OrderSummaryProps) => {
  return (
    <section className={cn('bg-muted py-8 sm:py-16 lg:py-24', className)}>
      <div className='mx-auto px-4 sm:max-w-296 sm:px-6 lg:px-8'>
        <Card className='w-full shadow-sm'>
          <CardHeader>
            <CardTitle className='text-2xl font-semibold'>Order Summary</CardTitle>
          </CardHeader>
          <CardContent className='grid gap-10 pt-6 md:grid-cols-2 lg:grid-cols-4'>
            <div className='space-y-8'>
              <h5 className='text-lg font-semibold'>Shipping & Billing info</h5>
              <div className='space-y-2.5'>
                <div className='flex items-center gap-2.5'>
                  <IconPlaceholder
                    lucide='MailIcon'
                    tabler='IconMail'
                    hugeicons='MailIcon'
                    phosphor='EnvelopeIcon'
                    remixicon='RiMailLine'
                    className='size-5'
                  />
                  <span className='text-base font-medium'>Email Address</span>
                </div>
                <span className='text-muted-foreground text-base'>{customerMail}</span>
              </div>
              <div className='space-y-2.5'>
                <div className='flex items-center gap-2.5'>
                  <IconPlaceholder
                    lucide='MapPinIcon'
                    tabler='IconMapPin'
                    hugeicons='Location01Icon'
                    phosphor='MapPinIcon'
                    remixicon='RiMapPinLine'
                    className='size-5'
                  />
                  <span className='text-base font-medium'>Shipping Address</span>
                </div>
                <span className='text-muted-foreground text-base'>{customerAddress}</span>
              </div>
              <div className='space-y-2.5'>
                <div className='flex items-center gap-2.5'>
                  <IconPlaceholder
                    lucide='UserIcon'
                    tabler='IconUser'
                    hugeicons='User02Icon'
                    phosphor='UserIcon'
                    remixicon='RiUserLine'
                    className='size-5'
                  />
                  <span className='text-base font-medium'>Name</span>
                </div>
                <span className='text-muted-foreground text-base'>{customerName}</span>
              </div>
            </div>

            <div className='space-y-8'>
              <h5 className='text-lg font-semibold'>Payment Method</h5>
              <div className='space-y-2.5'>
                <div className='flex items-center gap-2.5'>
                  <IconPlaceholder
                    lucide='CreditCardIcon'
                    tabler='IconCreditCard'
                    hugeicons='CreditCardIcon'
                    phosphor='CreditCardIcon'
                    remixicon='RiBankCardLine'
                    className='size-5'
                  />
                  <span className='text-base font-medium'>Payment</span>
                </div>
                <span className='text-muted-foreground text-base'>Cash On Delivery</span>
              </div>
              <div className='space-y-2.5'>
                <div className='flex items-center gap-2.5'>
                  <IconPlaceholder
                    lucide='ShoppingCartIcon'
                    tabler='IconShoppingCart'
                    hugeicons='ShoppingCart01Icon'
                    phosphor='ShoppingCartSimpleIcon'
                    remixicon='RiShoppingCartLine'
                    className='size-5'
                  />
                  <span className='text-base font-medium'>Shipping</span>
                </div>
                <span className='text-muted-foreground text-base'>Post Service(1-3 Work Day)</span>
              </div>
              <div className='space-y-2.5'>
                <div className='flex items-center gap-2.5'>
                  <IconPlaceholder
                    lucide='FileTextIcon'
                    tabler='IconFileText'
                    hugeicons='File02Icon'
                    phosphor='FileTextIcon'
                    remixicon='RiFileTextLine'
                    className='size-5'
                  />
                  <span className='text-base font-medium'>Note</span>
                </div>
                <span className='text-muted-foreground text-base'>{customerNote}</span>
              </div>
            </div>

            <div className='md:col-span-2'>
              <h5 className='text-lg font-semibold'>Items in Your Shopping Cart</h5>
              {data.map(content => (
                <div key={content.id} className='mt-6 flex items-center justify-between gap-3.5'>
                  <div className='flex items-center gap-5'>
                    <img src={content.image} alt={content.name} className='size-21.5 rounded-md' />
                    <div className='flex flex-col gap-1.5'>
                      <h4 className='text-base font-medium'>{content.name}</h4>
                      <span className='text-muted-foreground text-base capitalize'>{content.category}</span>
                      <div className='flex items-center'>
                        <div className='border-muted-foreground flex items-center gap-1.5 border-r pr-2.5'>
                          <span className='text-base font-semibold'>Size:</span>
                          <span className='text-muted-foreground text-base'>{content.size}</span>
                        </div>
                        <div className='flex items-center gap-1.5 ps-2.5'>
                          <span className='text-base font-semibold'>Qty:</span>
                          <span className='text-muted-foreground text-base'>{content.quantity}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <span className='text-lg font-semibold'>${(content.price * content.quantity).toFixed(2)}</span>
                </div>
              ))}

              <div className='mt-5 flex items-center justify-between rounded-md border px-5 py-3 text-lg font-semibold'>
                <span>Total Price</span>
                <span>${data.reduce((total, item) => total + item.price * item.quantity, 0).toFixed(2)}</span>
              </div>
            </div>
          </CardContent>
          <Separator />
          <CardContent className='flex items-center justify-between gap-6 max-sm:flex-col max-sm:items-start'>
            <div className='space-y-2.5 text-lg'>
              <p className='font-medium'>Thank you for shopping with us!</p>
              <span className='text-muted-foreground font-semibold'>Team shadcn/studio</span>
            </div>
            <Button size='lg'>Track Order</Button>
          </CardContent>
        </Card>
      </div>
    </section>
  )
}

export default OrderSummary
