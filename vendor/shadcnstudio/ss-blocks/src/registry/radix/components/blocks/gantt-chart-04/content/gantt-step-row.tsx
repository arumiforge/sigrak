'use client'

// Third-party Imports
import { format, isSameMonth, parseISO } from 'date-fns'

// Type Imports
import type {
  GanttOwner,
  GanttPhase,
  GanttStep
} from '@/components/shadcn-studio/blocks/gantt-chart-04/gantt-chart-04'

// Component Imports
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import {
  GanttFlagIcon,
  GanttLinkIcon,
  GanttStatusIcon,
  STATUS_CONFIG
} from '@/components/shadcn-studio/blocks/gantt-chart-04/content/gantt-configs'
import { ROW_HEIGHT } from '@/components/shadcn-studio/blocks/gantt-chart-04/content/gantt-timeline-engine'

// Util Imports
import { cn } from '@/lib/utils'

function formatDateRange(startDate: string, endDate: string) {
  const start = parseISO(startDate)
  const end = parseISO(endDate)

  if (startDate === endDate) return format(start, 'MMM d')

  return `${format(start, 'MMM d')} – ${format(end, isSameMonth(start, end) ? 'd' : 'MMM d')}`
}

export const OWNER_COLUMN = 'hidden w-9 shrink-0 justify-center @min-[15rem]:flex'
export const STATUS_COLUMN = 'hidden w-28 shrink-0 @md:flex'
export const DATES_COLUMN = 'hidden w-28 shrink-0 @lg:flex'
export const DURATION_COLUMN = 'hidden w-10 shrink-0 justify-end @lg:flex'

// Props
type PhaseRowProps = {
  phase: GanttPhase
  doneCount: number
  totalCount: number
  progress: number
  collapsed: boolean
  onToggleCollapse: () => void
}

export function GanttPhaseRow({ phase, doneCount, totalCount, progress, collapsed, onToggleCollapse }: PhaseRowProps) {
  return (
    <div
      role='button'
      tabIndex={0}
      aria-expanded={!collapsed}
      onClick={onToggleCollapse}
      onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onToggleCollapse()
        }
      }}
      className={cn(
        'bg-muted hover:bg-muted/80 flex cursor-pointer items-center gap-2 border-b pr-3 pl-2 transition-colors select-none',
        ROW_HEIGHT
      )}
    >
      <div className='flex size-6 shrink-0 items-center justify-center'>
        <IconPlaceholder
          lucide='ChevronRightIcon'
          tabler='IconChevronRight'
          hugeicons='ArrowRight01Icon'
          phosphor='CaretRightIcon'
          remixicon='RiArrowRightSLine'
          className={cn('size-3.5 transition-transform', !collapsed && 'rotate-90')}
        />
        <span className='sr-only'>{collapsed ? 'Expand phase' : 'Collapse phase'}</span>
      </div>

      <span title={phase.name} className='min-w-0 truncate text-sm font-semibold'>
        {phase.name}
      </span>
      <Badge variant='outline' className='hidden font-mono @sm:inline-flex'>
        {phase.code}
      </Badge>

      <span className='text-muted-foreground ml-auto shrink-0 text-xs tabular-nums'>
        {doneCount}/{totalCount}
        <span className='hidden @md:inline'> · {progress}%</span>
      </span>
    </div>
  )
}

// Props
type StepRowProps = {
  step: GanttStep
  owner: GanttOwner | undefined
  durationDays: number
  onEdit: (step: GanttStep) => void
}

export function GanttStepRow({ step, owner, durationDays, onEdit }: StepRowProps) {
  // Vars
  const status = STATUS_CONFIG[step.status]
  const isMilestone = step.kind === 'milestone'

  return (
    <div className={cn('bg-card flex items-center gap-2 border-b pr-3 pl-5', ROW_HEIGHT)}>
      <Separator orientation='vertical' className='ml-1.5' />

      <Button variant='ghost' onClick={() => onEdit(step)} className='min-w-0 flex-1 justify-start'>
        {isMilestone ? (
          <GanttFlagIcon className={cn('size-3.5 shrink-0', status.iconClass)} />
        ) : (
          <GanttStatusIcon status={step.status} />
        )}
        <span title={step.name} className='truncate text-sm'>
          {step.name}
        </span>
        {step.dependsOn.length > 0 && (
          <span
            title={`Depends on ${step.dependsOn.length} step${step.dependsOn.length > 1 ? 's' : ''}`}
            className='text-muted-foreground hidden shrink-0 items-center gap-0.5 text-xs @lg:flex'
          >
            <GanttLinkIcon className='size-3' />
            {step.dependsOn.length}
          </span>
        )}
      </Button>

      <div className={OWNER_COLUMN}>
        {owner && (
          <Avatar size='sm'>
            <AvatarImage src={`${owner.avatar}?width=32&format=auto`} alt={owner.name} loading='lazy' />
            <AvatarFallback>{owner.initials}</AvatarFallback>
          </Avatar>
        )}
      </div>

      <div className={STATUS_COLUMN}>
        <Badge variant='outline'>
          <span className={cn('size-1.5 rounded-full', status.dotClass)} />
          {status.label}
        </Badge>
      </div>

      <span className={cn(DATES_COLUMN, 'text-muted-foreground text-xs whitespace-nowrap tabular-nums')}>
        {formatDateRange(step.startDate, step.endDate)}
      </span>

      <span className={cn(DURATION_COLUMN, 'text-muted-foreground text-xs tabular-nums')}>
        {isMilestone ? '—' : `${durationDays}d`}
      </span>
    </div>
  )
}
