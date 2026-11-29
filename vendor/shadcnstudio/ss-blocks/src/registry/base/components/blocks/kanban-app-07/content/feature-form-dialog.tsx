'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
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
  featureAssignees,
  featureCategoryOptions,
  featureTabOptions,
  type FeatureCard,
  type FeatureTab,
  type KanbanStageData
} from '@/components/shadcn-studio/blocks/kanban-app-07/content/feature-configs'

interface FeatureFormDialogProps {
  card: FeatureCard | null
  stages: KanbanStageData[]
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (updates: Partial<Omit<FeatureCard, 'id'>>) => void
  onDelete: (cardId: string) => void
}

function FeatureFormDialogContent({
  card,
  stages,
  onOpenChange,
  onSave,
  onDelete
}: {
  card: FeatureCard
  stages: KanbanStageData[]
  onOpenChange: (open: boolean) => void
  onSave: (updates: Partial<Omit<FeatureCard, 'id'>>) => void
  onDelete: (cardId: string) => void
}) {
  // States
  const [title, setTitle] = useState(card.title)
  const [description, setDescription] = useState(card.description)
  const [assigneeId, setAssigneeId] = useState(card.assigneeId)
  const [status, setStatus] = useState(card.status)
  const [progress, setProgress] = useState(String(card.progress))
  const [tab, setTab] = useState<FeatureTab>(card.tab)
  const [category, setCategory] = useState(card.category)

  // Vars
  const selectedAssignee = featureAssignees.find(item => item.id === assigneeId)

  function handleDelete() {
    onDelete(card.id)
    onOpenChange(false)
  }

  function handleSave() {
    if (!title.trim()) return

    const selectedCategory = featureCategoryOptions.find(item => item.value === category)

    onSave({
      title: title.trim(),
      description: description.trim(),
      assigneeId,
      status,
      progress: Math.min(100, Math.max(0, Number(progress) || 0)),
      tab,
      category,
      categoryTone: selectedCategory?.tone ?? card.categoryTone
    })
  }

  return (
    <DialogContent className='sm:max-w-sm'>
      <DialogHeader>
        <DialogTitle>Feature details</DialogTitle>
        <DialogDescription>Update the feature request below.</DialogDescription>
      </DialogHeader>

      <div className='grid gap-4 py-2'>
        <div className='grid gap-2'>
          <Label htmlFor='feature-title'>Title</Label>
          <Input
            id='feature-title'
            value={title}
            autoFocus
            onChange={e => setTitle(e.target.value)}
            placeholder='Feature title'
          />
        </div>

        <div className='grid gap-2'>
          <Label htmlFor='feature-description'>Description</Label>
          <Input
            id='feature-description'
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder='Short description'
          />
        </div>

        <div className='grid gap-2'>
          <Label htmlFor='feature-assignee'>Assignee</Label>
          <div className='flex items-center gap-3'>
            <Avatar size='sm'>
              {selectedAssignee?.avatar && (
                <AvatarImage src={selectedAssignee.avatar} alt={selectedAssignee.name} loading='lazy' />
              )}
              <AvatarFallback className='text-xs'>{selectedAssignee?.initials ?? '—'}</AvatarFallback>
            </Avatar>
            <Select value={assigneeId} onValueChange={value => setAssigneeId(value ?? assigneeId)}>
              <SelectTrigger id='feature-assignee' className='w-full'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {featureAssignees.map(item => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className='grid grid-cols-2 gap-4'>
          <div className='grid gap-2'>
            <Label htmlFor='feature-progress'>Progress (%)</Label>
            <Input
              id='feature-progress'
              type='number'
              min={0}
              max={100}
              value={progress}
              onChange={e => setProgress(e.target.value)}
            />
          </div>

          <div className='grid gap-2'>
            <Label htmlFor='feature-category'>Category</Label>
            <Select value={category} onValueChange={value => setCategory(value ?? category)}>
              <SelectTrigger id='feature-category' className='w-full'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {featureCategoryOptions.map(item => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.value}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className='grid grid-cols-2 gap-4'>
          <div className='grid gap-2'>
            <Label htmlFor='feature-status'>Stage</Label>
            <Select value={status} onValueChange={value => setStatus(value ?? status)}>
              <SelectTrigger id='feature-status' className='w-full'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {stages.map(stage => (
                    <SelectItem key={stage.id} value={stage.id}>
                      {stage.title}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className='grid gap-2'>
            <Label htmlFor='feature-tab'>Tab</Label>
            <Select value={tab} onValueChange={value => setTab((value as FeatureTab) ?? tab)}>
              <SelectTrigger id='feature-tab' className='w-full'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {featureTabOptions.map(item => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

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
          <Button onClick={handleSave} disabled={!title.trim()}>
            Save changes
          </Button>
        </div>
      </DialogFooter>
    </DialogContent>
  )
}

export function FeatureFormDialog({ card, stages, open, onOpenChange, onSave, onDelete }: FeatureFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {card && (
        <FeatureFormDialogContent
          key={card.id}
          card={card}
          stages={stages}
          onOpenChange={onOpenChange}
          onSave={onSave}
          onDelete={onDelete}
        />
      )}
    </Dialog>
  )
}
