'use client'

// React Imports
import { useState } from 'react'

// Third-party Imports
import {
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek
} from 'date-fns'

// Type Imports
import type { CalendarEvent } from '@/components/shadcn-studio/blocks/event-calendar-02/event-calendar-02'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'

// Util Imports
import { cn } from '@/lib/utils'
import {
  EVENT_TYPE_OPTIONS,
  getAllEventsForDay,
  normalizeEventType,
  sortEvents
} from '@/components/shadcn-studio/blocks/event-calendar-02/event-calendar-02'

interface YearViewProps {
  currentDate: Date
  events: CalendarEvent[]
  onEventSelect: (event: CalendarEvent) => void
  onEventCreate?: (date: Date) => void
}

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
const MAX_DOTS = 2

function getEventSolidColorClass(type?: CalendarEvent['event']): string {
  switch (normalizeEventType(type)) {
    case 'family':
      return 'bg-amber-500 text-white'
    case 'business':
      return 'bg-violet-600 text-white'
    case 'personal':
      return 'bg-rose-500 text-white'
    case 'holiday':
      return 'bg-emerald-500 text-white'
    case 'etc':
    default:
      return 'bg-sky-500 text-white'
  }
}

interface MiniMonthProps {
  monthDate: Date
  events: CalendarEvent[]
  onDayClick: (day: Date, dayEvents: CalendarEvent[]) => void
}

function MiniMonth({ monthDate, events, onDayClick }: MiniMonthProps) {
  const monthStart = startOfMonth(monthDate)
  const monthEnd = endOfMonth(monthDate)
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 0 })
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 0 })
  const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd })

  return (
    <div className='bg-card rounded-lg border p-3'>
      <h3 className='mb-2 text-center text-sm font-semibold'>{format(monthDate, 'MMMM')}</h3>
      <div className='grid grid-cols-7'>
        {WEEKDAYS.map(d => (
          <div key={d} className='text-muted-foreground/70 py-1 text-center text-[10px] font-normal'>
            {d}
          </div>
        ))}
        {days.map(day => {
          const isCurrentMonth = isSameMonth(day, monthDate)
          const dayEvents = isCurrentMonth ? getAllEventsForDay(events, day) : []
          const dots = dayEvents.slice(0, MAX_DOTS)
          const remaining = dayEvents.length - MAX_DOTS

          return (
            <div key={day.toISOString()} className={cn('flex flex-col items-center', !isCurrentMonth && 'opacity-25')}>
              <button
                className={cn(
                  'flex size-9 flex-col items-center justify-center gap-0.5 rounded-lg text-[11px] transition select-none',
                  isToday(day) && 'bg-primary text-primary-foreground font-semibold',
                  !isToday(day) && isCurrentMonth && 'hover:bg-primary/10 dark:hover:bg-primary/20 cursor-pointer',
                  !isCurrentMonth && 'cursor-default'
                )}
                onClick={() => {
                  if (isCurrentMonth) {
                    onDayClick(day, sortEvents(getAllEventsForDay(events, day)))
                  }
                }}
                disabled={!isCurrentMonth}
                tabIndex={isCurrentMonth ? 0 : -1}
              >
                <span>{format(day, 'd')}</span>
                <div className='flex min-h-2 items-center gap-px'>
                  {isCurrentMonth &&
                    dots.map((event, i) => {
                      const dotClass = EVENT_TYPE_OPTIONS.find(
                        o => o.value === normalizeEventType(event.event)
                      )?.dotClass

                      return <span key={i} className={cn('size-1 shrink-0 rounded-full', dotClass ?? 'bg-sky-400')} />
                    })}
                  {isCurrentMonth && remaining > 0 && (
                    <span className='text-[8px] leading-none font-medium'>+{remaining}</span>
                  )}
                </div>
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}

const YearView = ({ currentDate, events, onEventSelect, onEventCreate }: YearViewProps) => {
  const [selectedDay, setSelectedDay] = useState<{ day: Date; events: CalendarEvent[] } | null>(null)

  const year = currentDate.getFullYear()
  const months = Array.from({ length: 12 }, (_, i) => new Date(year, i, 1))

  const handleDayClick = (day: Date, dayEvents: CalendarEvent[]) => {
    setSelectedDay({ day, events: dayEvents })
  }

  const handleEventClick = (event: CalendarEvent) => {
    setSelectedDay(null)
    onEventSelect(event)
  }

  const handleCreateEvent = () => {
    if (!selectedDay) return
    setSelectedDay(null)
    onEventCreate?.(selectedDay.day)
  }

  return (
    <>
      <ScrollArea className='min-h-0 flex-1'>
        <div className='grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
          {months.map((monthDate, i) => (
            <MiniMonth key={i} monthDate={monthDate} events={events} onDayClick={handleDayClick} />
          ))}
        </div>
      </ScrollArea>

      <Dialog open={!!selectedDay} onOpenChange={open => !open && setSelectedDay(null)}>
        <DialogContent
          showCloseButton={false}
          className='mx-auto flex max-h-[80svh] max-w-85 flex-col gap-3 overflow-hidden p-4 sm:max-w-sm'
        >
          <div className='flex shrink-0 items-start justify-between gap-2'>
            <div className='flex items-center gap-2'>
              <span className='mt-0.5 size-2 shrink-0 rounded-full bg-rose-500' />
              <DialogTitle className='text-sm leading-snug font-semibold'>
                Events on {selectedDay && format(selectedDay.day, 'EEEE, MMMM d, yyyy')}
              </DialogTitle>
            </div>
            <Button
              variant='ghost'
              size='icon-sm'
              className='shrink-0'
              onClick={() => setSelectedDay(null)}
              aria-label='Close'
            >
              <IconPlaceholder
                lucide='XIcon'
                tabler='IconX'
                hugeicons='Cancel01Icon'
                phosphor='XIcon'
                remixicon='RiCloseLine'
                className='size-4'
              />
            </Button>
          </div>

          {selectedDay?.events.length === 0 && (
            <p className='text-muted-foreground py-2 text-center text-sm'>No event planned</p>
          )}

          {!!selectedDay?.events.length && (
            <div className='min-h-0 flex-1 overflow-y-auto overscroll-contain'>
              <div className='flex flex-col gap-1.5 pr-1'>
                {selectedDay.events.map(event => (
                  <button
                    key={event.id}
                    className={cn(
                      'flex items-center justify-between rounded px-3 py-2 text-sm font-medium transition hover:opacity-90 active:opacity-80',
                      getEventSolidColorClass(event.event)
                    )}
                    onClick={() => handleEventClick(event)}
                  >
                    <span className='truncate'>{event.title}</span>
                    <span className='ml-4 shrink-0 text-xs opacity-90'>
                      {event.allDay ? 'All day' : format(event.start, 'h:mm a')}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <Button variant='outline' className='w-full shrink-0 gap-1.5' onClick={handleCreateEvent}>
            <IconPlaceholder
              lucide='PlusIcon'
              tabler='IconPlus'
              hugeicons='PlusSignIcon'
              phosphor='PlusIcon'
              remixicon='RiAddLine'
              className='size-3.75'
            />
            Create new event
          </Button>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default YearView
