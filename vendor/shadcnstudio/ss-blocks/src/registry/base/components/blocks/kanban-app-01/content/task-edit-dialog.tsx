'use client'

import { useState } from 'react'

import { format } from 'date-fns'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor
} from '@/components/ui/combobox'
import {
  Dialog,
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

import type {
  KanbanAssignee,
  KanbanPriority,
  KanbanTask
} from '@/components/shadcn-studio/blocks/kanban-app-01/kanban-app-01'

const PRIORITY_ITEMS: { value: KanbanPriority; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' }
]

function getInitials(name: string) {
  return name
    .split(' ')
    .map(part => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

interface TaskEditDialogProps {
  task: KanbanTask | null
  open: boolean
  onOpenChange: (open: boolean) => void
  teamMembers: KanbanAssignee[]
}

function TaskEditDialogContent({
  task,
  onOpenChange,
  teamMembers
}: {
  task: KanbanTask
  onOpenChange: (open: boolean) => void
  teamMembers: KanbanAssignee[]
}) {
  const [title, setTitle] = useState(task.title)
  const [description, setDescription] = useState(task.description ?? '')
  const [priority, setPriority] = useState<KanbanPriority>(task.priority)
  const [date, setDate] = useState<Date | undefined>(task.dueDate ? new Date(task.dueDate) : undefined)
  const [datePopoverOpen, setDatePopoverOpen] = useState(false)
  const [selectedAssignees, setSelectedAssignees] = useState<string[]>(task.assignees?.map(a => a.name) ?? [])
  const assigneeAnchor = useComboboxAnchor()

  return (
    <DialogContent className='sm:max-w-md'>
      <DialogHeader>
        <DialogTitle>Edit card</DialogTitle>
        <DialogDescription>Update the card details below.</DialogDescription>
      </DialogHeader>

      <div className='grid gap-4 py-2'>
        <div className='grid gap-2'>
          <Label htmlFor='task-title'>Title</Label>
          <Input id='task-title' value={title} onChange={e => setTitle(e.target.value)} placeholder='Card title' />
        </div>

        <div className='grid gap-2'>
          <Label htmlFor='task-description'>Description</Label>
          <Textarea
            id='task-description'
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder='Add a description...'
            rows={3}
          />
        </div>

        <div className='grid grid-cols-2 gap-4'>
          <div className='grid gap-2'>
            <Label htmlFor='task-priority'>Priority</Label>
            <Select
              items={PRIORITY_ITEMS}
              value={priority}
              onValueChange={value => setPriority(value as KanbanPriority)}
            >
              <SelectTrigger id='task-priority' className='w-full'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                <SelectGroup>
                  {PRIORITY_ITEMS.map(item => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className='grid gap-2'>
            <Label htmlFor='task-due-date'>Due date</Label>
            <Popover open={datePopoverOpen} onOpenChange={setDatePopoverOpen}>
              <PopoverTrigger
                render={<Button id='task-due-date' variant='outline' className='justify-start font-normal' />}
              >
                <IconPlaceholder
                  lucide='CalendarIcon'
                  tabler='IconCalendar'
                  hugeicons='Calendar04Icon'
                  phosphor='CalendarBlankIcon'
                  remixicon='RiCalendarLine'
                  className='size-4'
                />
                {date ? format(date, 'MMM d') : <span className='text-muted-foreground'>Pick a date</span>}
              </PopoverTrigger>
              <PopoverContent className='w-auto p-0' align='start'>
                <Calendar
                  mode='single'
                  selected={date}
                  onSelect={selectedDate => {
                    setDate(selectedDate)
                    setDatePopoverOpen(false)
                  }}
                />
              </PopoverContent>
            </Popover>
          </div>
        </div>

        <div className='grid gap-2'>
          <Label htmlFor='task-assignees'>Assignees</Label>
          <Combobox
            multiple
            id='task-assignees'
            items={teamMembers.map(member => member.name)}
            value={selectedAssignees}
            onValueChange={(values: string[]) => setSelectedAssignees(values)}
          >
            <ComboboxChips ref={assigneeAnchor}>
              <ComboboxValue>
                {(values: string[]) => (
                  <>
                    {values.map(name => (
                      <ComboboxChip key={name}>{name}</ComboboxChip>
                    ))}
                    <ComboboxChipsInput placeholder={values.length === 0 ? 'Search team members...' : ''} />
                  </>
                )}
              </ComboboxValue>
            </ComboboxChips>
            {/* This Dialog stays modal (default overlay/focus-trap kept) — the base-ui Combobox
                popup portals to document.body outside Radix's dismissable-layer branches, so
                it would otherwise inherit the modal's `body { pointer-events: none }` lockout
                and swallow every click. Re-enabling it here is scoped to just this popup. */}
            <ComboboxContent anchor={assigneeAnchor} className='pointer-events-auto'>
              <ComboboxEmpty>No team members found.</ComboboxEmpty>
              <ComboboxList>
                {(name: string) => {
                  const member = teamMembers.find(candidate => candidate.name === name)

                  return (
                    <ComboboxItem key={name} value={name}>
                      <span className='flex items-center gap-2'>
                        <Avatar className='size-5'>
                          {member?.avatar && <AvatarImage src={member.avatar} alt={name} />}
                          <AvatarFallback className='text-[10px]'>{getInitials(name)}</AvatarFallback>
                        </Avatar>
                        {name}
                      </span>
                    </ComboboxItem>
                  )
                }}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        </div>
      </div>

      <DialogFooter>
        <Button variant='outline' onClick={() => onOpenChange(false)}>
          Cancel
        </Button>
        <Button onClick={() => onOpenChange(false)} disabled={!title.trim()}>
          Save changes
        </Button>
      </DialogFooter>
    </DialogContent>
  )
}

export function TaskEditDialog({ task, open, onOpenChange, teamMembers }: TaskEditDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {task && (
        <TaskEditDialogContent key={task.id} task={task} onOpenChange={onOpenChange} teamMembers={teamMembers} />
      )}
    </Dialog>
  )
}
