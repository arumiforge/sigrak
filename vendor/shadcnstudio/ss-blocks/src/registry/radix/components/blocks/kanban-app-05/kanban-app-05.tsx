'use client'

// React Imports
import { useMemo, useState } from 'react'

// Third-party Imports
import { toast } from 'sonner'

// Component Imports
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { Kanban, KanbanAddColumn, KanbanBoard, KanbanOverlay } from '@/components/ui/kanban-component'
import { BoardHeader } from '@/components/shadcn-studio/blocks/kanban-app-05/content/board-header'
import { RenewalCard } from '@/components/shadcn-studio/blocks/kanban-app-05/content/renewal-card'
import { RenewalColumn } from '@/components/shadcn-studio/blocks/kanban-app-05/content/renewal-column'
import { RenewalFormDialog } from '@/components/shadcn-studio/blocks/kanban-app-05/content/renewal-form-dialog'
import { StageEditDialog } from '@/components/shadcn-studio/blocks/kanban-app-05/content/stage-edit-dialog'
import {
  matchesRenewalFilters,
  sortRenewals,
  type KanbanAppData,
  type KanbanStageData,
  type Renewal,
  type RenewalSortOption,
  type RenewalStatus
} from '@/components/shadcn-studio/blocks/kanban-app-05/content/renewal-configs'

export * from '@/components/shadcn-studio/blocks/kanban-app-05/content/renewal-configs'

interface KanbanApp05Props {
  data: KanbanAppData
}

const generateId = () => Math.random().toString(36).slice(2, 9)

const KanbanApp05 = ({ data }: KanbanApp05Props) => {
  // States
  const [stages, setStages] = useState<KanbanStageData[]>(data.stages)
  const [renewals, setRenewals] = useState<Renewal[]>(data.renewals)
  const [draftRenewal, setDraftRenewal] = useState<Renewal | null>(null)
  const [editingRenewalId, setEditingRenewalId] = useState<string | null>(null)
  const [editingStageId, setEditingStageId] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState<Set<RenewalStatus>>(new Set())
  const [sortBy, setSortBy] = useState<RenewalSortOption | null>(null)

  // Vars
  const editingRenewal =
    renewals.find(renewal => renewal.id === editingRenewalId) ??
    (draftRenewal?.id === editingRenewalId ? draftRenewal : null)

  const editingStage = stages.find(stage => stage.id === editingStageId) ?? null

  // Hooks
  const stageIds = useMemo(() => stages.map(stage => stage.id), [stages])

  const visibleRenewals = useMemo(
    () => renewals.filter(renewal => matchesRenewalFilters(renewal, statusFilter)),
    [renewals, statusFilter]
  )

  const columns = useMemo(() => {
    const grouped = Object.fromEntries(stageIds.map(id => [id, [] as Renewal[]])) as Record<string, Renewal[]>

    visibleRenewals.forEach(renewal => {
      const stageId = stageIds.includes(renewal.stage) ? renewal.stage : stageIds[0]

      grouped[stageId]?.push(renewal)
    })

    Object.keys(grouped).forEach(stageId => {
      grouped[stageId] = sortRenewals(grouped[stageId], sortBy)
    })

    return grouped
  }, [visibleRenewals, stageIds, sortBy])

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
      toast.error(`Move the ${occupied} ${occupied === 1 ? 'account' : 'accounts'} out of this stage first.`)

      return
    }

    setStages(prev => prev.filter(stage => stage.id !== stageId))
  }

  function addRenewal(stageId: string) {
    const id = `renewal-${generateId()}`

    setDraftRenewal({ id, companyName: '', status: 'clear', stage: stageId })
    setEditingRenewalId(id)
  }

  function createBlankRenewal() {
    addRenewal(stageIds[0])
  }

  function updateRenewal(renewalId: string, updates: Partial<Omit<Renewal, 'id'>>) {
    setRenewals(prev => {
      const exists = prev.some(renewal => renewal.id === renewalId)

      if (exists) return prev.map(renewal => (renewal.id === renewalId ? { ...renewal, ...updates } : renewal))

      const base =
        draftRenewal?.id === renewalId
          ? draftRenewal
          : { id: renewalId, companyName: '', status: 'clear' as const, stage: stageIds[0] }

      return [...prev, { ...base, ...updates, id: renewalId }]
    })
    setDraftRenewal(null)
  }

  function deleteRenewal(renewalId: string) {
    setRenewals(prev => prev.filter(renewal => renewal.id !== renewalId))
    setDraftRenewal(null)
  }

  function toggleStatusFilter(status: RenewalStatus) {
    setStatusFilter(prev => {
      const next = new Set(prev)

      if (next.has(status)) next.delete(status)
      else next.add(status)

      return next
    })
  }

  function handleValueChange(next: Record<string, Renewal[]>) {
    setRenewals(prev => {
      const visibleIds = new Set(
        Object.values(next)
          .flat()
          .map(renewal => renewal.id)
      )

      const hiddenByStage = new Map<string, Renewal[]>()

      prev.forEach(renewal => {
        if (visibleIds.has(renewal.id)) return

        const stageId = stageIds.includes(renewal.stage) ? renewal.stage : stageIds[0]

        hiddenByStage.set(stageId, [...(hiddenByStage.get(stageId) ?? []), renewal])
      })

      return stageIds.flatMap(stageId => [
        ...(next[stageId] ?? []).map(renewal => (renewal.stage === stageId ? renewal : { ...renewal, stage: stageId })),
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
          statusFilter={statusFilter}
          onToggleStatus={toggleStatusFilter}
          sortBy={sortBy}
          onSortByChange={setSortBy}
          onAddRenewal={createBlankRenewal}
        />

        <div className='p-3 2xl:px-6'>
          <Kanban value={columns} onValueChange={handleValueChange} getItemValue={(renewal: Renewal) => renewal.id}>
            <ScrollArea className='w-full'>
              <div className='flex w-fit items-start gap-4 p-1 pr-4 pb-4'>
                <KanbanBoard className='flex items-start gap-4 p-0'>
                  {stages.map(stage => (
                    <RenewalColumn
                      key={stage.id}
                      value={stage.id}
                      title={stage.title}
                      tone={stage.tone}
                      renewals={columns[stage.id] ?? []}
                      onEditStage={setEditingStageId}
                      onDeleteStage={deleteStage}
                      onAddRenewal={addRenewal}
                      onOpenRenewal={setEditingRenewalId}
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
                    <RenewalColumn
                      value={stage.id}
                      title={stage.title}
                      tone={stage.tone}
                      renewals={columns[stage.id] ?? []}
                      isOverlay
                    />
                  )
                }

                const activeRenewal = renewals.find(renewal => renewal.id === value)

                if (!activeRenewal) return null

                return <RenewalCard renewal={activeRenewal} isOverlay />
              }}
            </KanbanOverlay>
          </Kanban>
        </div>

        <RenewalFormDialog
          renewal={editingRenewal}
          open={!!editingRenewalId && !!editingRenewal}
          onOpenChange={open => {
            if (!open) {
              setEditingRenewalId(null)
              setDraftRenewal(null)
            }
          }}
          onSave={updates => {
            if (editingRenewalId) updateRenewal(editingRenewalId, updates)
            setEditingRenewalId(null)
          }}
          onDelete={deleteRenewal}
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

export default KanbanApp05
