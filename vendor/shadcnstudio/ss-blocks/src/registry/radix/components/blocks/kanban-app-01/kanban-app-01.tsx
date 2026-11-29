'use client'

import { useState } from 'react'

import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { Kanban, KanbanAddColumn, KanbanBoard, KanbanOverlay } from '@/components/ui/kanban-component'
import { ColumnEditDialog } from '@/components/shadcn-studio/blocks/kanban-app-01/content/column-edit-dialog'
import { TaskCard } from '@/components/shadcn-studio/blocks/kanban-app-01/content/task-card'
import { TaskColumn } from '@/components/shadcn-studio/blocks/kanban-app-01/content/task-column'
import { TaskEditDialog } from '@/components/shadcn-studio/blocks/kanban-app-01/content/task-edit-dialog'

export type KanbanPriority = 'low' | 'medium' | 'high'

export interface KanbanAssignee {
  name: string
  avatar?: string
}

export interface KanbanTask {
  id: string
  title: string
  description?: string
  priority: KanbanPriority
  dueDate?: string
  image?: string
  assignees?: KanbanAssignee[]
}

export interface KanbanColumnData {
  id: string
  title: string
  tasks: KanbanTask[]
}

export interface KanbanAppData {
  columns: KanbanColumnData[]
  teamMembers: KanbanAssignee[]
}

interface KanbanApp01Props {
  data: KanbanAppData
}

const generateId = () => Math.random().toString(36).slice(2, 9)

const KanbanApp01 = ({ data }: KanbanApp01Props) => {
  const [columns, setColumns] = useState<Record<string, KanbanTask[]>>(() =>
    Object.fromEntries(data.columns.map(column => [column.id, column.tasks]))
  )

  const [columnTitles, setColumnTitles] = useState<Record<string, string>>(() =>
    Object.fromEntries(data.columns.map(column => [column.id, column.title]))
  )

  const [editingTask, setEditingTask] = useState<{ columnId: string; taskId: string } | null>(null)
  const [editingColumnId, setEditingColumnId] = useState<string | null>(null)

  const orderedColumnIds = Object.keys(columns)

  const editingTaskData = editingTask
    ? (columns[editingTask.columnId]?.find(task => task.id === editingTask.taskId) ?? null)
    : null

  function isDuplicateColumnTitle(title: string, excludeColumnId?: string) {
    const normalized = title.trim().toLowerCase()

    return Object.entries(columnTitles).some(
      ([id, existing]) => id !== excludeColumnId && existing.trim().toLowerCase() === normalized
    )
  }

  function validateNewColumnTitle(title: string) {
    if (isDuplicateColumnTitle(title)) return 'A column with this name already exists.'

    return undefined
  }

  function addColumn(title: string) {
    const trimmed = title.trim()

    if (!trimmed || isDuplicateColumnTitle(trimmed)) return

    const id = `${trimmed.toLowerCase().replace(/\s+/g, '-')}-${generateId()}`

    setColumnTitles(prev => ({ ...prev, [id]: trimmed }))
    setColumns(prev => ({ ...prev, [id]: [] }))
  }

  function addCard(columnId: string, title: string) {
    const newTask: KanbanTask = {
      id: `task-${generateId()}`,
      title,
      priority: 'medium'
    }

    setColumns(prev => ({
      ...prev,
      [columnId]: [...(prev[columnId] ?? []), newTask]
    }))
  }

  function deleteCard(columnId: string, taskId: string) {
    setColumns(prev => ({
      ...prev,
      [columnId]: (prev[columnId] ?? []).filter(task => task.id !== taskId)
    }))

    setEditingTask(current => (current?.taskId === taskId ? null : current))
  }

  function deleteColumn(columnId: string) {
    setColumns(prev => Object.fromEntries(Object.entries(prev).filter(([id]) => id !== columnId)))
    setColumnTitles(prev => Object.fromEntries(Object.entries(prev).filter(([id]) => id !== columnId)))
    setEditingColumnId(current => (current === columnId ? null : current))
    setEditingTask(current => (current?.columnId === columnId ? null : current))
  }

  return (
    <section className='p-3 2xl:py-16'>
      <div className='mx-auto max-w-7xl 2xl:px-6'>
        <Kanban value={columns} onValueChange={setColumns} getItemValue={(task: KanbanTask) => task.id}>
          <ScrollArea className='w-full'>
            <div className='flex items-start gap-4 p-1 pb-4'>
              <KanbanBoard className='flex items-start gap-4 p-0'>
                {orderedColumnIds.map(columnId => (
                  <TaskColumn
                    key={columnId}
                    value={columnId}
                    title={columnTitles[columnId] ?? columnId}
                    tasks={columns[columnId] ?? []}
                    onEditColumn={setEditingColumnId}
                    onDeleteColumn={deleteColumn}
                    onEditCard={(colId, taskId) => setEditingTask({ columnId: colId, taskId })}
                    onDeleteCard={deleteCard}
                    onAddCard={addCard}
                  />
                ))}
              </KanbanBoard>

              <KanbanAddColumn onAdd={addColumn} validate={validateNewColumnTitle} />
            </div>
            <ScrollBar orientation='horizontal' />
          </ScrollArea>

          <KanbanOverlay>
            {({ value, variant }) => {
              if (variant === 'column') {
                const columnId = String(value)

                return (
                  <TaskColumn
                    value={columnId}
                    title={columnTitles[columnId] ?? columnId}
                    tasks={columns[columnId] ?? []}
                    isOverlay
                  />
                )
              }

              const activeTask = Object.values(columns)
                .flat()
                .find(task => task.id === value)

              if (!activeTask) return null

              return <TaskCard task={activeTask} isOverlay />
            }}
          </KanbanOverlay>
        </Kanban>

        <TaskEditDialog
          task={editingTaskData}
          open={!!editingTask && !!editingTaskData}
          onOpenChange={open => {
            if (!open) setEditingTask(null)
          }}
          teamMembers={data.teamMembers}
        />

        <ColumnEditDialog
          title={editingColumnId ? (columnTitles[editingColumnId] ?? editingColumnId) : ''}
          open={!!editingColumnId}
          onOpenChange={open => {
            if (!open) setEditingColumnId(null)
          }}
        />
      </div>
    </section>
  )
}

export default KanbanApp01
