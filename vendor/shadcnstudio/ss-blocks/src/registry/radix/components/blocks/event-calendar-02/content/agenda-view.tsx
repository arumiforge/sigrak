'use client'

// React Imports
import { useMemo } from 'react'

// Third-party Imports
import { addDays, format, isToday } from 'date-fns'

// Type Imports
import type { CalendarEvent } from '@/components/shadcn-studio/blocks/event-calendar-02/event-calendar-02'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { ScrollArea } from '@/components/ui/scroll-area'
import { EventItem } from '@/components/shadcn-studio/blocks/event-calendar-02/content/event-item'

// Util Imports
import {
  AgendaDaysToShow,
  getAgendaEventsForDay
} from '@/components/shadcn-studio/blocks/event-calendar-02/event-calendar-02'

interface AgendaViewProps {
  currentDate: Date
  events: CalendarEvent[]
  onEventSelect: (event: CalendarEvent) => void
}

const AgendaView = ({ currentDate, events, onEventSelect }: AgendaViewProps) => {
  const days = useMemo(
    () => Array.from({ length: AgendaDaysToShow }, (_, i) => addDays(new Date(currentDate), i)),
    [currentDate]
  )

  const handleEventClick = (event: CalendarEvent, e: React.MouseEvent) => {
    e.stopPropagation()
    onEventSelect(event)
  }

  const hasEvents = days.some(day => getAgendaEventsForDay(events, day).length > 0)

  return (
    <ScrollArea className='min-h-0 flex-1'>
      <div className='border-border/70 border-t px-4'>
        {!hasEvents ? (
          <div className='flex min-h-[70svh] flex-col items-center justify-center py-16 text-center'>
            <IconPlaceholder
              lucide='CalendarX2Icon'
              tabler='IconCalendarX'
              hugeicons='Calendar01Icon'
              phosphor='CalendarXIcon'
              remixicon='RiCalendarCloseLine'
              className='text-muted-foreground/50 mb-2 size-8'
            />
            <h3 className='text-lg font-medium'>No events found</h3>
            <p className='text-muted-foreground'>There are no events scheduled for this time period.</p>
          </div>
        ) : (
          days.map(day => {
            const dayEvents = getAgendaEventsForDay(events, day)

            if (dayEvents.length === 0) return null

            return (
              <div key={day.toString()} className='border-border/70 relative my-12 border-t'>
                <span
                  className='bg-background absolute -top-3 left-0 flex h-6 items-center pe-4 text-[10px] uppercase data-today:font-medium sm:pe-4 sm:text-xs'
                  data-today={isToday(day) || undefined}
                >
                  {format(day, 'd MMM, EEEE')}
                </span>
                <div className='mt-6 space-y-2'>
                  {dayEvents.map(event => (
                    <EventItem key={event.id} event={event} view='agenda' onClick={e => handleEventClick(event, e)} />
                  ))}
                </div>
              </div>
            )
          })
        )}
      </div>
    </ScrollArea>
  )
}

export default AgendaView
