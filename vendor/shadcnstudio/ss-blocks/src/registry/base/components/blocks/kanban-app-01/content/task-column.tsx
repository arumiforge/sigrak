'use client'

import type { ComponentProps } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import {
  KanbanAddItem,
  KanbanColumn,
  KanbanColumnContent,
  KanbanColumnHandle
} from '@/components/ui/kanban-component'
import { TaskCard } from '@/components/shadcn-studio/blocks/kanban-app-01/content/task-card'

import { cn } from '@/lib/utils'

import type { KanbanTask } from '@/components/shadcn-studio/blocks/kanban-app-01/kanban-app-01'

interface TaskColumnProps extends Omit<ComponentProps<typeof KanbanColumn>, 'children'> {
  title: string
  tasks: KanbanTask[]
  isOverlay?: boolean
  onEditColumn?: (columnId: string) => void
  onDeleteColumn?: (columnId: string) => void
  onEditCard?: (columnId: string, taskId: string) => void
  onDeleteCard?: (columnId: string, taskId: string) => void
  onAddCard?: (columnId: string, title: string) => void
}

export function TaskColumn({
  value,
  title,
  tasks,
  isOverlay,
  onEditColumn,
  onDeleteColumn,
  onEditCard,
  onDeleteCard,
  onAddCard,
  ...props
}: TaskColumnProps) {
  return (
    <KanbanColumn value={value} {...props}>
      <Card className='bg-muted w-72 shrink-0 gap-2.5 py-3'>
        <CardHeader className='flex items-center justify-between px-3'>
          <div className='flex min-w-0 items-center gap-2'>
            <span className='line-clamp-1 max-w-32 overflow-hidden text-sm font-semibold text-ellipsis'>{title}</span>
            <Badge variant='outline'>{tasks.length}</Badge>
          </div>

          <div className='flex items-center gap-1'>
            <KanbanColumnHandle
              render={handleProps => (
                <Button {...handleProps} size='icon-xs' variant='ghost' aria-label={`Move ${title} column`}>
                  <IconPlaceholder
                    lucide='GripVerticalIcon'
                    tabler='IconGripVertical'
                    hugeicons='DragDropVerticalIcon'
                    phosphor='DotsSixVerticalIcon'
                    remixicon='RiDraggable'
                    className='size-3.5'
                  />
                </Button>
              )}
            />

            {!isOverlay && (
              <DropdownMenu>
                <DropdownMenuTrigger render={<Button size='icon-xs' variant='ghost' />}>
                  <IconPlaceholder
                    lucide='EllipsisVerticalIcon'
                    tabler='IconDotsVertical'
                    hugeicons='MoreVerticalCircle01Icon'
                    phosphor='DotsThreeVerticalIcon'
                    remixicon='RiMore2Line'
                    className='size-3.5'
                  />
                  <span className='sr-only'>Column actions</span>
                </DropdownMenuTrigger>
                <DropdownMenuContent align='end' className='w-40'>
                  {onEditColumn && (
                    <DropdownMenuItem onClick={() => onEditColumn(value)}>
                      <IconPlaceholder
                        lucide='PencilIcon'
                        tabler='IconPencil'
                        hugeicons='Edit03Icon'
                        phosphor='PencilIcon'
                        remixicon='RiPencilLine'
                      />
                      Edit column
                    </DropdownMenuItem>
                  )}
                  {onDeleteColumn && (
                    <DropdownMenuItem variant='destructive' onClick={() => onDeleteColumn(value)}>
                      <IconPlaceholder
                        lucide='Trash2Icon'
                        tabler='IconTrash'
                        hugeicons='Delete02Icon'
                        phosphor='TrashIcon'
                        remixicon='RiDeleteBinLine'
                      />
                      Delete column
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </CardHeader>

        <CardContent className='flex flex-col gap-2.5 px-3'>
          <KanbanColumnContent value={value} className={cn('flex flex-col gap-2.5', tasks.length === 0 && 'hidden')}>
            {tasks.map(task => (
              <TaskCard
                key={task.id}
                task={task}
                isOverlay={isOverlay}
                onEdit={!isOverlay && onEditCard ? () => onEditCard(value, task.id) : undefined}
                onDelete={!isOverlay && onDeleteCard ? () => onDeleteCard(value, task.id) : undefined}
              />
            ))}
          </KanbanColumnContent>

          {!isOverlay && onAddCard && <KanbanAddItem onAdd={cardTitle => onAddCard(value, cardTitle)} />}
        </CardContent>
      </Card>
    </KanbanColumn>
  )
}
