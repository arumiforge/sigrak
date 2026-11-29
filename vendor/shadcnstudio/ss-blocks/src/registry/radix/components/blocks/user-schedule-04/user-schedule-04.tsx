'use client'

import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'

const allDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const UserSchedule04 = () => {
  const [workingDay, setWorkingDay] = useState('Mon')
  const [acceptingLeads, setAcceptingLeads] = useState(true)

  return (
    <Card className='w-full max-w-md'>
      <CardHeader>
        <CardTitle className='flex items-center gap-2'>
          <IconPlaceholder
            lucide='CalendarRangeIcon'
            tabler='IconCalendar'
            hugeicons='Calendar03Icon'
            phosphor='CalendarBlankIcon'
            remixicon='RiCalendarLine'
            className='text-muted-foreground size-5'
          />
          Availability
        </CardTitle>
        <CardDescription>Control when renters and tenants can reach you.</CardDescription>
      </CardHeader>
      <CardContent className='gap-0 space-y-5'>
        {/* Working Days */}
        <div className='space-y-2'>
          <Label>Working days</Label>
          <div className='flex flex-wrap gap-2'>
            {allDays.map(day => (
              <button key={day} type='button' aria-pressed={workingDay === day} onClick={() => setWorkingDay(day)}>
                <Badge variant={workingDay === day ? 'default' : 'secondary'} className='h-7 px-3 transition-colors'>
                  {day}
                </Badge>
              </button>
            ))}
          </div>
        </div>

        {/* Working Hours */}
        <div className='space-y-2'>
          <Label>Working hours</Label>
          <div className='grid grid-cols-2 gap-3'>
            <Input type='time' aria-label='Start time' defaultValue='09:00' />
            <Input type='time' aria-label='End time' defaultValue='18:00' />
          </div>
        </div>

        <Separator />

        {/* Accepting New Leads */}
        <div className='flex items-center justify-between gap-4'>
          <div className='min-w-0'>
            <Label htmlFor='accepting-leads' className='text-sm font-medium'>
              Accepting new leads
            </Label>
            <p className='text-muted-foreground mt-1 text-sm'>Show your profile as available for new visit requests.</p>
          </div>
          <Switch
            id='accepting-leads'
            checked={acceptingLeads}
            onCheckedChange={setAcceptingLeads}
            className='shrink-0'
          />
        </div>
      </CardContent>
    </Card>
  )
}

export default UserSchedule04
