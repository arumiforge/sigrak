'use client'

import { useState } from 'react'

import { toast } from 'sonner'

import { Button } from '@/components/ui/button'

import AlertCategories from '@/components/shadcn-studio/blocks/account-settings-10/content/alert-categories'
import DigestPreferences from '@/components/shadcn-studio/blocks/account-settings-10/content/digest-preferences'
import NotificationChannels from '@/components/shadcn-studio/blocks/account-settings-10/content/notification-channels'
import type {
  Channel,
  Channels
} from '@/components/shadcn-studio/blocks/account-settings-10/content/notification-channels'
import QuietHours from '@/components/shadcn-studio/blocks/account-settings-10/content/quiet-hours'

const initialChannels: Channels = { inApp: true, email: true, sms: true }

const AccountSettings = () => {
  const [channels, setChannels] = useState(initialChannels)

  const handleChannelChange = (channel: Channel, enabled: boolean) =>
    setChannels(prev => ({ ...prev, [channel]: enabled }))

  return (
    <section className='py-3'>
      <div className='mx-auto flex max-w-7xl flex-col gap-6'>
        <div className='flex flex-wrap items-start justify-between gap-4'>
          <div>
            <h1 className='text-2xl font-bold sm:text-3xl'>Notifications</h1>
            <p className='text-muted-foreground mt-1 text-sm'>
              Decide which alerts reach you, on which channel, and when they are allowed to interrupt.
            </p>
          </div>
          <Button type='button' onClick={() => toast.success('Notification preferences saved')}>
            Save preferences
          </Button>
        </div>

        <NotificationChannels channels={channels} onChannelChange={handleChannelChange} />
        <AlertCategories channels={channels} />

        <div className='grid grid-cols-1 gap-6 lg:grid-cols-2'>
          <QuietHours />
          <DigestPreferences />
        </div>
      </div>
    </section>
  )
}

export default AccountSettings
