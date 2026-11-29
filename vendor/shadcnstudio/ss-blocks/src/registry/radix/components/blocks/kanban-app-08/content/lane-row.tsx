'use client'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { KanbanColumn, KanbanColumnContent } from '@/components/ui/kanban-component'
import { TaskCard } from '@/components/shadcn-studio/blocks/kanban-app-08/content/task-card'
import {
  containerId,
  type WorkstreamCard,
  type WorkstreamColumn,
  type WorkstreamLane,
  type WorkstreamMember
} from '@/components/shadcn-studio/blocks/kanban-app-08/content/board-configs'

// Util Imports
import { cn } from '@/lib/utils'

interface LaneRowProps {
  lane: WorkstreamLane
  columns: WorkstreamColumn[]
  cardsByContainer: Record<string, WorkstreamCard[]>
  memberById: Map<string, WorkstreamMember>
  isCollapsed: boolean
  onToggleCollapse: (laneId: string) => void
  onOpenCard?: (cardId: string) => void
}

export function LaneRow({
  lane,
  columns,
  cardsByContainer,
  memberById,
  isCollapsed,
  onToggleCollapse,
  onOpenCard
}: LaneRowProps) {
  const laneCards = columns.flatMap(column => cardsByContainer[containerId(lane.id, column.id)] ?? [])
  const shippedCount = cardsByContainer[containerId(lane.id, 'shipped')]?.length ?? 0

  return (
    <Card className='bg-muted gap-0 py-0 shadow-none'>
      <div className='flex items-center gap-2 px-3 py-2.5'>
        <button
          type='button'
          aria-expanded={!isCollapsed}
          aria-label={isCollapsed ? `Expand ${lane.title}` : `Collapse ${lane.title}`}
          className='flex flex-1 items-center gap-2 text-left'
          onClick={() => onToggleCollapse(lane.id)}
        >
          <IconPlaceholder
            lucide='ChevronDownIcon'
            tabler='IconChevronDown'
            hugeicons='ArrowDown01Icon'
            phosphor='CaretDownIcon'
            remixicon='RiArrowDownSLine'
            className={cn('text-muted-foreground size-4 shrink-0 transition-transform', isCollapsed && '-rotate-90')}
          />

          <span className='truncate text-sm font-medium'>{lane.title}</span>

          <Badge variant='secondary' className='shrink-0 font-normal'>
            {shippedCount}/{laneCards.length} shipped
          </Badge>
        </button>
      </div>

      {!isCollapsed && (
        <div className='grid grid-cols-[repeat(4,minmax(14rem,1fr))] gap-3 px-3 pb-3 2xl:px-6'>
          {columns.map(column => {
            const cellId = containerId(lane.id, column.id)
            const cells = cardsByContainer[cellId] ?? []

            return (
              <KanbanColumn key={cellId} value={cellId} className='min-w-56'>
                <KanbanColumnContent
                  value={cellId}
                  items={cells.map(card => card.id)}
                  className='flex min-h-14 flex-col gap-2'
                >
                  {cells.map(card => (
                    <TaskCard
                      key={card.id}
                      card={card}
                      assignee={memberById.get(card.assigneeId)}
                      onOpen={onOpenCard ? () => onOpenCard(card.id) : undefined}
                    />
                  ))}
                </KanbanColumnContent>
              </KanbanColumn>
            )
          })}
        </div>
      )}
    </Card>
  )
}
