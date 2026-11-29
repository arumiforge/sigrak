'use client'

// React Imports
import { useEffect, useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'

// Type Imports
import type {
  Agent,
  Requester,
  Ticket,
  TicketChannel,
  TicketPriority,
  TicketType
} from '@/components/shadcn-studio/blocks/inbox-app-02/inbox-app-02'

// Util Imports
import {
  formatTicketDate,
  ticketChannelOptions,
  ticketPriorityOptions,
  ticketTypeOptions
} from '@/components/shadcn-studio/blocks/inbox-app-02/inbox-app-02'
import { cn } from '@/lib/utils'

const UNASSIGNED = 'unassigned'

type TicketForm = {
  subject: string
  description: string
  requesterName: string
  requesterEmail: string
  type: TicketType
  priority: TicketPriority
  channel: TicketChannel
  assigneeId: string
  dueAt: string | null
}

const EMPTY: TicketForm = {
  subject: '',
  description: '',
  requesterName: '',
  requesterEmail: '',
  type: 'question',
  priority: 'medium',
  channel: 'email',
  assigneeId: UNASSIGNED,
  dueAt: null
}

const formFromTicket = (ticket: Ticket | null | undefined, requester: Requester | undefined): TicketForm =>
  ticket
    ? {
        subject: ticket.subject,
        description: ticket.description,
        requesterName: requester?.name ?? '',
        requesterEmail: requester?.email ?? '',
        type: ticket.type,
        priority: ticket.priority,
        channel: ticket.channel,
        assigneeId: ticket.assigneeId ?? UNASSIGNED,
        dueAt: ticket.dueAt
      }
    : EMPTY

const DueDateField = ({ dueAt, onChange }: { dueAt: string | null; onChange: (dueAt: string | null) => void }) => {
  const [open, setOpen] = useState(false)

  const selected = dueAt ? new Date(dueAt) : undefined

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            variant='outline'
            className={cn('w-full justify-between px-3 font-normal', !dueAt && 'text-muted-foreground')}
          />
        }
      >
        <span className='truncate'>{dueAt ? formatTicketDate(dueAt) : 'Pick a date'}</span>
        <IconPlaceholder
          lucide='CalendarDaysIcon'
          tabler='IconCalendarWeek'
          hugeicons='Calendar03Icon'
          phosphor='CalendarDotsIcon'
          remixicon='RiCalendar2Line'
          className='text-muted-foreground/80 size-4 shrink-0'
        />
      </PopoverTrigger>
      <PopoverContent className='w-auto p-0' align='start'>
        <Calendar
          mode='single'
          selected={selected}
          defaultMonth={selected}
          onSelect={date => {
            onChange(date ? date.toISOString() : null)
            setOpen(false)
          }}
        />
        {dueAt && (
          <div className='border-t p-2'>
            <Button
              variant='ghost'
              size='sm'
              className='w-full'
              onClick={() => {
                onChange(null)
                setOpen(false)
              }}
            >
              Clear date
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}

type TicketDialogProps = {
  mode: 'create' | 'edit' | null
  ticket?: Ticket | null
  requester?: Requester
  agents: Agent[]
  onOpenChange: (open: boolean) => void
}

const TicketDialog = ({ mode, ticket, requester, agents, onOpenChange }: TicketDialogProps) => {
  const [form, setForm] = useState<TicketForm>(EMPTY)

  useEffect(() => {
    if (mode) setForm(formFromTicket(ticket, requester))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode])

  const isEdit = mode === 'edit'
  const canSubmit = form.subject.trim().length > 0 && form.requesterEmail.trim().length > 0

  const assigneeItems = [
    { label: 'Unassigned', value: UNASSIGNED },
    ...agents.map(a => ({ label: a.name, value: a.id }))
  ]

  return (
    <Dialog open={mode !== null} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-lg'>
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit ticket' : 'New ticket'}</DialogTitle>
          <DialogDescription>
            {isEdit ? 'Update the ticket details.' : 'Create a new support ticket.'}
          </DialogDescription>
        </DialogHeader>

        <div className='space-y-4'>
          <div className='space-y-2'>
            <Label htmlFor='t-subject'>Subject</Label>
            <Input
              id='t-subject'
              placeholder='Short summary of the issue'
              value={form.subject}
              onChange={event => setForm(prev => ({ ...prev, subject: event.target.value }))}
            />
          </div>

          <div className='space-y-2'>
            <Label htmlFor='t-description'>Description</Label>
            <Textarea
              id='t-description'
              placeholder='Describe the request…'
              className='max-h-28 min-h-24 resize-none'
              value={form.description}
              onChange={event => setForm(prev => ({ ...prev, description: event.target.value }))}
            />
          </div>

          <div className='grid grid-cols-2 gap-3'>
            <div className='space-y-2'>
              <Label htmlFor='t-name'>Requester</Label>
              <Input
                id='t-name'
                placeholder='Jane Cooper'
                value={form.requesterName}
                onChange={event => setForm(prev => ({ ...prev, requesterName: event.target.value }))}
              />
            </div>
            <div className='space-y-2'>
              <Label htmlFor='t-email'>Email</Label>
              <Input
                id='t-email'
                type='email'
                placeholder='jane@example.com'
                value={form.requesterEmail}
                onChange={event => setForm(prev => ({ ...prev, requesterEmail: event.target.value }))}
              />
            </div>
          </div>

          <div className='grid grid-cols-2 gap-3'>
            <div className='flex flex-col gap-2'>
              <Label>Type</Label>
              <Select
                items={ticketTypeOptions}
                value={form.type}
                onValueChange={(value: string | null) =>
                  value && setForm(prev => ({ ...prev, type: value as TicketType }))
                }
              >
                <SelectTrigger className='w-full'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {ticketTypeOptions.map(item => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
            <div className='flex flex-col gap-2'>
              <Label>Priority</Label>
              <Select
                items={ticketPriorityOptions}
                value={form.priority}
                onValueChange={(value: string | null) =>
                  value && setForm(prev => ({ ...prev, priority: value as TicketPriority }))
                }
              >
                <SelectTrigger className='w-full'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {ticketPriorityOptions.map(item => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className='grid grid-cols-2 gap-3'>
            <div className='flex flex-col gap-2'>
              <Label>Channel</Label>
              <Select
                items={ticketChannelOptions}
                value={form.channel}
                onValueChange={(value: string | null) =>
                  value && setForm(prev => ({ ...prev, channel: value as TicketChannel }))
                }
              >
                <SelectTrigger className='w-full'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {ticketChannelOptions.map(item => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
            <div className='flex flex-col gap-2'>
              <Label>Assignee</Label>
              <Select
                items={assigneeItems}
                value={form.assigneeId}
                onValueChange={(value: string | null) => value && setForm(prev => ({ ...prev, assigneeId: value }))}
              >
                <SelectTrigger className='w-full'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {assigneeItems.map(item => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className='space-y-2'>
            <Label>Due date</Label>
            <DueDateField dueAt={form.dueAt} onChange={dueAt => setForm(prev => ({ ...prev, dueAt }))} />
          </div>
        </div>

        <DialogFooter>
          <DialogClose render={<Button variant='outline' />}>Cancel</DialogClose>
          <Button onClick={() => onOpenChange(false)} disabled={!canSubmit}>
            {isEdit ? 'Save changes' : 'Create ticket'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default TicketDialog
