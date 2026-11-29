import { Separator } from '@/components/ui/separator'
import { Button } from '@/components/ui/button'

import Notifications from '@/components/shadcn-studio/blocks/account-settings-02/content/all-notifications'
import InboxPrefrence from '@/components/shadcn-studio/blocks/account-settings-02/content/inbox-preference'
import BrowserNotification from '@/components/shadcn-studio/blocks/account-settings-02/content/browser-notification'
import DoNotDisturb from '@/components/shadcn-studio/blocks/account-settings-02/content/do-not-disturb'

const NotificationsPage = () => {
  return (
    <div>
      <Notifications />
      <Separator className='my-10' />
      <InboxPrefrence />
      <Separator className='my-10' />
      <BrowserNotification />
      <Separator className='my-10' />
      <DoNotDisturb />
      <div className='mt-6 flex justify-end'>
        <Button type='submit' className='max-sm:w-full'>
          Save Changes
        </Button>
      </div>
    </div>
  )
}

export default NotificationsPage
