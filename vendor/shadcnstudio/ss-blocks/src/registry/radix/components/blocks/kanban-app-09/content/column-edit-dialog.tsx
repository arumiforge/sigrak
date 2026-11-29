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
import { Label } from '@/components/ui/label'
import {
  stageToneLabels,
  tagTones,
  type StageTone
} from '@/components/shadcn-studio/blocks/kanban-app-09/content/board-configs'

// Util Imports
import { cn } from '@/lib/utils'

interface ColumnEditDialogProps {
  open: boolean
  tone: StageTone
  onOpenChange: (open: boolean) => void
  onSave: (tone: StageTone) => void
}

function ColumnEditDialogContent({
  tone,
  onOpenChange,
  onSave
}: {
  tone: StageTone
  onOpenChange: (open: boolean) => void
  onSave: (tone: StageTone) => void
}) {
  // States
  const [draftTone, setDraftTone] = useState<StageTone>(tone)

  function handleSave() {
    onSave(draftTone)
  }

  return (
    <DialogContent className='sm:max-w-sm'>
      <DialogHeader>
        <DialogTitle>Change column colour</DialogTitle>
        <DialogDescription>Choose the colour this column&apos;s status dot uses.</DialogDescription>
      </DialogHeader>

      <div className='grid gap-4 py-2'>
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
        <Button onClick={handleSave}>Save</Button>
      </DialogFooter>
    </DialogContent>
  )
}

export function ColumnEditDialog({ open, tone, onOpenChange, onSave }: ColumnEditDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open && <ColumnEditDialogContent tone={tone} onOpenChange={onOpenChange} onSave={onSave} />}
    </Dialog>
  )
}
