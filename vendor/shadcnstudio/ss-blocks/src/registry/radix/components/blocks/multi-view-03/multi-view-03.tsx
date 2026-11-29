'use client'

import type { ReactNode } from 'react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import CouponsTable from '@/components/shadcn-studio/blocks/multi-view-03/content/coupons-table'
import CouponsCards from '@/components/shadcn-studio/blocks/multi-view-03/content/coupons-cards'

import { CouponActionsContext } from '@/components/shadcn-studio/blocks/multi-view-03/content/coupon-context'
import type { CouponActionHandlers } from '@/components/shadcn-studio/blocks/multi-view-03/content/coupon-context'
import CouponEditor from '@/components/shadcn-studio/blocks/multi-view-03/content/coupon-editor'
import {
  buildBlankCoupon,
  duplicateCoupon,
  getCouponStatus,
  validateCoupon
} from '@/components/shadcn-studio/blocks/multi-view-03/content/coupon-utils'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog'

export type Coupon = {
  id: string
  code: string
  title: string
  description: string
  image: string
  category: string
  discountType: string
  discountValue: number
  usageLimit: number
  usedCount: number
  validFrom: string
  validUntil: string
  createdAt: string
  status: string
  isActive: boolean
  isFeatured: boolean
}

export type CouponOption = { value: string; label: string }
export type CouponCategory = CouponOption & { icon: ReactNode }
export type CouponStatus = CouponOption & { dotClassName: string; className: string }
export type CouponIcons = Record<
  | 'plus'
  | 'search'
  | 'star'
  | 'featured'
  | 'calendar'
  | 'copy'
  | 'edit'
  | 'power'
  | 'more'
  | 'trash'
  | 'previous'
  | 'next',
  ReactNode
>

export type MultiView03Props = {
  coupons: Coupon[]
  categories: CouponCategory[]
  statuses: CouponStatus[]
  discountTypes: CouponOption[]
  sortOptions: CouponOption[]
  pageSizes: CouponOption[]
  icons: CouponIcons
  featuredLimit: number
}

const MultiView03 = (props: MultiView03Props) => {
  const [coupons, setCoupons] = useState(props.coupons)
  const [editing, setEditing] = useState<Coupon | null>(null)
  const [deleting, setDeleting] = useState<Coupon | null>(null)

  const isNewCoupon = editing ? !coupons.some(coupon => coupon.id === editing.id) : false

  const saveCoupon = (draft: Coupon) => {
    if (!props.categories.some(category => category.value !== 'all' && category.value === draft.category)) {
      return 'Choose one of the five package categories.'
    }

    const error = validateCoupon(draft, coupons)

    if (error) return error

    const normalized = { ...draft, status: getCouponStatus(draft) }

    setCoupons(current =>
      current.some(coupon => coupon.id === normalized.id)
        ? current.map(coupon => (coupon.id === normalized.id ? normalized : coupon))
        : [normalized, ...current]
    )
    setEditing(null)
  }

  const handleAddNew = () => {
    const category = props.categories.find(item => item.value !== 'all')?.value ?? ''
    const discountType = props.discountTypes.find(item => item.value !== 'all')?.value ?? ''

    setEditing(buildBlankCoupon(category, discountType, crypto.randomUUID()))
  }

  const actions: CouponActionHandlers = {
    edit: setEditing,
    remove: setDeleting,
    toggleActive: coupon => {
      setCoupons(current =>
        current.map(item => {
          if (item.id !== coupon.id) return item

          const updated = { ...item, isActive: !item.isActive }

          return { ...updated, status: getCouponStatus(updated) }
        })
      )
    },
    toggleFeatured: coupon => {
      if (!coupon.isFeatured && getCouponStatus(coupon) !== 'active') return

      if (!coupon.isFeatured && coupons.filter(item => item.isFeatured).length >= props.featuredLimit) return

      setCoupons(current =>
        current.map(item => (item.id === coupon.id ? { ...item, isFeatured: !item.isFeatured } : item))
      )
    },
    duplicate: coupon => {
      const id = crypto.randomUUID()

      setCoupons(current => [duplicateCoupon(coupon, current, id), ...current])
    },
    copy: async coupon => {
      try {
        await navigator.clipboard.writeText(coupon.code)
      } catch {
        // Clipboard access can be denied by the browser; nothing to recover from here.
      }
    }
  }

  return (
    <CouponActionsContext.Provider value={actions}>
      <div className='bg-background w-full p-4 sm:p-6'>
        <Tabs defaultValue='table' className='gap-6'>
          <div className='flex flex-wrap items-center justify-between gap-3'>
            <TabsList className='bg-muted h-8! rounded-lg p-1' aria-label='Coupon views'>
              <TabsTrigger value='table' className='rounded-md px-2 py-1 text-sm font-medium'>
                Table View
              </TabsTrigger>
              <TabsTrigger value='card' className='rounded-md px-2 py-1 text-sm font-medium'>
                Card View
              </TabsTrigger>
            </TabsList>
            <Button type='button' size='sm' onClick={handleAddNew}>
              {props.icons.plus}Add New
            </Button>
          </div>
          <TabsContent value='table'>
            <CouponsTable {...props} coupons={coupons} />
          </TabsContent>
          <TabsContent value='card'>
            <CouponsCards
              coupons={coupons}
              categories={props.categories}
              statuses={props.statuses}
              sortOptions={props.sortOptions}
              icons={props.icons}
            />
          </TabsContent>
        </Tabs>
      </div>
      {editing && (
        <CouponEditor
          key={editing.id}
          coupon={editing}
          categories={props.categories}
          discountTypes={props.discountTypes}
          isNew={isNewCoupon}
          onClose={() => setEditing(null)}
          onSave={saveCoupon}
        />
      )}
      <Dialog
        open={!!deleting}
        onOpenChange={open => {
          if (!open) setDeleting(null)
        }}
      >
        <DialogContent className='max-w-[calc(100%-2rem)] sm:max-w-md'>
          <DialogHeader>
            <DialogTitle>Delete coupon?</DialogTitle>
            <DialogDescription>Remove {deleting?.code} from this workspace?</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type='button' variant='outline' onClick={() => setDeleting(null)}>
              Cancel
            </Button>
            <Button
              type='button'
              variant='destructive'
              onClick={() => {
                if (!deleting) return
                setCoupons(current => current.filter(coupon => coupon.id !== deleting.id))
                setDeleting(null)
              }}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </CouponActionsContext.Provider>
  )
}

export default MultiView03
