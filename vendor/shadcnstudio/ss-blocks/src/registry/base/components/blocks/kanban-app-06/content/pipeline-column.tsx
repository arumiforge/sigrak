'use client'

// React Imports
import type { ComponentProps } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { KanbanColumn, KanbanColumnContent, KanbanColumnHandle } from '@/components/ui/kanban-component'
import { PipelineCard } from '@/components/shadcn-studio/blocks/kanban-app-06/content/pipeline-card'
import {
  dotTones,
  type BadgeTone,
  type PipelineDeal
} from '@/components/shadcn-studio/blocks/kanban-app-06/content/pipeline-configs'

// Util Imports
import { cn } from '@/lib/utils'

interface PipelineColumnProps extends Omit<ComponentProps<typeof KanbanColumn>, 'children'> {
  title: string
  tone: BadgeTone
  deals: PipelineDeal[]
  isOverlay?: boolean
  onEditStage?: (stageId: string) => void
  onDeleteStage?: (stageId: string) => void
  onAddDeal?: (stageId: string) => void
  onOpenDeal?: (dealId: string) => void
}

export function PipelineColumn({
  value,
  title,
  tone,
  deals,
  isOverlay,
  onEditStage,
  onDeleteStage,
  onAddDeal,
  onOpenDeal,
  ...props
}: PipelineColumnProps) {
  return (
    <KanbanColumn value={value} {...props}>
      <Card className='bg-muted/50 w-80 shrink-0 gap-0 py-2.5'>
        <CardContent className='flex flex-col gap-2.5 px-2.5'>
          <div className='flex items-center justify-between rounded-lg p-3'>
            <div className='flex min-w-0 flex-1 items-center gap-2'>
              <span className={cn('size-2.5 shrink-0 rounded-full', dotTones[tone])} />
              <span className='truncate text-sm font-semibold'>{title}</span>
              <Badge variant='outline' className='bg-background shrink-0'>
                {deals.length}
              </Badge>
            </div>

            {!isOverlay && (
              <div className='flex shrink-0 items-center gap-1'>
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
                    render={<Button size='icon-sm' variant='ghost' aria-label={`${title} stage actions`} />}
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
                    {onEditStage && (
                      <DropdownMenuItem onClick={() => onEditStage(value)}>
                        <IconPlaceholder
                          lucide='PencilIcon'
                          tabler='IconPencil'
                          hugeicons='Edit03Icon'
                          phosphor='PencilIcon'
                          remixicon='RiPencilLine'
                        />
                        Rename & colour
                      </DropdownMenuItem>
                    )}
                    {onDeleteStage && (
                      <DropdownMenuItem variant='destructive' onClick={() => onDeleteStage(value)}>
                        <IconPlaceholder
                          lucide='Trash2Icon'
                          tabler='IconTrash'
                          hugeicons='Delete02Icon'
                          phosphor='TrashIcon'
                          remixicon='RiDeleteBinLine'
                        />
                        Delete stage
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            )}
          </div>

          {deals.length === 0 ? (
            <div className='flex flex-col items-center gap-2 rounded-lg border border-dashed px-3 py-8 text-center'>
              <IconPlaceholder
                lucide='LayersIcon'
                tabler='IconStack2'
                hugeicons='Layers01Icon'
                phosphor='StackIcon'
                remixicon='RiStackLine'
                className='text-muted-foreground size-6'
              />
              <p className='text-sm font-medium'>No deals here</p>
              <p className='text-muted-foreground max-w-[85%] text-xs wrap-break-word'>
                Drop accounts into {title.toLowerCase()} when ready.
              </p>
              {!isOverlay && onAddDeal && (
                <Button size='sm' variant='outline' className='mt-1' onClick={() => onAddDeal(value)}>
                  <IconPlaceholder
                    lucide='PlusIcon'
                    tabler='IconPlus'
                    hugeicons='PlusSignIcon'
                    phosphor='PlusIcon'
                    remixicon='RiAddLine'
                    className='size-3.5'
                  />
                  Add deal
                </Button>
              )}
            </div>
          ) : (
            <KanbanColumnContent
              value={value}
              items={deals.map(deal => deal.id)}
              className='flex min-h-2 flex-col gap-2.5'
            >
              {deals.map(deal => (
                <PipelineCard
                  key={deal.id}
                  deal={deal}
                  isOverlay={isOverlay}
                  onOpen={onOpenDeal ? () => onOpenDeal(deal.id) : undefined}
                />
              ))}
            </KanbanColumnContent>
          )}

          {!isOverlay && onAddDeal && deals.length > 0 && (
            <Button
              variant='ghost'
              size='sm'
              className='text-muted-foreground w-full border border-dashed'
              onClick={() => onAddDeal(value)}
            >
              <IconPlaceholder
                lucide='PlusIcon'
                tabler='IconPlus'
                hugeicons='PlusSignIcon'
                phosphor='PlusIcon'
                remixicon='RiAddLine'
                className='size-3.5'
              />
              Add deal
            </Button>
          )}
        </CardContent>
      </Card>
    </KanbanColumn>
  )
}
