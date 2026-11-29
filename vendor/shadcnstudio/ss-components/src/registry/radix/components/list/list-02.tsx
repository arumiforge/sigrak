import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from '@/registry/radix/ui/item'

import { Switch } from '@/registry/radix/ui/switch'

const ListNotifications = () => {
  return (
    <div className='w-full max-w-sm space-y-4'>
      <Item variant='outline'>
        <ItemMedia variant='icon'>
          <IconPlaceholder
            lucide='BellIcon'
            tabler='IconBell'
            hugeicons='Notification01Icon'
            phosphor='BellIcon'
            remixicon='RiNotificationLine'
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Push Notifications</ItemTitle>
          <ItemDescription>Get notified on your device</ItemDescription>
        </ItemContent>
        <ItemActions>
          <Switch />
        </ItemActions>
      </Item>
      <Item variant='outline'>
        <ItemMedia variant='icon'>
          <IconPlaceholder
            lucide='MailIcon'
            tabler='IconMail'
            hugeicons='MailIcon'
            phosphor='EnvelopeIcon'
            remixicon='RiMailLine'
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Email Notifications</ItemTitle>
          <ItemDescription>Receive updates via email</ItemDescription>
        </ItemContent>
        <ItemActions>
          <Switch defaultChecked />
        </ItemActions>
      </Item>
      <Item variant='outline'>
        <ItemMedia variant='icon'>
          <IconPlaceholder
            lucide='MessageSquareIcon'
            tabler='IconMessage'
            hugeicons='Comment02Icon'
            phosphor='Chat'
            remixicon='RiChat4Line'
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>SMS Notifications</ItemTitle>
          <ItemDescription>Receive updates via SMS</ItemDescription>
        </ItemContent>
        <ItemActions>
          <Switch defaultChecked />
        </ItemActions>
      </Item>
      <Item variant='outline'>
        <ItemMedia variant='icon'>
          <IconPlaceholder
            lucide='UserIcon'
            tabler='IconUser'
            hugeicons='User02Icon'
            phosphor='UserIcon'
            remixicon='RiUserLine'
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Profile Visibility</ItemTitle>
          <ItemDescription>Control who can see your profile</ItemDescription>
        </ItemContent>
        <ItemActions>
          <Switch />
        </ItemActions>
      </Item>
    </div>
  )
}

export default ListNotifications
