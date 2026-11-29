'use client'

// React Imports
import { useEffect, useState } from 'react'

// Third-party Imports
import { format, isBefore } from 'date-fns'

// Type Imports
import type { GanttTask, GanttUser } from '@/components/shadcn-studio/blocks/gantt-chart-02/gantt-chart-02'
import type {
  GanttTaskPriority,
  GanttTaskStatus,
  GanttTaskColor
} from '@/components/shadcn-studio/blocks/gantt-chart-02/content/gantt-task-configs'

// Component Imports
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor
} from '@/components/ui/combobox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import {
  COLOR_OPTIONS,
  PRIORITY_OPTIONS,
  STATUS_OPTIONS
} from '@/components/shadcn-studio/blocks/gantt-chart-02/content/gantt-task-configs'

// Util Imports
import { cn } from '@/lib/utils'

type Props = {
  task: GanttTask | null
  open: boolean
  users: GanttUser[]
  allTasks: GanttTask[]
  onClose: () => void
  onSave: (task: GanttTask) => void
  onDelete: (taskId: string) => void
}

const emptyDraft = () => ({
  title: '',
  status: 'todo' as GanttTaskStatus,
  priority: 'medium' as GanttTaskPriority,
  assigneeIds: [] as string[],
  dependsOn: [] as string[],
  startDate: format(new Date(), 'yyyy-MM-dd'),
  dueDate: format(new Date(), 'yyyy-MM-dd'),
  progress: 0,
  color: 'blue' as GanttTaskColor
})

export function GanttTaskDialog({ task, open, users, allTasks, onClose, onSave, onDelete }: Props) {
  const [draft, setDraft] = useState(emptyDraft())
  const [error, setError] = useState<string | null>(null)
  const assigneeAnchor = useComboboxAnchor()
  const dependsOnAnchor = useComboboxAnchor()

  useEffect(() => {
    if (!open) return

    setError(null)

    if (task) {
      setDraft({
        title: task.title,
        status: task.status,
        priority: task.priority,
        assigneeIds: task.assigneeIds,
        dependsOn: task.dependsOn,
        startDate: task.startDate,
        dueDate: task.dueDate,
        progress: task.progress,
        color: task.color
      })
    } else {
      setDraft(emptyDraft())
    }
  }, [task, open])

  const handleSave = () => {
    if (isBefore(new Date(draft.dueDate), new Date(draft.startDate))) {
      setError('Due date cannot be before the start date')

      return
    }

    onSave({
      id: task?.id ?? '',
      parentId: task?.parentId ?? null,
      title: draft.title.trim() || 'Untitled task',
      status: draft.status,
      priority: draft.priority,
      assigneeIds: draft.assigneeIds,
      dependsOn: draft.dependsOn,
      startDate: draft.startDate,
      dueDate: draft.dueDate,
      progress: draft.progress,
      color: draft.color
    })
  }

  const dependencyOptions = allTasks.filter(candidate => candidate.id !== task?.id)

  return (
    <Dialog open={open} onOpenChange={isOpen => !isOpen && onClose()}>
      <DialogContent className='flex max-h-[calc(100dvh-2rem)] flex-col overflow-hidden sm:max-w-106.25'>
        <DialogHeader>
          <DialogTitle>{task ? 'Edit Task' : 'Create Task'}</DialogTitle>
          <DialogDescription>Update the task details below.</DialogDescription>
        </DialogHeader>

        <div className='min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-1 pb-1'>
          {error && <div className='bg-destructive/15 text-destructive rounded-md px-3 py-2 text-sm'>{error}</div>}

          <div className='*:not-first:mt-1.5'>
            <Label htmlFor='task-title'>Title</Label>
            <Input
              id='task-title'
              value={draft.title}
              onChange={e => setDraft(current => ({ ...current, title: e.target.value }))}
            />
          </div>

          <div className='*:not-first:mt-1.5'>
            <Label htmlFor='task-status'>Status</Label>
            <Select
              value={draft.status}
              onValueChange={value => setDraft(current => ({ ...current, status: value as GanttTaskStatus }))}
            >
              <SelectTrigger id='task-status' className='w-full'>
                <SelectValue>
                  {(value: GanttTaskStatus) => {
                    const option = STATUS_OPTIONS.find(candidate => candidate.value === value)

                    return (
                      option && (
                        <span className='flex items-center gap-2'>
                          {option.icon}
                          {option.label}
                        </span>
                      )
                    )
                  }}
                </SelectValue>
              </SelectTrigger>
              <SelectContent className='p-1'>
                {STATUS_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    <span className='flex items-center gap-2'>
                      {option.icon}
                      {option.label}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className='*:not-first:mt-1.5'>
            <Label htmlFor='task-priority'>Priority</Label>
            <Select
              value={draft.priority}
              onValueChange={value => setDraft(current => ({ ...current, priority: value as GanttTaskPriority }))}
            >
              <SelectTrigger id='task-priority' className='w-full'>
                <SelectValue>
                  {(value: GanttTaskPriority) => {
                    const option = PRIORITY_OPTIONS.find(candidate => candidate.value === value)

                    return (
                      option && (
                        <span className='flex items-center gap-2'>
                          {option.icon}
                          {option.label}
                        </span>
                      )
                    )
                  }}
                </SelectValue>
              </SelectTrigger>
              <SelectContent className='p-1'>
                {PRIORITY_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    <span className='flex items-center gap-2'>
                      {option.icon}
                      {option.label}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className='*:not-first:mt-1.5'>
            <Label htmlFor='task-assignee'>Assignee</Label>
            <Combobox
              multiple
              id='task-assignee'
              items={users.map(user => user.id)}
              value={draft.assigneeIds}
              onValueChange={(values: string[]) => setDraft(current => ({ ...current, assigneeIds: values }))}
            >
              <ComboboxChips ref={assigneeAnchor}>
                <ComboboxValue>
                  {(values: string[]) => (
                    <>
                      {values.map(id => {
                        const user = users.find(candidate => candidate.id === id)

                        return <ComboboxChip key={id}>{user?.name ?? id}</ComboboxChip>
                      })}
                      <ComboboxChipsInput placeholder={values.length === 0 ? 'Add assignees...' : ''} />
                    </>
                  )}
                </ComboboxValue>
              </ComboboxChips>
              {/* This Dialog stays modal (default overlay/focus-trap kept) — the base-ui Combobox
                  popup portals to document.body outside Radix's dismissable-layer branches, so
                  it would otherwise inherit the modal's `body { pointer-events: none }` lockout
                  and swallow every click. Re-enabling it here is scoped to just this popup. */}
              <ComboboxContent anchor={assigneeAnchor} className='pointer-events-auto'>
                <ComboboxEmpty>No user found.</ComboboxEmpty>
                <ComboboxList>
                  {(id: string) => {
                    const user = users.find(candidate => candidate.id === id)

                    return (
                      <ComboboxItem key={id} value={id}>
                        <span className='flex items-center gap-2'>
                          <Avatar size='sm'>
                            <AvatarImage src={`${user?.avatar}?width=32&format=auto`} alt={user?.name} loading='lazy' />
                            <AvatarFallback className='text-[9px]'>{user?.initials}</AvatarFallback>
                          </Avatar>
                          {user?.name ?? id}
                        </span>
                      </ComboboxItem>
                    )
                  }}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
          </div>

          <div className='*:not-first:mt-1.5'>
            <Label htmlFor='task-depends-on'>Depends on</Label>
            <Combobox
              multiple
              id='task-depends-on'
              items={dependencyOptions.map(candidate => candidate.id)}
              value={draft.dependsOn}
              onValueChange={(values: string[]) => setDraft(current => ({ ...current, dependsOn: values }))}
            >
              <ComboboxChips ref={dependsOnAnchor}>
                <ComboboxValue>
                  {(values: string[]) => (
                    <>
                      {values.map(id => {
                        const predecessor = allTasks.find(candidate => candidate.id === id)

                        return <ComboboxChip key={id}>{predecessor?.title ?? id}</ComboboxChip>
                      })}
                      <ComboboxChipsInput placeholder={values.length === 0 ? 'Add predecessors...' : ''} />
                    </>
                  )}
                </ComboboxValue>
              </ComboboxChips>
              <ComboboxContent anchor={dependsOnAnchor} className='pointer-events-auto'>
                <ComboboxEmpty>No task found.</ComboboxEmpty>
                <ComboboxList>
                  {(id: string) => {
                    const predecessor = allTasks.find(candidate => candidate.id === id)

                    return (
                      <ComboboxItem key={id} value={id}>
                        {predecessor?.title ?? id}
                      </ComboboxItem>
                    )
                  }}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
          </div>

          <div className='flex gap-4'>
            <div className='flex-1 *:not-first:mt-1.5'>
              <Label htmlFor='task-start'>Start</Label>
              <Popover>
                <PopoverTrigger
                  render={
                    <Button id='task-start' variant='outline' className='w-full justify-start gap-2 px-3 font-normal' />
                  }
                >
                  <IconPlaceholder
                    lucide='CalendarIcon'
                    tabler='IconCalendar'
                    hugeicons='Calendar04Icon'
                    phosphor='CalendarBlankIcon'
                    remixicon='RiCalendarLine'
                    className='text-muted-foreground size-4 shrink-0'
                  />
                  <span className='truncate'>{format(new Date(draft.startDate), 'MMM d, yyyy')}</span>
                </PopoverTrigger>
                <PopoverContent className='w-auto p-0' align='start'>
                  <Calendar
                    mode='single'
                    selected={new Date(draft.startDate)}
                    defaultMonth={new Date(draft.startDate)}
                    disabled={{ after: new Date(draft.dueDate) }}
                    onSelect={date =>
                      date && setDraft(current => ({ ...current, startDate: format(date, 'yyyy-MM-dd') }))
                    }
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className='flex-1 *:not-first:mt-1.5'>
              <Label htmlFor='task-due'>Due</Label>
              <Popover>
                <PopoverTrigger
                  render={
                    <Button id='task-due' variant='outline' className='w-full justify-start gap-2 px-3 font-normal' />
                  }
                >
                  <IconPlaceholder
                    lucide='CalendarIcon'
                    tabler='IconCalendar'
                    hugeicons='Calendar04Icon'
                    phosphor='CalendarBlankIcon'
                    remixicon='RiCalendarLine'
                    className='text-muted-foreground size-4 shrink-0'
                  />
                  <span className='truncate'>{format(new Date(draft.dueDate), 'MMM d, yyyy')}</span>
                </PopoverTrigger>
                <PopoverContent className='w-auto p-0' align='start'>
                  <Calendar
                    mode='single'
                    selected={new Date(draft.dueDate)}
                    defaultMonth={new Date(draft.dueDate)}
                    disabled={{ before: new Date(draft.startDate) }}
                    onSelect={date =>
                      date && setDraft(current => ({ ...current, dueDate: format(date, 'yyyy-MM-dd') }))
                    }
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <div className='*:not-first:mt-2'>
            <div className='flex items-center justify-between'>
              <Label htmlFor='task-progress'>Progress</Label>
              <span className='text-muted-foreground text-xs'>{draft.progress}%</span>
            </div>
            <Slider
              id='task-progress'
              value={[draft.progress]}
              onValueChange={next =>
                setDraft(current => ({ ...current, progress: Array.isArray(next) ? next[0] : next }))
              }
            />
          </div>

          <div className='*:not-first:mt-2'>
            <Label>Color</Label>
            <div className='flex flex-wrap gap-2'>
              {COLOR_OPTIONS.map(option => (
                <button
                  key={option.value}
                  type='button'
                  aria-label={option.value}
                  onClick={() => setDraft(current => ({ ...current, color: option.value }))}
                  className={cn(
                    'ring-offset-background size-6 shrink-0 rounded-full transition-shadow',
                    option.swatchClass,
                    draft.color === option.value && 'ring-ring ring-2 ring-offset-2'
                  )}
                />
              ))}
            </div>
          </div>
        </div>

        <DialogFooter className='shrink-0 flex-row sm:justify-between'>
          {task && (
            <Button
              variant='ghost'
              className='text-destructive hover:text-destructive'
              onClick={() => onDelete(task.id)}
            >
              Delete Task
            </Button>
          )}
          <div className='ml-auto flex gap-2'>
            <Button variant='outline' onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleSave}>Save</Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
