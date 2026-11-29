import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import type { Coupon, CouponIcons } from '@/components/shadcn-studio/blocks/multi-view-03/multi-view-03'

import { useCouponActions } from '@/components/shadcn-studio/blocks/multi-view-03/content/coupon-context'

const CouponActions = ({ coupon, icons, card = false }: { coupon: Coupon; icons: CouponIcons; card?: boolean }) => {
  const actions = useCouponActions()

  return (
    <div className={card ? 'absolute top-3 right-3' : 'flex items-center justify-end gap-1'}>
      {!card && (
        <Button
          type='button'
          variant='ghost'
          size='icon-sm'
          aria-label={`Edit ${coupon.code}`}
          onClick={() => actions.edit(coupon)}
        >
          {icons.edit}
        </Button>
      )}
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              type='button'
              variant={card ? 'secondary' : 'ghost'}
              size='icon-sm'
              aria-label={`Actions for ${coupon.code}`}
            />
          }
        >
          {icons.more}
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end' className='w-40'>
          <DropdownMenuGroup>
            {card && <DropdownMenuItem onClick={() => actions.edit(coupon)}>{icons.edit}Edit</DropdownMenuItem>}
            <DropdownMenuItem onClick={() => actions.toggleActive(coupon)}>
              {icons.power}
              {coupon.isActive ? 'Deactivate' : 'Activate'}
            </DropdownMenuItem>
            {!card && (
              <DropdownMenuItem onClick={() => actions.toggleFeatured(coupon)}>
                {coupon.isFeatured ? icons.featured : icons.star}
                {coupon.isFeatured ? 'Unfeature' : 'Feature'}
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onClick={() => actions.duplicate(coupon)}>{icons.copy}Duplicate</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant='destructive' onClick={() => actions.remove(coupon)}>
              {icons.trash}Delete
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

export default CouponActions
