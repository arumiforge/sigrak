'use client'

import { createContext, useContext } from 'react'

import type { Coupon } from '@/components/shadcn-studio/blocks/multi-view-03/multi-view-03'

export type CouponActionHandlers = {
  edit: (coupon: Coupon) => void
  remove: (coupon: Coupon) => void
  duplicate: (coupon: Coupon) => void
  toggleActive: (coupon: Coupon) => void
  toggleFeatured: (coupon: Coupon) => void
  copy: (coupon: Coupon) => void
}

export const CouponActionsContext = createContext<CouponActionHandlers | null>(null)

export const useCouponActions = () => {
  const actions = useContext(CouponActionsContext)

  if (!actions) throw new Error('Coupon actions require a MultiView03 provider')

  return actions
}
