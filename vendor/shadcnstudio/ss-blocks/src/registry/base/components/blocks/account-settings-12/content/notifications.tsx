'use client'

import { useState } from 'react'

import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'

import SettingsSection from '@/components/shadcn-studio/blocks/account-settings-12/content/settings-section'

const TIME_OPTIONS = Array.from({ length: 24 }, (_, hour) => {
  const value = `${String(hour).padStart(2, '0')}:00`

  return { value, label: value }
})

type NotificationEvent = {
  id: string
  label: string
  description: string
}

const EVENTS: NotificationEvent[] = [
  { id: 'assigned', label: 'Conversation assigned to you', description: 'When a teammate assigns you a conversation.' },
  { id: 'reply', label: 'New reply', description: 'When a customer replies on a conversation you own.' },
  { id: 'mention', label: 'Mentions', description: 'When someone @mentions you in an internal note.' },
  { id: 'ticket', label: 'Ticket assigned', description: 'When a ticket is assigned to you.' },
  { id: 'sla', label: 'Due soon', description: 'When a conversation or ticket is approaching its due time.' },
  { id: 'digest', label: 'Daily summary', description: 'A once-a-day digest of your queue.' }
]

type Channel = 'email' | 'inApp'

const CHANNELS: { key: Channel; title: string; description: string; defaults: string[] }[] = [
  {
    key: 'email',
    title: 'Email notifications',
    description: 'Sent to your workspace email address.',
    defaults: ['assigned', 'mention', 'ticket', 'digest']
  },
  {
    key: 'inApp',
    title: 'In-app notifications',
    description: 'Shown in the app while you are signed in.',
    defaults: ['assigned', 'reply', 'mention', 'ticket', 'sla']
  }
]

const buildInitial = () =>
  CHANNELS.reduce<Record<Channel, Record<string, boolean>>>(
    (acc, channel) => {
      acc[channel.key] = EVENTS.reduce<Record<string, boolean>>((rows, event) => {
        rows[event.id] = channel.defaults.includes(event.id)

        return rows
      }, {})

      return acc
    },
    {} as Record<Channel, Record<string, boolean>>
  )

const Notifications = () => {
  const [prefs, setPrefs] = useState(buildInitial)
  const [dndEnabled, setDndEnabled] = useState(false)
  const [dndFrom, setDndFrom] = useState('22:00')
  const [dndTo, setDndTo] = useState('07:00')

  const toggle = (channel: Channel, eventId: string, value: boolean) =>
    setPrefs(prev => ({ ...prev, [channel]: { ...prev[channel], [eventId]: value } }))

  return (
    <div className='flex flex-col gap-6'>
      <SettingsSection
        title='Do not disturb'
        description='Pause notifications during set hours so you’re not pinged off the clock.'
      >
        <div className='flex items-center justify-between gap-4'>
          <div>
            <Label htmlFor='account-settings-12-dnd'>Enable quiet hours</Label>
            <p className='text-muted-foreground text-sm'>Mute notifications between the times below.</p>
          </div>
          <Switch id='account-settings-12-dnd' checked={dndEnabled} onCheckedChange={setDndEnabled} />
        </div>

        {dndEnabled && (
          <div className='grid gap-4 sm:grid-cols-2'>
            <div className='flex flex-col gap-2'>
              <Label htmlFor='account-settings-12-dnd-from'>From</Label>
              <Select items={TIME_OPTIONS} value={dndFrom} onValueChange={value => value && setDndFrom(value)}>
                <SelectTrigger id='account-settings-12-dnd-from' className='w-full'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {TIME_OPTIONS.map(option => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
            <div className='flex flex-col gap-2'>
              <Label htmlFor='account-settings-12-dnd-to'>To</Label>
              <Select items={TIME_OPTIONS} value={dndTo} onValueChange={value => value && setDndTo(value)}>
                <SelectTrigger id='account-settings-12-dnd-to' className='w-full'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {TIME_OPTIONS.map(option => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>
        )}
      </SettingsSection>

      {CHANNELS.map(channel => (
        <SettingsSection key={channel.key} title={channel.title} description={channel.description}>
          <div className='flex flex-col gap-1'>
            {EVENTS.map(event => {
              const id = `account-settings-12-${channel.key}-${event.id}`

              return (
                <Label
                  key={event.id}
                  htmlFor={id}
                  className='hover:bg-accent/50 flex items-center justify-between gap-4 rounded-lg py-2.5 lg:px-2'
                >
                  <span>
                    <span className='block text-sm font-medium'>{event.label}</span>
                    <span className='text-muted-foreground block text-sm'>{event.description}</span>
                  </span>
                  <Switch
                    id={id}
                    checked={prefs[channel.key][event.id]}
                    onCheckedChange={value => toggle(channel.key, event.id, value)}
                  />
                </Label>
              )
            })}
          </div>
        </SettingsSection>
      ))}
    </div>
  )
}

export default Notifications
