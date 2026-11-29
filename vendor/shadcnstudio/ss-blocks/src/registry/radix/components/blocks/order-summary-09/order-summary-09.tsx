'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'

// Util Imports
import { cn } from '@/lib/utils'

// Type Imports
type OrderSummaryItem = {
  id: string
  name: string
  variant: string
  price: number
  quantity: number
}

// Props
type OrderSummaryProps = {
  className?: string
  storeName: string
  storeDomain: string
  receiptNumber: string
  orderNumber: string
  date: string
  customerEmail: string
  customerName: string
  address: string[]
  payment: { method: string; last4: string; chargedAt: string }
  tracking: { carrier: string; number: string; arrival: string }
  items: OrderSummaryItem[]
  shipping: number
  promo: { code: string; rate: number }
  taxRate: number
}

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value)

const getBarcodeWidths = (value: string) => {
  const seed = [...value].reduce((acc, char, i) => acc + char.charCodeAt(0) * (i + 1), 0)

  // Generate a realistic Code-128 style pattern of ~90-100 bars and spaces
  return Array.from({ length: 97 }, (_, i) => {
    // Lead-in and lead-out guard bars (index 0..5 and 91..96)
    if (i < 4 || i > 92) return i % 2 === 0 ? 2 : 1

    const pseudo = Math.sin(seed + i * 1.37) * 10000
    const rand = Math.floor(Math.abs(pseudo)) % 10

    // Mix of 1px, 2px, 3px, and occasional 4px bars/spaces
    if (rand < 5) return 1
    if (rand < 8) return 2
    if (rand < 9.5) return 3

    return 4
  })
}

const Perforation = () => (
  <div className='relative flex items-center'>
    <span
      aria-hidden='true'
      className='bg-muted border-foreground/30 absolute -left-3 size-6 rounded-full border-r-2'
    />
    <Separator className='border-foreground/30 h-0 border-t-2 border-dashed bg-transparent' />
    <span
      aria-hidden='true'
      className='bg-muted border-foreground/30 absolute -right-3 size-6 rounded-full border-l-2'
    />
  </div>
)

const OrderSummary = ({
  className,
  storeName,
  storeDomain,
  receiptNumber,
  orderNumber,
  date,
  customerName,
  address,
  payment,
  tracking,
  items,
  shipping,
  promo,
  taxRate
}: OrderSummaryProps) => {
  // States
  const [copiedField, setCopiedField] = useState<string | null>(null)

  // Vars
  const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0)
  const discount = subtotal * promo.rate
  const tax = (subtotal - discount + shipping) * taxRate
  const total = subtotal - discount + shipping + tax

  const summary = [
    { label: 'Subtotal', value: formatCurrency(subtotal) },
    { label: 'Shipping', value: formatCurrency(shipping) },
    { label: `Discount (${promo.code})`, value: `-${formatCurrency(discount)}` },
    { label: 'Tax', value: formatCurrency(tax) }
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
      <div className='mx-auto max-w-sm px-4 sm:px-0'>
        <Card className='gap-0 overflow-visible font-mono'>
          <CardHeader className='flex flex-col items-center justify-center gap-3 text-center'>
            <div className='bg-primary text-primary-foreground mx-auto flex size-12 items-center justify-center rounded-lg'>
              <IconPlaceholder
                lucide='ShoppingBagIcon'
                tabler='IconShoppingBag'
                hugeicons='ShoppingBag03Icon'
                phosphor='ShoppingBagOpenIcon'
                remixicon='RiShoppingBag3Line'
                className='size-6'
              />
            </div>
            <div className='flex flex-col gap-1'>
              <span className='font-semibold'>{storeName}</span>
              <span className='text-muted-foreground text-sm'>{storeDomain}</span>
            </div>
            <div className='flex flex-col items-center gap-1'>
              <span className='text-4xl font-semibold tracking-tight tabular-nums'>{formatCurrency(total)}</span>
              <span className='text-muted-foreground text-sm'>Paid on {date}</span>
            </div>
            <Badge variant='secondary' className='mx-auto self-center'>
              <IconPlaceholder
                lucide='CircleCheckIcon'
                tabler='IconCircleCheck'
                hugeicons='CheckmarkCircle02Icon'
                phosphor='CheckCircleIcon'
                remixicon='RiCheckboxCircleLine'
                className='size-3'
              />
              Payment successful
            </Badge>
          </CardHeader>

          <div className='py-6'>
            <Perforation />
          </div>

          <CardContent className='flex flex-col gap-6'>
            <ul className='flex flex-col gap-3'>
              {items.map(item => (
                <li key={item.id} className='flex items-start justify-between gap-4 text-sm'>
                  <div className='flex flex-col'>
                    <span className='font-medium'>{item.name}</span>
                    <span className='text-muted-foreground text-xs'>
                      {item.variant} · {item.quantity} × {formatCurrency(item.price)}
                    </span>
                  </div>
                  <span className='font-medium tabular-nums'>{formatCurrency(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>

            <Separator />

            <dl className='flex flex-col gap-2 text-sm'>
              {summary.map(row => (
                <div key={row.label} className='flex items-center justify-between gap-4'>
                  <dt className='text-muted-foreground'>{row.label}</dt>
                  <dd className='font-medium tabular-nums'>{row.value}</dd>
                </div>
              ))}
              <div className='flex items-center justify-between gap-4 pt-2 font-semibold'>
                <dt>Total</dt>
                <dd className='tabular-nums'>{formatCurrency(total)}</dd>
              </div>
            </dl>
          </CardContent>

          <div className='py-6'>
            <Perforation />
          </div>

          <CardContent className='flex flex-col gap-4 text-sm'>
            <dl className='grid grid-cols-2 gap-4'>
              <div className='flex flex-col gap-0.5'>
                <dt className='text-muted-foreground text-xs'>Receipt</dt>
                <dd className='flex items-center gap-0.5 font-medium whitespace-nowrap'>
                  <span>{receiptNumber}</span>
                  <Button
                    variant='ghost'
                    size='icon-xs'
                    aria-label='Copy receipt number'
                    onClick={() => handleCopy('receipt', receiptNumber)}
                    className='shrink-0'
                  >
                    {copiedField === 'receipt' ? (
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
                </dd>
              </div>
              <div className='flex flex-col gap-0.5'>
                <dt className='text-muted-foreground text-xs'>Order</dt>
                <dd className='font-medium'>{orderNumber}</dd>
              </div>
              <div className='flex flex-col gap-0.5'>
                <dt className='text-muted-foreground text-xs'>Payment</dt>
                <dd className='font-medium'>
                  {payment.method} •••• {payment.last4}
                </dd>
                <dd className='text-muted-foreground text-xs'>{payment.chargedAt}</dd>
              </div>
              <div className='flex flex-col gap-0.5'>
                <dt className='text-muted-foreground text-xs'>Ship to</dt>
                <dd className='font-medium'>{customerName}</dd>
                {address.map(line => (
                  <dd key={line} className='text-muted-foreground text-xs'>
                    {line}
                  </dd>
                ))}
              </div>
            </dl>

            <Card size='sm' className='flex-row items-center justify-between gap-3 p-3'>
              <div className='flex flex-col'>
                <span className='text-muted-foreground text-xs'>
                  {tracking.carrier} · Arrives {tracking.arrival}
                </span>
                <span className='font-medium'>{tracking.number}</span>
              </div>
              <Button variant='outline' size='sm'>
                Track
              </Button>
            </Card>
          </CardContent>

          <CardFooter className='mt-6 flex-col gap-4'>
            <div aria-hidden='true' className='flex h-12 w-full justify-center overflow-hidden'>
              {getBarcodeWidths(orderNumber).map((width, index) => (
                <span
                  key={`${orderNumber}-${index}`}
                  style={{ width }}
                  className={cn('h-full shrink-0', index % 2 === 0 ? 'bg-foreground' : 'bg-transparent')}
                />
              ))}
            </div>
            <div className='flex w-full items-center gap-2'>
              <Button className='flex-1'>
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
              <Button variant='outline' size='icon' aria-label='Email receipt'>
                <IconPlaceholder
                  lucide='MailIcon'
                  tabler='IconMail'
                  hugeicons='MailIcon'
                  phosphor='EnvelopeIcon'
                  remixicon='RiMailLine'
                  className='size-4'
                />
              </Button>
              <Button variant='outline' size='icon' aria-label='Print receipt' onClick={() => window.print()}>
                <IconPlaceholder
                  lucide='PrinterIcon'
                  tabler='IconPrinter'
                  hugeicons='PrinterIcon'
                  phosphor='PrinterIcon'
                  remixicon='RiPrinterLine'
                  className='size-4'
                />
              </Button>
            </div>
          </CardFooter>
        </Card>
      </div>
    </section>
  )
}

export default OrderSummary
