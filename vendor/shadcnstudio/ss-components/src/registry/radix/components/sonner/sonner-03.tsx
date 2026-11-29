'use client'

import { toast } from 'sonner'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'

const SonnerWithIconDemo = () => {
  return (
    <Button
      variant='outline'
      onClick={() =>
        toast(
          <div className='flex items-center gap-2'>
            <IconPlaceholder
              lucide='TruckIcon'
              tabler='IconTruck'
              hugeicons='TruckIcon'
              phosphor='TruckIcon'
              remixicon='RiTruckLine'
              className='size-5.5 shrink-0'
            />
            Your order has been successfully placed, and your parcel is on its way.
          </div>
        )
      }
    >
      Toast with icon
    </Button>
  )
}

export default SonnerWithIconDemo
