// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Separator } from '@/components/ui/separator'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import {
  CHAT_STATUS_DOT_CLASSES,
  getInitialsFromName
} from '@/components/shadcn-studio/blocks/chat-application-01/chat-application-01'
import ChatInput from '@/components/shadcn-studio/blocks/chat-application-01/content/chat-input'
import ChatMessages from '@/components/shadcn-studio/blocks/chat-application-01/content/chat-messages'

// Type Imports
import type { ChatUser, Conversation } from '@/components/shadcn-studio/blocks/chat-application-01/chat-application-01'

// Util Imports
import { cn } from '@/lib/utils'

const ChatWindowHeader = ({
  activeContact,
  activeConversation,
  onBack,
  onOpenProfile
}: {
  activeContact: ChatUser | null
  activeConversation: Conversation
  onBack?: () => void
  onOpenProfile: (userId: string) => void
}) => {
  // Vars
  const isDirect = activeConversation.type === 'direct'
  const displayName = isDirect ? (activeContact?.name ?? 'Unknown') : (activeConversation.groupName ?? 'Group')
  const displayAvatar = isDirect ? activeContact?.avatar : activeConversation.groupAvatar
  const displayStatus = isDirect ? (activeContact?.status ?? 'offline') : 'online'
  const subtitle = isDirect ? displayStatus : `${activeConversation.memberIds?.length ?? 0} members`
  const contactId = activeConversation.contactId

  return (
    <div className='flex flex-col gap-3'>
      <div className='flex items-center justify-between gap-4 px-2 pt-3'>
        <div className='flex min-w-0 items-center gap-3'>
          {onBack && (
            <Button
              type='button'
              variant='ghost'
              size='icon-sm'
              className='md:hidden'
              aria-label='Back to conversations'
              onClick={onBack}
            >
              <IconPlaceholder
                lucide='ChevronLeftIcon'
                tabler='IconChevronLeft'
                hugeicons='ArrowLeft01Icon'
                phosphor='CaretLeftIcon'
                remixicon='RiArrowLeftSLine'
                className='size-4'
              />
            </Button>
          )}

          <button
            type='button'
            onClick={() => {
              if (isDirect && contactId) onOpenProfile(contactId)
            }}
            disabled={!isDirect || !contactId}
            className={cn(
              'ring-offset-background relative shrink-0 rounded-full transition-opacity',
              isDirect && contactId && 'hover:opacity-80'
            )}
            title={isDirect && contactId ? 'View profile' : undefined}
          >
            <Avatar>
              <AvatarImage src={displayAvatar} alt={displayName} />
              <AvatarFallback>{getInitialsFromName(displayName)}</AvatarFallback>
            </Avatar>
            {isDirect && (
              <span
                className={cn(
                  'ring-background absolute right-0 bottom-0 size-2.5 rounded-full ring-2',
                  CHAT_STATUS_DOT_CLASSES[displayStatus]
                )}
              />
            )}
          </button>

          <div className='min-w-0'>
            <p className='truncate text-sm font-medium'>{displayName}</p>
            <p className='text-muted-foreground truncate text-xs leading-3'>{subtitle}</p>
          </div>
        </div>

        <div className='flex items-center gap-1'>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant='ghost' size='icon-sm' aria-label='Call'>
                <IconPlaceholder
                  lucide='PhoneIcon'
                  tabler='IconPhone'
                  hugeicons='Call02Icon'
                  phosphor='PhoneIcon'
                  remixicon='RiPhoneLine'
                  className='size-4'
                />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Call</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant='ghost' size='icon-sm' aria-label='Video call'>
                <IconPlaceholder
                  lucide='VideoIcon'
                  tabler='IconVideo'
                  hugeicons='VideoIcon'
                  phosphor='VideoCameraIcon'
                  remixicon='RiVidicon2Line'
                  className='size-4'
                />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Video call</TooltipContent>
          </Tooltip>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant='ghost' size='icon-sm' aria-label='More actions'>
                <IconPlaceholder
                  lucide='MoreVerticalIcon'
                  tabler='IconDotsVertical'
                  hugeicons='MoreVerticalCircle01Icon'
                  phosphor='DotsThreeVerticalIcon'
                  remixicon='RiMore2Line'
                  className='size-4'
                />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end' className='w-48'>
              {isDirect && contactId && (
                <DropdownMenuItem onClick={() => onOpenProfile(contactId)}>View profile</DropdownMenuItem>
              )}
              <DropdownMenuItem>{activeConversation.isMuted ? 'Unmute' : 'Mute notifications'}</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>{activeConversation.isPinned ? 'Unpin' : 'Pin to top'}</DropdownMenuItem>
              <DropdownMenuItem>
                {activeConversation.isFavourite ? 'Remove favourite' : 'Add to favourites'}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>Clear chat</DropdownMenuItem>
              {isDirect && contactId && (
                <>
                  <DropdownMenuItem variant='destructive'>Block contact</DropdownMenuItem>
                  <DropdownMenuItem variant='destructive'>Delete contact</DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <Separator />
    </div>
  )
}

const ChatWindow = ({
  currentUser,
  conversation,
  activeDirectContact,
  contacts,
  isTyping,
  typingContact,
  onSendMessage,
  onOpenProfile,
  onBack
}: {
  currentUser: ChatUser
  conversation: Conversation | null
  activeDirectContact: ChatUser | null
  contacts: ChatUser[]
  isTyping: boolean
  typingContact: ChatUser | null
  onSendMessage: (content: string) => void
  onOpenProfile: (userId: string) => void
  onBack?: () => void
}) => {
  if (!conversation) {
    return (
      <div className='flex h-full flex-col items-center justify-center gap-3'>
        <IconPlaceholder
          lucide='MessageSquareIcon'
          tabler='IconMessage'
          hugeicons='Message01Icon'
          phosphor='ChatCircleIcon'
          remixicon='RiMessage2Line'
          className='text-muted-foreground/30 size-12'
        />
        <p className='text-muted-foreground text-sm font-medium'>Select a conversation</p>
        <p className='text-muted-foreground/70 text-xs'>Choose from your existing conversations</p>
      </div>
    )
  }

  return (
    <div className='flex h-full min-h-0 flex-col'>
      <ChatWindowHeader
        activeContact={activeDirectContact}
        activeConversation={conversation}
        onBack={onBack}
        onOpenProfile={onOpenProfile}
      />

      <ChatMessages
        messages={conversation.messages}
        currentUserId={currentUser.id}
        contacts={contacts}
        currentUser={currentUser}
        isTyping={isTyping}
        typingContact={typingContact}
        isGroupChat={conversation.type === 'group'}
      />

      <ChatInput onSendMessage={onSendMessage} />
    </div>
  )
}

export default ChatWindow
