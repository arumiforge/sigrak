'use client'

// React Imports
import { useState } from 'react'

// Type Imports
import type { Contact } from '@/components/shadcn-studio/blocks/contact-application-01/contact-application-01'
import { getContactDropdownActions } from '@/components/shadcn-studio/blocks/contact-application-01/contact-application-01'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import DeleteContactDialog from '@/components/shadcn-studio/blocks/contact-application-01/content/delete-contact-dialog'

// Util Imports
import { cn } from '@/lib/utils'

type ContactActionsDropdownProps = {
  contact: Contact
  triggerClassName?: string
  triggerVariant?: 'ghost' | 'outline'
}

const ContactActionsDropdown = ({
  contact,
  triggerClassName,
  triggerVariant = 'ghost'
}: ContactActionsDropdownProps) => {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)

  const { showEditAction, showDeleteAction, showFavouriteAction, showSpamAction, showNotSpamAction, showBlockAction } =
    getContactDropdownActions(contact)

  // These menu items are for display only — this block ships with static mock data and no backend, so
  // clicks are swallowed here to keep them from bubbling to the row's onClick and opening the detail panel.
  const stopPropagation = (event: React.MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant={triggerVariant}
              size='icon-sm'
              className={triggerClassName}
              onClick={triggerVariant === 'ghost' ? event => event.stopPropagation() : undefined}
            />
          }
        >
          <IconPlaceholder
            lucide='EllipsisVerticalIcon'
            tabler='IconDotsVertical'
            hugeicons='MoreVerticalCircle01Icon'
            phosphor='DotsThreeVerticalIcon'
            remixicon='RiMore2Line'
          />
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end'>
          {showEditAction && (
            <DropdownMenuItem onClick={stopPropagation}>
              <IconPlaceholder
                lucide='PencilIcon'
                tabler='IconPencil'
                hugeicons='Edit03Icon'
                phosphor='PencilIcon'
                remixicon='RiPencilLine'
              />
              Edit
            </DropdownMenuItem>
          )}
          {showFavouriteAction && (
            <DropdownMenuItem onClick={stopPropagation}>
              <IconPlaceholder
                lucide='StarIcon'
                tabler='IconStar'
                hugeicons='StarIcon'
                phosphor='StarIcon'
                remixicon='RiStarLine'
                className={cn(contact.isFavourite && 'fill-primary text-primary')}
              />
              {contact.isFavourite ? 'Unfavourite' : 'Favourite'}
            </DropdownMenuItem>
          )}
          {showSpamAction && (
            <DropdownMenuItem onClick={stopPropagation}>
              <IconPlaceholder
                lucide='ShieldAlertIcon'
                tabler='IconShieldExclamation'
                hugeicons='ShieldQuestionMarkIcon'
                phosphor='ShieldWarningIcon'
                remixicon='RiShieldKeyholeLine'
              />
              Spam
            </DropdownMenuItem>
          )}
          {showNotSpamAction && (
            <DropdownMenuItem onClick={stopPropagation}>
              <IconPlaceholder
                lucide='ShieldCheckIcon'
                tabler='IconShieldCheck'
                hugeicons='ShieldCheck'
                phosphor='ShieldCheckIcon'
                remixicon='RiShieldKeyholeLine'
              />
              Not spam
            </DropdownMenuItem>
          )}
          {showBlockAction && (
            <DropdownMenuItem onClick={stopPropagation}>
              <IconPlaceholder
                lucide='BanIcon'
                tabler='IconBan'
                hugeicons='UnavailableIcon'
                phosphor='ProhibitIcon'
                remixicon='RiProhibitedLine'
              />
              {contact.isBlocked ? 'Unblock' : 'Block'}
            </DropdownMenuItem>
          )}
          {showDeleteAction && (
            <DropdownMenuItem
              variant='destructive'
              onClick={event => {
                stopPropagation(event)
                setIsDeleteDialogOpen(true)
              }}
            >
              <IconPlaceholder
                lucide='TrashIcon'
                tabler='IconTrash'
                hugeicons='Delete01Icon'
                phosphor='TrashSimpleIcon'
                remixicon='RiDeleteBin7Line'
              />
              Delete
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <DeleteContactDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        count={1}
        onConfirm={() => setIsDeleteDialogOpen(false)}
      />
    </>
  )
}

export default ContactActionsDropdown
