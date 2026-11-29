import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import NotificationDropdown from '@/components/shadcn-studio/blocks/dropdown-notification'

const DropdownPage = () => {
  return (
    <div className='flex h-150 items-start justify-center p-8'>
      <NotificationDropdown
        defaultOpen
        align='center'
        trigger={
          <Button variant='outline' size='icon'>
            <IconPlaceholder
              lucide='BellIcon'
              tabler='IconBell'
              hugeicons='Notification01Icon'
              phosphor='BellIcon'
              remixicon='RiNotificationLine'
            />
          </Button>
        }
      />
    </div>
  )
}

export default DropdownPage
