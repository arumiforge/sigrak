// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import PresenceAvatar from '@/components/shadcn-studio/blocks/inbox-app-01/content/presence-avatar'

// Type Imports
import type { Message, MessageAuthor } from '@/components/shadcn-studio/blocks/inbox-app-01/inbox-app-01'

// Util Imports
import { formatMessageTimestamp } from '@/components/shadcn-studio/blocks/inbox-app-01/inbox-app-01'
import { cn } from '@/lib/utils'

const deliveryLabel: Record<NonNullable<Message['delivery']>, string> = {
  sent: 'Sent',
  seen: 'Seen',
  'not-seen': 'Not seen'
}

const MessageAttachments = ({
  attachments,
  isOwn
}: {
  attachments: NonNullable<Message['attachments']>
  isOwn: boolean
}) => {
  const images = attachments.filter(a => a.type === 'image')
  const files = attachments.filter(a => a.type === 'file')

  return (
    <div className={cn('flex flex-col gap-2', isOwn ? 'items-end self-end' : 'items-start self-start')}>
      {images.map(image => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={image.id}
          src={image.url}
          alt={image.name}
          className='max-h-64 w-full max-w-72 rounded-xl border object-cover'
        />
      ))}
      {files.map(file => (
        <div key={file.id} className='bg-card flex w-64 items-center gap-3 rounded-xl border px-3 py-2.5'>
          <span className='bg-muted flex size-9 shrink-0 items-center justify-center rounded-md'>
            <IconPlaceholder
              lucide='FileIcon'
              tabler='IconFile'
              hugeicons='FileEmpty02Icon'
              phosphor='FileIcon'
              remixicon='RiFile3Line'
              className='size-4'
            />
          </span>
          <div className='min-w-0'>
            <p className='truncate text-xs font-medium'>{file.name}</p>
            <p className='text-muted-foreground text-[11px]'>{file.size}</p>
          </div>
        </div>
      ))}
    </div>
  )
}

type Props = {
  message: Message
  author: MessageAuthor
  isOwn: boolean
}

const MessageBubble = ({ message, author, isOwn }: Props) => {
  const attachments = message.attachments ?? []
  const isNote = message.authorType === 'note'

  return (
    <div className={cn('flex items-end gap-2', isOwn ? 'flex-row-reverse' : 'flex-row')}>
      <PresenceAvatar src={author.avatar} alt={author.name} initials={author.initials} />
      <div className={cn('flex max-w-[85%] min-w-0 flex-col gap-1', isOwn ? 'items-end' : 'items-start')}>
        {attachments.length > 0 && <MessageAttachments attachments={attachments} isOwn={isOwn} />}

        {isNote ? (
          <div className='w-fit max-w-full rounded-xl border border-amber-400/40 bg-amber-50 px-3 py-2 dark:bg-amber-500/10'>
            <p className='text-xs font-medium'>
              {author.name} <span className='text-muted-foreground'>· Internal note</span>
            </p>
            <p className='mt-1 max-w-full text-sm break-all whitespace-pre-wrap'>{message.content}</p>
          </div>
        ) : (
          message.content && (
            <div
              className={cn(
                'w-fit max-w-full rounded-2xl px-3.5 py-2.5 text-sm',
                isOwn ? 'bg-primary text-primary-foreground rounded-br-sm' : 'bg-muted rounded-bl-sm'
              )}
            >
              <p className='max-w-full break-all whitespace-pre-wrap'>{message.content}</p>
            </div>
          )
        )}

        <p className='text-muted-foreground px-1 text-[11px]' suppressHydrationWarning>
          {formatMessageTimestamp(message.createdAt)}
          {message.delivery && ` · ${deliveryLabel[message.delivery]}`}
        </p>
      </div>
    </div>
  )
}

export default MessageBubble
