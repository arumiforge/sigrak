'use client'

import { useState } from 'react'

import { Button } from '@/components/ui/button'
import type {
  Coupon,
  CouponCategory,
  CouponIcons,
  CouponOption,
  CouponStatus
} from '@/components/shadcn-studio/blocks/multi-view-03/multi-view-03'
import CouponCard from '@/components/shadcn-studio/blocks/multi-view-03/content/coupon-card'
import CouponSelect from '@/components/shadcn-studio/blocks/multi-view-03/content/coupon-select'
import { sortCategoryCoupons } from '@/components/shadcn-studio/blocks/multi-view-03/content/coupon-utils'

type CouponsCardsProps = {
  coupons: Coupon[]
  categories: CouponCategory[]
  statuses: CouponStatus[]
  sortOptions: CouponOption[]
  icons: CouponIcons
}

const CouponsCards = ({ coupons, categories, statuses, sortOptions, icons }: CouponsCardsProps) => {
  const [category, setCategory] = useState('all')
  const [sort, setSort] = useState('newest')
  const filtered = sortCategoryCoupons(coupons, category, sort)

  return (
    <div className='flex min-w-0 flex-col gap-6'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <div className='flex flex-wrap gap-2' role='group' aria-label='Coupon categories'>
          {categories.map(option => (
            <Button
              key={option.value}
              type='button'
              variant='outline'
              size='sm'
              aria-pressed={category === option.value}
              onClick={() => setCategory(option.value)}
              className={`gap-1.5 rounded-full px-4 ${category === option.value ? 'bg-muted' : ''}`}
            >
              {option.icon}
              {option.label}
            </Button>
          ))}
        </div>
        <CouponSelect
          label='Sort coupons'
          options={sortOptions}
          value={sort}
          onValueChange={setSort}
          className='w-full sm:w-48'
        />
      </div>
      {filtered.length ? (
        <div className='grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4'>
          {filtered.map(coupon => (
            <CouponCard key={coupon.id} coupon={coupon} statuses={statuses} icons={icons} />
          ))}
        </div>
      ) : (
        <div className='rounded-xl border border-dashed p-12 text-center' role='status'>
          <h3 className='font-semibold'>No coupons in this category</h3>
          <p className='text-muted-foreground mt-1 text-sm'>Try a different category.</p>
        </div>
      )}
    </div>
  )
}

export default CouponsCards
