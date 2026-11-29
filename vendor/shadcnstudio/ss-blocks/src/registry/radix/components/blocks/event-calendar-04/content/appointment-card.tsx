'use client'

// React Imports
import { useState } from 'react'

// Third-party Imports
import { useDraggable } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'

// Type Imports
import type {
  Appointment,
  AppointmentLayout
} from '@/components/shadcn-studio/blocks/event-calendar-04/event-calendar-04'

// Component Imports
import { Badge } from '@/components/ui/badge'
import ResizeHandle from '@/components/shadcn-studio/blocks/event-calendar-04/content/resize-handle'

// Util Imports
import { cn } from '@/lib/utils'
import {
  formatMinutesLabel,
  getResizedRange,
  getSlotStyle,
  getStatusBadgeClasses,
  getStatusClasses,
  STATUS_LABELS
} from '@/components/shadcn-studio/blocks/event-calendar-04/event-calendar-04'

interface AppointmentCardProps {
  appointment: Appointment
  onClick: () => void
  layout?: AppointmentLayout
  onResize: (appointment: Appointment, edge: 'top' | 'bottom', deltaMinutes: number) => void
}

const AppointmentCard = ({ appointment, onClick, layout, onResize }: AppointmentCardProps) => {
  const [resizePreview, setResizePreview] = useState<{ edge: 'top' | 'bottom'; deltaMinutes: number } | null>(null)

  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: appointment.id,
    data: { appointment }
  })

  const displayed = resizePreview
    ? getResizedRange(appointment, resizePreview.edge, resizePreview.deltaMinutes)
    : appointment

  const slotStyle = getSlotStyle(displayed.startMinutes, displayed.durationMinutes)

  const columnStyle = layout
    ? { left: `calc(${layout.left * 100}% + 2px)`, width: `calc(${layout.width * 100}% - 4px)` }
    : undefined

  if (isDragging) {
    return (
      <div
        ref={setNodeRef}
        style={{ ...slotStyle, ...columnStyle }}
        className={cn(
          'absolute z-10 rounded-lg opacity-60',
          !layout && 'inset-x-0.5',
          getStatusClasses(appointment.status)
        )}
      />
    )
  }

  return (
    <button
      ref={setNodeRef}
      type='button'
      onClick={onClick}
      style={{ ...slotStyle, ...columnStyle, transform: transform ? CSS.Translate.toString(transform) : undefined }}
      className={cn(
        'group absolute flex flex-col overflow-hidden rounded-lg px-2.5 py-1.5 text-left leading-tight transition-opacity hover:opacity-90',
        !layout && 'inset-x-0.5',
        resizePreview ? 'z-30' : 'z-10',
        'cursor-grab touch-none active:cursor-grabbing',
        getStatusClasses(appointment.status)
      )}
      {...listeners}
      {...attributes}
    >
      {(['top', 'bottom'] as const).map(edge => (
        <ResizeHandle
          key={edge}
          edge={edge}
          onResizeStart={() => setResizePreview({ edge, deltaMinutes: 0 })}
          onResizeMove={deltaMinutes => setResizePreview({ edge, deltaMinutes })}
          onResizeEnd={deltaMinutes => {
            setResizePreview(null)
            onResize(appointment, edge, deltaMinutes)
          }}
        />
      ))}
      <div className='flex items-center justify-between gap-1'>
        <span className='truncate text-xs font-semibold'>{appointment.customer}</span>
        <Badge
          variant='outline'
          className={cn(
            'shrink-0 border-transparent px-1.5 py-0 text-[10px] leading-tight',
            getStatusBadgeClasses(appointment.status)
          )}
        >
          {STATUS_LABELS[appointment.status]}
        </Badge>
      </div>
      <span className='mt-0.5 truncate text-[11px] opacity-80'>
        {formatMinutesLabel(displayed.startMinutes)} · {appointment.service}
      </span>
    </button>
  )
}

export default AppointmentCard
