'use client'

import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldLabel } from '@/components/ui/field'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

const REPEAT_OPTIONS = [
  { value: 'daily', label: 'Every day' },
  { value: 'weekdays', label: 'Weekdays only' },
  { value: 'weekends', label: 'Weekends only' }
]

const QuietHours = () => {
  const [quietHours, setQuietHours] = useState({
    from: '22:00',
    to: '07:00',
    repeat: 'daily',
    allowHighPriority: true
  })

  return (
    <Card className='min-w-0 shadow-none'>
      <CardHeader>
        <div className='flex items-start gap-3'>
          <span className='bg-muted flex size-9 shrink-0 items-center justify-center rounded-lg'>
            <IconPlaceholder
              lucide='MoonIcon'
              tabler='IconMoon'
              hugeicons='Moon02Icon'
              phosphor='MoonIcon'
              remixicon='RiMoonLine'
              className='size-4.5'
            />
          </span>
          <div className='min-w-0'>
            <CardTitle className='text-base font-semibold'>Quiet Hours</CardTitle>
            <p className='text-muted-foreground text-sm'>Pause non-critical notifications during these hours.</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className='flex flex-col gap-6'>
        <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
          <Field>
            <FieldLabel htmlFor='account-settings-10-quiet-hours-from'>From</FieldLabel>
            <InputGroup>
              <InputGroupInput
                id='account-settings-10-quiet-hours-from'
                value={quietHours.from}
                placeholder='22:00'
                onChange={e => setQuietHours(prev => ({ ...prev, from: e.target.value }))}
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

          <Field>
            <FieldLabel htmlFor='account-settings-10-quiet-hours-to'>To</FieldLabel>
            <InputGroup>
              <InputGroupInput
                id='account-settings-10-quiet-hours-to'
                value={quietHours.to}
                placeholder='07:00'
                onChange={e => setQuietHours(prev => ({ ...prev, to: e.target.value }))}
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
          <FieldLabel htmlFor='account-settings-10-quiet-hours-repeat'>Repeat</FieldLabel>
          <Select
            items={REPEAT_OPTIONS}
            value={quietHours.repeat}
            onValueChange={value => value && setQuietHours(prev => ({ ...prev, repeat: value }))}
          >
            <SelectTrigger id='account-settings-10-quiet-hours-repeat' className='w-full'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {REPEAT_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>

        <Field orientation='horizontal' className='items-center gap-2'>
          <Checkbox
            id='account-settings-10-quiet-hours-allow-high-priority'
            checked={quietHours.allowHighPriority}
            onCheckedChange={checked => setQuietHours(prev => ({ ...prev, allowHighPriority: checked === true }))}
          />
          <FieldLabel htmlFor='account-settings-10-quiet-hours-allow-high-priority' className='font-normal'>
            Allow high priority notifications during quiet hours
          </FieldLabel>
        </Field>
      </CardContent>
    </Card>
  )
}

export default QuietHours
