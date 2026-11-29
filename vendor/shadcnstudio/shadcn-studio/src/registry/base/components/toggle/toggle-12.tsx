'use client'

import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/registry/base/ui/badge'
import { Toggle } from '@/registry/base/ui/toggle'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/registry/base/ui/tooltip'

const ToggleTooltip = () => {
  const [notification, setNotification] = useState(false)

  return (
    <div className='flex flex-wrap items-center justify-center'>
      <Tooltip>
        <TooltipTrigger
          render={
            <Toggle
              size='lg'
              variant='outline'
              aria-label='Toggle notification'
              pressed={notification}
              onPressedChange={setNotification}
              className='relative'
            />
          }
        >
          {notification ? (
            <IconPlaceholder
              lucide='BellOffIcon'
              tabler='IconBellOff'
              hugeicons='NotificationOff01Icon'
              phosphor='BellSlashIcon'
              remixicon='RiNotificationOffLine'
            />
          ) : (
            <IconPlaceholder
              lucide='BellIcon'
              tabler='IconBell'
              hugeicons='Notification01Icon'
              phosphor='BellIcon'
              remixicon='RiNotificationLine'
            />
          )}
          {notification ? null : (
            <Badge className='absolute -top-2.5 -right-2.5 h-5 min-w-5 px-1 tabular-nums'>8</Badge>
          )}
        </TooltipTrigger>
        <TooltipContent>{notification ? 'Notifications Off' : 'Notifications On'}</TooltipContent>
      </Tooltip>
    </div>
  )
}

export default ToggleTooltip
