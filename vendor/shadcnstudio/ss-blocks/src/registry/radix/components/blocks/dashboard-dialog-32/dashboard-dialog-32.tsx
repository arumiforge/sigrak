'use client'

import { useState, type ReactNode } from 'react'

import { Button as AriaButton, Group, Input as ReactInput, NumberField } from 'react-aria-components'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Separator } from '@/components/ui/separator'

import { cn } from '@/lib/utils'

type Addon = { id: string; name: string; price: number }

type AddonGroupData = {
  id: string
  name: string
  type: 'single' | 'multi'
  required: boolean
  maxSelect?: number
  addons: Addon[]
}

const ITEM = {
  name: 'Margherita Pizza',
  description: 'Classic tomato base with mozzarella and fresh basil',
  foodType: 'Veg',
  basePrice: 2.96
}

const GROUPS: AddonGroupData[] = [
  {
    id: 'pizza-size',
    name: 'Pizza Size',
    type: 'single',
    required: true,
    addons: [
      { id: 'personal-7', name: 'Personal 7"', price: 0 },
      { id: 'regular-10', name: 'Regular 10"', price: 1.19 },
      { id: 'large-12', name: 'Large 12"', price: 1.9 },
      { id: 'xl-14', name: 'XL 14"', price: 2.62 }
    ]
  },
  {
    id: 'crust-type',
    name: 'Crust Type',
    type: 'single',
    required: true,
    addons: [
      { id: 'thin-crust', name: 'Thin Crust', price: 0 },
      { id: 'hand-tossed', name: 'Hand-Tossed', price: 0 },
      { id: 'cheese-stuffed', name: 'Cheese Stuffed', price: 0.95 },
      { id: 'whole-wheat', name: 'Whole Wheat', price: 0 }
    ]
  },
  {
    id: 'extra-toppings',
    name: 'Extra Toppings',
    type: 'multi',
    required: false,
    maxSelect: 4,
    addons: [
      { id: 'extra-cheese', name: 'Extra Cheese', price: 0.71 },
      { id: 'mushrooms', name: 'Mushrooms', price: 0.48 },
      { id: 'black-olives', name: 'Black Olives', price: 0.48 },
      { id: 'jalapenos', name: 'Jalapeños', price: 0.36 },
      { id: 'bell-peppers', name: 'Bell Peppers', price: 0.36 },
      { id: 'sweet-corn', name: 'Sweet Corn', price: 0.3 }
    ]
  }
]

const buildDefaultSingleSelections = (): Record<string, string> => {
  const defaults: Record<string, string> = {}

  for (const group of GROUPS) {
    if (group.type === 'single') {
      const baseAddon = group.addons.find(addon => addon.price === 0)

      if (baseAddon) defaults[group.id] = baseAddon.id
    }
  }

  return defaults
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

const fmt = (n: number) => (n === 0 ? '' : `+$${n.toFixed(2)}`)

type Props = {
  trigger: ReactNode
  defaultOpen?: boolean
  className?: string
}

const AddonDialog = ({ defaultOpen = false, trigger, className }: Props) => {
  const [open, setOpen] = useState(defaultOpen)
  const [singleSelections, setSingleSelections] = useState<Record<string, string>>(buildDefaultSingleSelections)
  const [multiSelections, setMultiSelections] = useState<Record<string, Set<string>>>({})
  const [quantity, setQuantity] = useState(1)

  const resetForm = () => {
    setSingleSelections(buildDefaultSingleSelections())
    setMultiSelections({})
    setQuantity(1)
  }

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) resetForm()
    setOpen(isOpen)
  }

  const toggleMultiAddon = (groupId: string, addonId: string, maxSelect: number) => {
    setMultiSelections(prev => {
      const next = new Set(prev[groupId] ?? [])

      if (next.has(addonId)) next.delete(addonId)
      else if (next.size < maxSelect) next.add(addonId)

      return { ...prev, [groupId]: next }
    })
  }

  const addonPriceDelta = GROUPS.reduce((sum, group) => {
    if (group.type === 'single') {
      const addon = group.addons.find(a => a.id === singleSelections[group.id])

      return sum + (addon?.price ?? 0)
    }

    const selected = multiSelections[group.id] ?? new Set<string>()

    return sum + group.addons.filter(addon => selected.has(addon.id)).reduce((s, addon) => s + addon.price, 0)
  }, 0)

  const unitPrice = ITEM.basePrice + addonPriceDelta
  const totalPrice = unitPrice * quantity

  const handleAddToCart = () => {
    resetForm()
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild onClick={() => setOpen(true)}>
        {trigger}
      </DialogTrigger>
      <DialogContent
        className={cn(
          'flex max-h-[88dvh] flex-col gap-0 overflow-hidden p-0 sm:max-w-xl md:max-w-2xl [&>[data-slot=dialog-close]>svg]:size-5',
          className
        )}
      >
        <div className='px-6 pt-6 pb-4'>
          <DialogTitle className='text-xl leading-snug font-bold'>{ITEM.name}</DialogTitle>
          <DialogDescription className='text-muted-foreground mt-1 text-sm leading-relaxed'>
            {ITEM.description}
          </DialogDescription>
          <div className='mt-2.5 space-y-2'>
            <Badge variant='outline' className='gap-1.5 text-xs font-normal'>
              <SquareDotIcon className='size-3 text-green-600' />
              {ITEM.foodType}
            </Badge>
            <p className='text-sm'>
              Base price: <span className='font-semibold'>${ITEM.basePrice.toFixed(2)}</span>
            </p>
          </div>
        </div>

        <Separator />

        <div className='flex-1 space-y-5 overflow-y-auto px-6 py-4'>
          {GROUPS.map(group => (
            <div key={group.id}>
              <div className='mb-2 flex items-center justify-between'>
                <p className='text-sm font-semibold'>{group.name}</p>
                <span
                  className={cn('text-xs font-medium', group.required ? 'text-destructive' : 'text-muted-foreground')}
                >
                  {group.required ? 'Required' : 'Optional'}
                  {group.type === 'multi' && group.maxSelect ? ` · up to ${group.maxSelect}` : ''}
                </span>
              </div>

              {group.type === 'single' ? (
                <RadioGroup
                  value={singleSelections[group.id] ?? ''}
                  onValueChange={value => setSingleSelections(prev => ({ ...prev, [group.id]: value }))}
                  className='flex flex-wrap gap-2'
                >
                  {group.addons.map(addon => {
                    const priceLabel = fmt(addon.price)

                    return (
                      <Label
                        key={addon.id}
                        htmlFor={`${group.id}-${addon.id}`}
                        className='border-input group has-data-[state=checked]:border-primary has-data-[state=checked]:bg-primary has-focus-visible:border-ring has-focus-visible:ring-ring/50 bg-background relative flex cursor-pointer items-center gap-1.5 rounded-md border px-3 py-1.5 shadow-xs transition-all outline-none has-focus-visible:ring-3'
                      >
                        <RadioGroupItem
                          id={`${group.id}-${addon.id}`}
                          value={addon.id}
                          className='absolute inset-0 opacity-0'
                          aria-label={addon.name}
                        />
                        <span className='text-foreground group-has-data-[state=checked]:text-primary-foreground pointer-events-none text-sm font-medium'>
                          {addon.name}
                        </span>
                        {priceLabel && (
                          <span className='text-muted-foreground group-has-data-[state=checked]:text-primary-foreground/70 pointer-events-none text-xs'>
                            {priceLabel}
                          </span>
                        )}
                      </Label>
                    )
                  })}
                </RadioGroup>
              ) : (
                <div className='grid grid-cols-1 gap-2 sm:grid-cols-2'>
                  {group.addons.map(addon => {
                    const selected = multiSelections[group.id]?.has(addon.id) ?? false
                    const selectedCount = multiSelections[group.id]?.size ?? 0
                    const atMax = selectedCount >= (group.maxSelect ?? Infinity) && !selected
                    const priceLabel = fmt(addon.price)

                    return (
                      <div
                        key={addon.id}
                        className={cn(
                          'relative flex items-center gap-2 rounded-md border p-2 transition-colors',
                          selected ? 'border-primary bg-primary/5' : 'border-border',
                          atMax && 'opacity-50'
                        )}
                      >
                        <Checkbox
                          id={`${group.id}-${addon.id}`}
                          checked={selected}
                          disabled={atMax}
                          onCheckedChange={() => toggleMultiAddon(group.id, addon.id, group.maxSelect ?? Infinity)}
                        />
                        <Label
                          htmlFor={`${group.id}-${addon.id}`}
                          className={cn(
                            'min-w-0 flex-1 truncate font-normal after:absolute after:inset-0',
                            atMax ? 'cursor-not-allowed' : 'cursor-pointer'
                          )}
                        >
                          {addon.name}
                        </Label>
                        {priceLabel && (
                          <span className='text-muted-foreground shrink-0 text-xs tabular-nums'>{priceLabel}</span>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          ))}
        </div>

        <Separator />

        <div className='px-6 pt-4 pb-6'>
          <div className='mb-3 flex items-center justify-between'>
            <NumberField value={quantity} onChange={setQuantity} minValue={1} className='w-28' aria-label='Quantity'>
              <Group className='dark:bg-input/30 border-input data-focus-within:border-ring data-focus-within:ring-ring/50 relative inline-flex h-8 w-full min-w-0 items-center overflow-hidden rounded-md border bg-transparent text-base whitespace-nowrap shadow-xs transition-[color,box-shadow] outline-none data-focus-within:ring-[3px] md:text-sm'>
                <AriaButton
                  slot='decrement'
                  className='bg-primary/10 text-muted-foreground hover:text-foreground ms-2 flex aspect-square h-5 items-center justify-center rounded-sm text-sm transition-[color,box-shadow] disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50'
                >
                  <IconPlaceholder
                    lucide='MinusIcon'
                    tabler='IconMinus'
                    hugeicons='MinusSignIcon'
                    phosphor='MinusIcon'
                    remixicon='RiSubtractLine'
                    className='size-3'
                  />
                  <span className='sr-only'>Decrement</span>
                </AriaButton>
                <ReactInput className='selection:bg-primary selection:text-primary-foreground w-full grow px-3 py-2 text-center tabular-nums outline-none' />
                <AriaButton
                  slot='increment'
                  className='bg-primary/10 text-muted-foreground hover:text-foreground me-2 flex aspect-square h-5 items-center justify-center rounded-sm text-sm transition-[color,box-shadow] disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50'
                >
                  <IconPlaceholder
                    lucide='PlusIcon'
                    tabler='IconPlus'
                    hugeicons='PlusSignIcon'
                    phosphor='PlusIcon'
                    remixicon='RiAddLine'
                    className='size-3'
                  />
                  <span className='sr-only'>Increment</span>
                </AriaButton>
              </Group>
            </NumberField>
            <div className='text-right'>
              <p className='text-muted-foreground text-xs'>Total</p>
              <p className='text-xl font-bold tabular-nums'>${totalPrice.toFixed(2)}</p>
            </div>
          </div>
          <Button className='w-full' onClick={handleAddToCart}>
            Add to Cart
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default AddonDialog
