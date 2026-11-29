'use client'

import { useState } from 'react'
import type { ReactElement } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import type { MenuItem } from '@/components/shadcn-studio/blocks/widget-pos-menu'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'

import { cn } from '@/lib/utils'

export type CartItem = {
  item: MenuItem
  quantity: number
}

type OrderType = 'dine-in' | 'takeaway' | 'delivery'

const ORDER_TYPES: { value: OrderType; label: string; icon: ReactElement }[] = [
  {
    value: 'dine-in',
    label: 'Dine-in',
    icon: (
      <IconPlaceholder
        lucide='StoreIcon'
        tabler='IconBuildingStore'
        hugeicons='Store01Icon'
        phosphor='StorefrontIcon'
        remixicon='RiStore2Line'
        className='size-3.5'
      />
    )
  },
  {
    value: 'takeaway',
    label: 'Takeaway',
    icon: (
      <IconPlaceholder
        lucide='PackageIcon'
        tabler='IconPackage'
        hugeicons='PackageIcon'
        phosphor='PackageIcon'
        remixicon='RiBox3Line'
        className='size-3.5'
      />
    )
  },
  {
    value: 'delivery',
    label: 'Delivery',
    icon: (
      <IconPlaceholder
        lucide='TruckIcon'
        tabler='IconTruck'
        hugeicons='TruckIcon'
        phosphor='TruckIcon'
        remixicon='RiTruckLine'
        className='size-3.5'
      />
    )
  }
]

const TABLES = ['T-01', 'T-02', 'T-03', 'T-04', 'T-05', 'T-06']

const OrderConfig = () => {
  const [orderType, setOrderType] = useState<OrderType>('dine-in')
  const [table, setTable] = useState(TABLES[0])
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [deliveryAddress, setDeliveryAddress] = useState('')

  return (
    <div className='shrink-0 border-b p-3'>
      <Tabs value={orderType} onValueChange={value => value && setOrderType(value as OrderType)}>
        <TabsList className='w-full'>
          {ORDER_TYPES.map(type => (
            <TabsTrigger key={type.value} value={type.value} className='gap-1.5 text-xs'>
              {type.icon}
              {type.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {orderType === 'dine-in' ? (
        <div className='mt-3 space-y-1'>
          <Label className='text-xs'>Table</Label>
          <Select
            items={TABLES.map(t => ({ label: t, value: t }))}
            value={table}
            onValueChange={value => setTable(value as string)}
          >
            <SelectTrigger className='w-full'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false}>
              <SelectGroup>
                {TABLES.map(t => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      ) : (
        <div className='mt-3 space-y-2'>
          <div className='grid grid-cols-2 gap-2'>
            <div className='space-y-1'>
              <Label className='text-xs'>Customer name</Label>
              <Input placeholder='Name' value={customerName} onChange={e => setCustomerName(e.target.value)} />
            </div>
            <div className='space-y-1'>
              <Label className='text-xs'>Phone</Label>
              <Input
                placeholder='10-digit number'
                value={customerPhone}
                onChange={e => setCustomerPhone(e.target.value)}
              />
            </div>
          </div>
          {orderType === 'delivery' && (
            <div className='space-y-1'>
              <Label className='text-xs'>Delivery address</Label>
              <Textarea
                placeholder='Full address with pincode'
                value={deliveryAddress}
                onChange={e => setDeliveryAddress(e.target.value)}
                className='resize-none text-sm'
              />
            </div>
          )}
        </div>
      )}
    </div>
  )
}

const FOOD_TYPE_COLORS: Record<MenuItem['foodType'], string> = {
  veg: 'text-green-600',
  'non-veg': 'text-red-600',
  egg: 'text-amber-600'
}

const SquareDotIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns='http://www.w3.org/2000/svg'
    viewBox='0 0 24 24'
    fill='none'
    stroke='currentColor'
    strokeWidth={3}
    strokeLinecap='round'
    strokeLinejoin='round'
    className={className}
  >
    <rect width='18' height='18' x='3' y='3' rx='2' />
    <circle cx='12' cy='12' r='1' />
  </svg>
)

const fmt = (n: number) => `$${n.toFixed(2)}`

const CartItemRow = ({
  cartItem,
  onIncrement,
  onDecrement,
  onRemove
}: {
  cartItem: CartItem
  onIncrement: (item: MenuItem) => void
  onDecrement: (item: MenuItem) => void
  onRemove: (id: string) => void
}) => {
  const { item, quantity } = cartItem

  return (
    <div className='bg-background flex items-start gap-3 rounded-xl border p-3 shadow-xs'>
      <div className='flex size-12 items-center justify-center rounded-md'>
        <img
          src={`https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/dashboard-shell/item-${item.image}.png?width=48&format=auto`}
          alt={item.name}
          loading='lazy'
          className='shrink-0 object-cover'
        />
      </div>

      <div className='min-w-0 flex-1'>
        <div className='flex items-start gap-1'>
          <SquareDotIcon className={cn('mt-0.5 size-3 shrink-0', FOOD_TYPE_COLORS[item.foodType])} />
          <span className='line-clamp-2 text-sm leading-snug font-medium'>{item.name}</span>
        </div>
        <p className='text-muted-foreground mt-0.5 text-xs'>{fmt(item.price)} each</p>

        <div className='mt-2 flex items-center gap-1.5'>
          <Button
            variant='outline'
            size='icon-sm'
            className='size-6 shrink-0 rounded-full'
            onClick={() => onDecrement(item)}
            aria-label='Decrease quantity'
          >
            <IconPlaceholder
              lucide='MinusIcon'
              tabler='IconMinus'
              hugeicons='MinusSignIcon'
              phosphor='MinusIcon'
              remixicon='RiSubtractLine'
              className='size-3'
            />
          </Button>
          <span className='w-5 text-center text-xs font-semibold tabular-nums'>{quantity}</span>
          <Button
            size='icon-sm'
            className='size-6 shrink-0 rounded-full'
            onClick={() => onIncrement(item)}
            aria-label='Increase quantity'
          >
            <IconPlaceholder
              lucide='PlusIcon'
              tabler='IconPlus'
              hugeicons='PlusSignIcon'
              phosphor='PlusIcon'
              remixicon='RiAddLine'
              className='size-3'
            />
          </Button>
        </div>
      </div>

      <div className='flex flex-col items-end justify-between self-stretch'>
        <span className='text-sm font-semibold tabular-nums'>{fmt(item.price * quantity)}</span>
        <Button
          variant='ghost'
          size='icon'
          className='text-destructive hover:text-destructive hover:bg-destructive/10 rounded-full'
          onClick={() => onRemove(item.id)}
          aria-label={`Remove ${item.name}`}
        >
          <IconPlaceholder
            lucide='Trash2Icon'
            tabler='IconTrash'
            hugeicons='Delete02Icon'
            phosphor='TrashIcon'
            remixicon='RiDeleteBinLine'
          />
        </Button>
      </div>
    </div>
  )
}

const PosCart = ({
  className,
  items,
  onIncrement,
  onDecrement,
  onRemove,
  onClear
}: {
  className?: string
  items: CartItem[]
  onIncrement: (item: MenuItem) => void
  onDecrement: (item: MenuItem) => void
  onRemove: (id: string) => void
  onClear: () => void
}) => {
  const isEmpty = items.length === 0
  const totalQty = items.reduce((sum, c) => sum + c.quantity, 0)
  const subtotal = items.reduce((sum, c) => sum + c.item.price * c.quantity, 0)
  const tax = subtotal * 0.05
  const total = subtotal + tax

  return (
    <div className={cn('bg-card flex h-full flex-col overflow-hidden rounded-xl border', className)}>
      <div className='flex h-14 shrink-0 items-center justify-between border-b px-4'>
        <div className='flex items-center gap-2'>
          <span className='font-semibold'>New Order</span>
          {totalQty > 0 && <Badge className='rounded-full'>{totalQty}</Badge>}
        </div>
        {!isEmpty && (
          <Button
            variant='ghost'
            size='icon-sm'
            className='text-destructive hover:text-destructive hover:bg-destructive/10 rounded-full'
            onClick={onClear}
            aria-label='Clear cart'
          >
            <IconPlaceholder
              lucide='Trash2Icon'
              tabler='IconTrash'
              hugeicons='Delete02Icon'
              phosphor='TrashIcon'
              remixicon='RiDeleteBinLine'
            />
          </Button>
        )}
      </div>

      {isEmpty ? (
        <div className='flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center'>
          <div className='bg-muted flex size-16 items-center justify-center rounded-full'>
            <IconPlaceholder
              lucide='ShoppingCartIcon'
              tabler='IconShoppingCart'
              hugeicons='ShoppingCart01Icon'
              phosphor='ShoppingCartSimpleIcon'
              remixicon='RiShoppingCartLine'
              className='text-muted-foreground size-7'
            />
          </div>
          <div>
            <p className='font-medium'>Cart is empty</p>
            <p className='text-muted-foreground mt-1 text-sm'>Tap items on the left to add them here</p>
          </div>
        </div>
      ) : (
        <>
          <OrderConfig />

          <ScrollArea className='flex-1 overflow-hidden'>
            <div className='space-y-2 p-3'>
              {items.map(cartItem => (
                <CartItemRow
                  key={cartItem.item.id}
                  cartItem={cartItem}
                  onIncrement={onIncrement}
                  onDecrement={onDecrement}
                  onRemove={onRemove}
                />
              ))}
            </div>
          </ScrollArea>

          <Separator />

          <div className='shrink-0 space-y-2 p-3'>
            <div className='space-y-1.5 text-sm'>
              <div className='flex justify-between'>
                <span className='text-muted-foreground'>Sub total</span>
                <span className='tabular-nums'>{fmt(subtotal)}</span>
              </div>
              <div className='flex justify-between'>
                <span className='text-muted-foreground'>Tax (5%)</span>
                <span className='tabular-nums'>{fmt(tax)}</span>
              </div>
            </div>
            <div className='flex items-center justify-between'>
              <span className='font-semibold'>Total</span>
              <span className='text-lg font-bold tabular-nums'>{fmt(total)}</span>
            </div>
            <Button className='w-full' size='lg'>
              Proceed to Payment
            </Button>
          </div>
        </>
      )}
    </div>
  )
}

export default PosCart
