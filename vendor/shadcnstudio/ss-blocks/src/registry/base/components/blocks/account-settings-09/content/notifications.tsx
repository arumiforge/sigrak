'use client'

import { useState } from 'react'

import { toast } from 'sonner'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Field, FieldContent, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

type Channel = 'email' | 'push' | 'sms'

type NotificationSetting = {
  id: string
  label: string
  description: string
  email: boolean
  push: boolean
  sms: boolean
}

const channels: { id: Channel; label: string }[] = [
  { id: 'email', label: 'Email' },
  { id: 'push', label: 'Push' },
  { id: 'sms', label: 'SMS' }
]

const initialSettings: NotificationSetting[] = [
  {
    id: 'transactions',
    label: 'Transactions',
    description: 'New charges, transfers and pending payments',
    email: true,
    push: true,
    sms: false
  },
  {
    id: 'budgets',
    label: 'Budgets & Goals',
    description: 'Budget limits reached and savings goal milestones',
    email: true,
    push: true,
    sms: false
  },
  {
    id: 'security-alerts',
    label: 'Security Alerts',
    description: 'Suspicious activity and new device sign-ins',
    email: true,
    push: true,
    sms: true
  },
  {
    id: 'bill-reminders',
    label: 'Bill Reminders',
    description: 'Upcoming and overdue bill payments',
    email: true,
    push: false,
    sms: false
  },
  {
    id: 'product-updates',
    label: 'Product Updates',
    description: 'New features, tips and product announcements',
    email: false,
    push: false,
    sms: false
  }
]

const CHANNEL_ICON = {
  email: (
    <IconPlaceholder
      lucide='MailIcon'
      tabler='IconMail'
      hugeicons='MailIcon'
      phosphor='EnvelopeIcon'
      remixicon='RiMailLine'
      className='size-4'
    />
  ),
  push: (
    <IconPlaceholder
      lucide='BellIcon'
      tabler='IconBell'
      hugeicons='Notification03Icon'
      phosphor='BellIcon'
      remixicon='RiNotification3Line'
      className='size-4'
    />
  ),
  sms: (
    <IconPlaceholder
      lucide='SmartphoneIcon'
      tabler='IconDeviceMobile'
      hugeicons='SmartPhone01Icon'
      phosphor='DeviceMobileCameraIcon'
      remixicon='RiSmartphoneLine'
      className='size-4'
    />
  )
} satisfies Record<Channel, React.ReactNode>

const Notifications = () => {
  const [settings, setSettings] = useState(initialSettings)
  const [quietHoursEnabled, setQuietHoursEnabled] = useState(true)
  const [quietHours, setQuietHours] = useState({ start: '22:00', end: '07:00' })

  const toggle = (id: string, channel: Channel) => {
    setSettings(prev => prev.map(item => (item.id === id ? { ...item, [channel]: !item[channel] } : item)))
    toast.success('Notification preference updated')
  }

  return (
    <div className='flex flex-col gap-6'>
      <div>
        <h2 className='text-lg font-semibold'>Notifications</h2>
        <p className='text-muted-foreground text-sm'>Choose how you want to be notified about account activity</p>
      </div>

      <div className='overflow-x-auto rounded-lg border'>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Category</TableHead>
              {channels.map(channel => (
                <TableHead key={channel.id} className='text-center'>
                  <span className='inline-flex items-center gap-1.5'>
                    {CHANNEL_ICON[channel.id]}
                    {channel.label}
                  </span>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {settings.map(setting => (
              <TableRow key={setting.id}>
                <TableCell>
                  <p className='font-medium'>{setting.label}</p>
                  <p className='text-muted-foreground text-sm'>{setting.description}</p>
                </TableCell>
                {channels.map(channel => (
                  <TableCell key={channel.id} className='text-center'>
                    <Switch
                      checked={setting[channel.id]}
                      onCheckedChange={() => toggle(setting.id, channel.id)}
                      aria-label={`${channel.label} notifications for ${setting.label}`}
                    />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Separator />

      <FieldGroup>
        <Field orientation='horizontal' className='items-center!'>
          <FieldContent>
            <FieldLabel htmlFor='account-settings-09-quiet-hours'>Quiet hours</FieldLabel>
            <FieldDescription>Mute push and SMS notifications during this time window</FieldDescription>
          </FieldContent>
          <Switch
            id='account-settings-09-quiet-hours'
            checked={quietHoursEnabled}
            onCheckedChange={setQuietHoursEnabled}
          />
        </Field>

        {quietHoursEnabled && (
          <Field orientation='responsive'>
            <FieldContent>
              <FieldLabel htmlFor='account-settings-09-quiet-hours-start'>From</FieldLabel>
            </FieldContent>
            <div className='flex w-full items-center gap-3 sm:w-64'>
              <Input
                id='account-settings-09-quiet-hours-start'
                type='time'
                value={quietHours.start}
                onChange={e => setQuietHours(prev => ({ ...prev, start: e.target.value }))}
              />
              <span className='text-muted-foreground text-sm'>to</span>
              <Input
                id='account-settings-09-quiet-hours-end'
                type='time'
                aria-label='To'
                value={quietHours.end}
                onChange={e => setQuietHours(prev => ({ ...prev, end: e.target.value }))}
              />
            </div>
          </Field>
        )}
      </FieldGroup>
    </div>
  )
}

export default Notifications
