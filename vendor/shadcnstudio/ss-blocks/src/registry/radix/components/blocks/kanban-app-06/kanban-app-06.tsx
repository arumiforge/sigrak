'use client'

// React Imports
import { useMemo, useState } from 'react'

// Third-party Imports
import { toast } from 'sonner'

// Component Imports
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { Kanban, KanbanAddColumn, KanbanBoard, KanbanOverlay } from '@/components/ui/kanban-component'
import { BoardHeader } from '@/components/shadcn-studio/blocks/kanban-app-06/content/board-header'
import { PipelineCard } from '@/components/shadcn-studio/blocks/kanban-app-06/content/pipeline-card'
import { PipelineColumn } from '@/components/shadcn-studio/blocks/kanban-app-06/content/pipeline-column'
import { PipelineFormDialog } from '@/components/shadcn-studio/blocks/kanban-app-06/content/pipeline-form-dialog'
import { StageEditDialog } from '@/components/shadcn-studio/blocks/kanban-app-06/content/stage-edit-dialog'
import type {
  KanbanAppData,
  KanbanStageData,
  PipelineDeal
} from '@/components/shadcn-studio/blocks/kanban-app-06/content/pipeline-configs'

export * from '@/components/shadcn-studio/blocks/kanban-app-06/content/pipeline-configs'

interface KanbanApp06Props {
  data: KanbanAppData
}

const generateId = () => Math.random().toString(36).slice(2, 9)

const KanbanApp06 = ({ data }: KanbanApp06Props) => {
  // States
  const [stages, setStages] = useState<KanbanStageData[]>(data.stages)
  const [deals, setDeals] = useState<PipelineDeal[]>(data.deals)
  const [draftDeal, setDraftDeal] = useState<PipelineDeal | null>(null)
  const [editingDealId, setEditingDealId] = useState<string | null>(null)
  const [editingStageId, setEditingStageId] = useState<string | null>(null)

  // Vars
  const editingDeal =
    deals.find(deal => deal.id === editingDealId) ?? (draftDeal?.id === editingDealId ? draftDeal : null)

  const editingStage = stages.find(stage => stage.id === editingStageId) ?? null

  // Hooks
  const stageIds = useMemo(() => stages.map(stage => stage.id), [stages])

  const columns = useMemo(() => {
    const grouped = Object.fromEntries(stageIds.map(id => [id, [] as PipelineDeal[]])) as Record<string, PipelineDeal[]>

    deals.forEach(deal => {
      const stageId = stageIds.includes(deal.stage) ? deal.stage : stageIds[0]

      grouped[stageId]?.push(deal)
    })

    return grouped
  }, [deals, stageIds])

  function isDuplicateStageTitle(title: string, excludeStageId?: string) {
    const normalized = title.trim().toLowerCase()

    return stages.some(stage => stage.id !== excludeStageId && stage.title.trim().toLowerCase() === normalized)
  }

  function validateNewStageTitle(title: string) {
    if (isDuplicateStageTitle(title)) return 'A stage with this name already exists.'

    return undefined
  }

  function addStage(title: string) {
    const trimmed = title.trim()

    if (!trimmed || isDuplicateStageTitle(trimmed)) return

    const id = `${trimmed.toLowerCase().replace(/\s+/g, '-')}-${generateId()}`

    setStages(prev => [...prev, { id, title: trimmed, tone: 'neutral' }])
  }

  function deleteStage(stageId: string) {
    const occupied = columns[stageId]?.length ?? 0

    if (occupied) {
      toast.error(`Move the ${occupied} ${occupied === 1 ? 'deal' : 'deals'} out of this stage first.`)

      return
    }

    setStages(prev => prev.filter(stage => stage.id !== stageId))
  }

  function addDeal(stageId: string) {
    const id = `deal-${generateId()}`

    setDraftDeal({ id, name: '', tag: 'inbound', stage: stageId })
    setEditingDealId(id)
  }

  function createBlankDeal() {
    addDeal(stageIds[0])
  }

  function updateDeal(dealId: string, updates: Partial<Omit<PipelineDeal, 'id'>>) {
    setDeals(prev => {
      const exists = prev.some(deal => deal.id === dealId)

      if (exists) return prev.map(deal => (deal.id === dealId ? { ...deal, ...updates } : deal))

      const base =
        draftDeal?.id === dealId ? draftDeal : { id: dealId, name: '', tag: 'inbound' as const, stage: stageIds[0] }

      return [...prev, { ...base, ...updates, id: dealId }]
    })
    setDraftDeal(null)
  }

  function deleteDeal(dealId: string) {
    setDeals(prev => prev.filter(deal => deal.id !== dealId))
    setDraftDeal(null)
  }

  function handleValueChange(next: Record<string, PipelineDeal[]>) {
    setDeals(prev => {
      const visibleIds = new Set(
        Object.values(next)
          .flat()
          .map(deal => deal.id)
      )

      const hiddenByStage = new Map<string, PipelineDeal[]>()

      prev.forEach(deal => {
        if (visibleIds.has(deal.id)) return

        const stageId = stageIds.includes(deal.stage) ? deal.stage : stageIds[0]

        hiddenByStage.set(stageId, [...(hiddenByStage.get(stageId) ?? []), deal])
      })

      return stageIds.flatMap(stageId => [
        ...(next[stageId] ?? []).map(deal => (deal.stage === stageId ? deal : { ...deal, stage: stageId })),
        ...(hiddenByStage.get(stageId) ?? [])
      ])
    })

    const nextOrder = Object.keys(next)

    if (nextOrder.length === stages.length && nextOrder.some((id, index) => id !== stageIds[index])) {
      setStages(prev =>
        nextOrder.map(id => prev.find(stage => stage.id === id)).filter((stage): stage is KanbanStageData => !!stage)
      )
    }
  }

  return (
    <section className='2xl:py-8'>
      <div className='mx-auto flex max-w-7xl flex-col'>
        <BoardHeader count={deals.length} onAddDeal={createBlankDeal} />

        <div className='p-3 2xl:px-6'>
          <Kanban value={columns} onValueChange={handleValueChange} getItemValue={(deal: PipelineDeal) => deal.id}>
            <ScrollArea className='w-full'>
              <div className='flex w-fit items-start gap-4 p-1 pr-4 pb-4'>
                <KanbanBoard className='flex items-start gap-4 p-0'>
                  {stages.map(stage => (
                    <PipelineColumn
                      key={stage.id}
                      value={stage.id}
                      title={stage.title}
                      tone={stage.tone}
                      deals={columns[stage.id] ?? []}
                      onEditStage={setEditingStageId}
                      onDeleteStage={deleteStage}
                      onAddDeal={addDeal}
                      onOpenDeal={setEditingDealId}
                    />
                  ))}
                </KanbanBoard>

                <div className='shrink-0 [&>[data-slot=kanban-add-column]]:w-64'>
                  <KanbanAddColumn onAdd={addStage} validate={validateNewStageTitle} />
                </div>
              </div>
              <ScrollBar orientation='horizontal' />
            </ScrollArea>

            <KanbanOverlay>
              {({ value, variant }) => {
                if (variant === 'column') {
                  const stage = stages.find(item => item.id === String(value))

                  if (!stage) return null

                  return (
                    <PipelineColumn
                      value={stage.id}
                      title={stage.title}
                      tone={stage.tone}
                      deals={columns[stage.id] ?? []}
                      isOverlay
                    />
                  )
                }

                const activeDeal = deals.find(deal => deal.id === value)

                if (!activeDeal) return null

                return <PipelineCard deal={activeDeal} isOverlay />
              }}
            </KanbanOverlay>
          </Kanban>
        </div>

        <PipelineFormDialog
          deal={editingDeal}
          open={!!editingDealId && !!editingDeal}
          onOpenChange={open => {
            if (!open) {
              setEditingDealId(null)
              setDraftDeal(null)
            }
          }}
          onSave={updates => {
            if (editingDealId) updateDeal(editingDealId, updates)
            setEditingDealId(null)
          }}
          onDelete={deleteDeal}
        />

        <StageEditDialog
          open={!!editingStageId && !!editingStage}
          title={editingStage?.title ?? ''}
          tone={editingStage?.tone ?? 'neutral'}
          onOpenChange={open => {
            if (!open) setEditingStageId(null)
          }}
          onSave={(title, tone) => {
            if (editingStageId) {
              setStages(prev => prev.map(stage => (stage.id === editingStageId ? { ...stage, title, tone } : stage)))
            }

            setEditingStageId(null)
          }}
        />
      </div>
    </section>
  )
}

export default KanbanApp06
