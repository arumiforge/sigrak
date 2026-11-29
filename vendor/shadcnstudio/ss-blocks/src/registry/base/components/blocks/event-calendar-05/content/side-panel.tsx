'use client'

// Third-party Imports
import { format, getMinutes } from 'date-fns'

// Type Imports
import type {
  CalendarEvent,
  CalendarUser,
  EventType
} from '@/components/shadcn-studio/blocks/event-calendar-05/event-calendar-05'

// Component Imports
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { ScrollArea } from '@/components/ui/scroll-area'
import { SecondaryCalendarDayButton } from '@/components/shadcn-studio/blocks/event-calendar-05/content/secondary-calendar-day-button'

// Data Imports
import {
  EVENT_TYPE_OPTIONS,
  normalizeEventType
} from '@/components/shadcn-studio/blocks/event-calendar-05/event-calendar-05'

// Util Imports
import { cn } from '@/lib/utils'

const formatEventTime = (date: Date) => format(date, getMinutes(date) === 0 ? 'ha' : 'h:mma').toLowerCase()

interface SidePanelProps {
  onNewEvent: () => void
  onShareAvailability: () => void
  secondarySelectedDate: Date | undefined
  secondaryMonth: Date
  onSelectSecondaryDate: (date: Date | undefined) => void
  onSecondaryMonthChange: (month: Date) => void
  eventsByDay: Map<string, EventType[]>
  upcomingEvents: CalendarEvent[]
  upcomingMonthLabel: string
  users: CalendarUser[]
  onSelectEvent: (event: CalendarEvent) => void
  timezoneLabel: string
  className?: string
}

export function SidePanel({
  onNewEvent,
  onShareAvailability,
  secondarySelectedDate,
  secondaryMonth,
  onSelectSecondaryDate,
  onSecondaryMonthChange,
  eventsByDay,
  upcomingEvents,
  upcomingMonthLabel,
  users,
  onSelectEvent,
  timezoneLabel,
  className
}: SidePanelProps) {
  return (
    <div className={cn('flex h-full flex-col', className)}>
      <div className='border-b'>
        <Calendar
          mode='single'
          className='bg-muted w-full p-2 [--cell-size:--spacing(8)]'
          classNames={{
            root: 'w-full',
            month: 'flex w-full flex-col gap-2',
            weekdays: 'flex w-full',
            weekday: 'flex-1 min-w-0 text-center text-[0.8rem] font-normal text-muted-foreground select-none',
            week: 'mt-1 flex w-full',
            day: 'group/day relative flex min-w-0 flex-1 basis-0 flex-col items-stretch p-0 text-center select-none',
            today: 'rounded-xl bg-primary/20'
          }}
          selected={secondarySelectedDate}
          onSelect={onSelectSecondaryDate}
          month={secondaryMonth}
          onMonthChange={onSecondaryMonthChange}
          components={{
            DayButton: props => <SecondaryCalendarDayButton {...props} eventsByDay={eventsByDay} />
          }}
        />
      </div>

      <div className='flex items-center justify-between px-4 pt-4 pb-0.5'>
        <span className='text-muted-foreground text-xs font-semibold tracking-wide uppercase'>Up Next</span>
        <Badge variant='secondary' className='rounded-full px-2'>
          {upcomingEvents.length}
        </Badge>
      </div>
      <p className='text-muted-foreground/70 px-4 pb-2 text-[11px]'>{upcomingMonthLabel}</p>

      <ScrollArea className='min-h-0 flex-1 px-4'>
        <div className='flex flex-col gap-2 pb-4'>
          {upcomingEvents.length === 0 ? (
            <div className='flex flex-col items-center justify-center gap-2 py-10 text-center'>
              <IconPlaceholder
                lucide='CalendarX2Icon'
                tabler='IconCalendarX'
                hugeicons='Calendar01Icon'
                phosphor='CalendarXIcon'
                remixicon='RiCalendarCloseLine'
                className='text-muted-foreground/50 size-6'
              />
              <p className='text-muted-foreground text-sm'>No upcoming events.</p>
            </div>
          ) : (
            upcomingEvents.map(event => {
              const typeOption = EVENT_TYPE_OPTIONS.find(option => option.value === normalizeEventType(event.event))
              const assignee = users.find(user => user.id === event.assigneeId)

              return (
                <button
                  key={event.id}
                  type='button'
                  onClick={() => onSelectEvent(event)}
                  className='bg-background hover:border-primary/40 hover:bg-accent/40 flex w-full items-stretch gap-3 rounded-lg border p-3 text-left transition'
                >
                  <span
                    className={cn('w-1 shrink-0 rounded-full', typeOption?.dotClass ?? 'bg-sky-400')}
                    aria-hidden='true'
                  />
                  <div className='min-w-0 flex-1 py-0.5'>
                    <p className='truncate text-sm font-medium'>{event.title}</p>
                    <p className='text-muted-foreground text-xs'>
                      {event.allDay ? 'All day' : `${formatEventTime(event.start)} - ${formatEventTime(event.end)}`}
                    </p>
                  </div>
                  {assignee && (
                    <Avatar size='sm' className='my-auto shrink-0'>
                      <AvatarImage src={assignee.avatar} alt={assignee.name} />
                      <AvatarFallback>{assignee.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                  )}
                </button>
              )
            })
          )}
        </div>
      </ScrollArea>

      <div className='flex flex-col gap-2 border-t p-4'>
        <Button className='w-full' onClick={onNewEvent}>
          <IconPlaceholder
            lucide='PlusIcon'
            tabler='IconPlus'
            hugeicons='PlusSignIcon'
            phosphor='PlusIcon'
            remixicon='RiAddLine'
            className='size-4'
          />
          <span>New Event</span>
        </Button>
        <Button variant='outline' className='w-full' onClick={onShareAvailability}>
          <IconPlaceholder
            lucide='Share2Icon'
            tabler='IconShare'
            hugeicons='Share08Icon'
            phosphor='ShareNetworkIcon'
            remixicon='RiShare2Line'
            className='size-4'
          />
          <span>Share Availability</span>
        </Button>
      </div>

      <div className='flex items-center gap-2 border-t p-4'>
        <IconPlaceholder
          lucide='GlobeIcon'
          tabler='IconWorld'
          hugeicons='Globe02Icon'
          phosphor='GlobeIcon'
          remixicon='RiGlobalLine'
          className='text-muted-foreground size-3.5 shrink-0'
        />
        <div className='min-w-0'>
          <p className='text-muted-foreground text-[10px] tracking-wide uppercase'>Your timezone</p>
          <p className='truncate text-xs font-medium'>{timezoneLabel}</p>
        </div>
      </div>
    </div>
  )
}
