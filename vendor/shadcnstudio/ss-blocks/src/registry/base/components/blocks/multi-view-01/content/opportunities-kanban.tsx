'use client'

// React Imports
import { useMemo, useState } from 'react'

// Component Imports
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import {
  Kanban,
  KanbanAddColumn,
  KanbanAddItem,
  KanbanBoard,
  KanbanColumn,
  KanbanColumnContent,
  KanbanColumnHandle,
  KanbanItem,
  KanbanItemHandle,
  KanbanOverlay
} from '@/components/ui/kanban-component'

// Type Imports
import type {
  Opportunity,
  OpportunityIcons,
  OpportunityStage
} from '@/components/shadcn-studio/blocks/multi-view-01/multi-view-01'

// Local Imports
import OpportunityCard from '@/components/shadcn-studio/blocks/multi-view-01/content/opportunity-card'
import {
  formatCompactCurrency,
  stageToneFor,
  STAGE_META,
  STAGE_ORDER
} from '@/components/shadcn-studio/blocks/multi-view-01/content/opportunity-meta'

type OpportunitiesKanbanProps = {
  opportunities: Opportunity[]
  icons: OpportunityIcons
  onOpportunitiesChange: (opportunities: Opportunity[]) => void
  onDeleteOpportunity: (id: string) => void
  onOpenOpportunity: (id: string) => void
}

const groupByStage = (opportunities: Opportunity[], columnOrder: string[]) => {
  const columns: Record<string, Opportunity[]> = {}

  columnOrder.forEach(stage => {
    columns[stage] = []
  })

  opportunities.forEach(opportunity => {
    columns[opportunity.stage] = [...(columns[opportunity.stage] ?? []), opportunity]
  })

  return columns
}

let customStageCounter = 0

const OpportunitiesKanban = ({
  opportunities,
  icons,
  onOpportunitiesChange,
  onDeleteOpportunity,
  onOpenOpportunity
}: OpportunitiesKanbanProps) => {
  const [columnOrder, setColumnOrder] = useState<string[]>(STAGE_ORDER)
  const [columnLabels, setColumnLabels] = useState<Record<string, string>>({})
  const columns = useMemo(() => groupByStage(opportunities, columnOrder), [opportunities, columnOrder])

  const stageLabel = (stage: string) => columnLabels[stage] ?? STAGE_META[stage]?.label ?? stage
  const stageClassName = (stage: string) => STAGE_META[stage]?.className ?? stageToneFor(stage)

  const handleColumnsChange = (newColumns: Record<string, Opportunity[]>) => {
    const newOrder = Object.keys(newColumns)

    if (newOrder.length !== columnOrder.length || newOrder.some((stage, index) => stage !== columnOrder[index])) {
      setColumnOrder(newOrder)
    }

    const updated = Object.entries(newColumns).flatMap(([stage, items]) =>
      items.map(item => (item.stage === stage ? item : { ...item, stage: stage as OpportunityStage }))
    )

    onOpportunitiesChange(updated)
  }

  const handleAddColumn = (title: string) => {
    const trimmed = title.trim()

    if (!trimmed) return

    const key = `stage-${++customStageCounter}`

    setColumnLabels(previous => ({ ...previous, [key]: trimmed }))
    setColumnOrder(previous => [...previous, key])
  }

  const handleDeleteColumn = (stage: string) => {
    setColumnOrder(previous => previous.filter(item => item !== stage))
    setColumnLabels(previous => Object.fromEntries(Object.entries(previous).filter(([key]) => key !== stage)))
    onOpportunitiesChange(opportunities.filter(opportunity => opportunity.stage !== stage))
  }

  const handleAddOpportunity = (stage: string, title: string) => {
    const trimmed = title.trim()

    if (!trimmed) return

    const newOpportunity: Opportunity = {
      id: `opportunity-${Date.now()}-${Math.round(Math.random() * 1000)}`,
      name: trimmed,
      amount: 0,
      createdByName: 'You',
      createdByAvatar: '',
      stage: stage as OpportunityStage
    }

    onOpportunitiesChange([...opportunities, newOpportunity])
  }

  return (
    <Kanban value={columns} onValueChange={handleColumnsChange} getItemValue={item => item.id} className='min-w-full'>
      <div className='flex items-start gap-4 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'>
        <KanbanBoard className='flex items-start gap-4'>
          {Object.entries(columns).map(([stage, stageOpportunities]) => {
            const stageTotal = stageOpportunities.reduce((sum, opportunity) => sum + opportunity.amount, 0)

            return (
              <KanbanColumn key={stage} value={stage}>
                <div className='bg-muted flex w-72 shrink-0 flex-col gap-3 rounded-lg border p-3'>
                  <div className='flex items-center justify-between gap-2 px-1'>
                    <div className='flex min-w-0 items-center gap-2'>
                      <Badge variant='outline' className={stageClassName(stage)}>
                        {stageLabel(stage)}
                      </Badge>
                      <span className='bg-background text-muted-foreground rounded-md border px-1.5 py-0.5 text-xs'>
                        {stageOpportunities.length}
                      </span>
                      <span className='text-muted-foreground truncate text-sm'>
                        {formatCompactCurrency(stageTotal)}
                      </span>
                    </div>

                    <div className='flex shrink-0 items-center'>
                      <KanbanColumnHandle
                        className='opacity-100'
                        render={handleProps => (
                          <Button
                            {...handleProps}
                            variant='ghost'
                            size='icon-sm'
                            aria-label={`Reorder ${stageLabel(stage)} column`}
                          >
                            {icons.dragHandle}
                          </Button>
                        )}
                      />
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          render={
                            <Button
                              variant='ghost'
                              size='icon-sm'
                              aria-label={`Actions for ${stageLabel(stage)} column`}
                            />
                          }
                        >
                          {icons.more}
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align='end' className='w-44'>
                          <DropdownMenuItem>
                            {icons.edit}
                            Rename & colour
                          </DropdownMenuItem>
                          <DropdownMenuItem variant='destructive' onClick={() => handleDeleteColumn(stage)}>
                            {icons.delete}
                            Delete stage
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>

                  <KanbanColumnContent value={stage} className='flex flex-col gap-2'>
                    {stageOpportunities.map(opportunity => (
                      <KanbanItem key={opportunity.id} value={opportunity.id}>
                        <KanbanItemHandle className='block'>
                          <OpportunityCard
                            opportunity={opportunity}
                            icons={icons}
                            onOpen={() => onOpenOpportunity(opportunity.id)}
                            onDelete={() => onDeleteOpportunity(opportunity.id)}
                          />
                        </KanbanItemHandle>
                      </KanbanItem>
                    ))}
                  </KanbanColumnContent>

                  <KanbanAddItem onAdd={title => handleAddOpportunity(stage, title)} />
                </div>
              </KanbanColumn>
            )
          })}
        </KanbanBoard>

        <KanbanAddColumn onAdd={handleAddColumn} />
      </div>

      <KanbanOverlay>
        {({ value, variant }) => {
          const activeValue = String(value)

          if (variant === 'column') {
            const stageOpportunities = columns[activeValue] ?? []
            const stageTotal = stageOpportunities.reduce((sum, opportunity) => sum + opportunity.amount, 0)

            return (
              <div className='bg-muted flex w-72 flex-col gap-3 rounded-lg border p-3'>
                <div className='flex items-center gap-2 px-1'>
                  <Badge variant='outline' className={stageClassName(activeValue)}>
                    {stageLabel(activeValue)}
                  </Badge>
                  <span className='bg-background text-muted-foreground rounded-md border px-1.5 py-0.5 text-xs'>
                    {stageOpportunities.length}
                  </span>
                  <span className='text-muted-foreground truncate text-sm'>{formatCompactCurrency(stageTotal)}</span>
                </div>
                <div className='flex flex-col gap-2'>
                  {stageOpportunities.map(opportunity => (
                    <OpportunityCard key={opportunity.id} opportunity={opportunity} icons={icons} />
                  ))}
                </div>
              </div>
            )
          }

          const opportunity = Object.values(columns)
            .flat()
            .find(item => item.id === activeValue)

          return opportunity ? <OpportunityCard opportunity={opportunity} icons={icons} /> : null
        }}
      </KanbanOverlay>
    </Kanban>
  )
}

export default OpportunitiesKanban
