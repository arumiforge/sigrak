'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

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
  orderNumber: string
  receiptNumber: string
  date: string
  customerName: string
  customerEmail: string
  address: { street: string; city: string; country: string }
  payment: { method: string; last4: string; expires: string; chargedAt: string }
  items: OrderSummaryItem[]
  shipping: number
  promo: { code: string; rate: number }
  taxRate: number
  delivery: {
    carrier: string
    service: string
    estimate: string
    tracking: string
    currentStep: number
    steps: string[]
  }
}

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value)

const OrderSummary = ({
  className,
  orderNumber,
  receiptNumber,
  date,
  customerName,
  customerEmail,
  address,
  payment,
  items,
  shipping,
  promo,
  taxRate,
  delivery
}: OrderSummaryProps) => {
  // States
  const [copiedField, setCopiedField] = useState<string | null>(null)

  // Vars
  const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0)
  const discount = subtotal * promo.rate
  const tax = (subtotal - discount + shipping) * taxRate
  const total = subtotal - discount + shipping + tax

  const meta = [
    { field: 'order', label: 'Order number', value: orderNumber },
    { field: 'receipt', label: 'Receipt number', value: receiptNumber },
    { field: 'date', label: 'Date', value: date }
  ]

  const handleCopy = async (field: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopiedField(field)
      setTimeout(() => setCopiedField(current => (current === field ? null : current)), 1800)
    } catch {
      setCopiedField(null)
    }
  }

  return (
    <section className={cn('bg-muted py-8 sm:py-16 lg:py-24', className)}>
      <div className='mx-auto flex max-w-3xl flex-col gap-6 px-4 sm:px-6 lg:px-8'>
        <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
          <div className='flex items-center gap-3'>
            <div className='bg-primary text-primary-foreground flex size-10 shrink-0 items-center justify-center rounded-lg'>
              <IconPlaceholder
                lucide='ShoppingBagIcon'
                tabler='IconShoppingBag'
                hugeicons='ShoppingBag03Icon'
                phosphor='ShoppingBagOpenIcon'
                remixicon='RiShoppingBag3Line'
                className='size-5'
              />
            </div>
            <div className='flex flex-col'>
              <span className='text-lg font-semibold'>Order confirmed</span>
              <span className='text-muted-foreground text-sm'>
                Your receipt and delivery details are all in one place
              </span>
            </div>
          </div>
          <Button>
            <IconPlaceholder
              lucide='DownloadIcon'
              tabler='IconDownload'
              hugeicons='Download01Icon'
              phosphor='DownloadSimpleIcon'
              remixicon='RiDownload2Line'
              className='size-4'
            />
            Download receipt
          </Button>
        </div>

        <Card className='overflow-hidden'>
          <CardContent className='gap-0 space-y-6'>
            <div className='flex items-start gap-4'>
              <div className='flex size-12 shrink-0 items-center justify-center rounded-full bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400'>
                <IconPlaceholder
                  lucide='CircleCheckIcon'
                  tabler='IconCircleCheck'
                  hugeicons='CheckmarkCircle02Icon'
                  phosphor='CheckCircleIcon'
                  remixicon='RiCheckboxCircleLine'
                  className='size-6'
                />
              </div>
              <div className='space-y-1'>
                <h2 className='text-2xl font-semibold tracking-tight sm:text-3xl'>
                  Thanks for your order, {customerName.split(' ')[0]}
                </h2>
                <p className='text-muted-foreground'>
                  Your payment was successful. A copy of this receipt was sent to{' '}
                  <span className='text-foreground font-medium'>{customerEmail}</span>
                </p>
              </div>
            </div>

            <dl className='bg-muted/50 grid gap-4 rounded-lg p-4 sm:grid-cols-3'>
              {meta.map(({ field, label, value }) => (
                <div key={field} className='flex flex-col gap-1'>
                  <dt className='text-muted-foreground text-xs font-medium tracking-wide uppercase'>{label}</dt>
                  <dd className='flex items-center gap-1.5 text-sm font-medium'>
                    <span className='font-mono'>{value}</span>
                    {field !== 'date' && (
                      <Button
                        variant='ghost'
                        size='icon-xs'
                        aria-label={`Copy ${label.toLowerCase()}`}
                        onClick={() => handleCopy(field, value)}
                      >
                        {copiedField === field ? (
                          <IconPlaceholder
                            lucide='CheckIcon'
                            tabler='IconCheck'
                            hugeicons='Tick02Icon'
                            phosphor='CheckIcon'
                            remixicon='RiCheckLine'
                            className='size-3.5 text-green-600 dark:text-green-400'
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
                    )}
                  </dd>
                </div>
              ))}
            </dl>

            <Card className='grid gap-0 divide-y py-0 sm:grid-cols-3 sm:divide-x sm:divide-y-0'>
              <div className='space-y-3 p-4'>
                <div className='text-muted-foreground flex items-center gap-2 text-xs font-medium tracking-wide uppercase'>
                  <IconPlaceholder
                    lucide='MapPinIcon'
                    tabler='IconMapPin'
                    hugeicons='Location01Icon'
                    phosphor='MapPinIcon'
                    remixicon='RiMapPinLine'
                    className='size-4'
                  />
                  Ship to
                </div>
                <address className='space-y-0.5 text-sm not-italic'>
                  <p className='font-medium'>{customerName}</p>
                  <p className='text-muted-foreground'>{address.street}</p>
                  <p className='text-muted-foreground'>{address.city}</p>
                  <p className='text-muted-foreground'>{address.country}</p>
                </address>
              </div>
              <div className='space-y-3 p-4'>
                <div className='text-muted-foreground flex items-center gap-2 text-xs font-medium tracking-wide uppercase'>
                  <IconPlaceholder
                    lucide='ReceiptIcon'
                    tabler='IconReceipt'
                    hugeicons='ReceiptTextIcon'
                    phosphor='ReceiptIcon'
                    remixicon='RiReceiptLine'
                    className='size-4'
                  />
                  Bill to
                </div>
                <div className='space-y-0.5 text-sm'>
                  <p className='font-medium'>{customerName}</p>
                  <p className='text-muted-foreground'>Same as shipping address</p>
                  <p className='text-muted-foreground'>{customerEmail}</p>
                </div>
              </div>
              <div className='space-y-3 p-4'>
                <div className='text-muted-foreground flex items-center gap-2 text-xs font-medium tracking-wide uppercase'>
                  <IconPlaceholder
                    lucide='CreditCardIcon'
                    tabler='IconCreditCard'
                    hugeicons='CreditCardIcon'
                    phosphor='CreditCardIcon'
                    remixicon='RiBankCardLine'
                    className='size-4'
                  />
                  Payment
                </div>
                <div className='space-y-0.5 text-sm'>
                  <p className='font-medium'>
                    {payment.method} •••• {payment.last4}
                  </p>
                  <p className='text-muted-foreground'>Expires {payment.expires}</p>
                  <p className='text-muted-foreground'>Charged {payment.chargedAt}</p>
                </div>
              </div>
            </Card>

            <Card className='overflow-hidden py-0'>
              <Table>
                <TableHeader>
                  <TableRow className='bg-muted/50 hover:bg-muted/50'>
                    <TableHead className='pl-4'>Item</TableHead>
                    <TableHead className='hidden text-center sm:table-cell'>Qty</TableHead>
                    <TableHead className='hidden text-right sm:table-cell'>Price</TableHead>
                    <TableHead className='pr-4 text-right'>Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map(item => (
                    <TableRow key={item.id}>
                      <TableCell className='py-3 pl-4'>
                        <div className='flex items-center gap-3'>
                          <div className='bg-muted size-12 shrink-0 overflow-hidden rounded-lg'>
                            <img src={item.image} alt={item.name} className='size-full object-cover' />
                          </div>
                          <div className='min-w-0'>
                            <p className='font-medium'>{item.name}</p>
                            <p className='text-muted-foreground text-xs'>
                              {item.brand} · {item.variant}
                              <span className='sm:hidden'> · Qty {item.quantity}</span>
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className='hidden text-center tabular-nums sm:table-cell'>{item.quantity}</TableCell>
                      <TableCell className='text-muted-foreground hidden text-right tabular-nums sm:table-cell'>
                        {formatCurrency(item.price)}
                      </TableCell>
                      <TableCell className='pr-4 text-right font-medium tabular-nums'>
                        {formatCurrency(item.price * item.quantity)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Payable amount</CardTitle>
              </CardHeader>
              <CardContent className='gap-0'>
                <dl className='space-y-4 text-sm'>
                  {[
                    { label: 'Subtotal', value: formatCurrency(subtotal) },
                    { label: 'Delivery charge', value: formatCurrency(shipping) },
                    {
                      label: `Coupon applied (${promo.code})`,
                      value: `-${formatCurrency(discount)}`,
                      highlight: true
                    },
                    { label: `Estimated tax (${(taxRate * 100).toFixed(2)}%)`, value: formatCurrency(tax) }
                  ].map((row, index, rows) => (
                    <div key={row.label} className='relative flex items-center justify-between gap-4 pl-6'>
                      {index < rows.length - 1 && (
                        <span
                          aria-hidden
                          className='bg-border absolute top-1/2 left-[3.5px] h-[calc(100%+1rem)] w-px'
                        />
                      )}
                      <span
                        aria-hidden
                        className='border-border bg-card absolute top-1/2 left-0 z-10 size-2 -translate-y-1/2 rounded-full border'
                      />
                      <dt className='text-muted-foreground'>{row.label}</dt>
                      <dd
                        className={cn(
                          'font-medium tabular-nums',
                          row.highlight && 'text-green-600 dark:text-green-400'
                        )}
                      >
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>
                <div className='mt-5 flex items-center justify-between gap-4 border-t pt-5'>
                  <p className='font-semibold'>
                    Total <span className='text-muted-foreground text-xs font-normal'>(incl. tax)</span>
                  </p>
                  <p className='text-2xl font-semibold tracking-tight tabular-nums'>{formatCurrency(total)}</p>
                </div>
              </CardContent>
            </Card>
          </CardContent>

          <CardFooter className='flex-col items-stretch gap-5'>
            <div className='flex flex-wrap items-start justify-between gap-3'>
              <div className='flex items-start gap-3'>
                <IconPlaceholder
                  lucide='TruckIcon'
                  tabler='IconTruck'
                  hugeicons='TruckIcon'
                  phosphor='TruckIcon'
                  remixicon='RiTruckLine'
                  className='text-muted-foreground mt-0.5 size-5'
                />
                <div className='text-sm'>
                  <p className='font-medium'>Estimated arrival {delivery.estimate}</p>
                  <p className='text-muted-foreground'>
                    {delivery.carrier} · {delivery.service}
                  </p>
                </div>
              </div>
              <Button variant='outline' size='sm'>
                Track shipment
                <IconPlaceholder
                  lucide='ArrowRightIcon'
                  tabler='IconArrowRight'
                  hugeicons='ArrowRight01Icon'
                  phosphor='ArrowRightIcon'
                  remixicon='RiArrowRightLine'
                  className='size-3.5'
                />
              </Button>
            </div>

            <ol className='grid grid-cols-4 gap-2'>
              {delivery.steps.map((step, index) => {
                const isDone = index <= delivery.currentStep

                return (
                  <li key={step} className='space-y-2'>
                    <div className={cn('h-1.5 rounded-full', isDone ? 'bg-primary' : 'bg-border')} />
                    <p className={cn('text-xs', isDone ? 'font-medium' : 'text-muted-foreground')}>{step}</p>
                  </li>
                )
              })}
            </ol>

            <Collapsible>
              <CollapsibleTrigger className='text-muted-foreground hover:text-foreground group flex items-center gap-2 text-sm font-medium transition-colors'>
                <IconPlaceholder
                  lucide='LifeBuoyIcon'
                  tabler='IconLifebuoy'
                  hugeicons='HelpCircleIcon'
                  phosphor='LifebuoyIcon'
                  remixicon='RiCustomerServiceLine'
                  className='size-4'
                />
                Need help with this order?
                <IconPlaceholder
                  lucide='ChevronDownIcon'
                  tabler='IconChevronDown'
                  hugeicons='ArrowDown01Icon'
                  phosphor='CaretDownIcon'
                  remixicon='RiArrowDownSLine'
                  className='size-4 transition-transform group-aria-expanded:rotate-180'
                />
              </CollapsibleTrigger>
              <CollapsibleContent>
                <div className='mt-3 grid gap-3 text-sm sm:grid-cols-3'>
                  {[
                    { title: 'Tracking number', value: delivery.tracking },
                    { title: 'Support email', value: 'support@shadcnstudio.com' },
                    { title: 'Returns window', value: '14 days from delivery' }
                  ].map(({ title, value }) => (
                    <Card key={title} size='sm' className='p-3'>
                      <p className='text-muted-foreground text-xs'>{title}</p>
                      <p className='mt-0.5 font-medium break-all'>{value}</p>
                    </Card>
                  ))}
                </div>
              </CollapsibleContent>
            </Collapsible>
          </CardFooter>
        </Card>
      </div>
    </section>
  )
}

export default OrderSummary
