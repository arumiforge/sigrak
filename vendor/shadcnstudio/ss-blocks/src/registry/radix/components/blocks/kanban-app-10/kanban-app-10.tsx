'use client'

// React Imports
import { useMemo, useState } from 'react'

// Third-party Imports
import { toast } from 'sonner'

// Component Imports
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { Kanban, KanbanAddColumn, KanbanBoard, KanbanOverlay } from '@/components/ui/kanban-component'
import { BoardHeader } from '@/components/shadcn-studio/blocks/kanban-app-10/content/board-header'
import { DealCard } from '@/components/shadcn-studio/blocks/kanban-app-10/content/deal-card'
import { DealColumn } from '@/components/shadcn-studio/blocks/kanban-app-10/content/deal-column'
import { DealFormDialog } from '@/components/shadcn-studio/blocks/kanban-app-10/content/deal-form-dialog'
import { StageEditDialog } from '@/components/shadcn-studio/blocks/kanban-app-10/content/stage-edit-dialog'
import {
  matchesDealFilters,
  type Deal,
  type DealOutcomeFilter,
  type DealSource,
  type KanbanAppData,
  type KanbanStageData
} from '@/components/shadcn-studio/blocks/kanban-app-10/content/deal-configs'

export * from '@/components/shadcn-studio/blocks/kanban-app-10/content/deal-configs'

interface KanbanApp10Props {
  data: KanbanAppData
}

const generateId = () => Math.random().toString(36).slice(2, 9)

const KanbanApp10 = ({ data }: KanbanApp10Props) => {
  // States
  const [stages, setStages] = useState<KanbanStageData[]>(data.stages)
  const [deals, setDeals] = useState<Deal[]>(data.deals)
  const [draftDeal, setDraftDeal] = useState<Deal | null>(null)
  const [editingDealId, setEditingDealId] = useState<string | null>(null)
  const [editingStageId, setEditingStageId] = useState<string | null>(null)
  const [collapsedStages, setCollapsedStages] = useState<Set<string>>(new Set(['proposal', 'customer']))
  const [sourceFilter, setSourceFilter] = useState<Set<DealSource>>(new Set())
  const [outcomeFilter, setOutcomeFilter] = useState<DealOutcomeFilter>('all')

  // Vars
  const editingDeal =
    deals.find(deal => deal.id === editingDealId) ?? (draftDeal?.id === editingDealId ? draftDeal : null)

  const editingStage = stages.find(stage => stage.id === editingStageId) ?? null

  // Hooks
  const stageIds = useMemo(() => stages.map(stage => stage.id), [stages])

  const visibleDeals = useMemo(
    () => deals.filter(deal => matchesDealFilters(deal, sourceFilter, outcomeFilter)),
    [deals, sourceFilter, outcomeFilter]
  )

  const columns = useMemo(() => {
    const grouped = Object.fromEntries(stageIds.map(id => [id, [] as Deal[]])) as Record<string, Deal[]>

    visibleDeals.forEach(deal => {
      const stageId = stageIds.includes(deal.status) ? deal.status : stageIds[0]

      grouped[stageId]?.push(deal)
    })

    return grouped
  }, [visibleDeals, stageIds])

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
    setCollapsedStages(prev => {
      const next = new Set(prev)

      next.delete(stageId)

      return next
    })
  }

  function toggleStageCollapsed(stageId: string) {
    setCollapsedStages(prev => {
      const next = new Set(prev)

      if (next.has(stageId)) next.delete(stageId)
      else next.add(stageId)

      return next
    })
  }

  function addDeal(stageId: string, name: string) {
    const trimmed = name.trim()

    if (!trimmed) return

    const id = `deal-${generateId()}`

    setDraftDeal({ id, name: trimmed, status: stageId })
    setEditingDealId(id)
  }

  function createBlankDeal() {
    const id = `deal-${generateId()}`

    setDraftDeal({ id, name: '', status: stageIds[0] })
    setEditingDealId(id)
  }

  function deleteDeal(dealId: string) {
    setDeals(prev => prev.filter(deal => deal.id !== dealId))
  }

  function updateDeal(dealId: string, updates: Partial<Omit<Deal, 'id'>>) {
    setDeals(prev => {
      const exists = prev.some(deal => deal.id === dealId)

      if (exists) return prev.map(deal => (deal.id === dealId ? { ...deal, ...updates } : deal))

      const base = draftDeal?.id === dealId ? draftDeal : { id: dealId, name: '', status: stageIds[0] }

      return [...prev, { ...base, ...updates, id: dealId }]
    })
    setDraftDeal(null)
  }

  function toggleSourceFilter(source: DealSource) {
    setSourceFilter(prev => {
      const next = new Set(prev)

      if (next.has(source)) next.delete(source)
      else next.add(source)

      return next
    })
  }

  function handleValueChange(next: Record<string, Deal[]>) {
    setDeals(prev => {
      const visibleIds = new Set(
        Object.values(next)
          .flat()
          .map(deal => deal.id)
      )

      const hiddenByStage = new Map<string, Deal[]>()

      prev.forEach(deal => {
        if (visibleIds.has(deal.id)) return

        const stageId = stageIds.includes(deal.status) ? deal.status : stageIds[0]

        hiddenByStage.set(stageId, [...(hiddenByStage.get(stageId) ?? []), deal])
      })

      return stageIds.flatMap(stageId => [
        ...(next[stageId] ?? []).map(deal => (deal.status === stageId ? deal : { ...deal, status: stageId })),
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
        <BoardHeader
          count={visibleDeals.length}
          sourceFilter={sourceFilter}
          onToggleSource={toggleSourceFilter}
          outcomeFilter={outcomeFilter}
          onOutcomeFilterChange={setOutcomeFilter}
          onAddDeal={createBlankDeal}
        />

        <div className='p-3 2xl:px-6'>
          <Kanban value={columns} onValueChange={handleValueChange} getItemValue={(deal: Deal) => deal.id}>
            <ScrollArea className='w-full'>
              <div className='flex w-fit items-start gap-4 p-1 pr-4 pb-4'>
                <KanbanBoard className='flex items-stretch gap-4 p-0'>
                  {stages.map(stage => (
                    <DealColumn
                      key={stage.id}
                      value={stage.id}
                      title={stage.title}
                      tone={stage.tone}
                      deals={columns[stage.id] ?? []}
                      isCollapsed={collapsedStages.has(stage.id)}
                      onToggleCollapse={toggleStageCollapsed}
                      onEditStage={setEditingStageId}
                      onDeleteStage={deleteStage}
                      onOpenDeal={setEditingDealId}
                      onDeleteDeal={deleteDeal}
                      onAddDeal={addDeal}
                    />
                  ))}
                </KanbanBoard>

                <div className='shrink-0 *:data-[slot=kanban-add-column]:w-64'>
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
                    <DealColumn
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

                const activeTone = stages.find(stage => stage.id === activeDeal.status)?.tone

                return <DealCard deal={activeDeal} tone={activeTone} isOverlay />
              }}
            </KanbanOverlay>
          </Kanban>
        </div>

        <DealFormDialog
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

export default KanbanApp10
