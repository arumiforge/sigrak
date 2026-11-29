'use client'

// Type Imports
import type { GanttBooking, GanttResource } from '@/components/shadcn-studio/blocks/gantt-chart-03/gantt-chart-03'

// Component Imports
import { GanttBookingBar } from '@/components/shadcn-studio/blocks/gantt-chart-03/content/gantt-booking-bar'
import {
  GROUP_ROW_HEIGHT,
  TIMELINE_HEADER_HEIGHT,
  getBarPosition,
  getDayLabel,
  getLaneTop,
  isTodayColumn,
  LANE_HEIGHT_PX,
  type WeekBand
} from '@/components/shadcn-studio/blocks/gantt-chart-03/content/gantt-timeline-engine'

// Util Imports
import { cn } from '@/lib/utils'

export function GanttTimelineHeader({ weekBands, dayWidthPx }: { weekBands: WeekBand[]; dayWidthPx: number }) {
  return (
    <div className={cn('border-input bg-sidebar sticky top-0 z-30 flex flex-col border-b', TIMELINE_HEADER_HEIGHT)}>
      <div className='flex flex-1 border-b'>
        {weekBands.map(band => (
          <div
            key={band.key}
            className='border-input flex flex-1 items-center justify-center overflow-hidden border-x px-2'
            style={{ minWidth: band.days.length * dayWidthPx, maxWidth: band.days.length * dayWidthPx }}
          >
            <span className='text-muted-foreground truncate text-[11px] font-semibold'>{band.label}</span>
          </div>
        ))}
      </div>
      <div className='flex flex-1'>
        {weekBands
          .flatMap(band => band.days)
          .map(date => (
            <div
              key={date.toString()}
              className={cn(
                'border-input flex flex-1 items-center justify-center overflow-hidden border-x text-xs font-medium',
                isTodayColumn(date) && 'bg-primary/10'
              )}
              style={{ minWidth: dayWidthPx, maxWidth: dayWidthPx }}
            >
              {dayWidthPx >= 56 && <span className='text-muted-foreground'>{getDayLabel(date).weekday}</span>}
              <span className={dayWidthPx >= 56 ? 'ml-1' : ''}>{getDayLabel(date).day}</span>
            </div>
          ))}
      </div>
    </div>
  )
}

export function GanttSquadProgressRow({ load, capacity }: { load: number; capacity: number }) {
  const percent = capacity > 0 ? Math.round((load / capacity) * 100) : 0

  return (
    <div className={cn('bg-card flex items-center gap-3 border-b px-4', GROUP_ROW_HEIGHT)}>
      <div className='bg-muted h-1.5 flex-1 overflow-hidden rounded-full'>
        <div className='h-full rounded-full bg-emerald-500' style={{ width: `${Math.min(percent, 100)}%` }} />
      </div>
      <span className='text-muted-foreground shrink-0 text-xs font-medium'>{percent}%</span>
    </div>
  )
}

type ResourceTimelineRowProps = {
  resource: GanttResource
  days: Date[]
  dayWidthPx: number
  heightPx: number
  bookings: GanttBooking[]
  laneOf: Map<string, number>
  assigneesFor: (booking: GanttBooking) => GanttResource[]
  onEdit: (booking: GanttBooking) => void
  onCommit: (bookingId: string, startDate: string, dueDate: string) => void
}

export function GanttResourceTimelineRow({
  resource,
  days,
  dayWidthPx,
  heightPx,
  bookings,
  laneOf,
  assigneesFor,
  onEdit,
  onCommit
}: ResourceTimelineRowProps) {
  const resourceBookings = bookings.filter(booking => booking.resourceId === resource.id)

  return (
    <div data-gantt-track className='border-input relative flex border-b' style={{ height: heightPx }}>
      {days.map(date => (
        <div
          key={date.toString()}
          className={cn('border-input flex-1 border-r', isTodayColumn(date) && 'bg-primary/5')}
          style={{ minWidth: dayWidthPx, maxWidth: dayWidthPx }}
        />
      ))}

      {resourceBookings.map(booking => {
        const position = getBarPosition(booking.startDate, booking.dueDate, days)

        if (!position) return null

        const lane = laneOf.get(booking.id) ?? 0

        return (
          <GanttBookingBar
            key={booking.id}
            booking={booking}
            position={position}
            days={days}
            assignees={assigneesFor(booking)}
            top={getLaneTop(lane)}
            height={LANE_HEIGHT_PX}
            onEdit={onEdit}
            onCommit={onCommit}
          />
        )
      })}
    </div>
  )
}
