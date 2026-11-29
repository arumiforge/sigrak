'use client'

// Third-party Imports
import { format } from 'date-fns'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

// Type Imports
import type { GanttTask, GanttUser } from '@/components/shadcn-studio/blocks/gantt-chart-02/gantt-chart-02'

// Component Imports
import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { STATUS_CONFIG } from '@/components/shadcn-studio/blocks/gantt-chart-02/content/gantt-task-configs'
import {
  GANTT_ROW_MIN_WIDTH,
  TIMELINE_ROW_HEIGHT
} from '@/components/shadcn-studio/blocks/gantt-chart-02/content/gantt-timeline-engine'
import { GanttTaskActionsMenu } from '@/components/shadcn-studio/blocks/gantt-chart-02/content/gantt-task-actions-menu'

// Util Imports
import { cn } from '@/lib/utils'

type Props = {
  task: GanttTask
  depth: number
  hasChildren: boolean
  childCount: number
  collapsed: boolean
  onToggleCollapse: (taskId: string) => void
  users: GanttUser[]
  onOpen: (task: GanttTask) => void
  onUpdate: (taskId: string, patch: Partial<GanttTask>) => void
  onDelete: (taskId: string) => void
}

export function GanttTaskRow({
  task,
  depth,
  hasChildren,
  childCount,
  collapsed,
  onToggleCollapse,
  users,
  onOpen,
  onUpdate,
  onDelete
}: Props) {
  const status = STATUS_CONFIG[task.status]
  const assignees = users.filter(user => task.assigneeIds.includes(user.id))
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id })

  return (
    <div
      ref={setNodeRef}
      style={{ paddingLeft: 8 + depth * 18, transform: CSS.Translate.toString(transform), transition }}
      className={cn(
        'group hover:bg-accent/40 flex items-center gap-2 border-b px-2',
        TIMELINE_ROW_HEIGHT,
        GANTT_ROW_MIN_WIDTH,
        hasChildren && 'bg-muted/40',
        isDragging && 'relative z-10 opacity-70'
      )}
    >
      <button
        type='button'
        {...attributes}
        {...listeners}
        aria-label={`Reorder ${task.title}`}
        className={cn(
          'text-muted-foreground flex size-5 shrink-0 cursor-grab items-center justify-center opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 active:cursor-grabbing',
          isDragging && 'opacity-100'
        )}
      >
        <IconPlaceholder
          lucide='GripVerticalIcon'
          tabler='IconGripVertical'
          hugeicons='DragDropVerticalIcon'
          phosphor='DotsSixVerticalIcon'
          remixicon='RiDraggable'
          className='size-3.5'
        />
      </button>

      {hasChildren ? (
        <Button size='icon-xs' variant='ghost' className='shrink-0' onClick={() => onToggleCollapse(task.id)}>
          <IconPlaceholder
            lucide='ChevronRightIcon'
            tabler='IconChevronRight'
            hugeicons='ArrowRight01Icon'
            phosphor='CaretRightIcon'
            remixicon='RiArrowRightSLine'
            className={cn('size-3.5 transition-transform', !collapsed && 'rotate-90')}
          />
          <span className='sr-only'>{collapsed ? 'Expand subtasks' : 'Collapse subtasks'}</span>
        </Button>
      ) : (
        <span className='size-6 shrink-0' />
      )}

      <span className={cn('size-2 shrink-0 rounded-full', status.dotClass)} />

      <button
        type='button'
        onClick={() => onOpen(task)}
        className={cn(
          'min-w-0 flex-1 truncate text-left text-sm hover:underline',
          hasChildren ? 'font-semibold' : 'font-medium'
        )}
      >
        {task.title}
        {hasChildren && <span className='text-muted-foreground ml-1.5 font-normal'>{childCount}</span>}
      </button>

      <Badge variant='outline' className='hidden shrink-0 gap-1 text-xs font-normal @sm:inline-flex'>
        {status.icon}
        {status.label}
      </Badge>

      {assignees.length > 0 ? (
        <AvatarGroup className='shrink-0'>
          {assignees.slice(0, 2).map(user => (
            <Avatar key={user.id} size='sm'>
              <AvatarImage src={`${user.avatar}?width=32&format=auto`} alt={user.name} loading='lazy' />
              <AvatarFallback className='text-[9px]'>{user.initials}</AvatarFallback>
            </Avatar>
          ))}
          {assignees.length > 2 && <AvatarGroupCount className='text-[9px]'>+{assignees.length - 2}</AvatarGroupCount>}
        </AvatarGroup>
      ) : (
        <span className='size-6 shrink-0' />
      )}

      <span className='text-muted-foreground hidden w-16 shrink-0 text-right text-xs @md:inline'>
        {task.dueDate ? format(new Date(task.dueDate), 'MMM d') : '—'}
      </span>

      <GanttTaskActionsMenu
        task={task}
        users={users}
        onUpdate={onUpdate}
        onDelete={onDelete}
        onEditDetails={onOpen}
        className='shrink-0 opacity-0 group-hover:opacity-100 focus-within:opacity-100'
      />
    </div>
  )
}
