'use client'

// React Imports
import { useEffect, useMemo, useState } from 'react'

// Third-party Imports
import { addDays, format } from 'date-fns'

// Type Imports
import type {
  Appointment,
  AppointmentDraft,
  AppointmentStatus,
  StaffMember
} from '@/components/shadcn-studio/blocks/event-calendar-04/event-calendar-04'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Textarea } from '@/components/ui/textarea'
import {
  EndHour,
  StartHour,
  STATUS_LABELS
} from '@/components/shadcn-studio/blocks/event-calendar-04/event-calendar-04'

interface AppointmentFormSheetProps {
  appointment: Appointment | null
  staff: StaffMember[]
  isOpen: boolean
  currentDate: Date
  anchorDate: Date
  defaultStaffId?: string
  defaultAllDay?: boolean
  onClose: () => void
  onSave: (appointment: AppointmentDraft, date: Date) => void
  onDelete: (id: string) => void
}

const DEFAULT_DURATION = 30

const AppointmentFormSheet = ({
  appointment,
  staff,
  isOpen,
  currentDate,
  anchorDate,
  defaultStaffId,
  defaultAllDay,
  onClose,
  onSave,
  onDelete
}: AppointmentFormSheetProps) => {
  const [customer, setCustomer] = useState('')
  const [service, setService] = useState('')
  const [staffId, setStaffId] = useState(staff[0]?.id ?? '')
  const [date, setDate] = useState<Date>(currentDate)
  const [dateOpen, setDateOpen] = useState(false)
  const [startMinutes, setStartMinutes] = useState(StartHour * 60)
  const [durationMinutes, setDurationMinutes] = useState(DEFAULT_DURATION)
  const [allDay, setAllDay] = useState(false)
  const [status, setStatus] = useState<AppointmentStatus>('booked')
  const [note, setNote] = useState('')
  const [error, setError] = useState<string | null>(null)

  const timeOptions = useMemo(() => {
    const options: { value: string; label: string }[] = []

    for (let hour = StartHour; hour <= EndHour; hour++) {
      for (let minute = 0; minute < 60; minute += 15) {
        if (hour === EndHour && minute > 0) continue

        const totalMinutes = hour * 60 + minute

        options.push({ value: String(totalMinutes), label: format(new Date(2000, 0, 1, hour, minute), 'h:mm a') })
      }
    }

    return options
  }, [])

  const staffItems = useMemo(
    () => staff.map(member => ({ value: member.id, label: `${member.name} · ${member.role}` })),
    [staff]
  )

  const statusItems = useMemo(
    () => (Object.entries(STATUS_LABELS) as [AppointmentStatus, string][]).map(([value, label]) => ({ value, label })),
    []
  )

  useEffect(() => {
    if (!isOpen) return

    if (appointment) {
      setCustomer(appointment.customer)
      setService(appointment.service)
      setStaffId(appointment.staffId)
      setDate(addDays(anchorDate, appointment.dayOffset))
      setStartMinutes(appointment.startMinutes)
      setDurationMinutes(appointment.durationMinutes)
      setAllDay(appointment.allDay ?? false)
      setStatus(appointment.status)
      setNote(appointment.note ?? '')
    } else {
      setCustomer('')
      setService('')
      setStaffId(defaultStaffId ?? staff[0]?.id ?? '')
      setDate(currentDate)
      setStartMinutes(StartHour * 60)
      setDurationMinutes(DEFAULT_DURATION)
      setAllDay(defaultAllDay ?? false)
      setStatus('booked')
      setNote('')
    }

    setError(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appointment, isOpen])

  const handleSave = () => {
    if (!customer.trim()) {
      setError('Customer name is required')

      return
    }

    if (!staffId) {
      setError('Select a staff member')

      return
    }

    if (!allDay && durationMinutes <= 0) {
      setError('Duration must be greater than zero')

      return
    }

    onSave(
      {
        id: appointment?.id ?? '',
        staffId,
        customer: customer.trim(),
        avatar: appointment?.avatar ?? 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-74.png',
        service: service.trim() || 'General Appointment',
        status,
        startMinutes: allDay ? StartHour * 60 : startMinutes,
        durationMinutes: allDay ? (EndHour - StartHour) * 60 : durationMinutes,
        allDay,
        note: note.trim() || undefined
      },
      date
    )
  }

  return (
    <Sheet open={isOpen} onOpenChange={open => !open && onClose()}>
      <SheetContent className='flex flex-col gap-0 sm:max-w-100'>
        <SheetHeader>
          <SheetTitle>{appointment ? 'Edit Appointment' : 'New Booking'}</SheetTitle>
          <SheetDescription className='sr-only'>
            {appointment ? 'Edit the details of this appointment' : 'Create a new appointment'}
          </SheetDescription>
        </SheetHeader>

        <div className='min-h-0 flex-1 overflow-y-auto px-4'>
          {error && <div className='bg-destructive/15 text-destructive mb-4 rounded-md px-3 py-2 text-sm'>{error}</div>}

          <div className='grid gap-4'>
            <div className='*:not-first:mt-1.5'>
              <Label htmlFor='customer'>Customer</Label>
              <Input
                id='customer'
                value={customer}
                onChange={e => setCustomer(e.target.value)}
                placeholder='Customer name'
              />
            </div>

            <div className='*:not-first:mt-1.5'>
              <Label htmlFor='service'>Service</Label>
              <Input
                id='service'
                value={service}
                onChange={e => setService(e.target.value)}
                placeholder='e.g. Haircut'
              />
            </div>

            <div className='*:not-first:mt-1.5'>
              <Label htmlFor='staff'>Staff</Label>
              <Select items={staffItems} value={staffId} onValueChange={value => setStaffId(value ?? '')}>
                <SelectTrigger id='staff' className='w-full'>
                  <SelectValue placeholder='Select staff' />
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  {staff.map(member => (
                    <SelectItem key={member.id} value={member.id}>
                      {member.name} · {member.role}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className='*:not-first:mt-1.5'>
              <Label htmlFor='date'>Date</Label>
              <Popover open={dateOpen} onOpenChange={setDateOpen}>
                <PopoverTrigger
                  render={
                    <Button
                      id='date'
                      variant='outline'
                      className='bg-background hover:bg-background border-input w-full justify-between px-3 font-normal'
                    >
                      <span className='truncate'>{format(date, 'PPP')}</span>
                      <IconPlaceholder
                        lucide='CalendarDaysIcon'
                        tabler='IconCalendarWeek'
                        hugeicons='Calendar03Icon'
                        phosphor='CalendarDotsIcon'
                        remixicon='RiCalendar2Line'
                        className='text-muted-foreground/80 size-4 shrink-0'
                      />
                    </Button>
                  }
                />
                <PopoverContent className='w-auto p-0' align='start'>
                  <Calendar
                    mode='single'
                    selected={date}
                    defaultMonth={date}
                    onSelect={selected => {
                      if (selected) {
                        setDate(selected)
                        setDateOpen(false)
                      }
                    }}
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className='flex items-center gap-2'>
              <Checkbox id='all-day' checked={allDay} onCheckedChange={checked => setAllDay(checked === true)} />
              <Label htmlFor='all-day'>All day</Label>
            </div>

            {!allDay && (
              <div className='flex gap-4'>
                <div className='flex-1 *:not-first:mt-1.5'>
                  <Label htmlFor='start-time'>Start Time</Label>
                  <Select
                    items={timeOptions}
                    value={String(startMinutes)}
                    onValueChange={value => {
                      const parsed = Number(value)

                      if (Number.isFinite(parsed)) setStartMinutes(parsed)
                    }}
                  >
                    <SelectTrigger id='start-time' className='w-full'>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent alignItemWithTrigger={false} className='max-h-60'>
                      {timeOptions.map(option => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className='flex-1 *:not-first:mt-1.5'>
                  <Label htmlFor='duration'>Duration (min)</Label>
                  <Input
                    id='duration'
                    type='number'
                    min={15}
                    step={15}
                    value={durationMinutes}
                    onChange={e => {
                      const parsed = Number(e.target.value)

                      if (Number.isFinite(parsed)) setDurationMinutes(parsed)
                    }}
                  />
                </div>
              </div>
            )}

            <div className='*:not-first:mt-1.5'>
              <Label htmlFor='status'>Status</Label>
              <Select
                items={statusItems}
                value={status}
                onValueChange={value => setStatus((value as AppointmentStatus) ?? 'booked')}
              >
                <SelectTrigger id='status' className='w-full'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  {statusItems.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className='*:not-first:mt-1.5'>
              <Label htmlFor='note'>Note</Label>
              <Textarea
                id='note'
                value={note}
                onChange={e => setNote(e.target.value)}
                rows={3}
                placeholder='Note for the team'
              />
            </div>
          </div>
        </div>

        <SheetFooter className='flex-row sm:justify-between'>
          {appointment && (
            <Button
              variant='destructive'
              size='icon'
              onClick={() => onDelete(appointment.id)}
              aria-label='Delete appointment'
            >
              <IconPlaceholder
                lucide='Trash2Icon'
                tabler='IconTrash'
                hugeicons='Delete02Icon'
                phosphor='TrashIcon'
                remixicon='RiDeleteBinLine'
                className='size-4'
              />
            </Button>
          )}
          <div className='flex flex-1 justify-end gap-2'>
            <Button variant='outline' onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleSave}>Save</Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

export default AppointmentFormSheet
