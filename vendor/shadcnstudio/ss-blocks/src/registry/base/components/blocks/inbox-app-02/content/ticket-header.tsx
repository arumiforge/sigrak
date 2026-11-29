'use client'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { StatusBadge, StatusDot } from '@/components/shadcn-studio/blocks/inbox-app-02/content/ticket-badges'

// Type Imports
import type { Ticket } from '@/components/shadcn-studio/blocks/inbox-app-02/inbox-app-02'

// Util Imports
import { ticketPriorityLabel, ticketTypeLabel } from '@/components/shadcn-studio/blocks/inbox-app-02/inbox-app-02'

type TicketHeaderProps = {
  ticket: Ticket
  onBack: () => void
  onToggleDetails: () => void
  onEdit: () => void
  onDelete: () => void
}

const TicketHeader = ({ ticket, onBack, onToggleDetails, onEdit, onDelete }: TicketHeaderProps) => {
  const meta = `#${ticket.number} · ${ticketPriorityLabel[ticket.priority]} · ${ticketTypeLabel[ticket.type]}`

  return (
    <div className='flex h-14 shrink-0 items-center gap-2 border-b px-4'>
      <Button variant='ghost' size='icon' className='md:hidden' aria-label='Back' onClick={onBack}>
        <IconPlaceholder
          lucide='ArrowLeftIcon'
          tabler='IconArrowLeft'
          hugeicons='ArrowLeft02Icon'
          phosphor='ArrowLeftIcon'
          remixicon='RiArrowLeftLine'
        />
      </Button>

      <div className='min-w-0 flex-1'>
        <div className='flex items-center gap-2'>
          <h2 className='truncate text-sm font-semibold'>{ticket.subject}</h2>
          <StatusDot status={ticket.status} className='lg:hidden' />
          <StatusBadge status={ticket.status} className='max-lg:hidden' />
        </div>
        <p className='text-muted-foreground truncate text-xs'>{meta}</p>
      </div>

      <div className='hidden items-center gap-1 md:flex'>
        <Tooltip>
          <TooltipTrigger
            render={
              <Button variant='ghost' size='icon' aria-label='Toggle details' onClick={onToggleDetails}>
                <IconPlaceholder
                  lucide='PanelRightIcon'
                  tabler='IconLayoutSidebarRight'
                  hugeicons='SidebarRightIcon'
                  phosphor='SidebarSimpleIcon'
                  remixicon='RiLayoutRightLine'
                />
              </Button>
            }
          />
          <TooltipContent>Toggle details</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger
            render={
              <Button variant='ghost' size='icon' aria-label='Edit ticket' onClick={onEdit}>
                <IconPlaceholder
                  lucide='PencilIcon'
                  tabler='IconPencil'
                  hugeicons='PencilEdit01Icon'
                  phosphor='PencilSimpleIcon'
                  remixicon='RiPencilLine'
                />
              </Button>
            }
          />
          <TooltipContent>Edit</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant='ghost'
                size='icon'
                className='text-destructive hover:text-destructive'
                aria-label='Delete ticket'
                onClick={onDelete}
              >
                <IconPlaceholder
                  lucide='Trash2Icon'
                  tabler='IconTrash'
                  hugeicons='Delete02Icon'
                  phosphor='TrashIcon'
                  remixicon='RiDeleteBinLine'
                />
              </Button>
            }
          />
          <TooltipContent>Delete</TooltipContent>
        </Tooltip>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant='ghost' size='icon' className='md:hidden' aria-label='Ticket actions'>
              <IconPlaceholder
                lucide='MoreHorizontalIcon'
                tabler='IconDots'
                hugeicons='MoreHorizontalIcon'
                phosphor='DotsThreeIcon'
                remixicon='RiMoreLine'
              />
            </Button>
          }
        />
        <DropdownMenuContent align='end' className='min-w-35'>
          <DropdownMenuItem onClick={onToggleDetails}>
            <IconPlaceholder
              lucide='PanelRightIcon'
              tabler='IconLayoutSidebarRight'
              hugeicons='SidebarRightIcon'
              phosphor='SidebarSimpleIcon'
              remixicon='RiLayoutRightLine'
            />
            Details
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onEdit}>
            <IconPlaceholder
              lucide='PencilIcon'
              tabler='IconPencil'
              hugeicons='PencilEdit01Icon'
              phosphor='PencilSimpleIcon'
              remixicon='RiPencilLine'
            />
            Edit
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant='destructive' onClick={onDelete}>
            <IconPlaceholder
              lucide='Trash2Icon'
              tabler='IconTrash'
              hugeicons='Delete02Icon'
              phosphor='TrashIcon'
              remixicon='RiDeleteBinLine'
            />
            Delete ticket
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

export default TicketHeader
