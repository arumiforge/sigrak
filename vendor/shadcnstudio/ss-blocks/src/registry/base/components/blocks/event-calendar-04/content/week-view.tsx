'use client'

// React Imports
import { Fragment, useId, useState, type ReactNode } from 'react'

// Third-party Imports
import {
  DndContext,
  DragOverlay,
  MouseSensor,
  PointerSensor,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent
} from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import { addDays, differenceInCalendarDays, format, isSameDay, startOfWeek } from 'date-fns'

// Type Imports
import type { Appointment } from '@/components/shadcn-studio/blocks/event-calendar-04/event-calendar-04'

// Util Imports
import { cn } from '@/lib/utils'
import {
  EndHour,
  formatMinutesLabel,
  getStatusClasses,
  HOURS,
  StartHour
} from '@/components/shadcn-studio/blocks/event-calendar-04/event-calendar-04'

interface WeekViewProps {
  currentDate: Date
  anchorDate: Date
  appointments: Appointment[]
  onSelect: (appointment: Appointment) => void
  onReschedule: (appointment: Appointment, dayOffset: number, startMinutes: number) => void
}

interface AppointmentBlockProps {
  appointment: Appointment
  onSelect: (appointment: Appointment) => void
}

const AppointmentBlock = ({ appointment, onSelect }: AppointmentBlockProps) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: appointment.id,
    data: { appointment }
  })

  if (isDragging) {
    return <div ref={setNodeRef} className={cn('h-10 rounded-lg opacity-60', getStatusClasses(appointment.status))} />
  }

  return (
    <button
      ref={setNodeRef}
      type='button'
      onClick={() => onSelect(appointment)}
      style={{ transform: transform ? CSS.Translate.toString(transform) : undefined }}
      className={cn(
        'w-full cursor-grab touch-none overflow-hidden rounded-lg px-2 py-1.5 text-left leading-tight transition-opacity hover:opacity-90 active:cursor-grabbing',
        getStatusClasses(appointment.status)
      )}
      {...listeners}
      {...attributes}
    >
      <span className='block truncate text-[11px] font-semibold'>{appointment.customer}</span>
      <span className='block truncate text-[10px] opacity-80'>
        {formatMinutesLabel(appointment.startMinutes)} · {appointment.service}
      </span>
    </button>
  )
}

interface HourCellProps {
  id: string
  className?: string
  children?: ReactNode
}

const HourCell = ({ id, className, children }: HourCellProps) => {
  const { setNodeRef, isOver } = useDroppable({ id })

  return (
    <div ref={setNodeRef} className={cn(className, isOver && 'bg-accent/50')}>
      {children}
    </div>
  )
}

const WeekView = ({ currentDate, anchorDate, appointments, onSelect, onReschedule }: WeekViewProps) => {
  const weekStart = startOfWeek(currentDate, { weekStartsOn: 0 })
  const today = new Date()
  const dndContextId = useId()
  const [activeAppointment, setActiveAppointment] = useState<Appointment | null>(null)

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 6 } }),
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  )

  const columns = Array.from({ length: 7 }, (_, index) => {
    const day = addDays(weekStart, index)
    const offset = differenceInCalendarDays(day, anchorDate)
    const dayAppointments = appointments.filter(item => item.dayOffset === offset)
    const byHour = new Map<number, Appointment[]>()

    dayAppointments
      .filter(item => !item.allDay)
      .forEach(item => {
        const hour = Math.min(Math.max(Math.floor(item.startMinutes / 60), StartHour), EndHour - 1)
        const bucket = byHour.get(hour) ?? []

        bucket.push(item)
        byHour.set(hour, bucket)
      })

    byHour.forEach(bucket => bucket.sort((a, b) => a.startMinutes - b.startMinutes))

    return {
      day,
      offset,
      isToday: isSameDay(day, today),
      allDay: dayAppointments.filter(item => item.allDay),
      byHour
    }
  })

  const handleDragStart = (event: DragStartEvent) => {
    const dragged = event.active.data.current?.appointment as Appointment | undefined

    if (dragged) setActiveAppointment(dragged)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const dragged = event.active.data.current?.appointment as Appointment | undefined

    setActiveAppointment(null)

    if (!dragged || !event.over) return

    const [offsetPart, hourPart] = String(event.over.id).split(':')
    const targetOffset = Number(offsetPart)
    const targetHour = Number(hourPart)

    if (!Number.isFinite(targetOffset) || !Number.isFinite(targetHour)) return

    onReschedule(dragged, targetOffset, targetHour * 60)
  }

  return (
    <div className='min-h-0 flex-1 overflow-auto'>
      <DndContext id={dndContextId} sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <div className='grid min-w-[1080px] grid-cols-[4rem_repeat(7,minmax(9rem,1fr))]'>
          <div className='bg-card sticky top-0 z-20 border-r border-b' />
          {columns.map(column => (
            <div
              key={column.offset}
              className={cn('bg-card sticky top-0 z-20 border-r border-b p-2 text-center last:border-r-0')}
            >
              <p className='text-muted-foreground text-[11px] font-medium uppercase'>{format(column.day, 'EEE')}</p>
              <p className={cn('text-sm font-semibold', column.isToday && 'text-primary')}>{format(column.day, 'd')}</p>
            </div>
          ))}

          <div className='text-muted-foreground flex items-start justify-end border-r border-b pe-2 pt-2 text-[10px]'>
            All day
          </div>
          {columns.map(column => (
            <div
              key={column.offset}
              className={cn(
                'flex min-h-10 flex-col gap-1 border-r border-b p-1 last:border-r-0',
                column.isToday && 'bg-primary/5'
              )}
            >
              {column.allDay.map(appointment => (
                <button
                  key={appointment.id}
                  type='button'
                  onClick={() => onSelect(appointment)}
                  className={cn(
                    'truncate rounded px-1.5 py-0.5 text-left text-[11px] font-medium',
                    getStatusClasses(appointment.status)
                  )}
                >
                  {appointment.customer} · {appointment.service}
                </button>
              ))}
            </div>
          ))}

          {HOURS.map(hour => (
            <Fragment key={hour}>
              <div className='text-muted-foreground border-r border-b p-1 text-right text-[10px]'>
                {format(new Date(2000, 0, 1, hour), 'h a')}
              </div>
              {columns.map(column => (
                <HourCell
                  key={`${column.offset}:${hour}`}
                  id={`${column.offset}:${hour}`}
                  className={cn(
                    'flex min-h-16 flex-col gap-1 border-r border-b p-1 last:border-r-0',
                    column.isToday && 'bg-primary/5'
                  )}
                >
                  {(column.byHour.get(hour) ?? []).map(appointment => (
                    <AppointmentBlock key={appointment.id} appointment={appointment} onSelect={onSelect} />
                  ))}
                </HourCell>
              ))}
            </Fragment>
          ))}
        </div>

        <DragOverlay dropAnimation={null}>
          {activeAppointment && (
            <div
              className={cn(
                'w-36 rounded-lg px-2 py-1.5 text-left leading-tight shadow-lg',
                getStatusClasses(activeAppointment.status)
              )}
            >
              <span className='block truncate text-[11px] font-semibold'>{activeAppointment.customer}</span>
              <span className='block truncate text-[10px] opacity-80'>
                {formatMinutesLabel(activeAppointment.startMinutes)} · {activeAppointment.service}
              </span>
            </div>
          )}
        </DragOverlay>
      </DndContext>
    </div>
  )
}

export default WeekView
