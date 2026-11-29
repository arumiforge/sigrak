'use client'

// Type Imports
import type { GanttTask, GanttUser } from '@/components/shadcn-studio/blocks/gantt-chart-02/gantt-chart-02'
import type {
  BarPosition,
  TimeUnit
} from '@/components/shadcn-studio/blocks/gantt-chart-02/content/gantt-timeline-engine'

// Component Imports
import { GanttTaskBar } from '@/components/shadcn-studio/blocks/gantt-chart-02/content/gantt-task-bar'
import {
  TIMELINE_ROW_HEIGHT,
  getUnitLabel,
  getWidth,
  isTodayColumn
} from '@/components/shadcn-studio/blocks/gantt-chart-02/content/gantt-timeline-engine'

// Util Imports
import { cn } from '@/lib/utils'

export const TIMELINE_HEADER_HEIGHT = 'h-9'

export function GanttTimelineHeader({ units, unit }: { units: Date[]; unit: TimeUnit }) {
  return (
    <div className={cn('border-input bg-sidebar sticky top-0 z-30 flex border-b', TIMELINE_HEADER_HEIGHT)}>
      {units.map(date => (
        <div
          key={date.toString()}
          className={cn(
            'border-input flex flex-1 items-center justify-center border-x',
            getWidth(unit),
            isTodayColumn(unit, date) && 'bg-primary/10'
          )}
        >
          <div className='text-xs font-semibold'>{getUnitLabel(date, unit)}</div>
        </div>
      ))}
    </div>
  )
}

type RowProps = {
  task: GanttTask
  units: Date[]
  unit: TimeUnit
  position?: BarPosition
  hasChildren?: boolean
  users: GanttUser[]
  onEditDetails: (task: GanttTask) => void
  onUpdate: (taskId: string, patch: Partial<GanttTask>) => void
  onDelete: (taskId: string) => void
  onCommit: (taskId: string, startDate: string, dueDate: string) => void
}

export function GanttTimelineRow({
  task,
  units,
  unit,
  position,
  hasChildren,
  users,
  onEditDetails,
  onUpdate,
  onDelete,
  onCommit
}: RowProps) {
  return (
    <div
      data-gantt-track
      className={cn('border-input relative flex border-b', TIMELINE_ROW_HEIGHT, hasChildren && 'bg-muted/40')}
    >
      {units.map(date => (
        <div
          key={date.toString()}
          className={cn(
            'border-input flex-1 border-r',
            getWidth(unit),
            isTodayColumn(unit, date) ? 'bg-primary/5' : 'hover:bg-accent/40'
          )}
        />
      ))}

      {position && (
        <GanttTaskBar
          task={task}
          position={position}
          units={units}
          unit={unit}
          users={users}
          onEditDetails={onEditDetails}
          onUpdate={onUpdate}
          onDelete={onDelete}
          onCommit={onCommit}
        />
      )}
    </div>
  )
}
