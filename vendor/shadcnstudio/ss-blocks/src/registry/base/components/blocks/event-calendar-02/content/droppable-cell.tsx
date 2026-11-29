'use client'

// Third-party Imports
import { useDroppable } from '@dnd-kit/core'

// Component Imports
import { useCalendarDnd } from '@/components/shadcn-studio/blocks/event-calendar-02/content/calendar-dnd-context'

// Util Imports
import { cn } from '@/lib/utils'

interface DroppableCellProps {
  id: string
  date: Date
  time?: number
  children?: React.ReactNode
  className?: string
  onClick?: (event: React.MouseEvent<HTMLDivElement>) => void
}

export function DroppableCell({ id, date, time, children, className, onClick }: DroppableCellProps) {
  const { activeEvent } = useCalendarDnd()

  const { setNodeRef, isOver } = useDroppable({
    id,
    data: { date, time }
  })

  const formattedTime =
    time !== undefined
      ? `${Math.floor(time)}:${Math.round((time - Math.floor(time)) * 60)
          .toString()
          .padStart(2, '0')}`
      : undefined

  return (
    <div
      ref={setNodeRef}
      onClick={onClick}
      className={cn('data-dragging:bg-accent flex h-full flex-col overflow-hidden px-0.5 py-1 sm:px-1', className)}
      title={formattedTime}
      data-dragging={isOver && activeEvent ? true : undefined}
    >
      {children}
    </div>
  )
}
