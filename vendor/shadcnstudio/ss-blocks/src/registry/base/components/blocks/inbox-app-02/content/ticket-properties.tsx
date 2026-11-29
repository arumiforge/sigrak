'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

// Type Imports
import type {
  Agent,
  Requester,
  Ticket,
  TicketPriority,
  TicketStatus,
  TicketType
} from '@/components/shadcn-studio/blocks/inbox-app-02/inbox-app-02'

// Util Imports
import {
  isOverdue,
  formatTicketDate,
  ticketChannelLabel,
  ticketPriorityOptions,
  ticketStatusOptions,
  ticketTypeOptions
} from '@/components/shadcn-studio/blocks/inbox-app-02/inbox-app-02'
import { cn } from '@/lib/utils'

const UNASSIGNED = 'unassigned'

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className='flex items-center justify-between gap-2'>
    <span className='text-muted-foreground text-xs'>{label}</span>
    <div className='w-40'>{children}</div>
  </div>
)

const Attr = ({ label, value, className }: { label: string; value: string; className?: string }) => (
  <div className='flex items-center justify-between gap-2 px-1'>
    <span className='text-muted-foreground text-xs'>{label}</span>
    <span className={cn('max-w-[60%] truncate text-xs font-medium', className)} suppressHydrationWarning>
      {value}
    </span>
  </div>
)

const TagEditor = ({
  tags,
  knownTags,
  onAdd,
  onRemove
}: {
  tags: string[]
  knownTags: string[]
  onAdd: (tag: string) => void
  onRemove: (tag: string) => void
}) => {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')

  const available = knownTags.filter(tag => !tags.includes(tag))
  const trimmed = query.trim()
  const canCreate = trimmed.length > 0 && !knownTags.some(tag => tag.toLowerCase() === trimmed.toLowerCase())

  const add = (tag: string) => {
    onAdd(tag)
    setQuery('')
    setOpen(false)
  }

  return (
    <div className='flex flex-wrap items-center gap-1'>
      {tags.map(tag => (
        <Badge key={tag} variant='outline' className='h-6 gap-0.5 pr-0.5 text-xs'>
          {tag}
          <Button
            variant='ghost'
            size='icon-sm'
            className='rounded-full'
            aria-label={`Remove ${tag}`}
            onClick={() => onRemove(tag)}
          >
            <IconPlaceholder
              lucide='XIcon'
              tabler='IconX'
              hugeicons='Cancel01Icon'
              phosphor='XIcon'
              remixicon='RiCloseLine'
              className='size-3'
            />
          </Button>
        </Badge>
      ))}

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button
              variant='outline'
              size='sm'
              className='h-6 gap-1 rounded-full border-dashed px-2 text-xs font-normal'
            >
              <IconPlaceholder
                lucide='PlusIcon'
                tabler='IconPlus'
                hugeicons='PlusSignIcon'
                phosphor='PlusIcon'
                remixicon='RiAddLine'
                className='size-3'
              />
              Add
            </Button>
          }
        />
        <PopoverContent align='start' className='w-56 p-0'>
          <Command>
            <CommandInput placeholder='Search or create…' value={query} onValueChange={setQuery} />
            <CommandList>
              {available.length === 0 && !canCreate && <CommandEmpty>No tags found.</CommandEmpty>}
              {available.length > 0 && (
                <CommandGroup heading='Tags'>
                  {available.map(tag => (
                    <CommandItem key={tag} value={tag} onSelect={() => add(tag)}>
                      {tag}
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
              {canCreate && (
                <CommandGroup>
                  <CommandItem value={trimmed} onSelect={() => add(trimmed)}>
                    <IconPlaceholder
                      lucide='PlusIcon'
                      tabler='IconPlus'
                      hugeicons='PlusSignIcon'
                      phosphor='PlusIcon'
                      remixicon='RiAddLine'
                      className='size-3.5'
                    />
                    Create &ldquo;{trimmed}&rdquo;
                  </CommandItem>
                </CommandGroup>
              )}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  )
}

const DueDatePicker = ({
  dueAt,
  overdue,
  onChange
}: {
  dueAt: string | null
  overdue: boolean
  onChange: (dueAt: string | null) => void
}) => {
  const [open, setOpen] = useState(false)

  const selected = dueAt ? new Date(dueAt) : undefined

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            variant='outline'
            size='sm'
            className={cn(
              'h-8 w-full justify-between px-2 font-normal',
              !dueAt && 'text-muted-foreground',
              overdue && 'border-red-500/60 text-red-600 dark:text-red-500'
            )}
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

type TicketPropertiesProps = {
  ticket: Ticket
  requester?: Requester
  agents: Agent[]
  knownTags: string[]
  onStatusChange: (status: TicketStatus) => void
  onPriorityChange: (priority: TicketPriority) => void
  onTypeChange: (type: TicketType) => void
  onAssigneeChange: (id: string | null) => void
  onDueAtChange: (dueAt: string | null) => void
  onAddTag: (tag: string) => void
  onRemoveTag: (tag: string) => void
}

const TicketProperties = ({
  ticket,
  requester,
  agents,
  knownTags,
  onStatusChange,
  onPriorityChange,
  onTypeChange,
  onAssigneeChange,
  onDueAtChange,
  onAddTag,
  onRemoveTag
}: TicketPropertiesProps) => {
  const assigneeItems = [
    { label: 'Unassigned', value: UNASSIGNED },
    ...agents.map(a => ({ label: a.name, value: a.id }))
  ]

  const overdue = isOverdue(ticket.dueAt, ticket.status)

  return (
    <aside className='bg-sidebar flex h-full min-h-0 w-full flex-col'>
      <div className='flex h-14 shrink-0 items-center gap-2.5 border-b px-4'>
        <Avatar size='sm'>
          {requester?.avatar && <AvatarImage src={requester.avatar} alt={requester.name} />}
          <AvatarFallback delay={requester?.avatar ? 300 : undefined} className='text-xs'>
            {requester?.initials ?? '?'}
          </AvatarFallback>
        </Avatar>
        <div className='min-w-0'>
          <p className='truncate text-sm font-medium'>{requester?.name ?? 'Unknown'}</p>
          <p className='text-muted-foreground truncate text-xs'>{requester?.email}</p>
        </div>
      </div>

      <div className='min-h-0 flex-1 overflow-auto p-4'>
        <div className='space-y-4'>
          <p className='text-sm font-semibold'>Properties</p>

          <div className='space-y-3'>
            <Row label='Status'>
              <Select
                items={ticketStatusOptions}
                value={ticket.status}
                onValueChange={(value: string | null) => value && onStatusChange(value as TicketStatus)}
              >
                <SelectTrigger className='w-full'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  <SelectGroup>
                    {ticketStatusOptions.map(item => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Row>
            <Row label='Priority'>
              <Select
                items={ticketPriorityOptions}
                value={ticket.priority}
                onValueChange={(value: string | null) => value && onPriorityChange(value as TicketPriority)}
              >
                <SelectTrigger className='w-full'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  <SelectGroup>
                    {ticketPriorityOptions.map(item => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Row>
            <Row label='Type'>
              <Select
                items={ticketTypeOptions}
                value={ticket.type}
                onValueChange={(value: string | null) => value && onTypeChange(value as TicketType)}
              >
                <SelectTrigger className='w-full'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  <SelectGroup>
                    {ticketTypeOptions.map(item => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Row>
            <Row label='Assignee'>
              <Select
                items={assigneeItems}
                value={ticket.assigneeId ?? UNASSIGNED}
                onValueChange={(value: string | null) => onAssigneeChange(value && value !== UNASSIGNED ? value : null)}
              >
                <SelectTrigger className='w-full'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  <SelectGroup>
                    {assigneeItems.map(item => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Row>
            <Row label='Due'>
              <DueDatePicker dueAt={ticket.dueAt} overdue={overdue} onChange={onDueAtChange} />
            </Row>
          </div>

          <Separator />

          <div className='space-y-2'>
            <Attr label='Channel' value={ticketChannelLabel[ticket.channel]} />
            <Attr label='Created' value={formatTicketDate(ticket.createdAt)} />
            <Attr label='Updated' value={formatTicketDate(ticket.updatedAt)} />
            {overdue && <Attr label='SLA' value='Overdue' className='text-red-600 dark:text-red-500' />}
          </div>

          <Separator />

          <div className='space-y-2'>
            <p className='text-muted-foreground px-1 text-xs font-medium'>Tags</p>
            <div className='px-1'>
              <TagEditor tags={ticket.tags} knownTags={knownTags} onAdd={onAddTag} onRemove={onRemoveTag} />
            </div>
          </div>
        </div>
      </div>
    </aside>
  )
}

export default TicketProperties
