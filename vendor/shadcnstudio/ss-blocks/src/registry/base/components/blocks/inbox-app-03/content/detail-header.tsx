'use client'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

// Type Imports
import type { NotificationItem } from '@/components/shadcn-studio/blocks/inbox-app-03/inbox-app-03'

// Util Imports
import { cn } from '@/lib/utils'

type NotificationDetailHeaderProps = {
  item: NotificationItem
  isSubscribed: boolean
  onBack: () => void
  onToggleStar: () => void
  onToggleSnooze: () => void
  onToggleArchive: () => void
  onToggleSubscription: () => void
  onDelete: () => void
  onOpenProperties: () => void
}

const NotificationDetailHeader = ({
  item,
  isSubscribed,
  onBack,
  onToggleStar,
  onToggleSnooze,
  onToggleArchive,
  onToggleSubscription,
  onDelete,
  onOpenProperties
}: NotificationDetailHeaderProps) => {
  const title = item.kind === 'issue' ? item.issue.title : item.project.name

  return (
    <div className='flex h-14 shrink-0 items-center gap-2 border-b px-3'>
      <Button variant='ghost' size='icon' aria-label='Back to inbox' onClick={onBack} className='md:hidden'>
        <IconPlaceholder
          lucide='ArrowLeftIcon'
          tabler='IconArrowLeft'
          hugeicons='ArrowLeft02Icon'
          phosphor='ArrowLeftIcon'
          remixicon='RiArrowLeftLine'
        />
      </Button>

      <div className='flex min-w-0 flex-1 items-center gap-2'>
        {item.kind === 'issue' && (
          <span className='text-muted-foreground shrink-0 text-sm font-medium'>{item.issue.identifier}</span>
        )}
        <h1 className='truncate text-sm font-semibold'>{title}</h1>
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant='ghost'
                size='icon'
                aria-label={item.starred ? 'Remove from starred' : 'Add to starred'}
                onClick={onToggleStar}
              >
                <IconPlaceholder
                  lucide='StarIcon'
                  tabler='IconStar'
                  hugeicons='StarIcon'
                  phosphor='StarIcon'
                  remixicon='RiStarFill'
                  className={cn(item.starred && 'fill-yellow-400 text-yellow-400')}
                />
              </Button>
            }
          />
          <TooltipContent>{item.starred ? 'Remove from starred' : 'Add to starred'}</TooltipContent>
        </Tooltip>
      </div>

      <div className='hidden items-center gap-1 md:flex'>
        {item.kind === 'issue' && (
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant='ghost'
                  size='icon'
                  aria-label={isSubscribed ? 'Unsubscribe' : 'Subscribe'}
                  onClick={onToggleSubscription}
                >
                  {isSubscribed ? (
                    <IconPlaceholder
                      lucide='BellIcon'
                      tabler='IconBell'
                      hugeicons='Notification01Icon'
                      phosphor='BellIcon'
                      remixicon='RiNotificationLine'
                      className='text-primary'
                    />
                  ) : (
                    <IconPlaceholder
                      lucide='BellOffIcon'
                      tabler='IconBellOff'
                      hugeicons='NotificationOff01Icon'
                      phosphor='BellSlashIcon'
                      remixicon='RiNotificationOffLine'
                    />
                  )}
                </Button>
              }
            />
            <TooltipContent>{isSubscribed ? 'Unsubscribe' : 'Subscribe'}</TooltipContent>
          </Tooltip>
        )}

        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant='ghost'
                size='icon'
                aria-label={item.snoozed ? 'Unsnooze' : 'Snooze'}
                onClick={onToggleSnooze}
              >
                <IconPlaceholder
                  lucide='ClockIcon'
                  tabler='IconClock'
                  hugeicons='Clock01Icon'
                  phosphor='ClockIcon'
                  remixicon='RiTimeLine'
                  className={cn(item.snoozed && 'text-primary')}
                />
              </Button>
            }
          />
          <TooltipContent>{item.snoozed ? 'Unsnooze' : 'Snooze'}</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant='ghost'
                size='icon'
                aria-label={item.archived ? 'Unarchive' : 'Archive'}
                onClick={onToggleArchive}
              >
                <IconPlaceholder
                  lucide='ArchiveIcon'
                  tabler='IconArchive'
                  hugeicons='Archive04Icon'
                  phosphor='ArchiveIcon'
                  remixicon='RiArchiveLine'
                  className={cn(item.archived && 'text-primary')}
                />
              </Button>
            }
          />
          <TooltipContent>{item.archived ? 'Unarchive' : 'Archive'}</TooltipContent>
        </Tooltip>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant='ghost' size='icon' aria-label='More options'>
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
        <DropdownMenuContent align='end' className='w-52'>
          <DropdownMenuGroup>
            <DropdownMenuItem onClick={onToggleStar}>
              {item.starred ? 'Remove from starred' : 'Add to starred'}
            </DropdownMenuItem>
            {item.kind === 'issue' && (
              <DropdownMenuItem onClick={onToggleSubscription}>
                {isSubscribed ? 'Unsubscribe' : 'Subscribe'}
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onClick={onToggleSnooze}>{item.snoozed ? 'Unsnooze' : 'Snooze'}</DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem onClick={onToggleArchive}>{item.archived ? 'Unarchive' : 'Archive'}</DropdownMenuItem>
            <DropdownMenuItem variant='destructive' onClick={onDelete}>
              Delete notification
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      {item.kind === 'issue' && (
        <Tooltip>
          <TooltipTrigger
            render={
              <Button variant='ghost' size='icon' aria-label='Properties' onClick={onOpenProperties}>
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
          <TooltipContent>Properties</TooltipContent>
        </Tooltip>
      )}
    </div>
  )
}

export default NotificationDetailHeader
