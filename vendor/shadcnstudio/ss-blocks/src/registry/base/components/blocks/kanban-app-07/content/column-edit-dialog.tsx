'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import {
  stageDotTones,
  stageToneLabels,
  type StageTone
} from '@/components/shadcn-studio/blocks/kanban-app-07/content/feature-configs'

// Util Imports
import { cn } from '@/lib/utils'

interface ColumnEditDialogProps {
  onAdd: (title: string) => void
  validate?: (title: string) => string | undefined
}

function ColumnEditDialogContent({
  onOpenChange,
  onAdd,
  validate
}: {
  onOpenChange: (open: boolean) => void
  onAdd: (title: string) => void
  validate?: (title: string) => string | undefined
}) {
  // States
  const [title, setTitle] = useState('')

  // Vars
  const trimmed = title.trim()
  const error = trimmed && validate ? validate(trimmed) : undefined

  function handleAdd() {
    if (!trimmed || error) return

    onAdd(trimmed)
    setTitle('')
    onOpenChange(false)
  }

  return (
    <DialogContent className='sm:max-w-sm'>
      <DialogHeader>
        <DialogTitle>Add new column</DialogTitle>
        <DialogDescription>Name a new stage for the feature roadmap board.</DialogDescription>
      </DialogHeader>

      <div className='grid gap-2 py-2'>
        <Label htmlFor='column-title'>Column name</Label>
        <Input
          id='column-title'
          value={title}
          autoFocus
          onChange={e => setTitle(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter') {
              e.preventDefault()
              handleAdd()
            }
          }}
          placeholder='e.g. Review'
          aria-invalid={!!error}
        />
        {error && <p className='text-destructive text-xs'>{error}</p>}
      </div>

      <DialogFooter>
        <Button variant='outline' onClick={() => onOpenChange(false)}>
          Cancel
        </Button>
        <Button onClick={handleAdd} disabled={!trimmed || !!error}>
          Add column
        </Button>
      </DialogFooter>
    </DialogContent>
  )
}

export function ColumnEditDialog({ onAdd, validate }: ColumnEditDialogProps) {
  // States
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant='default' className='px-3' />}>
        <IconPlaceholder
          lucide='PlusIcon'
          tabler='IconPlus'
          hugeicons='PlusSignIcon'
          phosphor='PlusIcon'
          remixicon='RiAddLine'
          className='size-3.5'
        />
        <span className='max-sm:hidden'>Add new</span>
      </DialogTrigger>
      {open && <ColumnEditDialogContent onOpenChange={setOpen} onAdd={onAdd} validate={validate} />}
    </Dialog>
  )
}

interface ColumnRenameDialogProps {
  open: boolean
  title: string
  tone: StageTone
  onOpenChange: (open: boolean) => void
  onSave: (title: string, tone: StageTone) => void
}

function ColumnRenameDialogContent({
  title,
  tone,
  onOpenChange,
  onSave
}: {
  title: string
  tone: StageTone
  onOpenChange: (open: boolean) => void
  onSave: (title: string, tone: StageTone) => void
}) {
  // States
  const [draftTitle, setDraftTitle] = useState(title)
  const [draftTone, setDraftTone] = useState<StageTone>(tone)

  // Vars
  const trimmed = draftTitle.trim()

  function handleSave() {
    if (!trimmed) return

    onSave(trimmed, draftTone)
  }

  return (
    <DialogContent className='sm:max-w-sm'>
      <DialogHeader>
        <DialogTitle>Rename column</DialogTitle>
        <DialogDescription>Rename this column and choose the colour its status dot uses.</DialogDescription>
      </DialogHeader>

      <div className='grid gap-4 py-2'>
        <div className='grid gap-2'>
          <Label htmlFor='column-rename-title'>Column name</Label>
          <Input
            id='column-rename-title'
            value={draftTitle}
            autoFocus
            onChange={e => setDraftTitle(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') handleSave()
            }}
            placeholder='Column name'
          />
        </div>

        <div className='grid gap-2'>
          <Label>Colour</Label>
          <div className='flex flex-wrap gap-2'>
            {(Object.keys(stageDotTones) as StageTone[]).map(option => (
              <button
                key={option}
                type='button'
                aria-label={stageToneLabels[option]}
                aria-pressed={draftTone === option}
                onClick={() => setDraftTone(option)}
                className='rounded-full'
              >
                <Badge variant='secondary' className={cn('gap-1.5', draftTone === option && 'ring-primary ring-1')}>
                  <span className={cn('size-2 shrink-0 rounded-full', stageDotTones[option])} />
                  {stageToneLabels[option]}
                  {draftTone === option && (
                    <IconPlaceholder
                      lucide='CheckIcon'
                      tabler='IconCheck'
                      hugeicons='Tick02Icon'
                      phosphor='CheckIcon'
                      remixicon='RiCheckLine'
                      className='size-3'
                    />
                  )}
                </Badge>
              </button>
            ))}
          </div>
        </div>
      </div>

      <DialogFooter>
        <Button variant='outline' onClick={() => onOpenChange(false)}>
          Cancel
        </Button>
        <Button onClick={handleSave} disabled={!trimmed}>
          Save
        </Button>
      </DialogFooter>
    </DialogContent>
  )
}

export function ColumnRenameDialog({ open, title, tone, onOpenChange, onSave }: ColumnRenameDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open && (
        <ColumnRenameDialogContent key={title} title={title} tone={tone} onOpenChange={onOpenChange} onSave={onSave} />
      )}
    </Dialog>
  )
}
