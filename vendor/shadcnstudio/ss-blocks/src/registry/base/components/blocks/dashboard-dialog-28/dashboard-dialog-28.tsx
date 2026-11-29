'use client'

import { useState, type ReactElement } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'

import { useFileUpload } from '@/hooks/use-file-upload'

import { cn } from '@/lib/utils'

type FoodType = 'veg' | 'non-veg' | 'egg'

type AddonGroup = {
  id: string
  name: string
  type: 'single' | 'multi'
  required: boolean
}

type FormValues = {
  name: string
  category: string
  foodType: FoodType
  price: string
  description: string
  isActive: boolean
  addonGroupIds: string[]
}

const CATEGORIES = [
  { value: 'pizza', label: '🍕 Pizza' },
  { value: 'burger', label: '🍔 Burger' },
  { value: 'salad', label: '🥗 Salad' },
  { value: 'bowl', label: '🥣 Bowl' },
  { value: 'beverages', label: '🥤 Beverages' }
]

const FOOD_TYPES: { value: FoodType; label: string }[] = [
  { value: 'veg', label: 'Veg' },
  { value: 'non-veg', label: 'Non-Veg' },
  { value: 'egg', label: 'Egg' }
]

const ADDON_GROUPS: AddonGroup[] = [
  { id: 'pizza-size', name: 'Pizza Size', type: 'single', required: true },
  { id: 'crust-type', name: 'Crust Type', type: 'single', required: true },
  { id: 'extra-toppings', name: 'Extra Toppings', type: 'multi', required: false },
  { id: 'burger-addons', name: 'Burger Add-ons', type: 'multi', required: false },
  { id: 'dressing', name: 'Dressing', type: 'single', required: true },
  { id: 'bowl-size', name: 'Bowl Size', type: 'single', required: true },
  { id: 'size', name: 'Size', type: 'single', required: true }
]

const DEFAULT_VALUES: FormValues = {
  name: '',
  category: 'pizza',
  foodType: 'veg',
  price: '',
  description: '',
  isActive: true,
  addonGroupIds: []
}

type Props = {
  trigger: ReactElement
  defaultOpen?: boolean
  className?: string
}

const AddItemDialog = ({ defaultOpen = false, trigger, className }: Props) => {
  const [open, setOpen] = useState(defaultOpen)
  const [values, setValues] = useState<FormValues>(DEFAULT_VALUES)
  const [errors, setErrors] = useState<Partial<Record<'name' | 'price', string>>>({})

  const [{ files }, { removeFile, openFileDialog, getInputProps }] = useFileUpload({
    accept: 'image/*'
  })

  const image = files[0]

  const set = <K extends keyof FormValues>(field: K, value: FormValues[K]) =>
    setValues(prev => ({ ...prev, [field]: value }))

  const toggleAddonGroup = (id: string) => {
    setValues(prev => ({
      ...prev,
      addonGroupIds: prev.addonGroupIds.includes(id)
        ? prev.addonGroupIds.filter(groupId => groupId !== id)
        : [...prev.addonGroupIds, id]
    }))
  }

  const resetForm = () => {
    setValues(DEFAULT_VALUES)
    setErrors({})
    if (image) removeFile(image.id)
  }

  const handleCancel = () => {
    resetForm()
    setOpen(false)
  }

  const handleSubmit = () => {
    const nextErrors: Partial<Record<'name' | 'price', string>> = {}

    if (!values.name.trim()) nextErrors.name = 'Name is required'

    const price = Number(values.price)

    if (!values.price || isNaN(price) || price <= 0) nextErrors.price = 'Price must be a positive number'

    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) return

    resetForm()
    setOpen(false)
  }

  return (
    <Sheet
      open={open}
      onOpenChange={isOpen => {
        if (!isOpen) resetForm()
        setOpen(isOpen)
      }}
    >
      <SheetTrigger render={trigger} onClick={() => setOpen(true)} />
      <SheetContent
        className={cn(
          'flex w-full flex-col gap-0 p-0 data-[side=right]:w-full sm:max-w-md data-[side=right]:sm:max-w-md [&>button]:top-1.5 [&>button>svg]:size-5',
          className
        )}
      >
        <SheetHeader className='border-b py-2.25'>
          <SheetTitle className='text-lg leading-6'>Add Item</SheetTitle>
          <SheetDescription className='sr-only'>
            Add a new menu item with its image, pricing, and details.
          </SheetDescription>
        </SheetHeader>

        <div className='flex-1 overflow-y-auto'>
          <div className='space-y-1.5 px-6 py-5'>
            <Label>Item Image</Label>
            <input {...getInputProps()} className='sr-only' aria-label='Upload item image' />
            {image ? (
              <div className='flex items-center gap-3'>
                <div className='bg-muted size-28 overflow-hidden rounded-lg'>
                  <img src={image.preview} alt='Item preview' className='size-28 rounded-lg object-contain' />
                </div>
                <div className='flex flex-col gap-1.5'>
                  <Button variant='outline' size='sm' className='h-7 text-xs' onClick={openFileDialog}>
                    Change
                  </Button>
                  <Button variant='destructive' size='sm' onClick={() => removeFile(image.id)}>
                    <IconPlaceholder
                      lucide='XIcon'
                      tabler='IconX'
                      hugeicons='Cancel01Icon'
                      phosphor='XIcon'
                      remixicon='RiCloseLine'
                      className='size-3'
                    />
                    Remove
                  </Button>
                </div>
              </div>
            ) : (
              <Button variant='outline' className='bg-muted h-28 w-28 flex-col gap-1.5' onClick={openFileDialog}>
                <IconPlaceholder
                  lucide='ImageIcon'
                  tabler='IconPhoto'
                  hugeicons='Image02Icon'
                  phosphor='ImageIcon'
                  remixicon='RiImageLine'
                  className='size-5'
                />
                <span className='text-xs font-normal'>Upload image</span>
              </Button>
            )}
          </div>

          <Separator />

          <div className='space-y-4 px-6 py-5'>
            <div className='space-y-1.5'>
              <Label htmlFor='item-name'>
                Name <span className='text-destructive'>*</span>
              </Label>
              <Input
                id='item-name'
                placeholder='e.g. Margherita Pizza'
                value={values.name}
                onChange={e => set('name', e.target.value)}
              />
              {errors.name && <p className='text-destructive text-xs'>{errors.name}</p>}
            </div>

            <div className='grid grid-cols-2 gap-4'>
              <div>
                <Label className='mb-1.5'>
                  Category <span className='text-destructive'>*</span>
                </Label>
                <Select
                  items={CATEGORIES}
                  value={values.category}
                  onValueChange={v => set('category', v ?? CATEGORIES[0].value)}
                >
                  <SelectTrigger className='w-full'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent alignItemWithTrigger={false}>
                    <SelectGroup>
                      {CATEGORIES.map(category => (
                        <SelectItem key={category.value} value={category.value}>
                          {category.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className='mb-1.5'>
                  Food Type <span className='text-destructive'>*</span>
                </Label>
                <Select
                  items={FOOD_TYPES}
                  value={values.foodType}
                  onValueChange={v => set('foodType', (v as FoodType) ?? 'veg')}
                >
                  <SelectTrigger className='w-full'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent alignItemWithTrigger={false}>
                    <SelectGroup>
                      {FOOD_TYPES.map(foodType => (
                        <SelectItem key={foodType.value} value={foodType.value}>
                          {foodType.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className='space-y-1.5'>
              <Label htmlFor='item-price'>
                Price ($) <span className='text-destructive'>*</span>
              </Label>
              <Input
                id='item-price'
                type='number'
                min={0}
                placeholder='0'
                value={values.price}
                onChange={e => set('price', e.target.value)}
                className='w-36'
              />
              {errors.price && <p className='text-destructive text-xs'>{errors.price}</p>}
            </div>

            <div className='space-y-1.5'>
              <Label htmlFor='item-desc'>Description</Label>
              <Textarea
                id='item-desc'
                placeholder='Short description (optional)'
                value={values.description}
                onChange={e => set('description', e.target.value)}
                className='resize-none'
                rows={3}
              />
            </div>
          </div>

          <Separator />

          <div className='space-y-4 px-6 py-5'>
            <div>
              <Label>Addon Groups</Label>
              <p className='text-muted-foreground mt-0.5 text-xs'>Select addon groups for this item</p>
            </div>

            <div className='space-y-2'>
              {ADDON_GROUPS.map(group => (
                <div key={group.id} className='flex items-center gap-2.5'>
                  <Checkbox
                    id={`addon-${group.id}`}
                    checked={values.addonGroupIds.includes(group.id)}
                    onCheckedChange={() => toggleAddonGroup(group.id)}
                  />
                  <Label htmlFor={`addon-${group.id}`} className='cursor-pointer gap-1.5 font-normal'>
                    {group.name}
                    <Badge variant='outline' className='text-xs'>
                      {group.type}
                    </Badge>
                    {group.required && (
                      <Badge variant='destructive' className='text-xs'>
                        required
                      </Badge>
                    )}
                  </Label>
                </div>
              ))}
            </div>

            <div className='flex items-center gap-2'>
              <Switch id='item-active' checked={values.isActive} onCheckedChange={val => set('isActive', val)} />
              <Label htmlFor='item-active' className='font-normal'>
                Active
              </Label>
            </div>
          </div>
        </div>

        <div className='flex justify-end gap-2 border-t px-6 py-4'>
          <Button variant='outline' onClick={handleCancel}>
            Cancel
          </Button>
          <Button onClick={handleSubmit}>Add Item</Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}

export default AddItemDialog
