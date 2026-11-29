'use client'

// React Imports
import { useRef, useState } from 'react'

// Third-party Imports
import { useDraggable } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import { differenceInDays } from 'date-fns'

// Type Imports
import type { CalendarEvent } from '@/components/shadcn-studio/blocks/event-calendar-05/event-calendar-05'

// Component Imports
import { useCalendarDnd } from '@/components/shadcn-studio/blocks/event-calendar-05/content/calendar-dnd-context'
import { EventItem } from '@/components/shadcn-studio/blocks/event-calendar-05/content/event-item'
import { ResizeHandle } from '@/components/shadcn-studio/blocks/event-calendar-05/content/resize-handle'

interface DraggableEventProps {
  event: CalendarEvent
  view: 'month' | 'week' | 'day'
  showTime?: boolean
  onClick?: (e: React.MouseEvent) => void
  height?: number
  isMultiDay?: boolean
  multiDayWidth?: number
  isFirstDay?: boolean
  isLastDay?: boolean
  spansLeft?: boolean
  spansRight?: boolean
  resizable?: boolean
  onResizeStart?: (edge: 'top' | 'bottom') => void
  onResizeMove?: (deltaMinutes: number) => void
  onResizeEnd?: (edge: 'top' | 'bottom', deltaMinutes: number) => void
  'aria-hidden'?: boolean | 'true' | 'false'
}

export function DraggableEvent({
  event,
  view,
  showTime,
  onClick,
  height,
  isMultiDay,
  multiDayWidth,
  isFirstDay = true,
  isLastDay = true,
  spansLeft = false,
  spansRight = false,
  resizable = false,
  onResizeStart,
  onResizeMove,
  onResizeEnd,
  'aria-hidden': ariaHidden
}: DraggableEventProps) {
  const { activeId } = useCalendarDnd()
  const elementRef = useRef<HTMLDivElement>(null)

  const [dragHandlePosition, setDragHandlePosition] = useState<{ x: number; y: number } | null>(null)

  const isMultiDayEvent = isMultiDay || event.allDay || differenceInDays(event.end, event.start) >= 1

  const [measuredHeight, setMeasuredHeight] = useState<number | null>(null)

  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `${event.id}-${view}`,
    data: {
      event,
      view,
      height: height ?? measuredHeight,
      isMultiDay: isMultiDayEvent,
      multiDayWidth,
      dragHandlePosition,
      isFirstDay,
      isLastDay
    }
  })

  const updateMeasuredHeight = (element: HTMLDivElement) => {
    if (height == null) {
      const nextHeight = element.offsetHeight

      setMeasuredHeight(prev => (prev === nextHeight ? prev : nextHeight))
    }
  }

  const handleMouseDown = (e: React.MouseEvent) => {
    if (elementRef.current) {
      const rect = elementRef.current.getBoundingClientRect()

      updateMeasuredHeight(elementRef.current)

      setDragHandlePosition({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      })
    }
  }

  const handleTouchStart = (e: React.TouchEvent) => {
    if (elementRef.current) {
      const rect = elementRef.current.getBoundingClientRect()
      const touch = e.touches[0]

      updateMeasuredHeight(elementRef.current)

      if (touch) {
        setDragHandlePosition({
          x: touch.clientX - rect.left,
          y: touch.clientY - rect.top
        })
      }
    }
  }

  if (isDragging || activeId === `${event.id}-${view}`) {
    return <div ref={setNodeRef} className='opacity-0' style={{ height: height || 'auto' }} />
  }

  const style = {
    transform: transform ? CSS.Translate.toString(transform) : undefined,
    height: height || 'auto',
    width: isMultiDayEvent && multiDayWidth ? `${multiDayWidth}%` : undefined
  }

  return (
    <div
      ref={node => {
        setNodeRef(node)
        elementRef.current = node

        if (node) updateMeasuredHeight(node)
      }}
      style={style}
      className='group relative w-full touch-none'
    >
      <EventItem
        event={event}
        view={view}
        showTime={showTime}
        isFirstDay={isFirstDay}
        isLastDay={isLastDay}
        spansLeft={spansLeft}
        spansRight={spansRight}
        isDragging={isDragging}
        onClick={onClick}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        dndListeners={listeners}
        dndAttributes={attributes}
        aria-hidden={ariaHidden}
      />
      {resizable && !isDragging && (
        <>
          <ResizeHandle
            edge='top'
            onResizeStart={() => onResizeStart?.('top')}
            onResizeMove={deltaMinutes => onResizeMove?.(deltaMinutes)}
            onResizeEnd={deltaMinutes => onResizeEnd?.('top', deltaMinutes)}
          />
          <ResizeHandle
            edge='bottom'
            onResizeStart={() => onResizeStart?.('bottom')}
            onResizeMove={deltaMinutes => onResizeMove?.(deltaMinutes)}
            onResizeEnd={deltaMinutes => onResizeEnd?.('bottom', deltaMinutes)}
          />
        </>
      )}
    </div>
  )
}
