'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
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
import {
  stageToneLabels,
  tagTones,
  type StageTone
} from '@/components/shadcn-studio/blocks/kanban-app-08/content/board-configs'

// Util Imports
import { cn } from '@/lib/utils'

interface ColumnEditDialogProps {
  open: boolean
  title: string
  tone: StageTone
  onOpenChange: (open: boolean) => void
  onSave: (title: string, tone: StageTone) => void
}

function ColumnEditDialogContent({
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
        <DialogTitle>Edit column</DialogTitle>
        <DialogDescription>Rename this column and choose the colour its status dot uses.</DialogDescription>
      </DialogHeader>

      <div className='grid gap-4 py-2'>
        <div className='grid gap-2'>
          <Label htmlFor='column-edit-title'>Name</Label>
          <Input
            id='column-edit-title'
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
            {(Object.keys(tagTones) as StageTone[]).map(option => (
              <button
                key={option}
                type='button'
                aria-label={stageToneLabels[option]}
                aria-pressed={draftTone === option}
                onClick={() => setDraftTone(option)}
                className='rounded-full'
              >
                <Badge variant='secondary' className={cn('gap-1', tagTones[option])}>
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
                  {stageToneLabels[option]}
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

export function ColumnEditDialog({ open, title, tone, onOpenChange, onSave }: ColumnEditDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open && (
        <ColumnEditDialogContent key={title} title={title} tone={tone} onOpenChange={onOpenChange} onSave={onSave} />
      )}
    </Dialog>
  )
}
