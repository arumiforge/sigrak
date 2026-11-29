'use client'

// Type Imports
import type { GanttOwner, GanttStep } from '@/components/shadcn-studio/blocks/gantt-chart-04/gantt-chart-04'
import type {
  StepLayout,
  WeekBand
} from '@/components/shadcn-studio/blocks/gantt-chart-04/content/gantt-timeline-engine'

// Component Imports
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { GanttStepBar } from '@/components/shadcn-studio/blocks/gantt-chart-04/content/gantt-step-bar'
import {
  getDayLabel,
  HEADER_HEIGHT,
  isTodayColumn,
  ROW_HEIGHT
} from '@/components/shadcn-studio/blocks/gantt-chart-04/content/gantt-timeline-engine'

// Util Imports
import { cn } from '@/lib/utils'

const isWeekend = (date: Date) => date.getDay() === 0 || date.getDay() === 6

export function GanttTimelineHeader({ weekBands, dayWidthPx }: { weekBands: WeekBand[]; dayWidthPx: number }) {
  return (
    <div className={cn('bg-card sticky top-0 z-20 flex flex-col border-b select-none', HEADER_HEIGHT)}>
      <div className='bg-card flex flex-1 border-b'>
        {weekBands.map(band => (
          <div
            key={band.key}
            className='bg-card flex shrink-0 items-center overflow-hidden border-r px-3'
            style={{ width: band.days.length * dayWidthPx }}
          >
            <span className='text-muted-foreground truncate text-xs font-semibold'>{band.label}</span>
          </div>
        ))}
      </div>
      <div className='bg-card flex flex-1'>
        {weekBands
          .flatMap(band => band.days)
          .map(date => {
            const today = isTodayColumn(date)
            const { weekday, day } = getDayLabel(date)

            return (
              <div
                key={date.toString()}
                className={cn(
                  'flex shrink-0 items-center justify-center gap-1 overflow-hidden border-r text-xs',
                  isWeekend(date) ? 'bg-muted/40' : 'bg-card'
                )}
                style={{ width: dayWidthPx }}
              >
                {dayWidthPx >= 64 && <span className='text-muted-foreground'>{weekday}</span>}
                {today ? (
                  <Badge className='tabular-nums'>{day}</Badge>
                ) : (
                  <span className='font-medium tabular-nums'>{day}</span>
                )}
              </div>
            )
          })}
      </div>
    </div>
  )
}

export function GanttTimelineBackdrop({ days, dayWidthPx }: { days: Date[]; dayWidthPx: number }) {
  return (
    <div aria-hidden className='absolute inset-0 flex'>
      {days.map(date => (
        <div
          key={date.toString()}
          className={cn(
            'relative h-full shrink-0 border-r',
            isWeekend(date) && 'bg-muted/30',
            isTodayColumn(date) && 'bg-primary/5'
          )}
          style={{ width: dayWidthPx }}
        >
          {isTodayColumn(date) && <span className='bg-primary/40 absolute inset-y-0 left-1/2 w-px' />}
        </div>
      ))}
    </div>
  )
}

// Props
type PhaseRowProps = {
  layout: StepLayout | null
  progress: number
  dayWidthPx: number
  onToggleCollapse?: () => void
}

export function GanttPhaseTimelineRow({ layout, progress, dayWidthPx, onToggleCollapse }: PhaseRowProps) {
  return (
    <div
      onClick={onToggleCollapse}
      className={cn(
        'bg-muted relative overflow-hidden border-b',
        onToggleCollapse && 'hover:bg-muted/50 cursor-pointer transition-colors',
        ROW_HEIGHT
      )}
    >
      {layout && (
        <>
          <Progress
            value={progress}
            className='bg-primary/20 **:data-[slot=progress-track]:bg-primary/20 absolute top-1/2 -translate-y-1/2'
            style={{
              left: layout.startIndex * dayWidthPx,
              width: (layout.endIndex - layout.startIndex + 1) * dayWidthPx
            }}
          />
          <span
            className='text-muted-foreground absolute top-1/2 -translate-y-1/2 text-xs font-medium tabular-nums'
            style={{ left: (layout.endIndex + 1) * dayWidthPx + 8 }}
          >
            {progress}%
          </span>
        </>
      )}
    </div>
  )
}

// Props
type StepRowProps = {
  step: GanttStep
  owner: GanttOwner | undefined
  layout: StepLayout
  dayCount: number
  dayWidthPx: number
  onHover: (stepId: string | null) => void
  onEdit: (step: GanttStep) => void
  onPreview: (stepId: string, layout: StepLayout | null) => void
  onCommit: (stepId: string, layout: StepLayout) => void
}

export function GanttStepTimelineRow({
  step,
  owner,
  layout,
  dayCount,
  dayWidthPx,
  onHover,
  onEdit,
  onPreview,
  onCommit
}: StepRowProps) {
  // Vars
  const visible = layout.endIndex >= 0 && layout.startIndex < dayCount

  return (
    <div className={cn('relative overflow-hidden border-b', ROW_HEIGHT)}>
      {visible && (
        <GanttStepBar
          step={step}
          owner={owner}
          layout={layout}
          dayWidthPx={dayWidthPx}
          onHover={onHover}
          onEdit={onEdit}
          onPreview={onPreview}
          onCommit={onCommit}
        />
      )}
    </div>
  )
}
