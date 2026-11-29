'use client'

import type { ComponentProps } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { KanbanColumn, KanbanColumnContent } from '@/components/ui/kanban-component'
import { OrderCard } from '@/components/shadcn-studio/blocks/kanban-app-03/content/order-card'

import { cn } from '@/lib/utils'

import type { KanbanOrder, OrderStatus } from '@/components/shadcn-studio/blocks/kanban-app-03/kanban-app-03'

const COLUMN_STYLES: Record<OrderStatus, { card: string; dot: string; badge: string }> = {
  new: {
    card: 'bg-blue-500/5',
    dot: 'bg-blue-500',
    badge: 'border-blue-500/30 text-blue-600 dark:text-blue-400'
  },
  preparing: {
    card: 'bg-amber-500/5',
    dot: 'bg-amber-500',
    badge: 'border-amber-500/30 text-amber-600 dark:text-amber-400'
  },
  ready: {
    card: 'bg-green-500/5',
    dot: 'bg-green-500',
    badge: 'border-green-500/30 text-green-600 dark:text-green-400'
  },
  served: {
    card: 'bg-muted',
    dot: 'bg-muted-foreground/40',
    badge: ''
  }
}

interface OrderColumnProps extends Omit<ComponentProps<typeof KanbanColumn>, 'children'> {
  value: OrderStatus
  title: string
  orders: KanbanOrder[]
  now: Date
  isOverlay?: boolean
  onAdvance?: (orderId: string, nextStatus: OrderStatus) => void
  onAddOrder?: () => void
}

export function OrderColumn({
  value,
  title,
  orders,
  now,
  isOverlay,
  onAdvance,
  onAddOrder,
  ...props
}: OrderColumnProps) {
  const styles = COLUMN_STYLES[value]

  return (
    <KanbanColumn value={value} {...props}>
      <Card className={cn('w-72 shrink-0 gap-0 py-3 shadow-none ring-0', styles.card)}>
        <CardHeader className='px-3 pb-2'>
          <div className='flex items-center gap-2'>
            <span className={cn('size-2 shrink-0 rounded-full', styles.dot)} />
            <span className='text-sm font-semibold'>{title}</span>
            <Badge variant='outline' className={cn('py-0 text-xs', styles.badge)}>
              {orders.length}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className='px-3'>
          {/* min-h keeps the column as a valid drop target even when empty */}
          <KanbanColumnContent value={value} className='flex min-h-16 flex-col gap-2'>
            {orders.map(order => (
              <OrderCard
                key={order.id}
                order={order}
                status={value}
                now={now}
                isOverlay={isOverlay}
                onAdvance={onAdvance}
              />
            ))}
            {orders.length === 0 && (
              <div className='flex h-16 items-center justify-center rounded-lg border border-dashed'>
                <p className='text-muted-foreground text-xs'>No orders</p>
              </div>
            )}
          </KanbanColumnContent>

          {!isOverlay && value === 'new' && onAddOrder && (
            <button
              type='button'
              onClick={onAddOrder}
              className='text-muted-foreground hover:bg-muted hover:text-foreground mt-2 flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-sm transition-colors'
            >
              <IconPlaceholder
                lucide='PlusIcon'
                tabler='IconPlus'
                hugeicons='PlusSignIcon'
                phosphor='PlusIcon'
                remixicon='RiAddLine'
                className='size-3.5'
              />
              Add New Order
            </button>
          )}
        </CardContent>
      </Card>
    </KanbanColumn>
  )
}
