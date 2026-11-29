import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'

const IconButtonNotificationDotDemo = () => {
  return (
    <Button variant='outline' size='icon' className='relative'>
      <IconPlaceholder
        lucide='BellIcon'
        tabler='IconBell'
        hugeicons='Notification01Icon'
        phosphor='BellIcon'
        remixicon='RiNotificationLine'
      />
      <span className='absolute -top-0.5 -right-0.5 size-2 animate-bounce rounded-full bg-sky-600 dark:bg-sky-400' />
      <span className='sr-only'>Notifications</span>
    </Button>
  )
}

export default IconButtonNotificationDotDemo
