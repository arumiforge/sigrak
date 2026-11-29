'use client'

import { useRef } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'

import type { Order } from '@/components/shadcn-studio/blocks/dashboard-dialog-27/dashboard-dialog-27'

const PAYMENT_METHOD_LABELS: Record<Order['paymentMethod'], string> = {
  cash: 'Cash',
  card: 'Card',
  upi: 'UPI',
  online: 'Online'
}

const fmt = (n: number) => `$${n.toFixed(2)}`

type Props = {
  order: Order | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onNewOrder: () => void
}

const KotDialog = ({ order, open, onOpenChange, onNewOrder }: Props) => {
  const printRef = useRef<HTMLDivElement>(null)

  const handlePrint = () => {
    if (!printRef.current) return

    const content = printRef.current.innerHTML
    const win = window.open('', '_blank', 'width=380,height=600')

    if (!win) return

    win.document.write(`
      <html>
        <head>
          <title>KOT ${order?.id ?? ''}</title>
          <style>
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body { font-family: monospace; font-size: 13px; padding: 12px; }
            .kot-print { max-width: 320px; margin: 0 auto; }
          </style>
        </head>
        <body><div class="kot-print">${content}</div></body>
      </html>
    `)
    win.document.close()
    win.focus()
    win.print()
    win.close()
  }

  if (!order) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-sm:p-4 sm:max-w-100 [&>[data-slot=dialog-close]>svg]:size-5'>
        <DialogHeader>
          <div className='flex items-center gap-3'>
            <div className='bg-primary/10 flex size-9 shrink-0 items-center justify-center rounded-lg'>
              <IconPlaceholder
                lucide='UtensilsCrossedIcon'
                tabler='IconToolsKitchen2'
                hugeicons='RestaurantIcon'
                phosphor='ForkKnifeIcon'
                remixicon='RiRestaurantLine'
                className='text-primary size-4'
              />
            </div>
            <div className='min-w-0'>
              <DialogTitle className='text-base'>Kitchen Order Ticket</DialogTitle>
              <p className='text-muted-foreground text-sm'>{order.createdAtLabel}</p>
            </div>
          </div>
          <DialogDescription className='sr-only'>Kitchen order ticket for {order.id}.</DialogDescription>
        </DialogHeader>

        <div ref={printRef} className='space-y-4'>
          <div className='flex items-start justify-between gap-3'>
            <div className='min-w-0'>
              <p className='text-2xl font-bold tracking-tight'>{order.id}</p>
              <p className='text-muted-foreground mt-0.5 truncate text-sm'>
                Table {order.table} · {order.covers} covers
              </p>
            </div>
            <Badge
              className='h-auto shrink-0 border-blue-600 bg-blue-600/10 text-blue-600 dark:border-blue-400 dark:bg-blue-400/10 dark:text-blue-400'
              variant='outline'
            >
              Dine-In
            </Badge>
          </div>

          <Separator className='border-dashed' />

          <div className='space-y-3'>
            {order.items.map((item, idx) => (
              <div key={idx} className='flex items-start justify-between gap-3'>
                <div className='min-w-0 flex-1'>
                  <div className='flex items-baseline gap-2'>
                    <span className='text-muted-foreground shrink-0 text-sm tabular-nums'>{item.qty}×</span>
                    <span className='leading-snug font-medium'>{item.name}</span>
                  </div>
                  {item.note && <p className='text-muted-foreground mt-0.5 pl-5 text-xs'>{item.note}</p>}
                </div>
                <span className='shrink-0 text-sm tabular-nums'>{fmt(item.price * item.qty)}</span>
              </div>
            ))}
          </div>

          <Separator className='border-dashed' />

          <div className='space-y-1.5 text-sm'>
            <div className='flex justify-between'>
              <span className='text-muted-foreground'>Subtotal</span>
              <span>{fmt(order.subtotal)}</span>
            </div>
            <div className='flex justify-between'>
              <span className='text-muted-foreground'>Tax (5%)</span>
              <span>{fmt(order.tax)}</span>
            </div>
            <Separator />
            <div className='flex justify-between text-base font-bold'>
              <span>Total</span>
              <span>{fmt(order.total)}</span>
            </div>
          </div>

          <div className='bg-muted flex items-center justify-between rounded-lg px-3 py-2 text-sm'>
            <span className='text-muted-foreground'>Payment via</span>
            <span className='font-semibold'>{PAYMENT_METHOD_LABELS[order.paymentMethod]}</span>
          </div>
        </div>

        <DialogFooter>
          <Button variant='outline' onClick={handlePrint}>
            <IconPlaceholder
              lucide='PrinterIcon'
              tabler='IconPrinter'
              hugeicons='PrinterIcon'
              phosphor='PrinterIcon'
              remixicon='RiPrinterLine'
            />
            Print KOT
          </Button>
          <Button onClick={onNewOrder}>New Order</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default KotDialog
