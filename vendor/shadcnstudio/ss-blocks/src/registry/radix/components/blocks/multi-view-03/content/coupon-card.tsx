import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import type { Coupon, CouponIcons, CouponStatus } from '@/components/shadcn-studio/blocks/multi-view-03/multi-view-03'
import CouponActions from '@/components/shadcn-studio/blocks/multi-view-03/content/coupon-actions'
import {
  formatCouponDate,
  formatCouponDiscount
} from '@/components/shadcn-studio/blocks/multi-view-03/content/coupon-utils'

import { useCouponActions } from '@/components/shadcn-studio/blocks/multi-view-03/content/coupon-context'

const CouponCard = ({ coupon, statuses, icons }: { coupon: Coupon; statuses: CouponStatus[]; icons: CouponIcons }) => {
  const actions = useCouponActions()
  const status = statuses.find(status => status.value === coupon.status)

  return (
    <Card className='group relative min-w-0 gap-0 overflow-hidden py-0'>
      <img src={coupon.image} alt={coupon.title} className='h-36 w-full object-cover' />
      <Badge
        variant='secondary'
        className='absolute top-3 left-3 gap-1.5 bg-white/90 text-neutral-900 shadow-sm backdrop-blur dark:bg-neutral-900/80 dark:text-neutral-100'
      >
        <span className={`size-1.5 rounded-full ${status?.dotClassName}`} />
        {status?.label}
      </Badge>
      <CouponActions coupon={coupon} icons={icons} card />
      <div className='flex flex-1'>
        <CardContent className='flex min-w-0 flex-1 flex-col gap-3 px-4 py-4'>
          <div>
            <h3 className='text-primary text-lg font-semibold text-balance'>{coupon.title}</h3>
            <p className='text-muted-foreground mt-1 text-xs font-medium tracking-wide uppercase'>Up to</p>
            <p className='text-primary text-3xl font-bold'>
              {formatCouponDiscount(coupon)} <span className='text-base font-semibold'>OFF</span>
            </p>
          </div>
          <p className='text-muted-foreground line-clamp-3 text-sm'>{coupon.description}</p>
          <div className='text-muted-foreground mt-auto flex items-center gap-1.5 text-xs'>
            {icons.calendar}Valid till {formatCouponDate(coupon.validUntil)}
          </div>
        </CardContent>
        <div className='border-primary/40 flex w-9 shrink-0 items-center justify-center border-l border-dashed'>
          <span
            className='text-primary rotate-180 text-xs font-semibold tracking-widest'
            style={{ writingMode: 'vertical-rl' }}
          >
            {coupon.code}
          </span>
        </div>
      </div>
      <CardFooter className='bg-card grid grid-cols-2 gap-2 border-t p-4!'>
        <Button type='button' variant='outline' size='sm' onClick={() => actions.edit(coupon)}>
          View Details
        </Button>
        <Button type='button' size='sm' className='gap-1.5' onClick={() => actions.copy(coupon)}>
          Copy Code{icons.copy}
        </Button>
        <Button
          type='button'
          variant='outline'
          size='sm'
          className='col-span-2 gap-1.5'
          onClick={() => actions.toggleFeatured(coupon)}
        >
          {coupon.isFeatured ? icons.featured : icons.star}
          {coupon.isFeatured ? 'Unfeature' : 'Feature'}
        </Button>
      </CardFooter>
    </Card>
  )
}

export default CouponCard
