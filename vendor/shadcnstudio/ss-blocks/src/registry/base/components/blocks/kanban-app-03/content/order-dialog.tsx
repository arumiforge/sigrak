'use client'

import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList
} from '@/components/ui/combobox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'

import type { OrderItem, OrderType } from '@/components/shadcn-studio/blocks/kanban-app-03/kanban-app-03'

const FOOD_ITEMS = [
  'Double Cheese Burger',
  'Chicken Burger',
  'Veggie Burger',
  'Margherita Pizza',
  'Pepperoni Pizza',
  'Farmhouse Pizza',
  'Garlic Bread',
  'Caesar Salad',
  'Greek Salad',
  'French Fries',
  'Onion Rings',
  'Chicken Wings',
  'Buffalo Wings',
  'Club Sandwich',
  'Grilled Salmon',
  'Veggie Wrap',
  'Paneer Tikka Wrap',
  'Spaghetti Bolognese',
  'Fettuccine Alfredo',
  'Tomato Soup',
  'Chicken Noodle Soup',
  'Nachos',
  'Mozzarella Sticks',
  'Chocolate Brownie',
  'Cheesecake',
  'Coke',
  'Sprite',
  'Iced Tea',
  'Lemonade',
  'Coffee'
]

const ORDER_TYPE_OPTIONS: { value: OrderType; label: string }[] = [
  { value: 'dine-in', label: 'Dine-in' },
  { value: 'takeaway', label: 'Takeaway' },
  { value: 'delivery', label: 'Delivery' }
]

type DraftItem = {
  key: string
  name: string
  quantity: number
  dressing: string
}

const emptyItem = (): DraftItem => ({
  key: `item-${Math.random().toString(36).slice(2, 9)}`,
  name: '',
  quantity: 1,
  dressing: ''
})

const emptyDraft = () => ({
  customerName: '',
  orderType: 'dine-in' as OrderType,
  items: [emptyItem()]
})

interface OrderDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (order: { type: OrderType; label: string; items: OrderItem[] }) => void
}

export function OrderDialog({ open, onOpenChange, onSave }: OrderDialogProps) {
  const [draft, setDraft] = useState(emptyDraft())
  const [error, setError] = useState<string | null>(null)

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setDraft(emptyDraft())
      setError(null)
    }

    onOpenChange(nextOpen)
  }

  const updateItem = (key: string, patch: Partial<DraftItem>) => {
    setDraft(current => ({
      ...current,
      items: current.items.map(item => (item.key === key ? { ...item, ...patch } : item))
    }))
  }

  const addItem = () => setDraft(current => ({ ...current, items: [...current.items, emptyItem()] }))

  const removeItem = (key: string) =>
    setDraft(current => ({
      ...current,
      items: current.items.length > 1 ? current.items.filter(item => item.key !== key) : current.items
    }))

  const handleSave = () => {
    if (!draft.customerName.trim()) {
      setError('Customer name is required')

      return
    }

    const validItems = draft.items.filter(item => item.name.trim())

    if (validItems.length === 0) {
      setError('Add at least one item')

      return
    }

    const items: OrderItem[] = validItems.map(item => ({
      name: item.name,
      quantity: item.quantity,
      addons: item.dressing.trim() ? [{ group: 'Dressing', values: item.dressing.trim() }] : undefined
    }))

    onSave({ type: draft.orderType, label: draft.customerName.trim(), items })
    handleOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className='flex max-h-[calc(100dvh-2rem)] flex-col overflow-hidden sm:max-w-lg'>
        <DialogHeader>
          <DialogTitle>Add Order</DialogTitle>
          <DialogDescription>Create a new kitchen order.</DialogDescription>
        </DialogHeader>

        <div className='min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-1 pb-1'>
          {error && <div className='bg-destructive/15 text-destructive rounded-md px-3 py-2 text-sm'>{error}</div>}

          <div className='flex gap-4'>
            <div className='flex-1 *:not-first:mt-1.5'>
              <Label htmlFor='order-customer'>Customer name</Label>
              <Input
                id='order-customer'
                value={draft.customerName}
                onChange={e => setDraft(current => ({ ...current, customerName: e.target.value }))}
                placeholder='e.g. Table 4 or Jane Doe'
              />
            </div>

            <div className='w-36 *:not-first:mt-1.5'>
              <Label htmlFor='order-type'>Order type</Label>
              <Select
                items={ORDER_TYPE_OPTIONS}
                value={draft.orderType}
                onValueChange={value => setDraft(current => ({ ...current, orderType: value as OrderType }))}
              >
                <SelectTrigger id='order-type' className='w-full'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false} className='p-1'>
                  {ORDER_TYPE_OPTIONS.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className='space-y-3'>
            <div className='flex items-center justify-between'>
              <Label>Items</Label>
              <Button type='button' variant='outline' size='sm' onClick={addItem}>
                <IconPlaceholder
                  lucide='PlusIcon'
                  tabler='IconPlus'
                  hugeicons='PlusSignIcon'
                  phosphor='PlusIcon'
                  remixicon='RiAddLine'
                  className='size-3.5'
                />
                Add item
              </Button>
            </div>

            {draft.items.map(item => (
              <div key={item.key} className='space-y-2 rounded-lg border p-3'>
                <div className='flex items-start gap-2'>
                  <Input
                    type='number'
                    min={1}
                    value={item.quantity}
                    onChange={e => updateItem(item.key, { quantity: Math.max(1, Number(e.target.value) || 1) })}
                    className='w-16 shrink-0'
                    aria-label='Quantity'
                  />

                  <div className='min-w-0 flex-1'>
                    <Combobox
                      items={FOOD_ITEMS}
                      value={item.name || null}
                      onValueChange={(value: string | null) => updateItem(item.key, { name: value ?? '' })}
                    >
                      <ComboboxInput placeholder='Select a food item' className='w-full' />
                      <ComboboxContent className='pointer-events-auto'>
                        <ComboboxEmpty>No items found.</ComboboxEmpty>
                        <ComboboxList>
                          {(food: string) => (
                            <ComboboxItem key={food} value={food}>
                              {food}
                            </ComboboxItem>
                          )}
                        </ComboboxList>
                      </ComboboxContent>
                    </Combobox>
                  </div>

                  <Button
                    type='button'
                    variant='ghost'
                    size='icon'
                    className='text-muted-foreground shrink-0'
                    onClick={() => removeItem(item.key)}
                    disabled={draft.items.length === 1}
                    aria-label='Remove item'
                  >
                    <IconPlaceholder
                      lucide='Trash2Icon'
                      tabler='IconTrash'
                      hugeicons='Delete02Icon'
                      phosphor='TrashIcon'
                      remixicon='RiDeleteBinLine'
                      className='size-4'
                    />
                  </Button>
                </div>

                <div className='*:not-first:mt-1.5'>
                  <Label htmlFor={`order-dressing-${item.key}`} className='text-xs'>
                    Dressing
                  </Label>
                  <Textarea
                    id={`order-dressing-${item.key}`}
                    value={item.dressing}
                    onChange={e => updateItem(item.key, { dressing: e.target.value })}
                    placeholder='e.g. Extra on the side'
                    rows={2}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <DialogFooter>
          <Button variant='outline' onClick={() => handleOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave}>Add Order</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
