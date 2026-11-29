// Third-party Imports
import { format, isToday, isYesterday } from 'date-fns'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  CHAT_STATUS_DOT_CLASSES,
  getInitialsFromName
} from '@/components/shadcn-studio/blocks/chat-application-01/chat-application-01'

// Type Imports
import type { ChatUser, Conversation } from '@/components/shadcn-studio/blocks/chat-application-01/chat-application-01'

// Util Imports
import { cn } from '@/lib/utils'

const formatMessageTimestamp = (date: Date) => {
  const diffMinutes = Math.floor((Date.now() - date.getTime()) / 60000)

  if (diffMinutes < 1) return 'Just now'
  if (diffMinutes < 60) return `${diffMinutes}m`
  if (isToday(date)) return format(date, 'h:mm a')
  if (isYesterday(date)) return 'Yesterday'

  return format(date, 'MMM d')
}

const ChatListItem = ({
  conversation,
  contact,
  currentUser,
  isActive,
  onSelect
}: {
  conversation: Conversation
  contact?: ChatUser
  currentUser: ChatUser
  isActive: boolean
  onSelect: (id: string) => void
}) => {
  // Vars
  const lastMessage = conversation.messages[conversation.messages.length - 1]
  const displayName = conversation.type === 'group' ? (conversation.groupName ?? 'Group') : (contact?.name ?? 'Unknown')
  const avatarSrc = conversation.type === 'group' ? conversation.groupAvatar : contact?.avatar
  const hasUnread = conversation.unreadCount > 0
  const isOwnLastMessage = lastMessage?.senderId === currentUser.id

  const lastMessagePreview = (() => {
    if (!lastMessage) {
      return 'No messages yet'
    }

    if (lastMessage.type === 'image') {
      return (
        <span className='inline-flex items-center gap-1'>
          <IconPlaceholder
            lucide='ImageIcon'
            tabler='IconPhoto'
            hugeicons='Image02Icon'
            phosphor='ImageIcon'
            remixicon='RiImageLine'
            className='size-3 shrink-0'
          />
          Photo
        </span>
      )
    }

    if (lastMessage.type === 'file') {
      const fileName = lastMessage.attachments?.[0]?.name ?? 'File'

      return (
        <span className='inline-flex items-center gap-1'>
          <IconPlaceholder
            lucide='PaperclipIcon'
            tabler='IconPaperclip'
            hugeicons='Attachment02Icon'
            phosphor='PaperclipIcon'
            remixicon='RiAttachment2'
            className='size-3 shrink-0'
          />
          {fileName}
        </span>
      )
    }

    return (
      <>
        {isOwnLastMessage && <span>You: </span>}
        {lastMessage.content}
      </>
    )
  })()

  const timestamp = lastMessage ? formatMessageTimestamp(lastMessage.timestamp) : ''

  return (
    <button
      type='button'
      onClick={event => {
        event.currentTarget.blur()
        onSelect(conversation.id)
      }}
      className={cn(
        'w-full overflow-hidden rounded-lg px-2.5 py-2.5 text-left transition-colors ring-inset',
        isActive ? 'bg-muted ring-border ring-1' : 'hover:bg-muted/75'
      )}
    >
      <div className='flex min-w-0 items-start gap-2.5'>
        <div className='relative shrink-0'>
          <Avatar size='lg'>
            <AvatarImage src={avatarSrc} alt={displayName} />
            <AvatarFallback className={cn('text-xs', isActive && 'bg-background/50')}>
              {getInitialsFromName(displayName)}
            </AvatarFallback>
          </Avatar>
          {conversation.type === 'direct' && contact && (
            <span
              className={cn(
                'border-background absolute right-0 bottom-0 size-2.5 rounded-full border-2',
                CHAT_STATUS_DOT_CLASSES[contact.status]
              )}
            />
          )}
        </div>

        <div className='w-0 min-w-0 flex-1 overflow-hidden'>
          <div className='flex w-full items-center justify-between gap-2'>
            <div
              className={cn(
                'truncate text-sm leading-5',
                hasUnread ? 'text-foreground font-semibold' : 'text-foreground/90 font-medium'
              )}
            >
              {displayName}
            </div>
            {timestamp && (
              <span className='text-muted-foreground shrink-0 text-xs leading-5 tabular-nums'>{timestamp}</span>
            )}
          </div>

          <div className='flex min-w-0 items-end gap-2'>
            <div className='w-0 min-w-0 flex-1 overflow-hidden'>
              <div className='text-muted-foreground truncate text-xs leading-4'>{lastMessagePreview}</div>
            </div>

            <div className='flex shrink-0 items-center gap-1'>
              {conversation.isPinned && (
                <div className='grid size-5 place-items-center'>
                  <IconPlaceholder
                    lucide='PinIcon'
                    tabler='IconPin'
                    hugeicons='PinIcon'
                    phosphor='PushPinIcon'
                    remixicon='RiPushpinFill'
                    className='size-3 fill-current opacity-70'
                  />
                </div>
              )}
              {conversation.isMuted && (
                <div className='grid size-5 place-items-center'>
                  <IconPlaceholder
                    lucide='BellOffIcon'
                    tabler='IconBellOff'
                    hugeicons='NotificationOff01Icon'
                    phosphor='BellSlashIcon'
                    remixicon='RiNotificationOffLine'
                    className='text-muted-foreground size-3'
                  />
                </div>
              )}
              {hasUnread && (
                <div className='bg-primary text-primary-foreground grid size-5 min-w-5 place-items-center rounded-full px-1 text-xs font-medium'>
                  {conversation.unreadCount}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </button>
  )
}

export default ChatListItem
