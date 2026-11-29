import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'

import MoreDropdown from '@/components/shadcn-studio/blocks/dashboard-dropdown-09/theme-dropdown'

const DropdownPage = () => {
  return (
    <div className='flex h-160 items-start justify-center p-8'>
      <MoreDropdown
        defaultOpen
        align='center'
        trigger={
          <Button size='icon-lg'>
            <IconPlaceholder
              lucide='SwatchBookIcon'
              tabler='IconColorSwatch'
              hugeicons='SwatchIcon'
              phosphor='SwatchesIcon'
              remixicon='RiPantoneLine'
            />
          </Button>
        }
      />
    </div>
  )
}

export default DropdownPage
