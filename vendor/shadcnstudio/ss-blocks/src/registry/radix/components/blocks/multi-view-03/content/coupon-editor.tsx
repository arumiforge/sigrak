'use client'

import { useId, useState } from 'react'
import type { FormEvent } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import CouponSelect from '@/components/shadcn-studio/blocks/multi-view-03/content/coupon-select'
import type {
  Coupon,
  CouponCategory,
  CouponOption
} from '@/components/shadcn-studio/blocks/multi-view-03/multi-view-03'

type CouponEditorProps = {
  coupon: Coupon
  categories: CouponCategory[]
  discountTypes: CouponOption[]
  isNew?: boolean
  onClose: () => void
  onSave: (coupon: Coupon) => string | undefined
}

const CouponEditor = ({ coupon, categories, discountTypes, isNew = false, onClose, onSave }: CouponEditorProps) => {
  const id = useId()
  const [draft, setDraft] = useState(coupon)
  const [error, setError] = useState('')

  const update = <K extends keyof Coupon>(key: K, value: Coupon[K]) =>
    setDraft(current => ({ ...current, [key]: value }))

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const result = onSave({
      ...draft,
      code: draft.code.trim().toUpperCase(),
      title: draft.title.trim(),
      description: draft.description.trim()
    })

    if (result) setError(result)
  }

  return (
    <Dialog
      open
      onOpenChange={open => {
        if (!open) onClose()
      }}
    >
      <DialogContent className='max-h-[90dvh] max-w-[calc(100%-2rem)] overflow-y-auto sm:max-w-xl'>
        <DialogHeader>
          <DialogTitle>{isNew ? 'New coupon' : 'Edit coupon'}</DialogTitle>
          <DialogDescription>
            {isNew ? 'Create a new discount coupon.' : `Update the details for ${coupon.code}.`}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className='grid gap-4'>
          <div className='grid gap-4 sm:grid-cols-2'>
            <div className='grid gap-2'>
              <Label htmlFor={id + '-code'}>Code</Label>
              <Input
                id={id + '-code'}
                required
                minLength={3}
                maxLength={20}
                value={draft.code}
                onChange={event => update('code', event.target.value)}
              />
            </div>
            <div className='grid gap-2'>
              <Label htmlFor={id + '-title'}>Title</Label>
              <Input
                id={id + '-title'}
                required
                minLength={3}
                value={draft.title}
                onChange={event => update('title', event.target.value)}
              />
            </div>
          </div>
          <div className='grid gap-2'>
            <Label htmlFor={id + '-description'}>Description</Label>
            <Input
              id={id + '-description'}
              value={draft.description}
              onChange={event => update('description', event.target.value)}
            />
          </div>
          <div className='grid gap-2'>
            <Label htmlFor={id + '-image'}>Image URL</Label>
            <Input
              id={id + '-image'}
              type='url'
              required
              value={draft.image}
              onChange={event => update('image', event.target.value)}
            />
          </div>
          <div className='grid gap-4 sm:grid-cols-2'>
            <div className='grid gap-2'>
              <Label htmlFor={id + '-type'}>Discount type</Label>
              <CouponSelect
                id={id + '-type'}
                label='Discount type'
                options={discountTypes.filter(option => option.value !== 'all')}
                value={draft.discountType}
                onValueChange={value => update('discountType', value)}
                className='w-full'
              />
            </div>
            <div className='grid gap-2'>
              <Label htmlFor={id + '-value'}>Discount value</Label>
              <Input
                id={id + '-value'}
                type='number'
                required
                min={1}
                max={draft.discountType === 'percentage' ? 100 : undefined}
                step='0.01'
                value={draft.discountValue}
                onChange={event => update('discountValue', event.target.valueAsNumber)}
              />
            </div>
            <div className='grid gap-2'>
              <Label htmlFor={id + '-category'}>Category</Label>
              <CouponSelect
                id={id + '-category'}
                label='Category'
                options={categories.filter(category => category.value !== 'all')}
                value={draft.category}
                onValueChange={value => update('category', value)}
                className='w-full'
              />
            </div>
            <div className='grid gap-2'>
              <Label htmlFor={id + '-limit'}>Usage limit</Label>
              <Input
                id={id + '-limit'}
                type='number'
                required
                min={Math.max(1, draft.usedCount)}
                step={1}
                value={draft.usageLimit}
                onChange={event => update('usageLimit', event.target.valueAsNumber)}
              />
            </div>
            <div className='grid gap-2'>
              <Label htmlFor={id + '-from'}>Valid from</Label>
              <Input
                id={id + '-from'}
                type='date'
                required
                value={draft.validFrom}
                onChange={event => update('validFrom', event.target.value)}
                className='[&::-webkit-calendar-picker-indicator]:cursor-pointer'
              />
            </div>
            <div className='grid gap-2'>
              <Label htmlFor={id + '-until'}>Valid until</Label>
              <Input
                id={id + '-until'}
                type='date'
                required
                min={draft.validFrom}
                value={draft.validUntil}
                onChange={event => update('validUntil', event.target.value)}
                className='[&::-webkit-calendar-picker-indicator]:cursor-pointer'
              />
            </div>
          </div>
          <label className='inline-flex w-fit cursor-pointer items-center gap-2 text-sm'>
            <input
              type='checkbox'
              checked={draft.isActive}
              onChange={event => update('isActive', event.target.checked)}
              className='accent-primary size-4 cursor-pointer'
            />
            Active
          </label>
          {error && (
            <p className='text-destructive text-sm' role='alert'>
              {error}
            </p>
          )}
          <div className='flex justify-end gap-2'>
            <Button type='button' variant='outline' onClick={onClose}>
              Cancel
            </Button>
            <Button type='submit'>{isNew ? 'Create coupon' : 'Save changes'}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default CouponEditor
