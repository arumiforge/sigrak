'use client'

import type { ReactNode } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Card, CardContent } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'

export type Channel = 'inApp' | 'email' | 'sms'

export type Channels = Record<Channel, boolean>

const CHANNELS: { key: Channel; label: string; icon: ReactNode }[] = [
  {
    key: 'inApp',
    label: 'In-App',
    icon: (
      <IconPlaceholder
        lucide='MonitorIcon'
        tabler='IconDeviceDesktop'
        hugeicons='ComputerIcon'
        phosphor='MonitorIcon'
        remixicon='RiComputerLine'
        className='size-4.5'
      />
    )
  },
  {
    key: 'email',
    label: 'Email',
    icon: (
      <IconPlaceholder
        lucide='MailIcon'
        tabler='IconMail'
        hugeicons='MailIcon'
        phosphor='EnvelopeIcon'
        remixicon='RiMailLine'
        className='size-4.5'
      />
    )
  },
  {
    key: 'sms',
    label: 'SMS',
    icon: (
      <IconPlaceholder
        lucide='MessageSquareIcon'
        tabler='IconMessage'
        hugeicons='Comment02Icon'
        phosphor='ChatIcon'
        remixicon='RiChat4Line'
        className='size-4.5'
      />
    )
  }
]

type NotificationChannelsProps = {
  channels: Channels
  onChannelChange: (channel: Channel, enabled: boolean) => void
}

const NotificationChannels = ({ channels, onChannelChange }: NotificationChannelsProps) => {
  return (
    <div className='flex flex-col gap-4'>
      <Card className='shadow-none'>
        <CardContent className='flex flex-row items-start gap-3'>
          <span className='bg-muted flex size-10 shrink-0 items-center justify-center rounded-lg'>
            <IconPlaceholder
              lucide='BellIcon'
              tabler='IconBell'
              hugeicons='Notification03Icon'
              phosphor='BellIcon'
              remixicon='RiNotification3Line'
              className='size-5'
            />
          </span>
          <div className='min-w-0'>
            <h2 className='text-base font-medium'>Notification Channels</h2>
            <p className='text-muted-foreground text-sm'>
              Select the channels you want to use for receiving notifications.
            </p>
          </div>
        </CardContent>
      </Card>

      <div className='grid grid-cols-1 gap-4 sm:grid-cols-3'>
        {CHANNELS.map(channel => {
          const enabled = channels[channel.key]

          return (
            <Card key={channel.key} className='shadow-none'>
              <CardContent className='flex min-w-0 flex-row items-center gap-3'>
                <span className='bg-muted flex size-9 shrink-0 items-center justify-center rounded-lg'>
                  {channel.icon}
                </span>
                <div className='min-w-0 flex-1'>
                  <p className='truncate text-sm font-medium'>{channel.label}</p>
                  <p className='text-muted-foreground text-xs'>{enabled ? 'Enabled' : 'Disabled'}</p>
                </div>
                <Switch
                  checked={enabled}
                  onCheckedChange={value => onChannelChange(channel.key, value)}
                  aria-label={`Toggle ${channel.label} notifications`}
                />
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}

export default NotificationChannels
