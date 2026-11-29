'use client'

import { useState } from 'react'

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

interface ColumnEditDialogProps {
  title: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

function ColumnEditDialogContent({ title, onOpenChange }: { title: string; onOpenChange: (open: boolean) => void }) {
  const [name, setName] = useState(title)

  return (
    <DialogContent className='sm:max-w-sm'>
      <DialogHeader>
        <DialogTitle>Edit column</DialogTitle>
        <DialogDescription>Change the column name.</DialogDescription>
      </DialogHeader>

      <div className='grid gap-2 py-2'>
        <Label htmlFor='column-title'>Column name</Label>
        <Input
          id='column-title'
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder='Column title'
          onKeyDown={e => {
            if (e.key === 'Enter') onOpenChange(false)
          }}
        />
      </div>

      <DialogFooter>
        <Button variant='outline' onClick={() => onOpenChange(false)}>
          Cancel
        </Button>
        <Button onClick={() => onOpenChange(false)} disabled={!name.trim()}>
          Save changes
        </Button>
      </DialogFooter>
    </DialogContent>
  )
}

export function ColumnEditDialog({ title, open, onOpenChange }: ColumnEditDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open && <ColumnEditDialogContent key={title} title={title} onOpenChange={onOpenChange} />}
    </Dialog>
  )
}
