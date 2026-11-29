import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'

import MoreDropdown from '@/components/shadcn-studio/blocks/dashboard-dropdown-05/more-dropdown'

const DropdownPage = () => {
  return (
    <div className='flex h-120 items-start justify-center p-8'>
      <MoreDropdown
        defaultOpen
        align='center'
        trigger={
          <Button size='icon-lg'>
            <IconPlaceholder
              lucide='EllipsisIcon'
              tabler='IconDots'
              hugeicons='MoreHorizontalIcon'
              phosphor='DotsThreeIcon'
              remixicon='RiMoreLine'
            />
          </Button>
        }
      />
    </div>
  )
}

export default DropdownPage
