'use client'

import { useState } from 'react'

import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'

type DayHours = {
  day: string
  isOpen: boolean
  openTime: string
  closeTime: string
}

const initialHours: DayHours[] = [
  { day: 'Monday', isOpen: true, openTime: '11:00', closeTime: '23:00' },
  { day: 'Tuesday', isOpen: true, openTime: '11:00', closeTime: '23:00' },
  { day: 'Wednesday', isOpen: true, openTime: '11:00', closeTime: '23:00' },
  { day: 'Thursday', isOpen: true, openTime: '11:00', closeTime: '23:00' },
  { day: 'Friday', isOpen: true, openTime: '11:00', closeTime: '23:30' },
  { day: 'Saturday', isOpen: true, openTime: '10:00', closeTime: '23:30' },
  { day: 'Sunday', isOpen: true, openTime: '10:00', closeTime: '22:00' }
]

const OperatingHours = () => {
  const [hours, setHours] = useState(initialHours)

  const updateDay = (day: string, patch: Partial<DayHours>) =>
    setHours(prev => prev.map(item => (item.day === day ? { ...item, ...patch } : item)))

  return (
    <div className='flex flex-col gap-8 lg:grid lg:grid-cols-3'>
      <div>
        <h3 className='text-base font-semibold'>Operating Hours</h3>
        <p className='text-muted-foreground mt-1 text-sm'>
          Set your restaurant&apos;s opening and closing times for each day. Toggle a day on to mark it as open.
        </p>
      </div>
      <div className='lg:col-span-2'>
        <div className='flex flex-col divide-y rounded-lg border'>
          {hours.map(dayConfig => (
            <div key={dayConfig.day} className='flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center'>
              <div className='flex w-full items-center justify-between sm:w-36 sm:shrink-0'>
                <span className='text-sm font-medium'>{dayConfig.day}</span>
                <Switch
                  checked={dayConfig.isOpen}
                  onCheckedChange={value => updateDay(dayConfig.day, { isOpen: value })}
                  aria-label={`Toggle ${dayConfig.day} open`}
                />
              </div>
              <div className='flex flex-1 gap-3 max-sm:flex-col sm:items-center'>
                <div className='flex flex-1 items-center gap-2'>
                  <Label
                    htmlFor={`account-settings-11-open-${dayConfig.day}`}
                    className='text-muted-foreground shrink-0 text-xs'
                  >
                    Open
                  </Label>
                  <Input
                    id={`account-settings-11-open-${dayConfig.day}`}
                    type='time'
                    value={dayConfig.openTime}
                    disabled={!dayConfig.isOpen}
                    onChange={e => updateDay(dayConfig.day, { openTime: e.target.value })}
                    className='flex-1 text-sm max-sm:max-w-40'
                  />
                </div>
                <span className='text-muted-foreground text-xs max-sm:hidden'>–</span>
                <div className='flex flex-1 items-center gap-2'>
                  <Label
                    htmlFor={`account-settings-11-close-${dayConfig.day}`}
                    className='text-muted-foreground shrink-0 text-xs'
                  >
                    Close
                  </Label>
                  <Input
                    id={`account-settings-11-close-${dayConfig.day}`}
                    type='time'
                    value={dayConfig.closeTime}
                    disabled={!dayConfig.isOpen}
                    onChange={e => updateDay(dayConfig.day, { closeTime: e.target.value })}
                    className='flex-1 text-sm max-sm:max-w-40'
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className='flex justify-end pt-4'>
          <Button type='button' className='min-w-28' onClick={() => toast.success('Operating hours saved')}>
            Save Changes
          </Button>
        </div>
      </div>
    </div>
  )
}

export default OperatingHours
