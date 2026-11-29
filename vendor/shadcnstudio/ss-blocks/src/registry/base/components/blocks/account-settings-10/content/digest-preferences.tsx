'use client'

import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldLabel } from '@/components/ui/field'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

const FREQUENCY_OPTIONS = [
  { value: 'realtime', label: 'Real-time' },
  { value: 'hourly', label: 'Hourly' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' }
]

const INCLUDE_OPTIONS = [
  { value: 'all', label: 'All non-critical alerts' },
  { value: 'shipments', label: 'Shipment & delivery updates only' },
  { value: 'inventory', label: 'Inventory & warehouse updates only' }
]

const DigestPreferences = () => {
  const [digest, setDigest] = useState({ frequency: 'daily', sendAt: '08:00', include: 'all' })

  return (
    <Card className='min-w-0 shadow-none'>
      <CardHeader>
        <div className='flex items-start gap-3'>
          <span className='bg-muted flex size-9 shrink-0 items-center justify-center rounded-lg'>
            <IconPlaceholder
              lucide='MailIcon'
              tabler='IconMail'
              hugeicons='MailIcon'
              phosphor='EnvelopeIcon'
              remixicon='RiMailLine'
              className='size-4.5'
            />
          </span>
          <div className='min-w-0'>
            <CardTitle className='text-base font-semibold'>Digest Preferences</CardTitle>
            <p className='text-muted-foreground text-sm'>
              Manage how you receive summary and non-urgent notifications.
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className='flex flex-col gap-6'>
        <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
          <Field>
            <FieldLabel htmlFor='account-settings-10-digest-frequency'>Email Digest</FieldLabel>
            <Select
              items={FREQUENCY_OPTIONS}
              value={digest.frequency}
              onValueChange={value => value && setDigest(prev => ({ ...prev, frequency: value }))}
            >
              <SelectTrigger id='account-settings-10-digest-frequency' className='w-full'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {FREQUENCY_OPTIONS.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>

          <Field>
            <FieldLabel htmlFor='account-settings-10-digest-send-at'>Send at</FieldLabel>
            <InputGroup>
              <InputGroupInput
                id='account-settings-10-digest-send-at'
                value={digest.sendAt}
                placeholder='08:00'
                onChange={e => setDigest(prev => ({ ...prev, sendAt: e.target.value }))}
              />
              <InputGroupAddon align='inline-end'>
                <IconPlaceholder
                  lucide='ClockIcon'
                  tabler='IconClock'
                  hugeicons='Clock01Icon'
                  phosphor='ClockIcon'
                  remixicon='RiTimeLine'
                  className='size-4'
                />
              </InputGroupAddon>
            </InputGroup>
          </Field>
        </div>

        <Field>
          <FieldLabel htmlFor='account-settings-10-digest-include'>Include</FieldLabel>
          <Select
            items={INCLUDE_OPTIONS}
            value={digest.include}
            onValueChange={value => value && setDigest(prev => ({ ...prev, include: value }))}
          >
            <SelectTrigger id='account-settings-10-digest-include' className='w-full'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {INCLUDE_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>

        <div className='text-muted-foreground flex items-start gap-2 text-xs'>
          <IconPlaceholder
            lucide='InfoIcon'
            tabler='IconInfoCircle'
            hugeicons='InformationCircleIcon'
            phosphor='InfoIcon'
            remixicon='RiInformationLine'
            className='mt-px size-3.5 shrink-0'
          />
          <span>You will still receive high priority alerts instantly.</span>
        </div>
      </CardContent>
    </Card>
  )
}

export default DigestPreferences
