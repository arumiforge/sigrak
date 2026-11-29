'use client'

import { useState } from 'react'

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

import { cn } from '@/lib/utils'

import {
  BADGE_TONES,
  TONE_LABELS,
  type BadgeTone
} from '@/components/shadcn-studio/blocks/kanban-app-02/content/company-configs'

interface StageEditDialogProps {
  open: boolean
  title: string
  tone: BadgeTone
  onOpenChange: (open: boolean) => void
  onSave: (title: string, tone: BadgeTone) => void
}

function StageEditDialogContent({
  title,
  tone,
  onOpenChange,
  onSave
}: {
  title: string
  tone: BadgeTone
  onOpenChange: (open: boolean) => void
  onSave: (title: string, tone: BadgeTone) => void
}) {
  const [draftTitle, setDraftTitle] = useState(title)
  const [draftTone, setDraftTone] = useState<BadgeTone>(tone)

  const trimmed = draftTitle.trim()

  function handleSave() {
    if (!trimmed) return

    onSave(trimmed, draftTone)
  }

  return (
    <DialogContent className='sm:max-w-sm'>
      <DialogHeader>
        <DialogTitle>Edit stage</DialogTitle>
        <DialogDescription>Rename this stage and choose the colour its badge uses.</DialogDescription>
      </DialogHeader>

      <div className='grid gap-4 py-2'>
        <div className='grid gap-2'>
          <Label htmlFor='stage-label'>Name</Label>
          <Input
            id='stage-label'
            value={draftTitle}
            autoFocus
            onChange={e => setDraftTitle(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') handleSave()
            }}
            placeholder='Stage name'
          />
        </div>

        <div className='grid gap-2'>
          <Label>Colour</Label>
          <div className='flex flex-wrap gap-2'>
            {(Object.keys(BADGE_TONES) as BadgeTone[]).map(option => (
              <button
                key={option}
                type='button'
                aria-label={TONE_LABELS[option]}
                aria-pressed={draftTone === option}
                onClick={() => setDraftTone(option)}
                className='rounded-full'
              >
                <Badge variant='secondary' className={cn('gap-1', BADGE_TONES[option])}>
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
                  {trimmed || TONE_LABELS[option]}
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

export function StageEditDialog({ open, title, tone, onOpenChange, onSave }: StageEditDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open && (
        <StageEditDialogContent key={title} title={title} tone={tone} onOpenChange={onOpenChange} onSave={onSave} />
      )}
    </Dialog>
  )
}
