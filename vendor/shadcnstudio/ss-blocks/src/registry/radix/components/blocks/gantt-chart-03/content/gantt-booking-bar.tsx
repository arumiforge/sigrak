'use client'

// React Imports
import { useState } from 'react'

// Third-party Imports
import { format } from 'date-fns'

// Type Imports
import type { GanttBooking, GanttResource } from '@/components/shadcn-studio/blocks/gantt-chart-03/gantt-chart-03'
import type { BarPosition } from '@/components/shadcn-studio/blocks/gantt-chart-03/content/gantt-timeline-engine'

// Component Imports
import { Avatar, AvatarFallback, AvatarGroup, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import {
  PRIORITY_CONFIG,
  STAGE_CONFIG,
  WORKSTREAM_CONFIG
} from '@/components/shadcn-studio/blocks/gantt-chart-03/content/gantt-configs'
import {
  clamp,
  MIN_BAR_WIDTH_PX
} from '@/components/shadcn-studio/blocks/gantt-chart-03/content/gantt-timeline-engine'

// Util Imports
import { cn } from '@/lib/utils'

type Props = {
  booking: GanttBooking
  position: BarPosition
  days: Date[]
  assignees: GanttResource[]
  top: number
  height: number
  onEdit: (booking: GanttBooking) => void
  onCommit: (bookingId: string, startDate: string, dueDate: string) => void
}

type DragKind = 'move' | 'resize-start' | 'resize-end'

export function GanttBookingBar({ booking, position, days, assignees, top, height, onEdit, onCommit }: Props) {
  const [preview, setPreview] = useState<{ left: string; width: string } | null>(null)
  const workstream = WORKSTREAM_CONFIG[booking.workstream]
  const priority = PRIORITY_CONFIG[booking.priority]
  const stage = STAGE_CONFIG[booking.stage]

  const handlePointerDown = (kind: DragKind) => (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return

    event.stopPropagation()

    const track = (event.currentTarget as HTMLElement).closest<HTMLElement>('[data-gantt-track]')

    if (!track) return

    const startClientX = event.clientX
    const initialStart = position.startIndex
    const initialEnd = position.endIndex
    const columnWidth = track.getBoundingClientRect().width / days.length

    let moved = false
    let latestStart = initialStart
    let latestEnd = initialEnd

    const handleMove = (moveEvent: PointerEvent) => {
      const deltaX = moveEvent.clientX - startClientX

      if (Math.abs(deltaX) > 3) moved = true

      const deltaColumns = Math.round(deltaX / columnWidth)

      if (kind === 'move') {
        const span = initialEnd - initialStart

        latestStart = clamp(initialStart + deltaColumns, 0, days.length - 1 - span)
        latestEnd = latestStart + span
      } else if (kind === 'resize-start') {
        latestStart = clamp(initialStart + deltaColumns, 0, initialEnd)
        latestEnd = initialEnd
      } else {
        latestEnd = clamp(initialEnd + deltaColumns, initialStart, days.length - 1)
        latestStart = initialStart
      }

      setPreview({
        left: `${(latestStart / days.length) * 100}%`,
        width: `${((latestEnd - latestStart + 1) / days.length) * 100}%`
      })
    }

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerup', handleUp)
      setPreview(null)

      if (!moved) {
        onEdit(booking)

        return
      }

      onCommit(booking.id, format(days[latestStart], 'yyyy-MM-dd'), format(days[latestEnd], 'yyyy-MM-dd'))
    }

    window.addEventListener('pointermove', handleMove)
    window.addEventListener('pointerup', handleUp)
  }

  const displayPosition = preview ?? position

  return (
    <div
      className='group @container/booking absolute touch-none'
      style={{ left: displayPosition.left, width: displayPosition.width, minWidth: MIN_BAR_WIDTH_PX, top, height }}
    >
      <div
        onPointerDown={handlePointerDown('resize-start')}
        className='absolute inset-y-0 left-0 z-20 w-1.5 cursor-ew-resize touch-none opacity-0 group-hover:opacity-100 hover:bg-black/10 dark:hover:bg-white/10'
      />

      <div
        onPointerDown={handlePointerDown('move')}
        title={`${booking.title} · ${booking.client} · ${workstream.label} · ${priority.label} · ${format(new Date(booking.startDate), 'MMM d')}`}
        className={cn(
          'bg-card relative flex h-full min-w-0 cursor-move touch-none flex-col justify-center gap-1 overflow-hidden rounded-md border border-l-3 px-2.5 py-1.5 transition-shadow hover:shadow-sm',
          workstream.borderClass
        )}
      >
        <div className='flex items-center gap-1'>
          {stage.icon}
          <span className='min-w-0 flex-1 truncate text-xs font-semibold'>{booking.title}</span>
          {assignees.length > 0 && (
            <AvatarGroup className='shrink-0'>
              {assignees.slice(0, 2).map(resource => (
                <Avatar key={resource.id} size='sm'>
                  <AvatarImage src={`${resource.avatar}?width=32&format=auto`} alt={resource.name} loading='lazy' />
                  <AvatarFallback className='text-[9px]'>{resource.initials}</AvatarFallback>
                </Avatar>
              ))}
            </AvatarGroup>
          )}
        </div>

        <div className='flex min-w-0 items-center gap-1.5 overflow-hidden'>
          <span className='text-muted-foreground min-w-0 flex-1 truncate text-[11px]'>
            {booking.client}
            <span className='hidden @min-[280px]/booking:inline'>
              {' '}
              · {format(new Date(booking.startDate), 'MMM d')}
            </span>
          </span>
          <Badge
            variant='outline'
            className='hidden shrink-0 px-1.5 py-0 text-[10px] font-normal @min-[220px]/booking:inline-flex'
          >
            {workstream.label}
          </Badge>
          <Badge className={cn('shrink-0 px-1.5 py-0 text-[10px] font-normal', priority.badgeClass)}>
            {priority.label}
          </Badge>
        </div>
      </div>

      <div
        onPointerDown={handlePointerDown('resize-end')}
        className='absolute inset-y-0 right-0 z-20 w-1.5 cursor-ew-resize touch-none opacity-0 group-hover:opacity-100 hover:bg-black/10 dark:hover:bg-white/10'
      />
    </div>
  )
}
