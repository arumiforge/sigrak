'use client'

// React Imports
import { useEffect, useState } from 'react'

// Third-party Imports
import { format, isBefore } from 'date-fns'

// Type Imports
import type { GanttBooking, GanttResource } from '@/components/shadcn-studio/blocks/gantt-chart-03/gantt-chart-03'
import type {
  GanttPriority,
  GanttStage,
  GanttWorkstream
} from '@/components/shadcn-studio/blocks/gantt-chart-03/content/gantt-configs'

// Component Imports
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import {
  PRIORITY_OPTIONS,
  STAGE_OPTIONS,
  WORKSTREAM_OPTIONS
} from '@/components/shadcn-studio/blocks/gantt-chart-03/content/gantt-configs'
import { Textarea } from '@/components/ui/textarea'

type Props = {
  booking: GanttBooking | null
  open: boolean
  resources: GanttResource[]
  defaultResourceId?: string
  onClose: () => void
  onSave: (booking: GanttBooking) => void
  onDelete: (bookingId: string) => void
}

const emptyDraft = (resourceId: string) => ({
  resourceId,
  title: '',
  client: '',
  workstream: 'discovery' as GanttWorkstream,
  priority: 'medium' as GanttPriority,
  stage: 'tentative' as GanttStage,
  load: 20,
  startDate: format(new Date(), 'yyyy-MM-dd'),
  dueDate: format(new Date(), 'yyyy-MM-dd'),
  note: ''
})

export function GanttBookingSheet({ booking, open, resources, defaultResourceId, onClose, onSave, onDelete }: Props) {
  const [draft, setDraft] = useState(emptyDraft(defaultResourceId ?? resources[0]?.id ?? ''))
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return

    setError(null)

    if (booking) {
      setDraft({
        resourceId: booking.resourceId,
        title: booking.title,
        client: booking.client,
        workstream: booking.workstream,
        priority: booking.priority,
        stage: booking.stage,
        load: booking.load,
        startDate: booking.startDate,
        dueDate: booking.dueDate,
        note: booking.note ?? ''
      })
    } else {
      setDraft(emptyDraft(defaultResourceId ?? resources[0]?.id ?? ''))
    }
  }, [booking, open, defaultResourceId, resources])

  const handleSave = () => {
    if (isBefore(new Date(draft.dueDate), new Date(draft.startDate))) {
      setError('Last day cannot be before the start date')

      return
    }

    onSave({
      id: booking?.id ?? '',
      resourceId: draft.resourceId,
      title: draft.title.trim() || 'Untitled booking',
      client: draft.client.trim(),
      workstream: draft.workstream,
      priority: draft.priority,
      stage: draft.stage,
      load: Math.max(0, Math.min(100, draft.load)),
      startDate: draft.startDate,
      dueDate: draft.dueDate,
      note: draft.note.trim() || undefined
    })
  }

  const selectedResource = resources.find(resource => resource.id === draft.resourceId)

  return (
    <Sheet open={open} onOpenChange={isOpen => !isOpen && onClose()}>
      <SheetContent className='flex w-full flex-col gap-0 overflow-y-auto sm:max-w-100'>
        <SheetHeader>
          <SheetTitle>{booking ? 'Edit Booking' : 'New Booking'}</SheetTitle>
          <SheetDescription>
            {booking ? "Update this booking's details." : 'Reserve a slot on the board.'}
          </SheetDescription>
        </SheetHeader>

        <div className='flex flex-1 flex-col gap-4 px-4'>
          {error && <div className='bg-destructive/15 text-destructive rounded-md px-3 py-2 text-sm'>{error}</div>}

          <div className='*:not-first:mt-1.5'>
            <Label htmlFor='booking-title'>Title</Label>
            <Input
              id='booking-title'
              value={draft.title}
              onChange={e => setDraft(current => ({ ...current, title: e.target.value }))}
            />
          </div>

          <div className='*:not-first:mt-1.5'>
            <Label htmlFor='booking-client'>Client</Label>
            <Input
              id='booking-client'
              value={draft.client}
              onChange={e => setDraft(current => ({ ...current, client: e.target.value }))}
            />
          </div>

          <div className='*:not-first:mt-1.5'>
            <Label htmlFor='booking-assignee'>Assignee</Label>
            <Select
              value={draft.resourceId}
              onValueChange={value => setDraft(current => ({ ...current, resourceId: value as string }))}
            >
              <SelectTrigger id='booking-assignee' className='w-full'>
                <SelectValue placeholder='Select assignee'>
                  {selectedResource && (
                    <span className='flex items-center gap-2'>
                      <Avatar size='sm'>
                        <AvatarImage
                          src={`${selectedResource.avatar}?width=32&format=auto`}
                          alt={selectedResource.name}
                          loading='lazy'
                        />
                        <AvatarFallback className='text-[9px]'>{selectedResource.initials}</AvatarFallback>
                      </Avatar>
                      {selectedResource.name}
                    </span>
                  )}
                </SelectValue>
              </SelectTrigger>
              <SelectContent className='p-1'>
                {resources.map(resource => (
                  <SelectItem key={resource.id} value={resource.id}>
                    <span className='flex items-center gap-2'>
                      <Avatar size='sm'>
                        <AvatarImage
                          src={`${resource.avatar}?width=32&format=auto`}
                          alt={resource.name}
                          loading='lazy'
                        />
                        <AvatarFallback className='text-[9px]'>{resource.initials}</AvatarFallback>
                      </Avatar>
                      {resource.name}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className='grid grid-cols-2 gap-3'>
            <div className='*:not-first:mt-1.5'>
              <Label htmlFor='booking-start'>Start</Label>
              <Input
                id='booking-start'
                type='date'
                value={draft.startDate}
                onChange={e => setDraft(current => ({ ...current, startDate: e.target.value }))}
              />
            </div>
            <div className='*:not-first:mt-1.5'>
              <Label htmlFor='booking-due'>Last Day</Label>
              <Input
                id='booking-due'
                type='date'
                value={draft.dueDate}
                onChange={e => setDraft(current => ({ ...current, dueDate: e.target.value }))}
              />
            </div>
          </div>

          <div className='grid grid-cols-2 gap-3'>
            <div className='*:not-first:mt-1.5'>
              <Label htmlFor='booking-workstream'>Workstream</Label>
              <Select
                value={draft.workstream}
                onValueChange={value => setDraft(current => ({ ...current, workstream: value as GanttWorkstream }))}
              >
                <SelectTrigger id='booking-workstream' className='w-full'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className='p-1'>
                  {WORKSTREAM_OPTIONS.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className='*:not-first:mt-1.5'>
              <Label htmlFor='booking-load'>Load</Label>
              <Input
                id='booking-load'
                type='number'
                min={0}
                max={100}
                value={draft.load}
                onChange={e => setDraft(current => ({ ...current, load: Number(e.target.value) }))}
              />
            </div>
          </div>

          <div className='grid grid-cols-2 gap-3'>
            <div className='*:not-first:mt-1.5'>
              <Label htmlFor='booking-priority'>Priority</Label>
              <Select
                value={draft.priority}
                onValueChange={value => setDraft(current => ({ ...current, priority: value as GanttPriority }))}
              >
                <SelectTrigger id='booking-priority' className='w-full'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className='p-1'>
                  {PRIORITY_OPTIONS.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className='*:not-first:mt-1.5'>
              <Label htmlFor='booking-stage'>Stage</Label>
              <Select
                value={draft.stage}
                onValueChange={value => setDraft(current => ({ ...current, stage: value as GanttStage }))}
              >
                <SelectTrigger id='booking-stage' className='w-full'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className='p-1'>
                  {STAGE_OPTIONS.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className='*:not-first:mt-1.5'>
            <Label htmlFor='booking-note'>Note</Label>
            <Textarea
              id='booking-note'
              placeholder='What this booking covers.'
              value={draft.note}
              onChange={e => setDraft(current => ({ ...current, note: e.target.value }))}
            />
          </div>
        </div>

        <SheetFooter className='flex-row justify-end gap-2'>
          {booking && (
            <Button
              variant='ghost'
              className='text-destructive hover:text-destructive mr-auto'
              onClick={() => onDelete(booking.id)}
            >
              Delete
            </Button>
          )}
          <Button variant='outline' onClick={onClose}>
            Discard
          </Button>
          <Button onClick={handleSave}>Book</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
