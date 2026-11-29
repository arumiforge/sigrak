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
import PresenceAvatar from '@/components/shadcn-studio/blocks/inbox-app-01/content/presence-avatar'

// Type Imports
import type { Contact, Conversation, Teammate } from '@/components/shadcn-studio/blocks/inbox-app-01/inbox-app-01'

// Util Imports
import { presenceLabel } from '@/components/shadcn-studio/blocks/inbox-app-01/inbox-app-01'
import { cn } from '@/lib/utils'

type ConversationHeaderProps = {
  conversation: Conversation
  contacts: Contact[]
  currentUser: Teammate
  onBack: () => void
  onToggleDetails: () => void
  onToggleStar: () => void
  onToggleSnooze: () => void
  onToggleAssignToMe: () => void
  onToggleSpam: () => void
  onToggleClose: () => void
}

const ConversationHeader = ({
  conversation,
  contacts,
  currentUser,
  onBack,
  onToggleDetails,
  onToggleStar,
  onToggleSnooze,
  onToggleAssignToMe,
  onToggleSpam,
  onToggleClose
}: ConversationHeaderProps) => {
  const isClosed = conversation.status === 'closed'
  const isSnoozed = conversation.status === 'snoozed'
  const isMine = conversation.assigneeId === currentUser.id
  const contact = contacts.find(c => c.id === conversation.contactId)
  const contactName = contact?.name ?? 'Unknown'
  const subtitle = contact?.status ? `${contactName} · ${presenceLabel[contact.status]}` : contactName

  return (
    <div className='flex h-14 shrink-0 items-center justify-between gap-2 border-b px-4'>
      <div className='flex min-w-0 items-center gap-2'>
        <Button variant='ghost' size='icon' className='md:hidden' aria-label='Back to conversations' onClick={onBack}>
          <IconPlaceholder
            lucide='ChevronLeftIcon'
            tabler='IconChevronLeft'
            hugeicons='ArrowLeft01Icon'
            phosphor='CaretLeftIcon'
            remixicon='RiArrowLeftSLine'
          />
        </Button>
        <PresenceAvatar
          src={contact?.avatar}
          alt={contactName}
          initials={contact?.initials ?? '?'}
          status={contact?.status}
          fallbackClassName='text-xs'
        />
        <div className='min-w-0'>
          <h2 className='truncate text-sm leading-tight font-semibold'>{conversation.subject}</h2>
          <p className='text-muted-foreground truncate text-xs leading-tight'>{subtitle}</p>
        </div>
      </div>

      <div className='hidden items-center gap-1 md:flex'>
        <Tooltip>
          <TooltipTrigger
            render={
              <Button variant='ghost' size='icon' aria-label='Star conversation' onClick={onToggleStar}>
                <IconPlaceholder
                  lucide='StarIcon'
                  tabler='IconStar'
                  hugeicons='StarIcon'
                  phosphor='StarIcon'
                  remixicon='RiStarFill'
                  className={cn(conversation.starred && 'fill-yellow-400 text-yellow-400')}
                />
              </Button>
            }
          />
          <TooltipContent>{conversation.starred ? 'Unstar' : 'Star'}</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant='ghost'
                size='icon'
                aria-label={isSnoozed ? 'Unsnooze conversation' : 'Snooze conversation'}
                onClick={onToggleSnooze}
              >
                {isSnoozed ? (
                  <IconPlaceholder
                    lucide='MoonIcon'
                    tabler='IconMoon'
                    hugeicons='Moon02Icon'
                    phosphor='MoonIcon'
                    remixicon='RiMoonLine'
                    className='text-primary'
                  />
                ) : (
                  <IconPlaceholder
                    lucide='ClockIcon'
                    tabler='IconClock'
                    hugeicons='Clock01Icon'
                    phosphor='ClockIcon'
                    remixicon='RiTimeLine'
                  />
                )}
              </Button>
            }
          />
          <TooltipContent>{isSnoozed ? 'Unsnooze' : 'Snooze'}</TooltipContent>
        </Tooltip>

        <DropdownMenu>
          <Tooltip>
            <TooltipTrigger
              render={
                <DropdownMenuTrigger
                  render={
                    <Button variant='ghost' size='icon' aria-label='More actions'>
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
              }
            />
            <TooltipContent>More actions</TooltipContent>
          </Tooltip>
          <DropdownMenuContent align='end' className='min-w-40'>
            <DropdownMenuItem onClick={onToggleAssignToMe}>
              <IconPlaceholder
                lucide='UserIcon'
                tabler='IconUser'
                hugeicons='User02Icon'
                phosphor='UserIcon'
                remixicon='RiUserLine'
              />
              {isMine ? 'Unassign' : 'Assign to me'}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant={conversation.isSpam ? 'default' : 'destructive'} onClick={onToggleSpam}>
              <IconPlaceholder
                lucide='ShieldAlertIcon'
                tabler='IconShieldExclamation'
                hugeicons='ShieldQuestionMarkIcon'
                phosphor='ShieldWarningIcon'
                remixicon='RiShieldKeyholeLine'
              />
              {conversation.isSpam ? 'Remove from spam' : 'Mark as spam'}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Tooltip>
          <TooltipTrigger
            render={
              <Button variant='ghost' size='icon' aria-label='Toggle details panel' onClick={onToggleDetails}>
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

        <Button variant={isClosed ? 'secondary' : 'destructive'} onClick={onToggleClose}>
          {isClosed ? 'Reopen' : 'Close'}
        </Button>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant='ghost' size='icon' className='md:hidden' aria-label='Conversation actions'>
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
        <DropdownMenuContent align='end' className='min-w-40'>
          <DropdownMenuItem onClick={onToggleStar}>
            <IconPlaceholder
              lucide='StarIcon'
              tabler='IconStar'
              hugeicons='StarIcon'
              phosphor='StarIcon'
              remixicon='RiStarFill'
              className={cn(conversation.starred && 'fill-yellow-400 text-yellow-400')}
            />
            {conversation.starred ? 'Unstar' : 'Star'}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onToggleSnooze}>
            {isSnoozed ? (
              <IconPlaceholder
                lucide='MoonIcon'
                tabler='IconMoon'
                hugeicons='Moon02Icon'
                phosphor='MoonIcon'
                remixicon='RiMoonLine'
                className='text-primary'
              />
            ) : (
              <IconPlaceholder
                lucide='ClockIcon'
                tabler='IconClock'
                hugeicons='Clock01Icon'
                phosphor='ClockIcon'
                remixicon='RiTimeLine'
              />
            )}
            {isSnoozed ? 'Unsnooze' : 'Snooze'}
          </DropdownMenuItem>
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
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={onToggleAssignToMe}>
            <IconPlaceholder
              lucide='UserIcon'
              tabler='IconUser'
              hugeicons='User02Icon'
              phosphor='UserIcon'
              remixicon='RiUserLine'
            />
            {isMine ? 'Unassign' : 'Assign to me'}
          </DropdownMenuItem>
          <DropdownMenuItem variant={conversation.isSpam ? 'default' : 'destructive'} onClick={onToggleSpam}>
            <IconPlaceholder
              lucide='ShieldAlertIcon'
              tabler='IconShieldExclamation'
              hugeicons='ShieldQuestionMarkIcon'
              phosphor='ShieldWarningIcon'
              remixicon='RiShieldKeyholeLine'
            />
            {conversation.isSpam ? 'Remove from spam' : 'Mark as spam'}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={onToggleClose}>
            <IconPlaceholder
              lucide='CheckIcon'
              tabler='IconCheck'
              hugeicons='Tick02Icon'
              phosphor='CheckIcon'
              remixicon='RiCheckLine'
            />
            {isClosed ? 'Reopen' : 'Close'}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

export default ConversationHeader
