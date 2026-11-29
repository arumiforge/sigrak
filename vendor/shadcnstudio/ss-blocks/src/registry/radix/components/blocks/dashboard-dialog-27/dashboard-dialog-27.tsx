'use client'

import { useState, type ReactElement } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'

import KotDialog from '@/components/shadcn-studio/blocks/dashboard-dialog-27/kot-dialog'

import { cn } from '@/lib/utils'

export type PaymentMethod = 'cash' | 'card' | 'upi' | 'online'

export type Order = {
  id: string
  createdAtLabel: string
  table: string
  covers: number
  items: { name: string; note?: string; qty: number; price: number }[]
  subtotal: number
  tax: number
  total: number
  paymentMethod: PaymentMethod
}

const PAYMENT_METHODS: { value: PaymentMethod; label: string; icon: ReactElement }[] = [
  {
    value: 'cash',
    label: 'Cash',
    icon: (
      <IconPlaceholder
        lucide='BanknoteIcon'
        tabler='IconCashBanknote'
        hugeicons='Money01Icon'
        phosphor='MoneyIcon'
        remixicon='RiCashLine'
        className='size-4 shrink-0'
      />
    )
  },
  {
    value: 'card',
    label: 'Card',
    icon: (
      <IconPlaceholder
        lucide='CreditCardIcon'
        tabler='IconCreditCard'
        hugeicons='CreditCardIcon'
        phosphor='CreditCardIcon'
        remixicon='RiBankCardLine'
        className='size-4 shrink-0'
      />
    )
  },
  {
    value: 'upi',
    label: 'UPI',
    icon: (
      <IconPlaceholder
        lucide='SmartphoneIcon'
        tabler='IconDeviceMobile'
        hugeicons='SmartPhone01Icon'
        phosphor='DeviceMobileCameraIcon'
        remixicon='RiSmartphoneLine'
        className='size-4 shrink-0'
      />
    )
  },
  {
    value: 'online',
    label: 'Online',
    icon: (
      <IconPlaceholder
        lucide='GlobeIcon'
        tabler='IconWorld'
        hugeicons='Globe02Icon'
        phosphor='GlobeIcon'
        remixicon='RiGlobalLine'
        className='size-4 shrink-0'
      />
    )
  }
]

const ORDER_ITEMS: Order['items'] = [{ name: 'Greek Salad', note: 'Dressing: Caesar', qty: 1, price: 2.49 }]

const SUBTOTAL = ORDER_ITEMS.reduce((sum, item) => sum + item.price * item.qty, 0)
const TAX = Number((SUBTOTAL * 0.05).toFixed(2))
const TOTAL = Number((SUBTOTAL + TAX).toFixed(2))

const fmt = (n: number) => `$${n.toFixed(2)}`

type Props = {
  trigger: ReactElement
  defaultOpen?: boolean
  className?: string
}

const CheckoutDialog = ({ defaultOpen = false, trigger, className }: Props) => {
  const [open, setOpen] = useState(defaultOpen)
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('cash')
  const [order, setOrder] = useState<Order | null>(null)

  const handleConfirm = () => {
    setOpen(false)
    setOrder({
      id: '#1017',
      createdAtLabel: '1 Sep 2026, 11:36 AM',
      table: 'T-03',
      covers: 1,
      items: ORDER_ITEMS,
      subtotal: SUBTOTAL,
      tax: TAX,
      total: TOTAL,
      paymentMethod: selectedMethod
    })
  }

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild onClick={() => setOpen(true)}>
          {trigger}
        </DialogTrigger>
        <DialogContent className={cn('max-sm:p-4 sm:max-w-100 [&>[data-slot=dialog-close]>svg]:size-5', className)}>
          <DialogHeader>
            <DialogTitle className='text-lg font-semibold'>Confirm Payment</DialogTitle>
            <DialogDescription className='sr-only'>
              Review the order total and select a payment method.
            </DialogDescription>
          </DialogHeader>

          <div className='bg-muted rounded-xl p-4'>
            <div className='flex items-start justify-between gap-4'>
              <div className='min-w-0'>
                <p className='truncate font-semibold'>Table T-03</p>
                <p className='text-muted-foreground mt-0.5 text-sm'>Dine In · 1 Item</p>
              </div>
              <div className='shrink-0 text-right'>
                <p className='text-muted-foreground text-xs font-medium tracking-wider uppercase'>Amount Due</p>
                <p className='text-2xl font-bold'>{fmt(TOTAL)}</p>
              </div>
            </div>

            <Separator className='my-3' />

            <div className='space-y-1.5 text-sm'>
              <div className='flex justify-between'>
                <span className='text-muted-foreground'>Subtotal</span>
                <span>{fmt(SUBTOTAL)}</span>
              </div>
              <div className='flex justify-between'>
                <span className='text-muted-foreground'>Tax (5%)</span>
                <span>{fmt(TAX)}</span>
              </div>
            </div>
          </div>

          <div className='space-y-2.5'>
            <p className='text-sm font-medium'>Select payment method</p>
            <div className='grid grid-cols-2 gap-2'>
              {PAYMENT_METHODS.map(method => {
                const isSelected = selectedMethod === method.value

                return (
                  <Button
                    key={method.value}
                    variant='outline'
                    className={cn(
                      'h-11 justify-start gap-2.5 px-4 shadow-none!',
                      isSelected && 'bg-primary/10 text-primary hover:bg-primary/10 dark:bg-primary/20',
                      !isSelected && 'hover:bg-muted'
                    )}
                    onClick={() => setSelectedMethod(method.value)}
                  >
                    {method.icon}
                    <span className='text-sm font-medium'>{method.label}</span>
                  </Button>
                )
              })}
            </div>
          </div>

          <DialogFooter>
            <Button variant='outline' onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleConfirm}>Confirm · {fmt(TOTAL)}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <KotDialog
        order={order}
        open={!!order}
        onOpenChange={isOpen => {
          if (!isOpen) setOrder(null)
        }}
        onNewOrder={() => {
          setOrder(null)
          setSelectedMethod('cash')
        }}
      />
    </>
  )
}

export default CheckoutDialog
