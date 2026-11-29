'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import DeleteContactDialog from '@/components/shadcn-studio/blocks/contact-application-01/content/delete-contact-dialog'

type ContactSelectionBarProps = {
  visibleContactIds: string[]
  checkedContactIds: string[]
  onToggleCheckAll: (ids: string[]) => void
  onExitSelectionMode: () => void
}

const ContactSelectionBar = ({
  visibleContactIds,
  checkedContactIds,
  onToggleCheckAll,
  onExitSelectionMode
}: ContactSelectionBarProps) => {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)

  const checkedCount = checkedContactIds.length
  const hasChecked = checkedCount > 0
  const isAllChecked = visibleContactIds.length > 0 && visibleContactIds.every(id => checkedContactIds.includes(id))

  const handleConfirmDelete = () => {
    setIsDeleteDialogOpen(false)
    onExitSelectionMode()
  }

  return (
    <>
      <div className='flex flex-wrap items-center gap-2 px-4'>
        <Checkbox
          checked={isAllChecked}
          onCheckedChange={() => onToggleCheckAll(visibleContactIds)}
          aria-label={isAllChecked ? 'Deselect all contacts' : 'Select all contacts'}
        />
        {hasChecked ? (
          <span className='text-sm font-medium'>{checkedCount} selected</span>
        ) : (
          <span className='text-muted-foreground text-sm'>Select all</span>
        )}

        <div className='ml-auto flex items-center gap-2'>
          <Button variant='destructive' size='sm' disabled={!hasChecked} onClick={() => setIsDeleteDialogOpen(true)}>
            <IconPlaceholder
              lucide='TrashIcon'
              tabler='IconTrash'
              hugeicons='Delete01Icon'
              phosphor='TrashSimpleIcon'
              remixicon='RiDeleteBin7Line'
            />
            Delete
          </Button>

          <Button variant='ghost' size='icon-sm' aria-label='Exit selection' onClick={onExitSelectionMode}>
            <IconPlaceholder
              lucide='XIcon'
              tabler='IconX'
              hugeicons='Cancel01Icon'
              phosphor='XIcon'
              remixicon='RiCloseLine'
            />
          </Button>
        </div>
      </div>

      <DeleteContactDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        count={checkedCount}
        onConfirm={handleConfirmDelete}
      />
    </>
  )
}

export default ContactSelectionBar
