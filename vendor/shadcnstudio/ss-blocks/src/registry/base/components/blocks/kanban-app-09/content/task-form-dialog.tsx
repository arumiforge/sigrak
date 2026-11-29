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
  sprintMembers,
  type SprintCardData,
  type SprintColumn
} from '@/components/shadcn-studio/blocks/kanban-app-09/content/board-configs'

const pointOptions = [2, 3, 5, 8]
const pointItems = pointOptions.map(option => ({ value: String(option), label: String(option) }))
const memberItems = sprintMembers.map(member => ({ value: member.id, label: member.name }))

export interface TaskFormValues {
  title: string
  points: number
  assigneeId: string
}

interface TaskFormDialogProps {
  open: boolean
  column: SprintColumn | null
  card?: SprintCardData | null
  onOpenChange: (open: boolean) => void
  onCreate?: (values: TaskFormValues) => void
  onSave?: (cardId: string, values: TaskFormValues) => void
  onDelete?: (cardId: string) => void
}

function TaskFormDialogContent({
  column,
  card,
  onOpenChange,
  onCreate,
  onSave,
  onDelete
}: {
  column: SprintColumn
  card?: SprintCardData | null
  onOpenChange: (open: boolean) => void
  onCreate?: (values: TaskFormValues) => void
  onSave?: (cardId: string, values: TaskFormValues) => void
  onDelete?: (cardId: string) => void
}) {
  // States
  const [title, setTitle] = useState(card?.title ?? '')
  const [points, setPoints] = useState(String(card?.points ?? pointOptions[0]))
  const [assigneeId, setAssigneeId] = useState(card?.assigneeId ?? sprintMembers[0].id)

  // Vars
  const trimmedTitle = title.trim()

  function handleDelete() {
    if (card && onDelete) {
      onDelete(card.id)
      onOpenChange(false)
    }
  }

  function handleSubmit() {
    if (!trimmedTitle) return

    const values: TaskFormValues = {
      title: trimmedTitle,
      points: Number(points) || pointOptions[0],
      assigneeId
    }

    if (card && onSave) {
      onSave(card.id, values)
    } else {
      onCreate?.(values)
    }
  }

  return (
    <DialogContent className='sm:max-w-sm'>
      <DialogHeader>
        <DialogTitle>{card ? 'Edit card' : `New card in ${column.title}`}</DialogTitle>
        <DialogDescription>
          {card ? 'Update the ticket details below.' : 'Fill in the ticket details below.'}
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
            placeholder='Ticket title'
          />
        </div>

        <div className='grid grid-cols-2 gap-4'>
          <div className='grid gap-2'>
            <Label htmlFor='task-points'>Points</Label>
            <Select items={pointItems} value={points} onValueChange={value => setPoints(value ?? pointItems[0].value)}>
              <SelectTrigger id='task-points' className='w-full'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                <SelectGroup>
                  {pointOptions.map(option => (
                    <SelectItem key={option} value={String(option)}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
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
                  {sprintMembers.map(member => (
                    <SelectItem key={member.id} value={member.id}>
                      {member.name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <DialogFooter className={card ? 'flex-row items-center justify-between sm:justify-between' : undefined}>
        {card && onDelete && (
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
        )}
        <div className='flex gap-2'>
          <Button variant='outline' onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!trimmedTitle}>
            {card ? 'Save changes' : 'Create card'}
          </Button>
        </div>
      </DialogFooter>
    </DialogContent>
  )
}

export function TaskFormDialog({ open, column, card, onOpenChange, onCreate, onSave, onDelete }: TaskFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {column && (
        <TaskFormDialogContent
          key={card?.id ?? column.id}
          column={column}
          card={card}
          onOpenChange={onOpenChange}
          onCreate={onCreate}
          onSave={onSave}
          onDelete={onDelete}
        />
      )}
    </Dialog>
  )
}
