'use client'

// React Imports
import { useMemo, useState } from 'react'

// Third-party Imports
import { toast } from 'sonner'

// Component Imports
import { Card } from '@/components/ui/card'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import {
  Kanban,
  KanbanBoard,
  KanbanColumn,
  KanbanColumnContent,
  KanbanOverlay
} from '@/components/ui/kanban-component'
import { BoardHeader, ColumnHeaderRow } from '@/components/shadcn-studio/blocks/kanban-app-09/content/board-header'
import { ColumnEditDialog } from '@/components/shadcn-studio/blocks/kanban-app-09/content/column-edit-dialog'
import { SprintCard } from '@/components/shadcn-studio/blocks/kanban-app-09/content/sprint-card'
import {
  TaskFormDialog,
  type TaskFormValues
} from '@/components/shadcn-studio/blocks/kanban-app-09/content/task-form-dialog'
import {
  sprintCards,
  sprintColumns,
  sprintMembers,
  sumPoints,
  type SprintCardData,
  type SprintColumn,
  type StageTone
} from '@/components/shadcn-studio/blocks/kanban-app-09/content/board-configs'

export * from '@/components/shadcn-studio/blocks/kanban-app-09/content/board-configs'

const generateId = () => Math.random().toString(36).slice(2, 9)

const KanbanApp09 = () => {
  // States
  const [columnDefs, setColumnDefs] = useState<SprintColumn[]>(sprintColumns)
  const [cards, setCards] = useState<SprintCardData[]>(sprintCards)
  const [colorEditColumnId, setColorEditColumnId] = useState<string | null>(null)
  const [addingColumnId, setAddingColumnId] = useState<string | null>(null)
  const [editingCardId, setEditingCardId] = useState<string | null>(null)

  // Vars
  const memberById = useMemo(() => new Map(sprintMembers.map(member => [member.id, member])), [])
  const columnIds = useMemo(() => columnDefs.map(column => column.id), [columnDefs])

  const cardsByColumn = useMemo(() => {
    const grouped = Object.fromEntries(columnIds.map(id => [id, [] as SprintCardData[]])) as Record<
      string,
      SprintCardData[]
    >

    cards.forEach(card => {
      if (grouped[card.columnId]) grouped[card.columnId].push(card)
    })

    return grouped
  }, [cards, columnIds])

  const pointsByColumn = useMemo(() => {
    const totals: Record<string, number> = {}

    columnIds.forEach(id => {
      totals[id] = sumPoints(cardsByColumn[id] ?? [])
    })

    return totals
  }, [cardsByColumn, columnIds])

  const committedPts = useMemo(() => sumPoints(cards), [cards])
  const acceptedPts = pointsByColumn['accepted'] ?? 0
  const burnedPct = committedPts ? Math.round((acceptedPts / committedPts) * 100) : 0
  const remainingPts = committedPts - acceptedPts

  const colorEditColumn = columnDefs.find(column => column.id === colorEditColumnId) ?? null
  const addingColumn = columnDefs.find(column => column.id === addingColumnId) ?? null
  const editingCard = cards.find(card => card.id === editingCardId) ?? null
  const editingCardColumn = columnDefs.find(column => column.id === editingCard?.columnId) ?? null

  function createCard(columnId: string, values: TaskFormValues) {
    setCards(prev => [
      ...prev,
      {
        id: `sprint_${generateId()}`,
        identifier: `NEW-${prev.length + 1}`,
        title: values.title,
        points: values.points,
        assigneeId: values.assigneeId,
        columnId
      }
    ])
  }

  function updateCard(cardId: string, values: TaskFormValues) {
    setCards(prev => prev.map(card => (card.id === cardId ? { ...card, ...values } : card)))
  }

  function deleteCard(cardId: string) {
    setCards(prev => prev.filter(card => card.id !== cardId))
  }

  function updateColumnTone(columnId: string, tone: StageTone) {
    setColumnDefs(prev => prev.map(column => (column.id === columnId ? { ...column, tone } : column)))
  }

  function deleteColumn(columnId: string) {
    setColumnDefs(prev => prev.filter(column => column.id !== columnId))
    setCards(prev => prev.filter(card => card.columnId !== columnId))
  }

  function requestDeleteColumn(columnId: string) {
    const occupied = cardsByColumn[columnId]?.length ?? 0

    if (occupied) {
      toast.error(`Move the ${occupied} ${occupied === 1 ? 'card' : 'cards'} out of this column first.`)

      return
    }

    deleteColumn(columnId)
  }

  function handleValueChange(next: Record<string, SprintCardData[]>) {
    setCards(prev => {
      const visibleIds = new Set(
        Object.values(next)
          .flat()
          .map(card => card.id)
      )

      const untouched = prev.filter(card => !visibleIds.has(card.id))

      const moved = Object.entries(next).flatMap(([columnId, columnCards]) =>
        columnCards.map(card => (card.columnId === columnId ? card : { ...card, columnId }))
      )

      return [...untouched, ...moved]
    })
  }

  return (
    <section className='2xl:py-8'>
      <div className='mx-auto flex max-w-7xl flex-col'>
        <BoardHeader
          committedPts={committedPts}
          acceptedPts={acceptedPts}
          burnedPct={burnedPct}
          remainingPts={remainingPts}
        />

        <div className='py-3'>
          <Kanban
            value={cardsByColumn}
            onValueChange={handleValueChange}
            getItemValue={(card: SprintCardData) => card.id}
          >
            <ScrollArea className='w-full lg:max-h-[70vh]'>
              <div className='flex min-w-fit flex-col gap-3 pb-3'>
                <ColumnHeaderRow
                  columns={columnDefs}
                  pointsByColumn={pointsByColumn}
                  totalPoints={committedPts}
                  onAddCard={setAddingColumnId}
                  onChangeColumnColor={setColorEditColumnId}
                  onDeleteColumn={requestDeleteColumn}
                />

                <KanbanBoard className='grid grid-cols-[repeat(4,minmax(14rem,1fr))] gap-3 px-3 sm:grid-cols-[repeat(4,minmax(14rem,1fr))] 2xl:px-6'>
                  {columnDefs.map(column => (
                    <KanbanColumn key={column.id} value={column.id} className='min-w-56'>
                      <Card className='bg-muted gap-2 p-2 shadow-none'>
                        <KanbanColumnContent
                          value={column.id}
                          items={(cardsByColumn[column.id] ?? []).map(card => card.id)}
                          className='flex min-h-14 flex-col gap-2'
                        >
                          {(cardsByColumn[column.id] ?? []).map(card => (
                            <SprintCard
                              key={card.id}
                              card={card}
                              assignee={memberById.get(card.assigneeId)}
                              onOpen={() => setEditingCardId(card.id)}
                            />
                          ))}
                        </KanbanColumnContent>
                      </Card>
                    </KanbanColumn>
                  ))}
                </KanbanBoard>
              </div>
              <ScrollBar orientation='horizontal' />
            </ScrollArea>

            <KanbanOverlay>
              {({ value }) => {
                const activeCard = cards.find(card => card.id === value)

                if (!activeCard) return null

                return <SprintCard card={activeCard} assignee={memberById.get(activeCard.assigneeId)} isOverlay />
              }}
            </KanbanOverlay>
          </Kanban>
        </div>

        <ColumnEditDialog
          open={!!colorEditColumnId && !!colorEditColumn}
          tone={colorEditColumn?.tone ?? 'neutral'}
          onOpenChange={open => {
            if (!open) setColorEditColumnId(null)
          }}
          onSave={tone => {
            if (colorEditColumnId) updateColumnTone(colorEditColumnId, tone)
            setColorEditColumnId(null)
          }}
        />

        <TaskFormDialog
          open={!!addingColumnId && !!addingColumn}
          column={addingColumn}
          onOpenChange={open => {
            if (!open) setAddingColumnId(null)
          }}
          onCreate={values => {
            if (addingColumnId) createCard(addingColumnId, values)
            setAddingColumnId(null)
          }}
        />

        <TaskFormDialog
          open={!!editingCardId && !!editingCard && !!editingCardColumn}
          column={editingCardColumn}
          card={editingCard}
          onOpenChange={open => {
            if (!open) setEditingCardId(null)
          }}
          onSave={(cardId, values) => {
            updateCard(cardId, values)
            setEditingCardId(null)
          }}
          onDelete={deleteCard}
        />
      </div>
    </section>
  )
}

export default KanbanApp09
