'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'

// Util Imports
import { cn } from '@/lib/utils'

// Type Imports
type OrderSummaryItem = {
  id: string
  brand: string
  name: string
  variant: string
  image: string
  price: number
  quantity: number
}

// Props
type OrderSummaryProps = {
  className?: string
  storeName: string
  supportEmail: string
  orderNumber: string
  receiptNumber: string
  confirmedOn: string
  customerName: string
  customerEmail: string
  address: string[]
  payment: { method: string; last4: string; expires: string }
  delivery: {
    carrier: string
    service: string
    estimate: string
    currentStep: number
    steps: string[]
  }
  items: OrderSummaryItem[]
  shipping: number
  promo: { code: string; rate: number }
  taxRate: number
}

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(value)

const OrderSummary = ({
  className,
  supportEmail,
  orderNumber,
  receiptNumber,
  confirmedOn,
  customerName,
  customerEmail,
  address,
  payment,
  delivery,
  items,
  shipping,
  promo,
  taxRate
}: OrderSummaryProps) => {
  // States
  const [copied, setCopied] = useState(false)

  // Vars
  const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0)
  const discount = subtotal * promo.rate
  const tax = (subtotal - discount + shipping) * taxRate
  const total = subtotal - discount + shipping + tax
  const itemCount = items.reduce((count, item) => count + item.quantity, 0)

  const progress = delivery.steps.length > 0 ? ((delivery.currentStep + 1) / delivery.steps.length) * 100 : 0

  const summary = [
    { label: 'Subtotal', value: formatCurrency(subtotal) },
    { label: 'Shipping', value: formatCurrency(shipping) },
    {
      label: `Discount (${promo.code})`,
      value: `-${formatCurrency(discount)}`
    },
    { label: 'Estimated tax', value: formatCurrency(tax) }
  ]

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(orderNumber)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <section
      className={cn(
        'bg-muted min-h-screen w-full px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12 print:min-h-0 print:bg-transparent print:p-0 print:[print-color-adjust:exact]',
        className
      )}
    >
      <div className='mx-auto grid w-full max-w-6xl grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] print:grid-cols-1 print:gap-4'>
        {/* Main order card */}
        <Card className='h-full min-w-0 gap-0 py-0 print:break-inside-avoid'>
          <CardHeader className='px-5 pt-5 pb-4 sm:px-6 sm:pt-6'>
            <div className='flex items-center justify-between gap-3'>
              <div className='min-w-0'>
                <CardTitle className='flex items-center gap-1 text-lg whitespace-nowrap'>
                  <span>Order {orderNumber}</span>
                  <Button
                    variant='ghost'
                    size='icon-xs'
                    aria-label='Copy order number'
                    onClick={handleCopy}
                    className='shrink-0'
                  >
                    {copied ? (
                      <IconPlaceholder
                        lucide='CheckIcon'
                        tabler='IconCheck'
                        hugeicons='Tick02Icon'
                        phosphor='CheckIcon'
                        remixicon='RiCheckLine'
                        className='size-3.5'
                      />
                    ) : (
                      <IconPlaceholder
                        lucide='CopyIcon'
                        tabler='IconCopy'
                        hugeicons='CopyIcon'
                        phosphor='CopyIcon'
                        remixicon='RiFileCopyLine'
                        className='size-3.5'
                      />
                    )}
                  </Button>
                </CardTitle>

                <CardDescription className='mt-1 leading-relaxed'>
                  {itemCount} items · Confirmed {confirmedOn}
                  <span className='hidden sm:inline'> · </span>
                  <span className='block sm:inline'>Receipt {receiptNumber}</span>
                </CardDescription>
              </div>

              <CardAction className='shrink-0 self-center'>
                <Badge variant='secondary' className='gap-1'>
                  <IconPlaceholder
                    lucide='CircleCheckIcon'
                    tabler='IconCircleCheck'
                    hugeicons='CheckmarkCircle02Icon'
                    phosphor='CheckCircleIcon'
                    remixicon='RiCheckboxCircleLine'
                    className='size-3'
                  />
                  Paid
                </Badge>
              </CardAction>
            </div>
          </CardHeader>

          <CardContent className='flex flex-1 flex-col justify-between gap-6 px-5 pb-5 sm:px-6 sm:pb-6'>
            <div className='flex flex-col gap-6'>
              {/* Order items */}
              <ul className='flex flex-col gap-5'>
                {items.map(item => (
                  <li key={item.id} className='flex min-w-0 items-center gap-3 sm:gap-4'>
                    <img
                      src={`${item.image}?width=128&format=auto`}
                      alt={item.name}
                      width={64}
                      height={64}
                      loading='lazy'
                      className='bg-muted size-14 shrink-0 rounded-lg object-cover sm:size-16'
                    />

                    <div className='flex min-w-0 flex-1 flex-col gap-0.5'>
                      <span className='text-muted-foreground text-xs font-medium tracking-wide uppercase'>
                        {item.brand}
                      </span>
                      <span className='truncate text-sm font-medium'>{item.name}</span>
                      <span className='text-muted-foreground text-sm'>{item.variant}</span>
                    </div>

                    <div className='flex shrink-0 flex-col items-end gap-1'>
                      <span className='text-sm font-semibold tabular-nums'>
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                      <Badge variant='outline' className='text-muted-foreground text-xs font-normal'>
                        {item.quantity} × {formatCurrency(item.price)}
                      </Badge>
                    </div>
                  </li>
                ))}
              </ul>

              <Separator />

              {/* Shipping and payment */}
              <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
                {/* Shipping address card */}
                <Card className='h-full justify-between p-4 sm:p-5'>
                  <div className='space-y-4'>
                    <div className='flex items-center gap-3'>
                      <div className='bg-muted flex size-9 shrink-0 items-center justify-center rounded-lg'>
                        <IconPlaceholder
                          lucide='MapPinIcon'
                          tabler='IconMapPin'
                          hugeicons='Location01Icon'
                          phosphor='MapPinIcon'
                          remixicon='RiMapPinLine'
                          className='size-4'
                        />
                      </div>

                      <div>
                        <p className='text-sm font-semibold'>Shipping address</p>
                        <p className='text-muted-foreground text-xs'>Delivery destination</p>
                      </div>
                    </div>

                    <div className='space-y-1 text-sm'>
                      <p className='text-foreground font-medium'>{customerName}</p>
                      {address.map((line, index) => (
                        <p key={`${line}-${index}`} className='text-muted-foreground leading-relaxed'>
                          {line}
                        </p>
                      ))}
                    </div>
                  </div>

                  <div className='pt-4'>
                    <Separator className='mb-3' />
                    <div className='flex items-center justify-between gap-2 text-xs'>
                      <span className='text-muted-foreground'>Delivery method</span>
                      <span className='text-foreground font-medium'>
                        {delivery.carrier} · {delivery.service}
                      </span>
                    </div>
                  </div>
                </Card>

                {/* Payment method card */}
                <Card className='h-full justify-between p-4 sm:p-5'>
                  <div className='space-y-4'>
                    <div className='flex items-center justify-between gap-3'>
                      <div className='flex items-center gap-3'>
                        <div className='bg-muted flex size-9 shrink-0 items-center justify-center rounded-lg'>
                          <IconPlaceholder
                            lucide='CreditCardIcon'
                            tabler='IconCreditCard'
                            hugeicons='CreditCardIcon'
                            phosphor='CreditCardIcon'
                            remixicon='RiBankCardLine'
                            className='size-4'
                          />
                        </div>

                        <div>
                          <p className='text-sm font-semibold'>Payment method</p>
                          <p className='text-muted-foreground text-xs'>Payment details</p>
                        </div>
                      </div>

                      <Badge variant='outline' className='text-xs font-normal'>
                        Paid
                      </Badge>
                    </div>

                    <div className='space-y-1 text-sm'>
                      <p className='text-foreground font-medium'>
                        {payment.method} ending in {payment.last4}
                      </p>
                      <p className='text-muted-foreground leading-relaxed'>Expires {payment.expires}</p>
                      <p className='text-muted-foreground leading-relaxed'>Billed to {customerName}</p>
                    </div>
                  </div>

                  <div className='pt-4'>
                    <Separator className='mb-3' />
                    <div className='flex items-center justify-between gap-2 text-xs'>
                      <span className='text-muted-foreground'>Receipt sent to</span>
                      <span className='text-foreground truncate font-medium' title={customerEmail}>
                        {customerEmail}
                      </span>
                    </div>
                  </div>
                </Card>
              </div>
            </div>

            {/* Contact support */}
            <Card className='flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5'>
              <div className='bg-muted flex size-10 shrink-0 items-center justify-center rounded-lg'>
                <IconPlaceholder
                  lucide='HeadsetIcon'
                  tabler='IconHeadset'
                  hugeicons='HeadphonesIcon'
                  phosphor='HeadsetIcon'
                  remixicon='RiCustomerServiceLine'
                  className='size-5'
                />
              </div>

              <div className='min-w-0 flex-1'>
                <p className='text-sm font-semibold'>Need help with your order?</p>
                <p className='text-muted-foreground mt-0.5 text-xs leading-relaxed sm:text-sm'>
                  Get assistance with delivery, payment, or anything related to your purchase. Our support team is ready
                  to help.
                </p>
              </div>

              <Button
                variant='outline'
                size='sm'
                className='w-full shrink-0 gap-1.5 sm:w-auto'
                onClick={() => {
                  window.location.href = `mailto:${supportEmail}?subject=${encodeURIComponent(`Help with order ${orderNumber}`)}`
                }}
              >
                <IconPlaceholder
                  lucide='MailIcon'
                  tabler='IconMail'
                  hugeicons='MailIcon'
                  phosphor='EnvelopeIcon'
                  remixicon='RiMailLine'
                  className='size-4'
                />
                Contact support
              </Button>
            </Card>
          </CardContent>
        </Card>

        {/* Unified sidebar card */}
        <Card className='h-full min-w-0 justify-between gap-0 py-0 print:break-inside-avoid'>
          <div>
            {/* Total paid */}
            <div className='p-5 sm:p-6'>
              <p className='text-muted-foreground text-sm'>Total paid</p>

              <p className='mt-1 text-4xl font-semibold tracking-tight tabular-nums'>{formatCurrency(total)}</p>

              <p className='text-muted-foreground mt-2 text-xs'>Order payment summary</p>

              <Separator className='my-5' />

              <dl className='flex flex-col gap-3 text-sm'>
                {summary.map(row => (
                  <div key={row.label} className='flex items-start justify-between gap-4'>
                    <dt className='text-muted-foreground'>{row.label}</dt>
                    <dd
                      className={cn(
                        'text-right font-medium tabular-nums',
                        row.label.startsWith('Discount') && 'text-emerald-600 dark:text-emerald-400'
                      )}
                    >
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className='bg-muted/50 mt-5 flex items-center gap-2 rounded-lg p-3'>
                <IconPlaceholder
                  lucide='BadgeCheckIcon'
                  tabler='IconRosetteDiscountCheck'
                  hugeicons='BadgePercentIcon'
                  phosphor='SealCheckIcon'
                  remixicon='RiDiscountPercentLine'
                  className='size-4 shrink-0'
                />
                <p className='text-muted-foreground text-xs'>
                  You saved <span className='text-foreground font-semibold'>{formatCurrency(discount)}</span> on this
                  order.
                </p>
              </div>
            </div>

            <Separator />

            {/* Delivery details */}
            <div className='flex flex-col gap-4 p-5 sm:p-6'>
              <div className='flex items-center gap-3'>
                <div className='bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-lg'>
                  <IconPlaceholder
                    lucide='TruckIcon'
                    tabler='IconTruck'
                    hugeicons='TruckIcon'
                    phosphor='TruckIcon'
                    remixicon='RiTruckLine'
                    className='size-4'
                  />
                </div>

                <div className='min-w-0'>
                  <p className='text-sm font-semibold'>Delivery details</p>
                  <p className='text-muted-foreground mt-0.5 text-xs'>
                    {delivery.carrier} · {delivery.service}
                  </p>
                </div>
              </div>

              <div>
                <p className='text-lg font-semibold tracking-tight'>Arrives {delivery.estimate}</p>
                <p className='text-muted-foreground mt-1 text-xs'>Estimated delivery date</p>
              </div>

              <div className='space-y-3'>
                <Progress value={Math.min(100, Math.max(0, progress))} aria-label='Delivery progress' />

                <ol className='text-muted-foreground flex justify-between gap-2 text-xs'>
                  {delivery.steps.map((step, index) => (
                    <li
                      key={step}
                      className={cn('text-center', index <= delivery.currentStep && 'text-foreground font-medium')}
                    >
                      {step}
                    </li>
                  ))}
                </ol>
              </div>

              <Button variant='outline' className='w-full'>
                <IconPlaceholder
                  lucide='TruckIcon'
                  tabler='IconTruck'
                  hugeicons='TruckIcon'
                  phosphor='TruckIcon'
                  remixicon='RiTruckLine'
                  className='size-4'
                />
                Track your shipment
              </Button>
            </div>
          </div>

          <div>
            <Separator />

            {/* Receipt actions */}
            <div className='flex flex-col gap-3 p-5 sm:p-6 print:hidden'>
              <div className='flex items-center justify-between'>
                <p className='text-sm font-semibold'>Order receipt</p>
                <span className='text-muted-foreground text-xs'>PDF & text</span>
              </div>

              <div className='grid grid-cols-3 gap-2'>
                <Button variant='outline' size='sm' className='h-9 w-full gap-1.5 px-2 text-xs font-medium'>
                  <IconPlaceholder
                    lucide='DownloadIcon'
                    tabler='IconDownload'
                    hugeicons='Download01Icon'
                    phosphor='DownloadSimpleIcon'
                    remixicon='RiDownload2Line'
                    className='size-3.5 shrink-0'
                  />
                  Download
                </Button>

                <Button variant='outline' size='sm' className='h-9 w-full gap-1.5 px-2 text-xs font-medium'>
                  <IconPlaceholder
                    lucide='MailIcon'
                    tabler='IconMail'
                    hugeicons='MailIcon'
                    phosphor='EnvelopeIcon'
                    remixicon='RiMailLine'
                    className='size-3.5 shrink-0'
                  />
                  Email
                </Button>

                <Button
                  variant='outline'
                  size='sm'
                  className='h-9 w-full gap-1.5 px-2 text-xs font-medium'
                  onClick={() => window.print()}
                >
                  <IconPlaceholder
                    lucide='PrinterIcon'
                    tabler='IconPrinter'
                    hugeicons='PrinterIcon'
                    phosphor='PrinterIcon'
                    remixicon='RiPrinterLine'
                    className='size-3.5 shrink-0'
                  />
                  Print
                </Button>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </section>
  )
}

export default OrderSummary
