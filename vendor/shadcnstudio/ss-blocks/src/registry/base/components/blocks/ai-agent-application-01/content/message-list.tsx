'use client'

// Component Imports
import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle
} from '@/components/ui/attachment'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Marker, MarkerContent } from '@/components/ui/marker'
import { Message, MessageAvatar, MessageContent, MessageGroup } from '@/components/ui/message'
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport
} from '@/components/ui/message-scroller'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

// Type Imports
import type {
  AppUser,
  ChatMessage
} from '@/components/shadcn-studio/blocks/ai-agent-application-01/ai-agent-application-01'

// Util Imports
import { getInitialsFromName } from '@/components/shadcn-studio/blocks/ai-agent-application-01/ai-agent-application-01'
import { cn } from '@/lib/utils'

const messageActions = [
  {
    id: 'like',
    label: 'Like',
    icon: (
      <IconPlaceholder
        lucide='ThumbsUpIcon'
        tabler='IconThumbUp'
        hugeicons='ThumbsUpIcon'
        phosphor='ThumbsUpIcon'
        remixicon='RiThumbUpLine'
        className='size-4'
      />
    )
  },
  {
    id: 'dislike',
    label: 'Dislike',
    icon: (
      <IconPlaceholder
        lucide='ThumbsDownIcon'
        tabler='IconThumbDown'
        hugeicons='ThumbsDownIcon'
        phosphor='ThumbsDownIcon'
        remixicon='RiThumbDownLine'
        className='size-4'
      />
    )
  },
  {
    id: 'regenerate',
    label: 'Regenerate',
    icon: (
      <IconPlaceholder
        lucide='RefreshCwIcon'
        tabler='IconRefresh'
        hugeicons='Refresh04Icon'
        phosphor='ArrowsClockwiseIcon'
        remixicon='RiRefreshLine'
        className='size-4'
      />
    )
  },
  {
    id: 'copy',
    label: 'Copy',
    icon: (
      <IconPlaceholder
        lucide='CopyIcon'
        tabler='IconCopy'
        hugeicons='CopyIcon'
        phosphor='CopyIcon'
        remixicon='RiFileCopyLine'
        className='size-4'
      />
    )
  }
]

const AssistantAvatar = () => (
  <MessageAvatar className='-mt-0.5 size-7 min-w-7 shrink-0 self-start overflow-hidden bg-transparent p-0'>
    <span className='from-primary to-primary/60 text-primary-foreground flex size-7 items-center justify-center rounded-full bg-linear-135'>
      <IconPlaceholder
        lucide='BotIcon'
        tabler='IconBotId'
        hugeicons='BotIcon'
        phosphor='RobotIcon'
        remixicon='RiRobot2Line'
        className='size-4'
      />
    </span>
  </MessageAvatar>
)

const UserMessage = ({ message, currentUser }: { message: ChatMessage; currentUser: AppUser }) => {
  const imageAttachments = message.attachments?.filter(attachment => attachment.type === 'image') ?? []
  const fileAttachments = message.attachments?.filter(attachment => attachment.type === 'file') ?? []
  const hasImageAttachments = imageAttachments.length > 0

  return (
    <MessageGroup className='items-end gap-1.5'>
      <Message align='end' className='items-center gap-2.5 p-2.5'>
        <MessageAvatar className='mb-1 size-7 min-w-7 shrink-0 self-end bg-transparent'>
          <Avatar className='size-7'>
            <AvatarImage src={currentUser.avatar} alt={currentUser.name} />
            <AvatarFallback className='text-[10px]'>{getInitialsFromName(currentUser.name)}</AvatarFallback>
          </Avatar>
        </MessageAvatar>
        <MessageContent className='w-fit max-w-[85%]'>
          <div
            className={cn(
              'bg-card flex w-fit max-w-full flex-col gap-2 overflow-hidden rounded-xl border text-base',
              hasImageAttachments ? 'p-0' : 'px-4 py-2'
            )}
          >
            {imageAttachments.map(attachment => (
              <div key={attachment.id} className='overflow-hidden rounded-xl'>
                <img src={attachment.url} alt={attachment.name} className='max-h-80 w-full max-w-xs object-cover' />
              </div>
            ))}

            {(fileAttachments.length > 0 || message.content) && (
              <div className={cn('flex flex-col gap-2', hasImageAttachments && 'px-4 py-2')}>
                {fileAttachments.map(attachment => (
                  <Attachment key={attachment.id} size='sm' orientation='horizontal' className='w-full min-w-0'>
                    <AttachmentMedia variant='icon'>
                      <IconPlaceholder
                        lucide='FileIcon'
                        tabler='IconFile'
                        hugeicons='FileEmpty02Icon'
                        phosphor='FileIcon'
                        remixicon='RiFile3Line'
                      />
                    </AttachmentMedia>
                    <AttachmentContent>
                      <AttachmentTitle>{attachment.name}</AttachmentTitle>
                      <AttachmentDescription>{attachment.size}</AttachmentDescription>
                    </AttachmentContent>
                  </Attachment>
                ))}

                {message.content && <p className='text-base wrap-break-word whitespace-pre-wrap'>{message.content}</p>}
              </div>
            )}
          </div>
        </MessageContent>
      </Message>
    </MessageGroup>
  )
}

const AssistantMessage = ({ message }: { message: ChatMessage }) => (
  <MessageGroup>
    <Message align='start' className='items-start gap-4 p-2.5 xl:px-0'>
      <AssistantAvatar />
      <MessageContent className='min-w-0 flex-1 gap-2'>
        <p className='text-base wrap-break-word whitespace-pre-wrap'>{message.content}</p>
        <div className='flex items-center gap-2.5'>
          {messageActions.map(action => (
            <Button
              key={action.id}
              variant='link'
              size='icon'
              aria-label={action.label}
              className='text-muted-foreground size-4'
            >
              {action.icon}
            </Button>
          ))}
        </div>
      </MessageContent>
    </Message>
  </MessageGroup>
)

export type MessageListProps = {
  threadId: string
  messages: ChatMessage[]
  currentUser: AppUser
  isAssistantTyping: boolean
}

const MessageList = (props: MessageListProps) => {
  const { threadId, messages, currentUser, isAssistantTyping } = props

  return (
    <MessageScrollerProvider key={threadId} autoScroll defaultScrollPosition='last-anchor' scrollPreviousItemPeek={64}>
      <MessageScroller className='min-h-0 flex-1'>
        <MessageScrollerViewport>
          <MessageScrollerContent aria-busy={isAssistantTyping} className='mx-auto max-w-4xl py-6 sm:px-2 xl:px-0'>
            {messages.map(message => (
              <MessageScrollerItem key={message.id} messageId={message.id} scrollAnchor={message.role === 'user'}>
                {message.role === 'user' ? (
                  <UserMessage message={message} currentUser={currentUser} />
                ) : (
                  <AssistantMessage message={message} />
                )}
              </MessageScrollerItem>
            ))}

            {isAssistantTyping && (
              <MessageScrollerItem messageId='typing-indicator'>
                <MessageGroup>
                  <Message align='start' className='items-start gap-2.5 px-2.5 pt-2.5'>
                    <AssistantAvatar />
                    <MessageContent className='min-w-0 flex-1'>
                      <Marker role='status' className='min-h-0'>
                        <MarkerContent className='text-foreground my-1 text-base'>Thinking...</MarkerContent>
                      </Marker>
                    </MessageContent>
                  </Message>
                </MessageGroup>
              </MessageScrollerItem>
            )}
          </MessageScrollerContent>
        </MessageScrollerViewport>
        <MessageScrollerButton />
      </MessageScroller>
    </MessageScrollerProvider>
  )
}

export default MessageList
