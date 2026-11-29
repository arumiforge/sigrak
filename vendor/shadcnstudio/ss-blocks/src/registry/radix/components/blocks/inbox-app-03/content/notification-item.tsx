'use client'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger
} from '@/components/ui/context-menu'
import {
  ProjectStatusPill,
  StatusPill
} from '@/components/shadcn-studio/blocks/inbox-app-03/content/notification-badges'

// Type Imports
import type {
  DisplayProperty,
  NotificationItem,
  Person
} from '@/components/shadcn-studio/blocks/inbox-app-03/inbox-app-03'

// Util Imports
import { formatRelativeTime, getInitials } from '@/components/shadcn-studio/blocks/inbox-app-03/inbox-app-03'
import { cn } from '@/lib/utils'

type NotificationListItemProps = {
  item: NotificationItem
  isActive: boolean
  people: Person[]
  displayProperties: DisplayProperty[]
  onSelect: (id: string) => void
  onToggleRead: (id: string) => void
  onToggleStar: (id: string) => void
  onToggleSnooze: (id: string) => void
  onToggleArchive: (id: string) => void
  onDelete: (id: string) => void
}

const NotificationListItem = ({
  item,
  isActive,
  people,
  displayProperties,
  onSelect,
  onToggleRead,
  onToggleStar,
  onToggleSnooze,
  onToggleArchive,
  onDelete
}: NotificationListItemProps) => {
  const lastActivity = item.kind === 'issue' ? item.issue.activity.at(-1) : undefined

  const lastActorId = lastActivity
    ? lastActivity.kind === 'comment'
      ? lastActivity.authorId
      : lastActivity.actorId
    : item.actorId

  const lastActor = people.find(person => person.id === lastActorId)

  const title = item.kind === 'issue' ? item.issue.title : item.project.name
  const relativeTime = formatRelativeTime(lastActivity ? lastActivity.timestamp : item.createdAt)

  const showId = displayProperties.includes('id')
  const showStatus = displayProperties.includes('status')

  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        <button
          type='button'
          className={cn(
            'hover:bg-muted/60 flex w-full items-start gap-3 border-b border-l-2 border-l-transparent px-4 py-3 text-left transition-colors',
            isActive && 'bg-muted/60 border-l-primary'
          )}
          onClick={() => onSelect(item.id)}
        >
          <div className='relative mt-0.5 shrink-0'>
            <Avatar className='size-8'>
              {lastActor?.avatar && <AvatarImage src={lastActor.avatar} alt={lastActor.name} />}
              <AvatarFallback>{lastActor ? getInitials(lastActor.name) : '?'}</AvatarFallback>
            </Avatar>
            {!item.read && (
              <span className='bg-primary border-background absolute -top-0.5 -right-0.5 size-2.5 rounded-full border-2' />
            )}
          </div>

          <div className='min-w-0 flex-1'>
            <p className='text-muted-foreground mb-0.5 truncate text-xs'>{item.triggerText}</p>
            <p className={cn('truncate text-sm font-medium', !item.read ? 'text-foreground' : 'text-foreground/80')}>
              {title}
            </p>

            <div className='mt-0.5 flex items-center gap-1.5 overflow-hidden'>
              {item.kind === 'issue' ? (
                <>
                  {showId && <span className='text-muted-foreground shrink-0 text-xs'>{item.issue.identifier}</span>}
                  {showStatus && <StatusPill status={item.issue.status} />}
                  {item.issue.projectName && (
                    <span className='text-muted-foreground min-w-0 truncate text-xs'>{item.issue.projectName}</span>
                  )}
                </>
              ) : (
                showStatus && <ProjectStatusPill status={item.project.status} />
              )}
              {item.archived && (
                <IconPlaceholder
                  lucide='ArchiveIcon'
                  tabler='IconArchive'
                  hugeicons='Archive04Icon'
                  phosphor='ArchiveIcon'
                  remixicon='RiArchiveLine'
                  className='text-muted-foreground size-3.5 shrink-0'
                />
              )}
              <span className='text-muted-foreground ml-auto shrink-0 text-xs' suppressHydrationWarning>
                {relativeTime}
              </span>
            </div>
          </div>
        </button>
      </ContextMenuTrigger>

      <ContextMenuContent className='w-48'>
        <ContextMenuItem onClick={() => onToggleRead(item.id)}>
          {item.read ? 'Mark as unread' : 'Mark as read'}
        </ContextMenuItem>
        <ContextMenuItem onClick={() => onToggleStar(item.id)}>
          {item.starred ? 'Remove from starred' : 'Add to starred'}
        </ContextMenuItem>
        <ContextMenuItem onClick={() => onToggleSnooze(item.id)}>
          {item.snoozed ? 'Unsnooze' : 'Snooze'}
        </ContextMenuItem>
        <ContextMenuItem onClick={() => onToggleArchive(item.id)}>
          {item.archived ? 'Unarchive' : 'Archive'}
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem variant='destructive' onClick={() => onDelete(item.id)}>
          Delete notification
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  )
}

export default NotificationListItem
