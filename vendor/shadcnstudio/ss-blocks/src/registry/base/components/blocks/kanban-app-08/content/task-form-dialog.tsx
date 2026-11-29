'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  workstreamLanes,
  workstreamMembers,
  type TagTone,
  type WorkstreamCard,
  type WorkstreamColumn
} from '@/components/shadcn-studio/blocks/kanban-app-08/content/board-configs'

const laneItems = workstreamLanes.map(lane => ({ value: lane.id, label: lane.title }))
const memberItems = workstreamMembers.map(member => ({ value: member.id, label: member.name }))

export interface TaskFormValues {
  title: string
  laneId: string
  tag: string
  tagTone: TagTone
  points: number
  assigneeId: string
}

interface TaskFormDialogProps {
  open: boolean
  column: WorkstreamColumn | null
  card: WorkstreamCard | null
  onOpenChange: (open: boolean) => void
  onCreate: (values: TaskFormValues) => void
  onSave: (cardId: string, values: TaskFormValues) => void
  onDelete: (cardId: string) => void
}

function TaskFormDialogContent({
  column,
  card,
  onOpenChange,
  onCreate,
  onSave,
  onDelete
}: {
  column: WorkstreamColumn | null
  card: WorkstreamCard | null
  onOpenChange: (open: boolean) => void
  onCreate: (values: TaskFormValues) => void
  onSave: (cardId: string, values: TaskFormValues) => void
  onDelete: (cardId: string) => void
}) {
  // States
  const [title, setTitle] = useState(card?.title ?? '')
  const [laneId, setLaneId] = useState(card?.laneId ?? workstreamLanes[0].id)
  const [tag, setTag] = useState(card?.tag ?? '')
  const [points, setPoints] = useState(card ? String(card.points) : '1')
  const [assigneeId, setAssigneeId] = useState(card?.assigneeId ?? workstreamMembers[0].id)

  // Vars
  const trimmedTitle = title.trim()

  function handleDelete() {
    if (!card) return

    onDelete(card.id)
    onOpenChange(false)
  }

  function handleSubmit() {
    if (!trimmedTitle) return

    const values: TaskFormValues = {
      title: trimmedTitle,
      laneId,
      tag: tag.trim() || 'General',
      tagTone: card ? card.tagTone : (column?.tone ?? 'neutral'),
      points: Number(points) || 1,
      assigneeId
    }

    if (card) {
      onSave(card.id, values)
    } else {
      onCreate(values)
    }
  }

  return (
    <DialogContent className='sm:max-w-sm'>
      <DialogHeader>
        <DialogTitle>{card ? 'Edit task' : `New task in ${column?.title}`}</DialogTitle>
        <DialogDescription>
          {card ? 'Update the task details below.' : 'Fill in the task details below.'}
        </DialogDescription>
      </DialogHeader>

      <div className='grid gap-4 py-2'>
        <div className='grid gap-2'>
          <Label htmlFor='task-title'>Title</Label>
          <Input
            id='task-title'
            value={title}
            autoFocus
            onChange={e => setTitle(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') handleSubmit()
            }}
            placeholder='Task title'
          />
        </div>

        <div className='grid gap-2'>
          <Label htmlFor='task-lane'>Workstream</Label>
          <Select items={laneItems} value={laneId} onValueChange={value => setLaneId(value ?? laneItems[0].value)}>
            <SelectTrigger id='task-lane' className='w-full'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false}>
              <SelectGroup>
                {workstreamLanes.map(lane => (
                  <SelectItem key={lane.id} value={lane.id}>
                    {lane.title}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <div className='grid grid-cols-2 gap-4'>
          <div className='grid gap-2'>
            <Label htmlFor='task-tag'>Tag</Label>
            <Input id='task-tag' value={tag} onChange={e => setTag(e.target.value)} placeholder='e.g. Growth' />
          </div>

          <div className='grid gap-2'>
            <Label htmlFor='task-points'>Points</Label>
            <Input id='task-points' type='number' min={1} value={points} onChange={e => setPoints(e.target.value)} />
          </div>
        </div>

        <div className='grid gap-2'>
          <Label htmlFor='task-assignee'>Assignee</Label>
          <Select
            items={memberItems}
            value={assigneeId}
            onValueChange={value => setAssigneeId(value ?? memberItems[0].value)}
          >
            <SelectTrigger id='task-assignee' className='w-full'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false}>
              <SelectGroup>
                {workstreamMembers.map(member => (
                  <SelectItem key={member.id} value={member.id}>
                    {member.name}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      </div>

      {card ? (
        <DialogFooter className='flex-row items-center justify-between sm:justify-between'>
          <Button type='button' variant='destructive' onClick={handleDelete} aria-label='Delete'>
            <IconPlaceholder
              lucide='Trash2Icon'
              tabler='IconTrash'
              hugeicons='Delete02Icon'
              phosphor='TrashIcon'
              remixicon='RiDeleteBinLine'
            />
            <span className='max-sm:hidden'>Delete</span>
          </Button>
          <div className='flex gap-2'>
            <Button variant='outline' onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} disabled={!trimmedTitle}>
              Save changes
            </Button>
          </div>
        </DialogFooter>
      ) : (
        <DialogFooter>
          <Button variant='outline' onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!trimmedTitle}>
            Create task
          </Button>
        </DialogFooter>
      )}
    </DialogContent>
  )
}

export function TaskFormDialog({ open, column, card, onOpenChange, onCreate, onSave, onDelete }: TaskFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {card ? (
        <TaskFormDialogContent
          key={card.id}
          column={null}
          card={card}
          onOpenChange={onOpenChange}
          onCreate={onCreate}
          onSave={onSave}
          onDelete={onDelete}
        />
      ) : (
        column && (
          <TaskFormDialogContent
            key={column.id}
            column={column}
            card={null}
            onOpenChange={onOpenChange}
            onCreate={onCreate}
            onSave={onSave}
            onDelete={onDelete}
          />
        )
      )}
    </Dialog>
  )
}
