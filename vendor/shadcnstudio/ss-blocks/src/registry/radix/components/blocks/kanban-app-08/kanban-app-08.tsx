'use client'

// React Imports
import { useMemo, useState } from 'react'

// Third-party Imports
import { rectSortingStrategy, SortableContext } from '@dnd-kit/sortable'
import { toast } from 'sonner'

// Component Imports
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { Kanban, KanbanOverlay } from '@/components/ui/kanban-component'
import { BoardHeader, ColumnHeaderRow } from '@/components/shadcn-studio/blocks/kanban-app-08/content/board-header'
import { ColumnEditDialog } from '@/components/shadcn-studio/blocks/kanban-app-08/content/column-edit-dialog'
import { LaneRow } from '@/components/shadcn-studio/blocks/kanban-app-08/content/lane-row'
import { TaskCard } from '@/components/shadcn-studio/blocks/kanban-app-08/content/task-card'
import {
  TaskFormDialog,
  type TaskFormValues
} from '@/components/shadcn-studio/blocks/kanban-app-08/content/task-form-dialog'
import {
  workstreamCards,
  workstreamColumns,
  workstreamLanes,
  workstreamMembers,
  containerId,
  parseContainerId,
  type StageTone,
  type WorkstreamCard,
  type WorkstreamColumn
} from '@/components/shadcn-studio/blocks/kanban-app-08/content/board-configs'

export * from '@/components/shadcn-studio/blocks/kanban-app-08/content/board-configs'

const generateId = () => Math.random().toString(36).slice(2, 9)

const KanbanApp08 = () => {
  // States
  const [columnDefs, setColumnDefs] = useState<WorkstreamColumn[]>(workstreamColumns)
  const [cards, setCards] = useState<WorkstreamCard[]>(workstreamCards)
  const [collapsedLaneIds, setCollapsedLaneIds] = useState<Set<string>>(new Set(['developer-platform']))
  const [renamingColumnId, setRenamingColumnId] = useState<string | null>(null)
  const [addingColumnId, setAddingColumnId] = useState<string | null>(null)
  const [editingCardId, setEditingCardId] = useState<string | null>(null)

  // Vars
  const memberById = useMemo(() => new Map(workstreamMembers.map(member => [member.id, member])), [])
  const columnIds = useMemo(() => columnDefs.map(column => column.id), [columnDefs])

  const containers = useMemo(
    () => workstreamLanes.flatMap(lane => columnIds.map(columnId => containerId(lane.id, columnId))),
    [columnIds]
  )

  const cardsByContainer = useMemo(() => {
    const grouped = Object.fromEntries(containers.map(id => [id, [] as WorkstreamCard[]])) as Record<
      string,
      WorkstreamCard[]
    >

    cards.forEach(card => {
      const cellId = containerId(card.laneId, card.columnId)

      if (grouped[cellId]) grouped[cellId].push(card)
    })

    return grouped
  }, [cards, containers])

  const countByColumn = useMemo(() => {
    const counts: Record<string, number> = {}

    cards.forEach(card => {
      counts[card.columnId] = (counts[card.columnId] ?? 0) + 1
    })

    return counts
  }, [cards])

  const renamingColumn = columnDefs.find(column => column.id === renamingColumnId) ?? null
  const addingColumn = columnDefs.find(column => column.id === addingColumnId) ?? null
  const editingCard = cards.find(card => card.id === editingCardId) ?? null
  const allCollapsed = collapsedLaneIds.size === workstreamLanes.length

  function toggleLane(laneId: string) {
    setCollapsedLaneIds(prev => {
      const next = new Set(prev)

      if (next.has(laneId)) {
        next.delete(laneId)
      } else {
        next.add(laneId)
      }

      return next
    })
  }

  function toggleCollapseAll() {
    setCollapsedLaneIds(allCollapsed ? new Set() : new Set(workstreamLanes.map(lane => lane.id)))
  }

  function createCard(columnId: string, values: TaskFormValues) {
    setCards(prev => [
      ...prev,
      {
        id: `task_${generateId()}`,
        title: values.title,
        tag: values.tag,
        tagTone: values.tagTone,
        identifier: `NEW-${prev.length + 1}`,
        points: values.points,
        assigneeId: values.assigneeId,
        laneId: values.laneId,
        columnId
      }
    ])
  }

  function updateCard(cardId: string, values: TaskFormValues) {
    setCards(prev =>
      prev.map(card =>
        card.id === cardId
          ? {
              ...card,
              title: values.title,
              tag: values.tag,
              tagTone: values.tagTone,
              points: values.points,
              assigneeId: values.assigneeId,
              laneId: values.laneId
            }
          : card
      )
    )
  }

  function deleteCard(cardId: string) {
    setCards(prev => prev.filter(card => card.id !== cardId))
  }

  function renameColumn(columnId: string, title: string, tone: StageTone) {
    setColumnDefs(prev => prev.map(column => (column.id === columnId ? { ...column, title, tone } : column)))
  }

  function deleteColumn(columnId: string) {
    setColumnDefs(prev => prev.filter(column => column.id !== columnId))
    setCards(prev => prev.filter(card => card.columnId !== columnId))
  }

  function requestDeleteColumn(columnId: string) {
    const occupied = countByColumn[columnId] ?? 0

    if (occupied) {
      toast.error(`Move the ${occupied} ${occupied === 1 ? 'card' : 'cards'} out of this column first.`)

      return
    }

    deleteColumn(columnId)
  }

  function handleValueChange(next: Record<string, WorkstreamCard[]>) {
    setCards(prev => {
      const visibleIds = new Set(
        Object.values(next)
          .flat()
          .map(card => card.id)
      )

      const untouched = prev.filter(card => !visibleIds.has(card.id))

      const moved = Object.entries(next).flatMap(([cellId, cellCards]) => {
        const { laneId, columnId } = parseContainerId(cellId)

        return cellCards.map(card =>
          card.laneId === laneId && card.columnId === columnId ? card : { ...card, laneId, columnId }
        )
      })

      return [...untouched, ...moved]
    })
  }

  return (
    <section className='2xl:py-8'>
      <div className='mx-auto flex max-w-7xl flex-col'>
        <BoardHeader allCollapsed={allCollapsed} onToggleCollapseAll={toggleCollapseAll} />

        <div className='p-3 2xl:px-6'>
          <Kanban
            value={cardsByContainer}
            onValueChange={handleValueChange}
            getItemValue={(card: WorkstreamCard) => card.id}
          >
            <ScrollArea className='w-full lg:max-h-[70vh]'>
              <SortableContext items={containers} strategy={rectSortingStrategy}>
                <div className='flex min-w-fit flex-col gap-3 p-1 pb-4'>
                  <ColumnHeaderRow
                    columns={columnDefs}
                    countByColumn={countByColumn}
                    onAddCard={setAddingColumnId}
                    onRenameColumn={setRenamingColumnId}
                    onDeleteColumn={requestDeleteColumn}
                  />

                  <div className='flex flex-col gap-4'>
                    {workstreamLanes.map(lane => (
                      <LaneRow
                        key={lane.id}
                        lane={lane}
                        columns={columnDefs}
                        cardsByContainer={cardsByContainer}
                        memberById={memberById}
                        isCollapsed={collapsedLaneIds.has(lane.id)}
                        onToggleCollapse={toggleLane}
                        onOpenCard={setEditingCardId}
                      />
                    ))}
                  </div>
                </div>
              </SortableContext>
              <ScrollBar orientation='horizontal' />
            </ScrollArea>

            <KanbanOverlay>
              {({ value }) => {
                const activeCard = cards.find(card => card.id === value)

                if (!activeCard) return null

                return <TaskCard card={activeCard} assignee={memberById.get(activeCard.assigneeId)} isOverlay />
              }}
            </KanbanOverlay>
          </Kanban>
        </div>

        <ColumnEditDialog
          open={!!renamingColumnId && !!renamingColumn}
          title={renamingColumn?.title ?? ''}
          tone={renamingColumn?.tone ?? 'neutral'}
          onOpenChange={open => {
            if (!open) setRenamingColumnId(null)
          }}
          onSave={(title, tone) => {
            if (renamingColumnId) renameColumn(renamingColumnId, title, tone)
            setRenamingColumnId(null)
          }}
        />

        <TaskFormDialog
          open={(!!addingColumnId && !!addingColumn) || (!!editingCardId && !!editingCard)}
          column={addingColumn}
          card={editingCard}
          onOpenChange={open => {
            if (!open) {
              setAddingColumnId(null)
              setEditingCardId(null)
            }
          }}
          onCreate={values => {
            if (addingColumnId) createCard(addingColumnId, values)
            setAddingColumnId(null)
          }}
          onSave={(cardId, values) => {
            updateCard(cardId, values)
            setEditingCardId(null)
          }}
          onDelete={cardId => {
            deleteCard(cardId)
            setEditingCardId(null)
          }}
        />
      </div>
    </section>
  )
}

export default KanbanApp08
