'use client'

// Type Imports
import type { GanttOwner, GanttStep } from '@/components/shadcn-studio/blocks/gantt-chart-04/gantt-chart-04'
import type { StepLayout } from '@/components/shadcn-studio/blocks/gantt-chart-04/content/gantt-timeline-engine'

// Component Imports
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import {
  GanttFlagIcon,
  GanttStatusIcon,
  STATUS_CONFIG
} from '@/components/shadcn-studio/blocks/gantt-chart-04/content/gantt-configs'
import {
  BAR_HEIGHT_PX,
  getStepBounds,
  MILESTONE_SIZE_PX,
  ROW_HEIGHT_PX
} from '@/components/shadcn-studio/blocks/gantt-chart-04/content/gantt-timeline-engine'

// Util Imports
import { cn } from '@/lib/utils'

type DragKind = 'move' | 'resize-start' | 'resize-end'

// Props
type Props = {
  step: GanttStep
  owner: GanttOwner | undefined
  layout: StepLayout
  dayWidthPx: number
  onHover: (stepId: string | null) => void
  onEdit: (step: GanttStep) => void
  onPreview: (stepId: string, layout: StepLayout | null) => void
  onCommit: (stepId: string, layout: StepLayout) => void
}

export function GanttStepBar({ step, owner, layout, dayWidthPx, onHover, onEdit, onPreview, onCommit }: Props) {
  // Vars
  const status = STATUS_CONFIG[step.status]
  const isMilestone = step.kind === 'milestone'
  const bounds = getStepBounds(step.kind, layout, dayWidthPx)
  const width = bounds.right - bounds.left
  const height = isMilestone ? MILESTONE_SIZE_PX : BAR_HEIGHT_PX

  const handlePointerDown = (kind: DragKind) => (event: React.PointerEvent<HTMLElement>) => {
    if (event.button !== 0) return

    event.stopPropagation()

    const startClientX = event.clientX
    const initial = { ...layout }
    let moved = false
    let latest = { ...layout }

    const handleMove = (moveEvent: PointerEvent) => {
      const deltaX = moveEvent.clientX - startClientX

      if (Math.abs(deltaX) > 3) moved = true

      const deltaColumns = Math.round(deltaX / dayWidthPx)

      if (kind === 'move') {
        latest = { startIndex: initial.startIndex + deltaColumns, endIndex: initial.endIndex + deltaColumns }
      } else if (kind === 'resize-start') {
        latest = {
          startIndex: Math.min(initial.startIndex + deltaColumns, initial.endIndex),
          endIndex: initial.endIndex
        }
      } else {
        latest = {
          startIndex: initial.startIndex,
          endIndex: Math.max(initial.endIndex + deltaColumns, initial.startIndex)
        }
      }

      onPreview(step.id, latest)
    }

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerup', handleUp)
      onPreview(step.id, null)

      if (!moved) {
        onEdit(step)

        return
      }

      onCommit(step.id, latest)
    }

    window.addEventListener('pointermove', handleMove)
    window.addEventListener('pointerup', handleUp)
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onEdit(step)
    }
  }

  const label = `${step.name} · ${status.label}${isMilestone ? '' : ` · ${step.progress}%`}`

  if (isMilestone) {
    return (
      <div
        role='button'
        tabIndex={0}
        title={label}
        aria-label={label}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown('move')}
        onPointerEnter={() => onHover(step.id)}
        onPointerLeave={() => onHover(null)}
        className='group absolute z-1 cursor-grab touch-none outline-none select-none hover:z-10 focus-visible:z-10 active:z-10 active:cursor-grabbing'
        style={{ left: bounds.left, width, top: (ROW_HEIGHT_PX - height) / 2, height }}
      >
        <span
          className={cn(
            'bg-card group-focus-visible:ring-ring/50 relative flex size-full items-center justify-center overflow-hidden rounded-full border shadow-xs group-focus-visible:ring-[3px]',
            status.borderClass
          )}
        >
          <span aria-hidden className={cn('absolute inset-0', status.tintClass)} />
          <GanttFlagIcon className={cn('relative size-3.5', status.iconClass)} />
        </span>
        <Badge variant='secondary' className='absolute top-1/2 left-full ml-5 -translate-y-1/2'>
          {step.name}
        </Badge>
      </div>
    )
  }

  return (
    <div
      onPointerEnter={() => onHover(step.id)}
      onPointerLeave={() => onHover(null)}
      className='group absolute z-1 hover:z-10 focus-visible:z-10 active:z-10'
      style={{ left: bounds.left, width, top: (ROW_HEIGHT_PX - height) / 2, height }}
    >
      <div
        onPointerDown={handlePointerDown('resize-start')}
        className='absolute inset-y-1 left-0 z-2 flex w-2 cursor-ew-resize touch-none items-center justify-center opacity-0 group-hover:opacity-100'
      >
        <span className='bg-foreground/40 h-4 w-0.5' />
      </div>

      <div
        role='button'
        tabIndex={0}
        title={label}
        aria-label={label}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown('move')}
        className={cn(
          'bg-card focus-visible:ring-ring/50 relative flex size-full cursor-grab items-center gap-1.5 overflow-hidden rounded-md border px-2.5 text-xs font-medium shadow-xs outline-none select-none focus-visible:ring-[3px] active:cursor-grabbing',
          status.borderClass
        )}
      >
        <span aria-hidden className={cn('absolute inset-0', status.tintClass)} />
        {step.progress > 0 && (
          <span
            aria-hidden
            className={cn('absolute inset-y-0 left-0', status.fillClass)}
            style={{ width: `${step.progress}%` }}
          />
        )}

        <span className='relative flex min-w-0 flex-1 items-center gap-1.5'>
          <GanttStatusIcon status={step.status} />
          <span className='truncate'>{step.name}</span>
        </span>

        {width >= 168 && <span className='text-muted-foreground relative shrink-0 tabular-nums'>{step.progress}%</span>}

        {owner && width >= 96 && (
          <Avatar size='sm' className='relative -mr-1 shrink-0'>
            <AvatarImage src={`${owner.avatar}?width=32&format=auto`} alt={owner.name} loading='lazy' />
            <AvatarFallback>{owner.initials}</AvatarFallback>
          </Avatar>
        )}
      </div>

      <div
        onPointerDown={handlePointerDown('resize-end')}
        className='absolute inset-y-1 right-0 z-2 flex w-2 cursor-ew-resize touch-none items-center justify-center opacity-0 group-hover:opacity-100'
      >
        <span className='bg-foreground/40 h-4 w-0.5' />
      </div>
    </div>
  )
}
