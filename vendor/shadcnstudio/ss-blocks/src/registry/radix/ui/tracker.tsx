import React from 'react'

import { cn } from '@/lib/utils'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

// Types

type TrackerStatus = 'operational' | 'degraded' | 'downtime' | 'inactive'

type TrackerBlockTooltip =
  | { tooltip: React.ReactNode; hoverCard?: never }
  | { hoverCard: React.ReactNode; tooltip?: never }
  | { tooltip?: never; hoverCard?: never }

type TrackerBlockProps = TrackerBlockTooltip & {
  id?: string | number
  color?: string
  status?: TrackerStatus
  percentage?: number
  hoverEffect?: boolean
  defaultBackgroundColor?: string
}

// Constants

const STATUS_COLOR_MAP: Record<TrackerStatus, string> = {
  operational: 'bg-green-600 dark:bg-green-400',
  degraded: 'bg-amber-600 dark:bg-amber-400',
  downtime: 'bg-destructive',
  inactive: 'bg-muted-foreground/40'
}

const BLOCK_CONTAINER_CLASS =
  'size-full overflow-hidden px-[0.5px] transition first:rounded-l-sm first:pl-0 last:rounded-r-sm last:pr-0 sm:px-px'

// Helpers

function resolveColor(color?: string, status?: TrackerStatus, percentage?: number): string | undefined {
  if (color) return color
  if (status) return STATUS_COLOR_MAP[status]

  if (percentage !== undefined) {
    if (percentage === 0) return STATUS_COLOR_MAP.inactive
    if (percentage === 100) return STATUS_COLOR_MAP.operational
    if (percentage >= 95) return STATUS_COLOR_MAP.degraded

    return STATUS_COLOR_MAP.downtime
  }

  return undefined
}

// TrackerBlock

const TrackerBlock = ({
  color,
  status,
  percentage,
  tooltip,
  hoverCard,
  defaultBackgroundColor,
  hoverEffect = false
}: TrackerBlockProps) => {
  const resolvedColor = resolveColor(color, status, percentage) ?? defaultBackgroundColor
  const block = <div className={cn('size-full rounded-[1px]', resolvedColor, hoverEffect && 'hover:opacity-50')} />

  if (hoverCard) {
    return (
      <HoverCard openDelay={100} closeDelay={100}>
        <HoverCardTrigger asChild>
          <div className={BLOCK_CONTAINER_CLASS}>{block}</div>
        </HoverCardTrigger>
        <HoverCardContent side='top' align='center' className='w-auto min-w-32 p-0'>
          {hoverCard}
        </HoverCardContent>
      </HoverCard>
    )
  }

  if (tooltip) {
    return (
      <div className={BLOCK_CONTAINER_CLASS}>
        <Tooltip>
          <TooltipTrigger asChild>{block}</TooltipTrigger>
          <TooltipContent side='top' align='center'>
            {tooltip}
          </TooltipContent>
        </Tooltip>
      </div>
    )
  }

  return <div className={BLOCK_CONTAINER_CLASS}>{block}</div>
}

TrackerBlock.displayName = 'TrackerBlock'

// Tracker

interface TrackerProps extends React.HTMLAttributes<HTMLDivElement> {
  data: TrackerBlockProps[]
  defaultBackgroundColor?: string
  hoverEffect?: boolean
}

const Tracker = React.forwardRef<HTMLDivElement, TrackerProps>(
  ({ data = [], defaultBackgroundColor = 'bg-muted', hoverEffect = false, className, ...props }, forwardedRef) => {
    return (
      <div ref={forwardedRef} className={cn('group flex h-9 w-full items-center', className)} {...props}>
        {data.map((blockProps, index) => (
          <TrackerBlock
            key={blockProps.id ?? index}
            defaultBackgroundColor={defaultBackgroundColor}
            hoverEffect={hoverEffect}
            {...blockProps}
          />
        ))}
      </div>
    )
  }
)

Tracker.displayName = 'Tracker'

export { Tracker, TrackerBlock, STATUS_COLOR_MAP, type TrackerBlockProps, type TrackerProps, type TrackerStatus }
