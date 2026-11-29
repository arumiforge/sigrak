// Component Imports
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import PresenceAvatar from '@/components/shadcn-studio/blocks/inbox-app-01/content/presence-avatar'

// Type Imports
import type { Contact, Conversation } from '@/components/shadcn-studio/blocks/inbox-app-01/inbox-app-01'

// Util Imports
import { formatRelativeTime } from '@/components/shadcn-studio/blocks/inbox-app-01/inbox-app-01'
import { cn } from '@/lib/utils'

type Props = {
  conversation: Conversation
  contacts: Contact[]
  active: boolean
  onSelect: () => void
}

const ConversationListItem = ({ conversation, contacts, active, onSelect }: Props) => {
  const lastMessage = conversation.messages.at(-1)
  const hasUnread = conversation.unreadCount > 0
  const contact = contacts.find(c => c.id === conversation.contactId)

  return (
    <li>
      <Button
        variant='ghost'
        onClick={onSelect}
        aria-current={active ? true : undefined}
        className={cn(
          'hover:bg-muted/60 h-auto w-full items-start justify-start gap-3 rounded-lg border-0 px-2.5 py-2.5 text-left whitespace-normal',
          active && 'bg-primary/5 hover:bg-primary/5 ring-primary/30 ring'
        )}
      >
        <PresenceAvatar
          size='lg'
          src={contact?.avatar}
          alt={contact?.name ?? 'Unknown'}
          initials={contact?.initials ?? '?'}
          status={contact?.status}
          fallbackClassName={cn('text-xs', active && 'bg-background/50')}
        />
        <div className='flex min-w-0 flex-1 flex-col gap-0.5'>
          <div className='flex items-center gap-2'>
            <span className={cn('flex-1 truncate text-sm', hasUnread ? 'font-semibold' : 'font-medium')}>
              {conversation.subject}
            </span>
            <span className='text-muted-foreground shrink-0 text-xs font-normal' suppressHydrationWarning>
              {formatRelativeTime(conversation.updatedAt)}
            </span>
          </div>
          <div className='flex items-center gap-2'>
            <p
              className={cn(
                'line-clamp-1 flex-1 text-xs font-normal',
                hasUnread ? 'text-foreground' : 'text-muted-foreground'
              )}
            >
              {lastMessage?.content ?? 'No messages yet'}
            </p>
            {hasUnread && <Badge className='h-4 min-w-4 px-1 tabular-nums'>{conversation.unreadCount}</Badge>}
          </div>
        </div>
      </Button>
    </li>
  )
}

export default ConversationListItem
