'use client'

import type { ComponentProps } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { KanbanItem, KanbanItemHandle } from '@/components/ui/kanban-component'

import { cn } from '@/lib/utils'

import type {
  KanbanOrder,
  OrderStatus,
  OrderType
} from '@/components/shadcn-studio/blocks/kanban-app-03/kanban-app-03'

function OrderTypeIcon({ type }: { type: OrderType }) {
  if (type === 'takeaway') {
    return (
      <IconPlaceholder
        lucide='ShoppingBagIcon'
        tabler='IconShoppingBag'
        hugeicons='ShoppingBag03Icon'
        phosphor='ShoppingBagOpenIcon'
        remixicon='RiShoppingBag3Line'
        className='size-3'
      />
    )
  }

  if (type === 'delivery') {
    return (
      <IconPlaceholder
        lucide='BikeIcon'
        tabler='IconBike'
        hugeicons='Bike'
        phosphor='MopedIcon'
        remixicon='RiEBikeLine'
        className='size-3'
      />
    )
  }

  return (
    <IconPlaceholder
      lucide='UtensilsIcon'
      tabler='IconToolsKitchen2'
      hugeicons='Restaurant02Icon'
      phosphor='ForkKnifeIcon'
      remixicon='RiRestaurantLine'
      className='size-3'
    />
  )
}

interface OrderCardProps extends Omit<ComponentProps<typeof KanbanItem>, 'value' | 'children'> {
  order: KanbanOrder
  status: OrderStatus
  now: Date
  isOverlay?: boolean
  onAdvance?: (orderId: string, nextStatus: OrderStatus) => void
}

export function OrderCard({ order, status, now, isOverlay, onAdvance, className, ...props }: OrderCardProps) {
  const minutesElapsed = Math.max(0, Math.floor((now.getTime() - new Date(order.createdAt).getTime()) / 60_000))
  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0)

  const cardBody = (
    <Card className='group/card flex flex-col gap-0 p-0 shadow-none'>
      <div className='flex items-start justify-between gap-2 px-3 pt-3 pb-2.5'>
        <div className='min-w-0'>
          <div className='flex items-center gap-1.5'>
            <span className='text-sm font-semibold'>{order.id}</span>
            <Badge variant='outline' className='gap-1 py-0 text-xs font-normal'>
              <OrderTypeIcon type={order.type} />
              <span className='max-w-25 truncate'>{order.label}</span>
            </Badge>
          </div>
          <p className='text-muted-foreground mt-0.5 text-xs'>{itemCount} items</p>
        </div>

        <div className='text-muted-foreground flex shrink-0 items-center gap-1 text-xs'>
          <IconPlaceholder
            lucide='ClockIcon'
            tabler='IconClock'
            hugeicons='Clock01Icon'
            phosphor='ClockIcon'
            remixicon='RiTimeLine'
            className='size-3'
          />
          {minutesElapsed}m
        </div>
      </div>

      <Separator />

      <div className='space-y-1.5 px-3 py-2.5' onPointerDown={e => e.stopPropagation()}>
        {order.items.map((item, idx) => (
          <div key={idx} className='flex items-start gap-1.5 text-sm leading-tight'>
            <span className='text-muted-foreground shrink-0 font-medium'>{item.quantity}×</span>
            <span className={cn(status === 'served' && 'text-muted-foreground line-through')}>
              {item.name}
              {item.addons && item.addons.length > 0 && (
                <span className='text-muted-foreground mt-0.5 block text-xs'>
                  {item.addons.map((addon, i) => (
                    <span key={addon.group}>
                      <span className='text-foreground'>{addon.group}</span>: {addon.values}
                      {i < item.addons!.length - 1 && ' · '}
                    </span>
                  ))}
                </span>
              )}
            </span>
          </div>
        ))}
      </div>

      {!isOverlay && (
        <>
          <Separator />
          <div className='px-3 py-2.5' onPointerDown={e => e.stopPropagation()}>
            {status === 'served' ? (
              <div className='flex items-center gap-1.5 text-xs text-green-600 dark:text-green-400'>
                <IconPlaceholder
                  lucide='CheckCircle2Icon'
                  tabler='IconCircleCheck'
                  hugeicons='CheckmarkCircle02Icon'
                  phosphor='CheckCircleIcon'
                  remixicon='RiCheckboxCircleLine'
                  className='size-3.5'
                />
                Served
              </div>
            ) : status === 'ready' ? (
              <Button size='sm' variant='outline' className='w-full' onClick={() => onAdvance?.(order.id, 'served')}>
                <IconPlaceholder
                  lucide='CheckCircle2Icon'
                  tabler='IconCircleCheck'
                  hugeicons='CheckmarkCircle02Icon'
                  phosphor='CheckCircleIcon'
                  remixicon='RiCheckboxCircleLine'
                />
                Mark Served
              </Button>
            ) : status === 'new' ? (
              <Button size='sm' variant='outline' className='w-full' onClick={() => onAdvance?.(order.id, 'preparing')}>
                <IconPlaceholder
                  lucide='ChefHatIcon'
                  tabler='IconChefHat'
                  hugeicons='ChefHatIcon'
                  phosphor='ChefHatIcon'
                  remixicon='RiFireLine'
                />
                Start Preparing
              </Button>
            ) : (
              <Button size='sm' className='w-full' onClick={() => onAdvance?.(order.id, 'ready')}>
                <IconPlaceholder
                  lucide='CheckCircle2Icon'
                  tabler='IconCircleCheck'
                  hugeicons='CheckmarkCircle02Icon'
                  phosphor='CheckCircleIcon'
                  remixicon='RiCheckboxCircleLine'
                />
                Mark Ready
              </Button>
            )}
          </div>
        </>
      )}
    </Card>
  )

  return (
    <KanbanItem value={order.id} className={cn('rounded-xl', className)} {...props}>
      {isOverlay ? cardBody : <KanbanItemHandle className='block cursor-grab'>{cardBody}</KanbanItemHandle>}
    </KanbanItem>
  )
}
