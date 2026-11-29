'use client'

// React Imports
import { useEffect, useMemo, useRef } from 'react'

// Third-party Imports
import { format, isToday, isYesterday } from 'date-fns'

// Component Imports
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { getInitialsFromName } from '@/components/shadcn-studio/blocks/chat-application-01/chat-application-01'
import ChatMessage from '@/components/shadcn-studio/blocks/chat-application-01/content/chat-message'

// Type Imports
import type { ChatUser, Message } from '@/components/shadcn-studio/blocks/chat-application-01/chat-application-01'

const getDateLabel = (date: Date) => {
  if (isToday(date)) return 'Today'
  if (isYesterday(date)) return 'Yesterday'

  return format(date, 'MMM d')
}

const isSameMessageSender = (previousMessage: Message | undefined, message: Message) =>
  previousMessage?.senderId === message.senderId

const ChatMessages = ({
  messages,
  currentUserId,
  contacts,
  currentUser,
  isTyping,
  typingContact,
  isGroupChat = false
}: {
  messages: Message[]
  currentUserId: string
  contacts: ChatUser[]
  currentUser: ChatUser
  isTyping: boolean
  typingContact?: ChatUser | null
  isGroupChat?: boolean
}) => {
  // Refs
  const bottomRef = useRef<HTMLDivElement>(null)

  const getSenderInfo = (message: Message) => {
    if (message.senderId === currentUserId) {
      return { name: currentUser.name, avatar: currentUser.avatar }
    }

    const contact = contacts.find(item => item.id === message.senderId)

    return { name: contact?.name ?? 'Unknown', avatar: contact?.avatar }
  }

  const messageGroups = useMemo(() => {
    const groups: { dateKey: string; label: string; messages: Message[] }[] = []

    for (const message of messages) {
      const dateKey = format(message.timestamp, 'yyyy-MM-dd')
      const existingGroup = groups.find(group => group.dateKey === dateKey)

      if (existingGroup) {
        existingGroup.messages.push(message)
      } else {
        groups.push({ dateKey, label: getDateLabel(message.timestamp), messages: [message] })
      }
    }

    return groups
  }, [messages])

  useEffect(() => {
    const end = bottomRef.current

    if (!end) return

    requestAnimationFrame(() => {
      const viewport = end.closest('[data-slot="scroll-area-viewport"]')

      if (viewport instanceof HTMLElement) {
        viewport.scrollTop = viewport.scrollHeight
      }
    })
  }, [messages, isTyping])

  return (
    <ScrollArea className='min-h-0 flex-1 overscroll-contain [&_[data-orientation=vertical][data-slot=scroll-area-scrollbar]]:w-1.5'>
      <div className='flex flex-col gap-6 px-2 py-8'>
        {messageGroups.map(group => (
          <div key={group.dateKey} className='flex flex-col'>
            <div className='text-center'>
              <Badge variant='ghost' className='text-muted-foreground font-normal hover:bg-transparent'>
                {group.label}
              </Badge>
            </div>

            {group.messages.map((message, messageIndex) => {
              const sender = getSenderInfo(message)
              const previousMessage = messageIndex > 0 ? group.messages[messageIndex - 1] : undefined
              const isGroupedWithPrevious = isSameMessageSender(previousMessage, message)

              return (
                <ChatMessage
                  key={message.id}
                  message={message}
                  isFromMe={message.senderId === currentUserId}
                  senderAvatar={sender.avatar}
                  senderName={sender.name}
                  showSenderName={isGroupChat && !isGroupedWithPrevious}
                  showAvatar={!isGroupedWithPrevious}
                  isGroupedWithPrevious={isGroupedWithPrevious}
                />
              )
            })}
          </div>
        ))}

        {isTyping && typingContact && (
          <div className='flex items-end gap-2 px-2'>
            <Avatar className='size-8 shrink-0'>
              <AvatarImage src={typingContact.avatar} alt={typingContact.name} />
              <AvatarFallback className='text-xs'>{getInitialsFromName(typingContact.name)}</AvatarFallback>
            </Avatar>
            <div className='bg-muted rounded-xl px-4 py-3'>
              <div className='flex items-center gap-1'>
                <span className='bg-muted-foreground/60 size-1.5 animate-bounce rounded-full [animation-delay:0ms]' />
                <span className='bg-muted-foreground/60 size-1.5 animate-bounce rounded-full [animation-delay:150ms]' />
                <span className='bg-muted-foreground/60 size-1.5 animate-bounce rounded-full [animation-delay:300ms]' />
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </ScrollArea>
  )
}

export default ChatMessages
