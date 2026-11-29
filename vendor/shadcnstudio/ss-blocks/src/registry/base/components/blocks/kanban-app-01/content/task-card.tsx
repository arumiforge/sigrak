'use client'

import type { ComponentProps } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { KanbanItem, KanbanItemHandle } from '@/components/ui/kanban-component'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

import { cn } from '@/lib/utils'

import type { KanbanAssignee, KanbanTask } from '@/components/shadcn-studio/blocks/kanban-app-01/kanban-app-01'

const MAX_VISIBLE_ASSIGNEES = 3

const PRIORITY_STYLES: Record<KanbanTask['priority'], string> = {
  low: 'bg-indigo-500/10 text-indigo-500',
  medium: 'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400',
  high: 'bg-destructive/10 text-destructive'
}

function getInitials(name: string) {
  return name
    .split(' ')
    .map(part => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

function TaskAssigneeAvatars({ assignees }: { assignees: KanbanAssignee[] }) {
  const visibleAssignees = assignees.slice(0, MAX_VISIBLE_ASSIGNEES)
  const hiddenCount = assignees.length - MAX_VISIBLE_ASSIGNEES

  return (
    <div className='flex -space-x-2'>
      {visibleAssignees.map(assignee => (
        <Tooltip key={assignee.name}>
          <TooltipTrigger
            render={
              <Avatar className='ring-background size-5 ring-2'>
                {assignee.avatar && <AvatarImage src={assignee.avatar} alt={assignee.name} />}
                <AvatarFallback className='text-[10px]'>{getInitials(assignee.name)}</AvatarFallback>
              </Avatar>
            }
          />
          <TooltipContent>{assignee.name}</TooltipContent>
        </Tooltip>
      ))}
      {hiddenCount > 0 && (
        <Tooltip>
          <TooltipTrigger
            render={
              <span className='bg-muted text-muted-foreground ring-background flex size-5 items-center justify-center rounded-full text-[10px] font-medium ring-2'>
                +{hiddenCount}
              </span>
            }
          />
          <TooltipContent>+{hiddenCount} more</TooltipContent>
        </Tooltip>
      )}
    </div>
  )
}

interface TaskCardProps extends Omit<ComponentProps<typeof KanbanItem>, 'value' | 'children'> {
  task: KanbanTask
  isOverlay?: boolean
  onEdit?: () => void
  onDelete?: () => void
}

export function TaskCard({ task, isOverlay, onEdit, onDelete, className, ...props }: TaskCardProps) {
  const hasFooter = (task.assignees && task.assignees.length > 0) || !!task.dueDate

  const cardBody = (
    <Card
      className={cn('group/card gap-3 overflow-hidden py-3', isOverlay && 'ring-primary/20 rotate-1 shadow-lg ring-2')}
    >
      <CardContent
        className={cn('gap-0 space-y-2 px-3', !isOverlay && onEdit && 'cursor-pointer')}
        onClick={!isOverlay && onEdit ? onEdit : undefined}
        onKeyDown={
          !isOverlay && onEdit
            ? e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  onEdit()
                }
              }
            : undefined
        }
        role={!isOverlay && onEdit ? 'button' : undefined}
        tabIndex={!isOverlay && onEdit ? 0 : undefined}
      >
        <div className='flex items-start justify-between gap-2'>
          <Badge className={cn('capitalize', PRIORITY_STYLES[task.priority])}>{task.priority}</Badge>

          {!isOverlay && (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    size='icon-xs'
                    variant='ghost'
                    className='text-muted-foreground -mt-1 -mr-1 shrink-0 opacity-100 transition-opacity group-hover/card:opacity-100 sm:opacity-0'
                    onClick={e => e.stopPropagation()}
                    onPointerDown={e => e.stopPropagation()}
                  />
                }
              >
                <IconPlaceholder
                  lucide='EllipsisVerticalIcon'
                  tabler='IconDotsVertical'
                  hugeicons='MoreVerticalCircle01Icon'
                  phosphor='DotsThreeVerticalIcon'
                  remixicon='RiMore2Line'
                  className='size-3.5'
                />
                <span className='sr-only'>Card actions</span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end' className='w-36'>
                {onEdit && (
                  <DropdownMenuItem
                    onClick={e => {
                      e.stopPropagation()
                      onEdit()
                    }}
                  >
                    <IconPlaceholder
                      lucide='PencilIcon'
                      tabler='IconPencil'
                      hugeicons='Edit03Icon'
                      phosphor='PencilIcon'
                      remixicon='RiPencilLine'
                    />
                    Edit card
                  </DropdownMenuItem>
                )}
                {onEdit && <DropdownMenuSeparator />}
                <DropdownMenuItem
                  variant='destructive'
                  onClick={e => {
                    e.stopPropagation()
                    onDelete?.()
                  }}
                >
                  <IconPlaceholder
                    lucide='Trash2Icon'
                    tabler='IconTrash'
                    hugeicons='Delete02Icon'
                    phosphor='TrashIcon'
                    remixicon='RiDeleteBinLine'
                  />
                  Delete card
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        {task.image && (
          <div className='-mx-3'>
            <img
              src={`${task.image}?width=400&format=auto`}
              alt=''
              loading='lazy'
              className='aspect-video w-full object-cover'
            />
          </div>
        )}

        <p className='line-clamp-2 text-sm leading-snug font-medium'>{task.title}</p>

        {hasFooter && (
          <div className='flex items-center justify-between gap-2 pt-0.5'>
            {task.assignees && task.assignees.length > 0 ? (
              <TaskAssigneeAvatars assignees={task.assignees} />
            ) : (
              <span />
            )}
            {task.dueDate && (
              <div className='text-muted-foreground flex shrink-0 items-center gap-1 text-xs'>
                <IconPlaceholder
                  lucide='CalendarIcon'
                  tabler='IconCalendar'
                  hugeicons='Calendar04Icon'
                  phosphor='CalendarBlankIcon'
                  remixicon='RiCalendarLine'
                  className='size-3'
                />
                <time>{task.dueDate}</time>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )

  return (
    <KanbanItem value={task.id} className={cn('rounded-xl', className)} {...props}>
      {isOverlay ? cardBody : <KanbanItemHandle className='block cursor-grab'>{cardBody}</KanbanItemHandle>}
    </KanbanItem>
  )
}
