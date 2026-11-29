import { addDays, format, parseISO, isValid } from 'date-fns'

import type { Coupon } from '@/components/shadcn-studio/blocks/multi-view-03/multi-view-03'

export const formatCouponDate = (value: string) => format(parseISO(value), 'dd MMM yyyy')

export const formatCouponDiscount = (coupon: Coupon) =>
  coupon.discountType === 'percentage' ? `${coupon.discountValue}%` : `$${coupon.discountValue}`

export const filterCoupons = (coupons: Coupon[], search: string, status: string, type: string) => {
  const query = search.trim().toLowerCase()

  return coupons.filter(
    coupon =>
      `${coupon.code} ${coupon.title}`.toLowerCase().includes(query) &&
      (status === 'all' || coupon.status === status) &&
      (type === 'all' || coupon.discountType === type)
  )
}

export const sortCategoryCoupons = (coupons: Coupon[], category: string, sort: string) =>
  coupons
    .filter(coupon => category === 'all' || coupon.category === category)
    .sort((a, b) => {
      switch (sort) {
        case 'oldest':
          return a.createdAt.localeCompare(b.createdAt)
        case 'discount':
          return b.discountValue - a.discountValue
        case 'ending-soon':
          return a.validUntil.localeCompare(b.validUntil)
        default:
          return b.createdAt.localeCompare(a.createdAt)
      }
    })

export const getCouponStatus = (coupon: Coupon, today = format(new Date(), 'yyyy-MM-dd')) =>
  coupon.validUntil < today ? 'expired' : coupon.isActive ? 'active' : 'inactive'

export const validateCoupon = (coupon: Coupon, coupons: Coupon[]) => {
  if (coupon.code.length < 3 || coupon.code.length > 20 || coupon.title.length < 3)
    return 'Enter a code of 3–20 characters and a title of at least 3 characters.'
  if (coupons.some(item => item.id !== coupon.id && item.code.toUpperCase() === coupon.code.toUpperCase()))
    return 'This coupon code is already in use.'
  if (
    !Number.isFinite(coupon.discountValue) ||
    coupon.discountValue < 1 ||
    (coupon.discountType === 'percentage' && coupon.discountValue > 100)
  )
    return 'Enter a valid discount. Percentage discounts cannot exceed 100%.'
  if (!Number.isInteger(coupon.usageLimit) || coupon.usageLimit < Math.max(1, coupon.usedCount))
    return 'Usage limit must be a whole number and cannot be below the used count.'
  if (
    !isValid(parseISO(coupon.validFrom)) ||
    !isValid(parseISO(coupon.validUntil)) ||
    coupon.validUntil < coupon.validFrom
  )
    return 'Enter a valid date range.'
}

export const buildBlankCoupon = (category: string, discountType: string, id: string): Coupon => {
  const today = format(new Date(), 'yyyy-MM-dd')

  const draft: Coupon = {
    id,
    code: '',
    title: '',
    description: '',
    image: '',
    category,
    discountType,
    discountValue: 10,
    usageLimit: 100,
    usedCount: 0,
    validFrom: today,
    validUntil: format(addDays(new Date(), 30), 'yyyy-MM-dd'),
    createdAt: today,
    status: 'inactive',
    isActive: true,
    isFeatured: false
  }

  return { ...draft, status: getCouponStatus(draft) }
}

export const duplicateCoupon = (source: Coupon, coupons: Coupon[], id: string): Coupon => {
  let index = 1
  let code: string

  do {
    const suffix = index === 1 ? '-COPY' : `-COPY-${index}`

    code = source.code.slice(0, 20 - suffix.length) + suffix
    index++
  } while (coupons.some(coupon => coupon.code.toUpperCase() === code.toUpperCase()))

  const duplicate = {
    ...source,
    id,
    code,
    title: `${source.title} (Copy)`,
    usedCount: 0,
    isActive: false,
    isFeatured: false,
    createdAt: format(new Date(), 'yyyy-MM-dd')
  }

  return { ...duplicate, status: getCouponStatus(duplicate) }
}
