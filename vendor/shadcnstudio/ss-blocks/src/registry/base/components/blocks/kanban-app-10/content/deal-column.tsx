'use client'

// React Imports
import type { ComponentProps } from 'react'
import { useRef, useState } from 'react'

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
import { Input } from '@/components/ui/input'
import { KanbanColumn, KanbanColumnContent, KanbanColumnHandle } from '@/components/ui/kanban-component'
import { DealCard } from '@/components/shadcn-studio/blocks/kanban-app-10/content/deal-card'
import {
  badgeTones,
  cardTones,
  type BadgeTone,
  type Deal
} from '@/components/shadcn-studio/blocks/kanban-app-10/content/deal-configs'

// Util Imports
import { cn } from '@/lib/utils'

function AddDealControl({ onAdd }: { onAdd: (name: string) => void }) {
  // States
  const [open, setOpen] = useState(false)
  const [value, setValue] = useState('')

  // Refs
  const inputRef = useRef<HTMLInputElement>(null)

  function handleOpen() {
    setOpen(true)
    setTimeout(() => inputRef.current?.focus(), 0)
  }

  function handleConfirm() {
    const trimmed = value.trim()

    if (trimmed) onAdd(trimmed)

    setValue('')
    setOpen(false)
  }

  function handleCancel() {
    setValue('')
    setOpen(false)
  }

  if (!open) {
    return (
      <Button variant='ghost' size='sm' onClick={handleOpen} className='text-muted-foreground w-full justify-start'>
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
    )
  }

  return (
    <div className='flex flex-col gap-2'>
      <Input
        ref={inputRef}
        value={value}
        onChange={e => setValue(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Enter') handleConfirm()
          if (e.key === 'Escape') handleCancel()
        }}
        placeholder='Deal name'
        className='bg-card'
      />
      <div className='flex items-center gap-1.5'>
        <Button size='sm' onClick={handleConfirm} disabled={!value.trim()}>
          Add deal
        </Button>
        <Button size='sm' variant='outline' onClick={handleCancel}>
          Cancel
        </Button>
      </div>
    </div>
  )
}

interface DealColumnProps extends Omit<ComponentProps<typeof KanbanColumn>, 'children'> {
  title: string
  tone: BadgeTone
  deals: Deal[]
  isOverlay?: boolean
  isCollapsed?: boolean
  onToggleCollapse?: (stageId: string) => void
  onEditStage?: (stageId: string) => void
  onDeleteStage?: (stageId: string) => void
  onOpenDeal?: (dealId: string) => void
  onDeleteDeal?: (dealId: string) => void
  onAddDeal?: (stageId: string, name: string) => void
}

export function DealColumn({
  value,
  title,
  tone,
  deals,
  isOverlay,
  isCollapsed,
  onToggleCollapse,
  onEditStage,
  onDeleteStage,
  onOpenDeal,
  onDeleteDeal,
  onAddDeal,
  className,
  ...props
}: DealColumnProps) {
  if (isCollapsed && !isOverlay) {
    return (
      <KanbanColumn value={value} className={cn('self-start', className)} {...props}>
        <button
          type='button'
          onClick={() => onToggleCollapse?.(value)}
          aria-label={`Expand ${title}`}
          className={cn(
            'flex min-w-11 flex-col items-center gap-3 rounded-lg border py-3 transition-colors hover:opacity-90',
            badgeTones[tone]
          )}
        >
          <span className='rotate-180 text-sm font-medium whitespace-nowrap [writing-mode:vertical-rl]'>{title}</span>
          <Badge variant='outline' className='bg-background px-1.5 py-0 text-xs'>
            {deals.length}
          </Badge>
        </button>
      </KanbanColumn>
    )
  }

  return (
    <KanbanColumn value={value} className={className} {...props}>
      <Card className={cn('w-72 shrink-0 gap-0 py-2.5', cardTones[tone])}>
        <CardHeader className='flex items-center justify-between px-2.5'>
          <div className='flex min-w-0 flex-1 items-center gap-2'>
            <Badge variant='secondary' className={cn('min-w-0 shrink gap-1', badgeTones[tone])}>
              <span className='truncate'>{title}</span>
            </Badge>
            <Badge variant='outline' className='shrink-0'>
              {deals.length}
            </Badge>
          </div>

          {!isOverlay && (
            <div className='flex shrink-0 items-center gap-1'>
              {onToggleCollapse && (
                <Button
                  size='icon-sm'
                  variant='ghost'
                  aria-label={`Collapse ${title}`}
                  className='text-muted-foreground'
                  onClick={() => onToggleCollapse(value)}
                >
                  <IconPlaceholder
                    lucide='ChevronLeftIcon'
                    tabler='IconChevronLeft'
                    hugeicons='ArrowLeft01Icon'
                    phosphor='CaretLeftIcon'
                    remixicon='RiArrowLeftSLine'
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
        </CardHeader>

        <CardContent className='flex flex-col gap-2.5 px-2.5 pt-2.5'>
          {deals.length === 0 ? (
            <div className='flex flex-col items-center gap-1.5 rounded-lg border border-dashed px-3 py-6 text-center'>
              <IconPlaceholder
                lucide='LayersIcon'
                tabler='IconStack2'
                hugeicons='Layers01Icon'
                phosphor='StackIcon'
                remixicon='RiStackLine'
                className='text-muted-foreground size-5'
              />
              <p className='text-muted-foreground text-xs'>No deals in this stage yet.</p>
            </div>
          ) : (
            <KanbanColumnContent
              value={value}
              items={deals.map(deal => deal.id)}
              className='flex min-h-2 flex-col gap-2.5'
            >
              {deals.map(deal => (
                <DealCard
                  key={deal.id}
                  deal={deal}
                  tone={tone}
                  isOverlay={isOverlay}
                  onOpen={!isOverlay && onOpenDeal ? () => onOpenDeal(deal.id) : undefined}
                  onDelete={!isOverlay && onDeleteDeal ? () => onDeleteDeal(deal.id) : undefined}
                />
              ))}
            </KanbanColumnContent>
          )}

          {!isOverlay && onAddDeal && <AddDealControl onAdd={name => onAddDeal(value, name)} />}
        </CardContent>
      </Card>
    </KanbanColumn>
  )
}
