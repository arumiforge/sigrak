'use client'

// React Imports
import { useMemo } from 'react'

// Third-party Imports
import type { DraggableAttributes, DraggableSyntheticListeners } from '@dnd-kit/core'
import { differenceInMinutes, format, getMinutes, isPast } from 'date-fns'

// Type Imports
import type { CalendarEvent } from '@/components/shadcn-studio/blocks/event-calendar-05/event-calendar-05'

// Util Imports
import { cn } from '@/lib/utils'
import {
  getBorderRadiusClasses,
  getEventAccentClasses,
  getEventColorClasses,
  getMonthViewBleedClasses,
  getMonthViewEventPaddingClasses
} from '@/components/shadcn-studio/blocks/event-calendar-05/event-calendar-05'

const formatEventTime = (date: Date) => format(date, getMinutes(date) === 0 ? 'ha' : 'h:mma').toLowerCase()

interface EventWrapperProps {
  event: CalendarEvent
  isFirstDay?: boolean
  isLastDay?: boolean
  isDragging?: boolean
  onClick?: (e: React.MouseEvent) => void
  className?: string
  children: React.ReactNode
  currentTime?: Date
  dndListeners?: DraggableSyntheticListeners
  dndAttributes?: DraggableAttributes
  onMouseDown?: (e: React.MouseEvent) => void
  onTouchStart?: (e: React.TouchEvent) => void
}

function EventWrapper({
  event,
  isFirstDay = true,
  isLastDay = true,
  isDragging,
  onClick,
  className,
  children,
  currentTime,
  dndListeners,
  dndAttributes,
  onMouseDown,
  onTouchStart
}: EventWrapperProps) {
  const displayEnd = currentTime
    ? new Date(currentTime.getTime() + (event.end.getTime() - event.start.getTime()))
    : event.end

  return (
    <button
      className={cn(
        'focus-visible:border-ring focus-visible:ring-ring/50 flex h-full w-full text-left font-medium transition outline-none select-none focus-visible:ring-[3px] data-dragging:cursor-grabbing data-dragging:shadow-lg data-past-event:line-through',
        getEventColorClasses(event.event),
        getBorderRadiusClasses(isFirstDay, isLastDay),
        className
      )}
      data-calendar-event
      data-dragging={isDragging || undefined}
      data-past-event={isPast(displayEnd) || undefined}
      onClick={onClick}
      onMouseDown={onMouseDown}
      onTouchStart={onTouchStart}
      {...dndListeners}
      {...dndAttributes}
    >
      {children}
    </button>
  )
}

interface EventItemProps {
  event: CalendarEvent
  view: 'month' | 'week' | 'day' | 'agenda'
  isDragging?: boolean
  onClick?: (e: React.MouseEvent) => void
  showTime?: boolean
  currentTime?: Date
  isFirstDay?: boolean
  isLastDay?: boolean
  spansLeft?: boolean
  spansRight?: boolean
  children?: React.ReactNode
  className?: string
  dndListeners?: DraggableSyntheticListeners
  dndAttributes?: DraggableAttributes
  onMouseDown?: (e: React.MouseEvent) => void
  onTouchStart?: (e: React.TouchEvent) => void
}

export function EventItem({
  event,
  view,
  isDragging,
  onClick,
  showTime,
  currentTime,
  isFirstDay = true,
  isLastDay = true,
  spansLeft = false,
  spansRight = false,
  children,
  className,
  dndListeners,
  dndAttributes,
  onMouseDown,
  onTouchStart
}: EventItemProps) {
  const displayStart = useMemo(() => currentTime || event.start, [currentTime, event.start])

  const displayEnd = useMemo(
    () => (currentTime ? new Date(currentTime.getTime() + (event.end.getTime() - event.start.getTime())) : event.end),
    [currentTime, event.start, event.end]
  )

  const durationMinutes = useMemo(() => differenceInMinutes(displayEnd, displayStart), [displayStart, displayEnd])

  const getEventTime = () => {
    if (event.allDay) return 'All day'
    if (durationMinutes < 45) return formatEventTime(displayStart)

    return `${formatEventTime(displayStart)} - ${formatEventTime(displayEnd)}`
  }

  if (view === 'month') {
    const monthContent =
      children ??
      (isFirstDay ? (
        <span className='truncate'>
          {!event.allDay && (
            <span className='truncate font-normal opacity-70 sm:text-[11px]'>{formatEventTime(displayStart)} </span>
          )}
          {event.title}
        </span>
      ) : null)

    return (
      <div className='relative mt-[var(--event-gap)] w-full'>
        <EventWrapper
          event={event}
          isFirstDay={isFirstDay}
          isLastDay={isLastDay}
          isDragging={isDragging}
          onClick={onClick}
          className={cn(
            'relative h-[var(--event-height)] w-full min-w-0 items-center overflow-hidden text-[10px] sm:text-xs',
            getMonthViewBleedClasses(spansRight),
            getMonthViewEventPaddingClasses(spansLeft, spansRight),
            className
          )}
          currentTime={currentTime}
          dndListeners={dndListeners}
          dndAttributes={dndAttributes}
          onMouseDown={onMouseDown}
          onTouchStart={onTouchStart}
        >
          {monthContent ? (
            <span className='relative z-10 block min-w-0 flex-1 truncate overflow-hidden'>{monthContent}</span>
          ) : (
            <span className='sr-only'>{event.title}</span>
          )}
        </EventWrapper>
      </div>
    )
  }

  if (view === 'week' || view === 'day') {
    return (
      <EventWrapper
        event={event}
        isFirstDay={isFirstDay}
        isLastDay={isLastDay}
        isDragging={isDragging}
        onClick={onClick}
        className={cn(
          'bg-card text-foreground border-border/70 justify-start gap-1 overflow-hidden rounded-md px-2.5 py-1.5 shadow-xs backdrop-blur-md',
          getEventAccentClasses(event.event),
          durationMinutes < 45 ? 'flex-row items-center gap-1.5' : 'flex-col',
          view === 'week' ? 'text-xs sm:text-[13px]' : 'text-sm',
          className
        )}
        currentTime={currentTime}
        dndListeners={dndListeners}
        dndAttributes={dndAttributes}
        onMouseDown={onMouseDown}
        onTouchStart={onTouchStart}
      >
        {durationMinutes < 45 ? (
          <div className='flex min-w-0 flex-1 items-center gap-1.5 truncate'>
            <span className='truncate font-medium'>{event.title}</span>
            {showTime && (
              <span className='text-muted-foreground shrink-0 font-normal'>{formatEventTime(displayStart)}</span>
            )}
          </div>
        ) : (
          <>
            <div className='truncate font-medium'>{event.title}</div>
            {showTime && <div className='text-muted-foreground truncate text-xs font-normal'>{getEventTime()}</div>}
          </>
        )}
      </EventWrapper>
    )
  }

  return (
    <button
      className={cn(
        'focus-visible:border-ring focus-visible:ring-ring/50 flex w-full flex-col gap-1 rounded p-2 text-left transition outline-none focus-visible:ring-[3px] data-past-event:line-through data-past-event:opacity-90',
        getEventColorClasses(event.event),
        className
      )}
      data-past-event={isPast(event.end) || undefined}
      onClick={onClick}
      onMouseDown={onMouseDown}
      onTouchStart={onTouchStart}
      {...dndListeners}
      {...dndAttributes}
    >
      <div className='text-sm font-medium'>{event.title}</div>
      <div className='text-xs opacity-70'>
        {event.allDay ? (
          <span>All day</span>
        ) : (
          <span className='uppercase'>
            {formatEventTime(displayStart)} - {formatEventTime(displayEnd)}
          </span>
        )}
        {event.location && (
          <>
            <span className='px-1 opacity-35'> · </span>
            <span>{event.location}</span>
          </>
        )}
      </div>
      {event.description && <div className='my-1 text-xs opacity-90'>{event.description}</div>}
    </button>
  )
}
