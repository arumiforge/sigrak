'use client'

// Component Imports
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'

const pluralizeContacts = (count: number) => `${count} contact${count === 1 ? '' : 's'}`

type DeleteContactDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  count: number
  onConfirm: () => void
}

const DeleteContactDialog = ({ open, onOpenChange, count, onConfirm }: DeleteContactDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete {pluralizeContacts(count)}?</DialogTitle>
          <DialogDescription>
            This will permanently remove {pluralizeContacts(count)} from your list. This action cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant='outline'>Cancel</Button>
          </DialogClose>
          <Button variant='destructive' onClick={onConfirm}>
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default DeleteContactDialog
