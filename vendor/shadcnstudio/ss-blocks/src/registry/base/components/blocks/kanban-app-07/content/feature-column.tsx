'use client'

// React Imports
import type { ComponentProps } from 'react'

// Component Imports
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
import { KanbanColumn, KanbanColumnContent, KanbanColumnHandle } from '@/components/ui/kanban-component'
import { FeatureCard } from '@/components/shadcn-studio/blocks/kanban-app-07/content/feature-card'
import {
  stageDotTones,
  type FeatureAssignee,
  type FeatureCard as FeatureCardData,
  type StageTone
} from '@/components/shadcn-studio/blocks/kanban-app-07/content/feature-configs'

// Util Imports
import { cn } from '@/lib/utils'

interface FeatureColumnProps extends Omit<ComponentProps<typeof KanbanColumn>, 'children'> {
  title: string
  tone: StageTone
  cards: FeatureCardData[]
  assigneeById: Map<string, FeatureAssignee>
  isOverlay?: boolean
  onAddCard?: (stageId: string) => void
  onRenameColumn?: (stageId: string) => void
  onDeleteColumn?: (stageId: string) => void
  onOpenCard?: (cardId: string) => void
}

export function FeatureColumn({
  value,
  title,
  tone,
  cards,
  assigneeById,
  isOverlay,
  onAddCard,
  onRenameColumn,
  onDeleteColumn,
  onOpenCard,
  ...props
}: FeatureColumnProps) {
  return (
    <KanbanColumn value={value} {...props}>
      <Card className='w-72 shrink-0 gap-0 py-2.5'>
        <CardHeader className='flex items-center justify-between px-2.5'>
          <div className='flex min-w-0 flex-1 items-center gap-2'>
            <span className={cn('size-2 shrink-0 rounded-full', stageDotTones[tone])} />
            <span className='truncate text-sm font-medium'>{title}</span>
            <Badge variant='outline' className='shrink-0'>
              {cards.length}
            </Badge>
          </div>

          {!isOverlay && (
            <div className='flex shrink-0 items-center gap-1'>
              {onAddCard && (
                <Button
                  size='icon-sm'
                  variant='ghost'
                  aria-label={`Add card to ${title}`}
                  className='text-muted-foreground'
                  onClick={() => onAddCard(value)}
                >
                  <IconPlaceholder
                    lucide='PlusIcon'
                    tabler='IconPlus'
                    hugeicons='PlusSignIcon'
                    phosphor='PlusIcon'
                    remixicon='RiAddLine'
                    className='size-3.5'
                  />
                </Button>
              )}

              <KanbanColumnHandle
                render={handleProps => (
                  <Button
                    {...handleProps}
                    size='icon-sm'
                    variant='ghost'
                    aria-label={`Reorder ${title}`}
                    className='text-muted-foreground'
                  >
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

              <DropdownMenu>
                <DropdownMenuTrigger
                  render={<Button size='icon-sm' variant='ghost' aria-label={`${title} column actions`} />}
                >
                  <IconPlaceholder
                    lucide='EllipsisVerticalIcon'
                    tabler='IconDotsVertical'
                    hugeicons='MoreVerticalCircle01Icon'
                    phosphor='DotsThreeVerticalIcon'
                    remixicon='RiMore2Line'
                    className='size-3.5'
                  />
                </DropdownMenuTrigger>
                <DropdownMenuContent align='end' className='w-44'>
                  {onRenameColumn && (
                    <DropdownMenuItem onClick={() => onRenameColumn(value)}>
                      <IconPlaceholder
                        lucide='PencilIcon'
                        tabler='IconPencil'
                        hugeicons='Edit03Icon'
                        phosphor='PencilIcon'
                        remixicon='RiPencilLine'
                      />
                      Rename column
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
            </div>
          )}
        </CardHeader>

        <CardContent className='flex flex-col gap-2.5 px-2.5 pt-2.5'>
          {cards.length === 0 ? (
            <div className='flex flex-col items-center gap-2 rounded-lg border border-dashed px-3 py-8 text-center'>
              <IconPlaceholder
                lucide='LayersIcon'
                tabler='IconStack2'
                hugeicons='Layers01Icon'
                phosphor='StackIcon'
                remixicon='RiStackLine'
                className='text-muted-foreground size-6'
              />
              <p className='text-sm font-medium'>No features here</p>
              <p className='text-muted-foreground max-w-[85%] truncate text-xs'>
                Drop features into {title.toLowerCase()} when ready.
              </p>
              {!isOverlay && onAddCard && (
                <Button size='sm' variant='outline' className='mt-1' onClick={() => onAddCard(value)}>
                  <IconPlaceholder
                    lucide='PlusIcon'
                    tabler='IconPlus'
                    hugeicons='PlusSignIcon'
                    phosphor='PlusIcon'
                    remixicon='RiAddLine'
                    className='size-3.5'
                  />
                  Add feature
                </Button>
              )}
            </div>
          ) : (
            <KanbanColumnContent
              value={value}
              items={cards.map(card => card.id)}
              className='flex min-h-2 flex-col gap-2.5'
            >
              {cards.map(card => (
                <FeatureCard
                  key={card.id}
                  card={card}
                  assignee={assigneeById.get(card.assigneeId)}
                  stageTone={tone}
                  isOverlay={isOverlay}
                  onOpen={onOpenCard ? () => onOpenCard(card.id) : undefined}
                />
              ))}
            </KanbanColumnContent>
          )}
        </CardContent>
      </Card>
    </KanbanColumn>
  )
}
