// Third-party Imports
import { format } from 'date-fns'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { getInitialsFromName } from '@/components/shadcn-studio/blocks/chat-application-01/chat-application-01'
import MessageContent from '@/components/shadcn-studio/blocks/chat-application-01/content/message-content'

// Type Imports
import type { Message } from '@/components/shadcn-studio/blocks/chat-application-01/chat-application-01'

// Util Imports
import { cn } from '@/lib/utils'

const formatTimestamp = (date: Date) => format(date, 'h:mm a')

const ChatMessage = ({
  message,
  isFromMe,
  senderAvatar,
  senderName,
  showSenderName = false,
  showAvatar = true,
  isGroupedWithPrevious = false
}: {
  message: Message
  isFromMe: boolean
  senderAvatar?: string
  senderName: string
  showSenderName?: boolean
  showAvatar?: boolean
  isGroupedWithPrevious?: boolean
}) => {
  // Vars
  const imageAttachments = message.attachments?.filter(attachment => attachment.type === 'image') ?? []
  const fileAttachments = message.attachments?.filter(attachment => attachment.type === 'file') ?? []
  const hasImageAttachments = imageAttachments.length > 0

  return (
    <div
      className={cn(
        'flex items-end gap-2 px-2',
        isFromMe && 'flex-row-reverse',
        isGroupedWithPrevious ? 'mt-1' : 'mt-4 first:mt-0'
      )}
    >
      {showAvatar ? (
        <Avatar className='size-8 shrink-0'>
          <AvatarImage src={senderAvatar} alt={senderName} />
          <AvatarFallback
            className={cn('text-xs', isFromMe ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground')}
          >
            {getInitialsFromName(senderName)}
          </AvatarFallback>
        </Avatar>
      ) : (
        <div className='size-8 shrink-0' aria-hidden />
      )}

      <div className={cn('flex max-w-sm flex-col gap-1', isFromMe && 'items-end')}>
        {showSenderName && !isFromMe && <p className='text-muted-foreground px-1 text-xs font-medium'>{senderName}</p>}

        <div
          className={cn(
            'flex w-full flex-col overflow-hidden rounded-xl text-sm',
            hasImageAttachments ? 'gap-0' : 'gap-2 px-3 py-2',
            isFromMe ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground'
          )}
        >
          {imageAttachments.map(attachment => (
            <img
              key={attachment.id}
              src={attachment.url}
              alt={attachment.name}
              className='max-h-56 w-full object-cover'
            />
          ))}

          {(fileAttachments.length > 0 || message.content) && (
            <div className={cn('flex flex-col gap-2', hasImageAttachments && 'px-3 py-2')}>
              {fileAttachments.map(attachment => (
                <div
                  key={attachment.id}
                  className={cn(
                    'flex items-center gap-2 rounded-lg border px-3 py-2',
                    isFromMe ? 'border-primary-foreground/20 bg-primary-foreground/10' : 'border-border bg-background'
                  )}
                >
                  <IconPlaceholder
                    lucide='FileIcon'
                    tabler='IconFile'
                    hugeicons='FileEmpty02Icon'
                    phosphor='FileIcon'
                    remixicon='RiFile3Line'
                    className='size-4 shrink-0'
                  />
                  <div className='min-w-0'>
                    <p className='truncate text-xs font-medium'>{attachment.name}</p>
                    <p className='text-[10px] opacity-70'>{attachment.size}</p>
                  </div>
                </div>
              ))}

              {message.content && (
                <p className='space-x-1 leading-relaxed'>
                  <MessageContent content={message.content} isFromMe={isFromMe} />
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 text-[10px]',
                      isFromMe ? 'text-primary-foreground/75 justify-end' : 'text-muted-foreground/75'
                    )}
                  >
                    <span>{formatTimestamp(message.timestamp)}</span>
                    {isFromMe &&
                      (message.status === 'read' ? (
                        <IconPlaceholder
                          lucide='CheckCheckIcon'
                          tabler='IconChecks'
                          hugeicons='CheckmarkBadge02Icon'
                          phosphor='ChecksIcon'
                          remixicon='RiCheckDoubleLine'
                          className='size-3'
                        />
                      ) : message.status === 'delivered' ? (
                        <IconPlaceholder
                          lucide='CheckCheckIcon'
                          tabler='IconChecks'
                          hugeicons='CheckmarkBadge02Icon'
                          phosphor='ChecksIcon'
                          remixicon='RiCheckDoubleLine'
                          className='size-3 opacity-70'
                        />
                      ) : (
                        <IconPlaceholder
                          lucide='CheckIcon'
                          tabler='IconCheck'
                          hugeicons='Tick02Icon'
                          phosphor='CheckIcon'
                          remixicon='RiCheckLine'
                          className='size-3 opacity-70'
                        />
                      ))}
                  </span>
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ChatMessage
