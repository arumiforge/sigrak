'use client'

import { useState } from 'react'

import { toast } from 'sonner'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Field, FieldContent, FieldDescription, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'

import SettingsSection from '@/components/shadcn-studio/blocks/account-settings-12/content/settings-section'

const TIMEZONE_OPTIONS = [
  { value: 'utc', label: 'UTC' },
  { value: 'est', label: 'Eastern Time (US)' },
  { value: 'pst', label: 'Pacific Time (US)' }
]

const DAY_OPTIONS = [
  { value: 'weekdays', label: 'Mon – Fri' },
  { value: 'everyday', label: 'Every day' },
  { value: 'weekends', label: 'Sat – Sun' }
]

const REPLY_TIME_OPTIONS = [
  { value: 'minutes', label: 'A few minutes' },
  { value: 'hour', label: 'Within an hour' },
  { value: 'hours', label: 'A few hours' },
  { value: 'day', label: 'Within a day' }
]

type HoursRow = {
  id: string
  days: string
  start: string
  end: string
}

type Holiday = {
  id: string
  date: string
  note: string
}

let rowId = 0
let holidayId = 0

const OfficeHours = () => {
  const [enabled, setEnabled] = useState(true)
  const [timezone, setTimezone] = useState('utc')

  const [rows, setRows] = useState<HoursRow[]>([
    { id: 'row-1', days: 'weekdays', start: '09:00', end: '18:00' },
    { id: 'row-2', days: 'weekends', start: '10:00', end: '14:00' }
  ])

  const [holidays, setHolidays] = useState<Holiday[]>([])
  const [trackWithinHoursOnly, setTrackWithinHoursOnly] = useState(true)
  const [replyTime, setReplyTime] = useState('hour')
  const [aiAfterHours, setAiAfterHours] = useState(true)

  const addRow = () =>
    setRows(prev => [...prev, { id: `row-${++rowId}-new`, days: 'weekdays', start: '09:00', end: '18:00' }])

  const updateRow = (id: string, patch: Partial<HoursRow>) =>
    setRows(prev => prev.map(row => (row.id === id ? { ...row, ...patch } : row)))

  const removeRow = (id: string) => setRows(prev => prev.filter(row => row.id !== id))

  const addHoliday = () => setHolidays(prev => [...prev, { id: `holiday-${++holidayId}`, date: '', note: '' }])

  const updateHoliday = (id: string, patch: Partial<Holiday>) =>
    setHolidays(prev => prev.map(holiday => (holiday.id === id ? { ...holiday, ...patch } : holiday)))

  const removeHoliday = (id: string) => setHolidays(prev => prev.filter(holiday => holiday.id !== id))

  return (
    <div className='flex flex-col gap-6'>
      <SettingsSection
        title='Default office hours'
        description='When your team is available. Customers who message outside these hours see when you’ll be back.'
      >
        <Field orientation='horizontal' className='items-center'>
          <FieldContent>
            <FieldLabel htmlFor='account-settings-12-office-hours-enabled'>Set office hours</FieldLabel>
            <FieldDescription>Turn off to stay available 24/7.</FieldDescription>
          </FieldContent>
          <Switch id='account-settings-12-office-hours-enabled' checked={enabled} onCheckedChange={setEnabled} />
        </Field>

        {enabled && (
          <>
            <div className='flex flex-col gap-2 sm:max-w-md'>
              <Label htmlFor='account-settings-12-office-hours-timezone'>Timezone</Label>
              <Select items={TIMEZONE_OPTIONS} value={timezone} onValueChange={value => value && setTimezone(value)}>
                <SelectTrigger id='account-settings-12-office-hours-timezone' className='w-full'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {TIMEZONE_OPTIONS.map(option => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <div className='flex flex-col gap-2'>
              <Label>Hours</Label>
              <div className='flex flex-col gap-2'>
                {rows.map(row => (
                  <div key={row.id} className='flex flex-wrap gap-2 max-sm:flex-col sm:items-center'>
                    <Select
                      items={DAY_OPTIONS}
                      value={row.days}
                      onValueChange={value => value && updateRow(row.id, { days: value })}
                    >
                      <SelectTrigger className='w-36' aria-label='Days'>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {DAY_OPTIONS.map(option => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                    <div className='flex items-center gap-2'>
                      <Input
                        type='time'
                        value={row.start}
                        onChange={e => updateRow(row.id, { start: e.target.value })}
                        className='w-40 sm:w-32'
                        aria-label='Start time'
                      />
                      <span className='text-muted-foreground text-sm'>to</span>
                    </div>
                    <div className='flex items-center gap-2'>
                      <Input
                        type='time'
                        value={row.end}
                        onChange={e => updateRow(row.id, { end: e.target.value })}
                        className='w-40 sm:w-32'
                        aria-label='End time'
                      />
                      <Button
                        type='button'
                        variant='ghost'
                        size='icon'
                        className='shrink-0'
                        aria-label='Remove hours'
                        onClick={() => removeRow(row.id)}
                      >
                        <IconPlaceholder
                          lucide='Trash2Icon'
                          tabler='IconTrash'
                          hugeicons='Delete02Icon'
                          phosphor='TrashIcon'
                          remixicon='RiDeleteBinLine'
                          className='text-muted-foreground size-4'
                        />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
              <Button type='button' variant='secondary' size='sm' onClick={addRow}>
                <IconPlaceholder
                  lucide='PlusIcon'
                  tabler='IconPlus'
                  hugeicons='PlusSignIcon'
                  phosphor='PlusIcon'
                  remixicon='RiAddLine'
                  className='size-4'
                />
                Add hours
              </Button>
            </div>

            <Field orientation='horizontal' className='items-center'>
              <FieldContent>
                <FieldLabel htmlFor='account-settings-12-track-within-hours'>
                  Track response metrics within office hours only
                </FieldLabel>
                <FieldDescription>Exclude out-of-hours time from your team’s response-time reporting.</FieldDescription>
              </FieldContent>
              <Switch
                id='account-settings-12-track-within-hours'
                checked={trackWithinHoursOnly}
                onCheckedChange={setTrackWithinHoursOnly}
              />
            </Field>

            <div className='flex flex-col gap-3'>
              <div>
                <p className='text-sm font-medium'>Holidays &amp; closures</p>
                <p className='text-muted-foreground text-sm'>Dates when your team is closed or has different hours.</p>
              </div>

              {holidays.length > 0 && (
                <div className='flex flex-col gap-2'>
                  {holidays.map(holiday => (
                    <div key={holiday.id} className='flex flex-wrap items-center gap-2'>
                      <Input
                        type='date'
                        value={holiday.date}
                        onChange={e => updateHoliday(holiday.id, { date: e.target.value })}
                        className='w-40'
                        aria-label='Holiday date'
                      />
                      <Input
                        value={holiday.note}
                        onChange={e => updateHoliday(holiday.id, { note: e.target.value })}
                        placeholder='Note (e.g. Public holiday)'
                        className='min-w-40 flex-1'
                        aria-label='Holiday note'
                      />
                      <Button
                        type='button'
                        variant='ghost'
                        size='icon'
                        className='shrink-0'
                        aria-label='Remove holiday'
                        onClick={() => removeHoliday(holiday.id)}
                      >
                        <IconPlaceholder
                          lucide='Trash2Icon'
                          tabler='IconTrash'
                          hugeicons='Delete02Icon'
                          phosphor='TrashIcon'
                          remixicon='RiDeleteBinLine'
                          className='text-muted-foreground size-4'
                        />
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              <Button type='button' variant='secondary' size='sm' onClick={addHoliday}>
                <IconPlaceholder
                  lucide='PlusIcon'
                  tabler='IconPlus'
                  hugeicons='PlusSignIcon'
                  phosphor='PlusIcon'
                  remixicon='RiAddLine'
                  className='size-4'
                />
                Add holiday or closure
              </Button>
            </div>
          </>
        )}
      </SettingsSection>

      <SettingsSection
        title='Reply times'
        description='The typical response time shown to customers during office hours.'
      >
        <div className='flex flex-col gap-2 sm:max-w-xs'>
          <Label htmlFor='account-settings-12-reply-time'>The team usually replies</Label>
          <Select items={REPLY_TIME_OPTIONS} value={replyTime} onValueChange={value => value && setReplyTime(value)}>
            <SelectTrigger id='account-settings-12-reply-time' className='w-full'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {REPLY_TIME_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      </SettingsSection>

      <SettingsSection
        title='After hours'
        description='What happens when a customer messages outside office hours.'
        footer={
          <Button type='button' onClick={() => toast.success('Office hours saved')}>
            Save changes
          </Button>
        }
      >
        <Field orientation='horizontal' className='items-center'>
          <FieldContent>
            <FieldLabel htmlFor='account-settings-12-ai-after-hours'>Use the AI agent after hours</FieldLabel>
            <FieldDescription>Let the AI agent handle conversations when your team is offline.</FieldDescription>
          </FieldContent>
          <Switch id='account-settings-12-ai-after-hours' checked={aiAfterHours} onCheckedChange={setAiAfterHours} />
        </Field>
      </SettingsSection>
    </div>
  )
}

export default OfficeHours
