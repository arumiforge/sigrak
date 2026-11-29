'use client'

// React Imports
import { useMemo, useState } from 'react'

// Third-party Imports
import { toast } from 'sonner'

// Component Imports
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { Kanban, KanbanBoard, KanbanOverlay } from '@/components/ui/kanban-component'
import { BoardHeader } from '@/components/shadcn-studio/blocks/kanban-app-07/content/board-header'
import { ColumnRenameDialog } from '@/components/shadcn-studio/blocks/kanban-app-07/content/column-edit-dialog'
import { FeatureCard } from '@/components/shadcn-studio/blocks/kanban-app-07/content/feature-card'
import { FeatureColumn } from '@/components/shadcn-studio/blocks/kanban-app-07/content/feature-column'
import { FeatureFormDialog } from '@/components/shadcn-studio/blocks/kanban-app-07/content/feature-form-dialog'
import {
  featureAssignees,
  featureTabData,
  type FeatureCard as FeatureCardData,
  type FeatureTab,
  type KanbanStageData
} from '@/components/shadcn-studio/blocks/kanban-app-07/content/feature-configs'

export * from '@/components/shadcn-studio/blocks/kanban-app-07/content/feature-configs'

const generateId = () => Math.random().toString(36).slice(2, 9)

const KanbanApp07 = () => {
  // States
  const [activeTab, setActiveTab] = useState<FeatureTab>('today')
  const [boards, setBoards] = useState(featureTabData)
  const [selectedAssigneeId, setSelectedAssigneeId] = useState('')
  const [editingCardId, setEditingCardId] = useState<string | null>(null)
  const [draftCard, setDraftCard] = useState<FeatureCardData | null>(null)
  const [renamingStageId, setRenamingStageId] = useState<string | null>(null)

  // Vars
  const board = boards[activeTab]
  const assigneeById = useMemo(() => new Map(featureAssignees.map(assignee => [assignee.id, assignee])), [])

  const visibleCards = useMemo(
    () => board.cards.filter(card => !selectedAssigneeId || card.assigneeId === selectedAssigneeId),
    [board.cards, selectedAssigneeId]
  )

  const stageIds = useMemo(() => board.stages.map(stage => stage.id), [board.stages])

  const columns = useMemo(() => {
    const grouped = Object.fromEntries(stageIds.map(id => [id, [] as FeatureCardData[]])) as Record<
      string,
      FeatureCardData[]
    >

    visibleCards.forEach(card => {
      const stageId = stageIds.includes(card.status) ? card.status : stageIds[0]

      grouped[stageId]?.push(card)
    })

    return grouped
  }, [visibleCards, stageIds])

  const editingCard =
    board.cards.find(card => card.id === editingCardId) ?? (draftCard?.id === editingCardId ? draftCard : null)

  const renamingStage = board.stages.find(stage => stage.id === renamingStageId) ?? null

  function updateBoard(
    tab: FeatureTab,
    updater: (data: { stages: KanbanStageData[]; cards: FeatureCardData[] }) => {
      stages: KanbanStageData[]
      cards: FeatureCardData[]
    }
  ) {
    setBoards(prev => ({ ...prev, [tab]: updater(prev[tab]) }))
  }

  function isDuplicateStageTitle(title: string) {
    const normalized = title.trim().toLowerCase()

    return board.stages.some(stage => stage.title.trim().toLowerCase() === normalized)
  }

  function validateNewColumnTitle(title: string) {
    if (isDuplicateStageTitle(title)) return 'A column with this name already exists.'

    return undefined
  }

  function addColumn(title: string) {
    const trimmed = title.trim()

    if (!trimmed || isDuplicateStageTitle(trimmed)) return

    const id = `${trimmed.toLowerCase().replace(/\s+/g, '-')}-${generateId()}`

    updateBoard(activeTab, data => ({ ...data, stages: [...data.stages, { id, title: trimmed, tone: 'neutral' }] }))
  }

  function renameColumn(stageId: string, title: string, tone: KanbanStageData['tone']) {
    updateBoard(activeTab, data => ({
      ...data,
      stages: data.stages.map(stage => (stage.id === stageId ? { ...stage, title, tone } : stage))
    }))
  }

  function deleteColumn(stageId: string) {
    const occupied = board.cards.filter(card => card.status === stageId).length

    if (occupied) {
      toast.error(`Move the ${occupied} ${occupied === 1 ? 'feature' : 'features'} out of this stage first.`)

      return
    }

    updateBoard(activeTab, data => ({
      stages: data.stages.filter(stage => stage.id !== stageId),
      cards: data.cards.filter(card => card.status !== stageId)
    }))
  }

  function updateCard(cardId: string, updates: Partial<Omit<FeatureCardData, 'id'>>) {
    const current = board.cards.find(card => card.id === cardId) ?? (draftCard?.id === cardId ? draftCard : null)

    if (!current) {
      setDraftCard(null)

      return
    }

    const merged: FeatureCardData = { ...current, ...updates, id: cardId }
    const targetTab = merged.tab

    setBoards(prev => {
      const next = {
        ...prev,
        [activeTab]: { ...prev[activeTab], cards: prev[activeTab].cards.filter(card => card.id !== cardId) }
      }

      next[targetTab] = { ...next[targetTab], cards: [...next[targetTab].cards, merged] }

      return next
    })

    if (targetTab !== activeTab) setActiveTab(targetTab)

    setDraftCard(null)
  }

  function deleteCard(cardId: string) {
    updateBoard(activeTab, data => ({ ...data, cards: data.cards.filter(card => card.id !== cardId) }))
    setDraftCard(null)
  }

  function handleValueChange(next: Record<string, FeatureCardData[]>) {
    updateBoard(activeTab, data => {
      const visibleIds = new Set(
        Object.values(next)
          .flat()
          .map(card => card.id)
      )

      const hiddenByStage = new Map<string, FeatureCardData[]>()

      data.cards.forEach(card => {
        if (visibleIds.has(card.id)) return

        const stageId = stageIds.includes(card.status) ? card.status : stageIds[0]

        hiddenByStage.set(stageId, [...(hiddenByStage.get(stageId) ?? []), card])
      })

      const cards = stageIds.flatMap(stageId => [
        ...(next[stageId] ?? []).map(card => (card.status === stageId ? card : { ...card, status: stageId })),
        ...(hiddenByStage.get(stageId) ?? [])
      ])

      const nextOrder = Object.keys(next)

      const stages =
        nextOrder.length === data.stages.length && nextOrder.some((id, index) => id !== stageIds[index])
          ? nextOrder.map(id => data.stages.find(stage => stage.id === id)).filter((s): s is KanbanStageData => !!s)
          : data.stages

      return { stages, cards }
    })
  }

  return (
    <section className='2xl:py-8'>
      <div className='mx-auto flex max-w-7xl flex-col'>
        <BoardHeader
          activeTab={activeTab}
          onTabChange={setActiveTab}
          selectedAssigneeId={selectedAssigneeId}
          onSelectAssignee={setSelectedAssigneeId}
          onAddColumn={addColumn}
          validateColumn={validateNewColumnTitle}
        />

        <div className='p-3 2xl:px-6'>
          <Kanban value={columns} onValueChange={handleValueChange} getItemValue={(card: FeatureCardData) => card.id}>
            <ScrollArea className='w-full'>
              <div className='flex w-fit items-start gap-4 p-1 pr-4 pb-4'>
                <KanbanBoard className='flex items-start gap-4 p-0'>
                  {board.stages.map(stage => (
                    <FeatureColumn
                      key={stage.id}
                      value={stage.id}
                      title={stage.title}
                      tone={stage.tone}
                      cards={columns[stage.id] ?? []}
                      assigneeById={assigneeById}
                      onAddCard={() => {
                        const id = `feature-${generateId()}`

                        setDraftCard({
                          id,
                          title: '',
                          description: '',
                          meta: '0 accounts · Needs signal',
                          category: 'Intake',
                          categoryTone: 'info',
                          assigneeId: featureAssignees[0].id,
                          progress: 0,
                          progressLabel: 'Scoring',
                          votes: 0,
                          voteDirection: 'up',
                          status: stage.id,
                          tab: activeTab
                        })
                        setEditingCardId(id)
                      }}
                      onRenameColumn={setRenamingStageId}
                      onDeleteColumn={deleteColumn}
                      onOpenCard={setEditingCardId}
                    />
                  ))}
                </KanbanBoard>
              </div>
              <ScrollBar orientation='horizontal' />
            </ScrollArea>

            <KanbanOverlay>
              {({ value, variant }) => {
                if (variant === 'column') {
                  const stage = board.stages.find(item => item.id === String(value))

                  if (!stage) return null

                  return (
                    <FeatureColumn
                      value={stage.id}
                      title={stage.title}
                      tone={stage.tone}
                      cards={columns[stage.id] ?? []}
                      assigneeById={assigneeById}
                      isOverlay
                    />
                  )
                }

                const activeCard = board.cards.find(card => card.id === value)

                if (!activeCard) return null

                const activeCardStageTone =
                  board.stages.find(stage => stage.id === activeCard.status)?.tone ?? 'neutral'

                return (
                  <FeatureCard
                    card={activeCard}
                    assignee={assigneeById.get(activeCard.assigneeId)}
                    stageTone={activeCardStageTone}
                    isOverlay
                  />
                )
              }}
            </KanbanOverlay>
          </Kanban>
        </div>

        <FeatureFormDialog
          card={editingCard}
          stages={board.stages}
          open={!!editingCardId && !!editingCard}
          onOpenChange={open => {
            if (!open) {
              setEditingCardId(null)
              setDraftCard(null)
            }
          }}
          onSave={updates => {
            if (editingCardId) updateCard(editingCardId, updates)
            setEditingCardId(null)
          }}
          onDelete={deleteCard}
        />

        <ColumnRenameDialog
          open={!!renamingStageId && !!renamingStage}
          title={renamingStage?.title ?? ''}
          tone={renamingStage?.tone ?? 'neutral'}
          onOpenChange={open => {
            if (!open) setRenamingStageId(null)
          }}
          onSave={(title, tone) => {
            if (renamingStageId) renameColumn(renamingStageId, title, tone)
            setRenamingStageId(null)
          }}
        />
      </div>
    </section>
  )
}

export default KanbanApp07
