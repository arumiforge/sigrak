'use client'

// Type Imports
import type { GanttResource } from '@/components/shadcn-studio/blocks/gantt-chart-03/gantt-chart-03'

// Component Imports
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { ColumnVisibility } from '@/components/shadcn-studio/blocks/gantt-chart-03/content/gantt-columns-menu'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { getLoadStatusClass } from '@/components/shadcn-studio/blocks/gantt-chart-03/content/gantt-configs'
import {
  COLUMNS_MENU_SPACER,
  GANTT_ROW_MIN_WIDTH,
  GROUP_ROW_HEIGHT
} from '@/components/shadcn-studio/blocks/gantt-chart-03/content/gantt-timeline-engine'

// Util Imports
import { cn } from '@/lib/utils'

type GroupRowProps = {
  name: string
  count: number
  lead: GanttResource | undefined
  load: number
  capacity: number
  collapsed: boolean
  onToggleCollapse: () => void
  columns: ColumnVisibility
}

export function GanttSquadHeaderRow({
  name,
  count,
  lead,
  load,
  capacity,
  collapsed,
  onToggleCollapse,
  columns
}: GroupRowProps) {
  return (
    <div
      className={cn(
        'bg-muted/40 flex items-center gap-1 border-b px-2 @sm:gap-2',
        GROUP_ROW_HEIGHT,
        GANTT_ROW_MIN_WIDTH
      )}
    >
      <Button size='icon-xs' variant='ghost' className='shrink-0' onClick={onToggleCollapse}>
        <IconPlaceholder
          lucide='ChevronRightIcon'
          tabler='IconChevronRight'
          hugeicons='ArrowRight01Icon'
          phosphor='CaretRightIcon'
          remixicon='RiArrowRightSLine'
          className={cn('size-3.5 transition-transform', !collapsed && 'rotate-90')}
        />
        <span className='sr-only'>{collapsed ? 'Expand squad' : 'Collapse squad'}</span>
      </Button>

      <div className='flex min-w-0 flex-1 items-baseline gap-1 @sm:gap-1.5'>
        <span title={name} className='truncate text-xs font-semibold @sm:text-sm'>
          {name}
        </span>
        <span className='text-muted-foreground text-xs'>{count}</span>
      </div>

      {columns.role && (
        <span className='text-muted-foreground hidden w-28 shrink-0 truncate text-xs @xl:inline'>
          Lead {lead?.name ?? '—'}
        </span>
      )}

      {columns.load && (
        <Badge
          variant='outline'
          className={cn(
            'hidden w-20 shrink-0 justify-center text-xs tabular-nums @sm:inline-flex',
            getLoadStatusClass(load, capacity)
          )}
        >
          {load}/{capacity}
        </Badge>
      )}

      <span className={cn('hidden @sm:block', COLUMNS_MENU_SPACER)} />
    </div>
  )
}

type ResourceRowProps = {
  resource: GanttResource
  load: number
  heightPx: number
  columns: ColumnVisibility
}

export function GanttResourceRow({ resource, load, heightPx, columns }: ResourceRowProps) {
  return (
    <div
      className={cn('hover:bg-accent/40 flex items-center gap-2 border-b px-2 py-2 @sm:pl-9', GANTT_ROW_MIN_WIDTH)}
      style={{ height: heightPx }}
    >
      <Avatar className='size-6 shrink-0 @sm:size-8'>
        <AvatarImage src={`${resource.avatar}?width=64&format=auto`} alt={resource.name} loading='lazy' />
        <AvatarFallback className='text-xs'>{resource.initials}</AvatarFallback>
      </Avatar>

      <div className='min-w-0 flex-1'>
        <div title={resource.name} className='truncate text-xs font-medium @sm:text-sm'>
          {resource.name}
        </div>
        {columns.role && (
          <div className='text-muted-foreground truncate text-[10px] @sm:text-xs @xl:hidden'>{resource.role}</div>
        )}
      </div>

      {columns.role && (
        <span className='text-muted-foreground hidden w-28 shrink-0 truncate text-xs @xl:inline'>{resource.role}</span>
      )}

      {columns.load && (
        <Badge
          variant='outline'
          className={cn(
            'hidden w-20 shrink-0 justify-center text-xs tabular-nums @sm:inline-flex',
            getLoadStatusClass(load, resource.capacity)
          )}
        >
          {load}/{resource.capacity}
        </Badge>
      )}

      <span className={cn('hidden @sm:block', COLUMNS_MENU_SPACER)} />
    </div>
  )
}
