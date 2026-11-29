'use client'

// React Imports
import { useId, useMemo, useRef, useState } from 'react'

// Third-party Imports
import { DndContext, PointerSensor, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core'
import { restrictToParentElement, restrictToVerticalAxis } from '@dnd-kit/modifiers'
import { arrayMove, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'

// Type Imports
import type {
  GanttTaskColor,
  GanttTaskPriority,
  GanttTaskStatus
} from '@/components/shadcn-studio/blocks/gantt-chart-02/content/gantt-task-configs'
import type { TimeUnit } from '@/components/shadcn-studio/blocks/gantt-chart-02/content/gantt-timeline-engine'

// Component Imports
import { Button } from '@/components/ui/button'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { GanttTaskRow } from '@/components/shadcn-studio/blocks/gantt-chart-02/content/gantt-task-row'
import { GanttTaskDialog } from '@/components/shadcn-studio/blocks/gantt-chart-02/content/gantt-task-dialog'
import { GanttUserFilter } from '@/components/shadcn-studio/blocks/gantt-chart-02/content/gantt-user-filter'
import {
  GanttTimelineHeader,
  GanttTimelineRow,
  TIMELINE_HEADER_HEIGHT
} from '@/components/shadcn-studio/blocks/gantt-chart-02/content/gantt-timeline-view'
import {
  GANTT_ROW_MIN_WIDTH,
  getBarPosition,
  TIMELINE_ROW_HEIGHT,
  useGanttTimeline
} from '@/components/shadcn-studio/blocks/gantt-chart-02/content/gantt-timeline-engine'

// Util Imports
import { cn } from '@/lib/utils'

export type { GanttTaskStatus, GanttTaskPriority, GanttTaskColor }

export type GanttUser = {
  id: string
  name: string
  avatar: string
  initials: string
}

export type GanttTask = {
  id: string
  parentId: string | null
  title: string
  status: GanttTaskStatus
  priority: GanttTaskPriority
  assigneeIds: string[]
  dependsOn: string[]
  startDate: string
  dueDate: string
  progress: number
  color: GanttTaskColor
}

const TIME_UNITS = ['day', 'week', 'month', 'quarter'] as const

type Props = {
  tasks: GanttTask[]
  users: GanttUser[]
}

type FlatRow = { task: GanttTask; depth: number; hasChildren: boolean; childCount: number }

function collectWithAncestors(tasks: GanttTask[], matchIds: Set<string>) {
  const included = new Set(matchIds)
  const byId = new Map(tasks.map(task => [task.id, task]))

  let changed = true

  while (changed) {
    changed = false

    included.forEach(id => {
      const parentId = byId.get(id)?.parentId

      if (parentId && !included.has(parentId)) {
        included.add(parentId)
        changed = true
      }
    })
  }

  return included
}

function flattenTasks(tasks: GanttTask[], collapsedIds: Set<string>): FlatRow[] {
  const childrenByParent = new Map<string | null, GanttTask[]>()

  tasks.forEach(task => {
    const key = task.parentId
    const group = childrenByParent.get(key) ?? []

    group.push(task)
    childrenByParent.set(key, group)
  })

  const rows: FlatRow[] = []

  const walk = (parentId: string | null, depth: number) => {
    const children = childrenByParent.get(parentId) ?? []

    children.forEach(task => {
      const childCount = childrenByParent.get(task.id)?.length ?? 0
      const hasChildren = childCount > 0

      rows.push({ task, depth, hasChildren, childCount })

      if (hasChildren && !collapsedIds.has(task.id)) {
        walk(task.id, depth + 1)
      }
    })
  }

  walk(null, 0)

  return rows
}

const GanttChart02 = ({ tasks: initialTasks, users }: Props) => {
  const dndContextId = useId()

  // States
  const [tasks, setTasks] = useState<GanttTask[]>(initialTasks)
  const [timeUnit, setTimeUnit] = useState<TimeUnit>('week')
  const [selectedUserId, setSelectedUserId] = useState('')
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(new Set())
  const [dialogTask, setDialogTask] = useState<GanttTask | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)

  // Refs
  const leftScrollRef = useRef<HTMLDivElement>(null)
  const syncingRef = useRef(false)

  // Vars
  const timeline = useGanttTimeline(timeUnit)

  const visibleTasks = useMemo(() => {
    if (!selectedUserId) return tasks

    const matches = new Set(tasks.filter(task => task.assigneeIds.includes(selectedUserId)).map(task => task.id))
    const included = collectWithAncestors(tasks, matches)

    return tasks.filter(task => included.has(task.id))
  }, [tasks, selectedUserId])

  const rows = useMemo(() => flattenTasks(visibleTasks, collapsedIds), [visibleTasks, collapsedIds])

  // Handlers
  const toggleCollapse = (taskId: string) =>
    setCollapsedIds(current => {
      const next = new Set(current)

      if (next.has(taskId)) next.delete(taskId)
      else next.add(taskId)

      return next
    })

  const updateTask = (taskId: string, patch: Partial<GanttTask>) =>
    setTasks(current => current.map(task => (task.id === taskId ? { ...task, ...patch } : task)))

  const deleteTask = (taskId: string) => {
    const idsToRemove = new Set([taskId])
    let changed = true

    while (changed) {
      changed = false
      tasks.forEach(task => {
        if (task.parentId && idsToRemove.has(task.parentId) && !idsToRemove.has(task.id)) {
          idsToRemove.add(task.id)
          changed = true
        }
      })
    }

    setTasks(current =>
      current
        .filter(task => !idsToRemove.has(task.id))
        .map(task => ({ ...task, dependsOn: task.dependsOn.filter(id => !idsToRemove.has(id)) }))
    )

    if (dialogTask && idsToRemove.has(dialogTask.id)) {
      setDialogOpen(false)
      setDialogTask(null)
    }
  }

  const openEditDialog = (task: GanttTask) => {
    setDialogTask(task)
    setDialogOpen(true)
  }

  const openCreateDialog = () => {
    setDialogTask(null)
    setDialogOpen(true)
  }

  const closeDialog = () => {
    setDialogOpen(false)
    setDialogTask(null)
  }

  const handleSaveTask = (task: GanttTask) => {
    if (task.id) {
      updateTask(task.id, task)
    } else {
      setTasks(current => [...current, { ...task, id: `task-${Date.now()}` }])
    }

    closeDialog()
  }

  const handleBarCommit = (taskId: string, startDate: string, dueDate: string) => {
    updateTask(taskId, { startDate, dueDate })
  }

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }))

  const handleReorderRows = (event: DragEndEvent) => {
    const { active, over } = event

    if (!over || active.id === over.id) return

    const activeTask = tasks.find(task => task.id === active.id)
    const overTask = tasks.find(task => task.id === over.id)

    // Reordering is only meaningful within the same sibling group — dropping onto a task
    // at a different level would silently reparent it, which drag alone shouldn't do.
    if (!activeTask || !overTask || activeTask.parentId !== overTask.parentId) return

    setTasks(current => {
      const siblingIds = current.filter(task => task.parentId === activeTask.parentId).map(task => task.id)
      const oldIndex = siblingIds.indexOf(activeTask.id)
      const newIndex = siblingIds.indexOf(overTask.id)

      if (oldIndex === -1 || newIndex === -1) return current

      const reorderedSiblingIds = arrayMove(siblingIds, oldIndex, newIndex)
      const byId = new Map(current.map(task => [task.id, task]))
      let cursor = 0

      return current.map(task => {
        if (task.parentId !== activeTask.parentId) return task

        const nextId = reorderedSiblingIds[cursor]

        cursor += 1

        return byId.get(nextId)!
      })
    })
  }

  const handleLeftScroll = () => {
    if (syncingRef.current) {
      syncingRef.current = false

      return
    }

    if (leftScrollRef.current && timeline.ref.current) {
      syncingRef.current = true
      timeline.ref.current.scrollTop = leftScrollRef.current.scrollTop
    }
  }

  const handleRightScroll = () => {
    if (syncingRef.current) {
      syncingRef.current = false

      return
    }

    if (leftScrollRef.current && timeline.ref.current) {
      syncingRef.current = true
      leftScrollRef.current.scrollTop = timeline.ref.current.scrollTop
    }
  }

  return (
    <section className='p-3'>
      <div className='flex h-[calc(100dvh-2rem)] min-h-175 flex-col'>
        <div className='bg-card flex h-full flex-col overflow-hidden rounded-xl border'>
          <div className='flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3'>
            <div className='flex flex-wrap items-center gap-3'>
              <div className='flex gap-1.5'>
                <Button size='icon' variant='outline' aria-label='Previous' onClick={() => timeline.navigate('prev')}>
                  <IconPlaceholder
                    lucide='ChevronLeftIcon'
                    tabler='IconChevronLeft'
                    hugeicons='ArrowLeft01Icon'
                    phosphor='CaretLeftIcon'
                    remixicon='RiArrowLeftSLine'
                    className='size-4'
                  />
                </Button>
                <Button variant='outline' className='gap-1.5' onClick={timeline.goToday}>
                  <IconPlaceholder
                    lucide='CalendarIcon'
                    tabler='IconCalendar'
                    hugeicons='Calendar04Icon'
                    phosphor='CalendarBlankIcon'
                    remixicon='RiCalendarLine'
                    className='size-3.5'
                  />
                  Today
                </Button>
                <Button size='icon' variant='outline' aria-label='Next' onClick={() => timeline.navigate('next')}>
                  <IconPlaceholder
                    lucide='ChevronRightIcon'
                    tabler='IconChevronRight'
                    hugeicons='ArrowRight01Icon'
                    phosphor='CaretRightIcon'
                    remixicon='RiArrowRightSLine'
                    className='size-4'
                  />
                </Button>
              </div>

              <Select value={timeUnit} onValueChange={value => setTimeUnit(value as TimeUnit)}>
                <SelectTrigger className='w-28 capitalize'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TIME_UNITS.map(unit => (
                    <SelectItem key={unit} value={unit} className='capitalize'>
                      {unit}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className='flex items-center gap-2'>
              <GanttUserFilter users={users} selectedUserId={selectedUserId} onSelectUser={setSelectedUserId} />
              <Button className='gap-1.5' onClick={openCreateDialog}>
                <IconPlaceholder
                  lucide='PlusIcon'
                  tabler='IconPlus'
                  hugeicons='PlusSignIcon'
                  phosphor='PlusIcon'
                  remixicon='RiAddLine'
                  className='size-3.5'
                />
                Add new task
              </Button>
            </div>
          </div>

          <ResizablePanelGroup orientation='horizontal' className='min-h-0 flex-1'>
            <ResizablePanel defaultSize='22%' minSize='16%' className='bg-card @container flex min-h-0 flex-col'>
              <div
                ref={leftScrollRef}
                onScroll={handleLeftScroll}
                className='min-h-0 flex-1 overflow-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
              >
                <div
                  className={cn(
                    'bg-sidebar text-muted-foreground border-input sticky top-0 z-10 flex items-center gap-2 border-b px-2 text-xs font-medium',
                    TIMELINE_HEADER_HEIGHT,
                    GANTT_ROW_MIN_WIDTH
                  )}
                >
                  <span className='size-6 shrink-0' />
                  <span className='size-2 shrink-0' />
                  <span className='min-w-0 flex-1'>Name</span>
                  <span className='hidden w-20 shrink-0 @sm:inline'>Status</span>
                  <span className='size-6 shrink-0' />
                  <span className='hidden w-16 shrink-0 text-right @md:inline'>Due date</span>
                  <span className='size-6 shrink-0' />
                </div>
                <DndContext
                  id={dndContextId}
                  sensors={sensors}
                  modifiers={[restrictToVerticalAxis, restrictToParentElement]}
                  onDragEnd={handleReorderRows}
                >
                  <SortableContext items={rows.map(row => row.task.id)} strategy={verticalListSortingStrategy}>
                    {rows.map(({ task, depth, hasChildren, childCount }) => (
                      <GanttTaskRow
                        key={task.id}
                        task={task}
                        depth={depth}
                        hasChildren={hasChildren}
                        childCount={childCount}
                        collapsed={collapsedIds.has(task.id)}
                        onToggleCollapse={toggleCollapse}
                        users={users}
                        onOpen={openEditDialog}
                        onUpdate={updateTask}
                        onDelete={deleteTask}
                      />
                    ))}
                  </SortableContext>
                </DndContext>
              </div>
            </ResizablePanel>

            <ResizableHandle withHandle />

            <ResizablePanel defaultSize='78%' minSize='45%' className='flex min-h-0 flex-col'>
              <div
                ref={timeline.ref}
                data-gantt-scroll-root
                onScroll={handleRightScroll}
                className='min-h-0 flex-1 overflow-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
              >
                <div className='relative min-w-max'>
                  <GanttTimelineHeader units={timeline.units} unit={timeUnit} />
                  {rows.map(({ task, hasChildren }) => (
                    <GanttTimelineRow
                      key={task.id}
                      task={task}
                      units={timeline.units}
                      unit={timeUnit}
                      position={getBarPosition(task.startDate, task.dueDate, timeline.units, timeUnit)}
                      hasChildren={hasChildren}
                      users={users}
                      onEditDetails={openEditDialog}
                      onUpdate={updateTask}
                      onDelete={deleteTask}
                      onCommit={handleBarCommit}
                    />
                  ))}
                  {rows.length === 0 && (
                    <div
                      className={cn(
                        'text-muted-foreground flex items-center justify-center text-sm',
                        TIMELINE_ROW_HEIGHT
                      )}
                    >
                      No tasks
                    </div>
                  )}
                </div>
              </div>
            </ResizablePanel>
          </ResizablePanelGroup>
        </div>
      </div>

      <GanttTaskDialog
        task={dialogTask}
        open={dialogOpen}
        users={users}
        allTasks={tasks}
        onClose={closeDialog}
        onSave={handleSaveTask}
        onDelete={deleteTask}
      />
    </section>
  )
}

export default GanttChart02
