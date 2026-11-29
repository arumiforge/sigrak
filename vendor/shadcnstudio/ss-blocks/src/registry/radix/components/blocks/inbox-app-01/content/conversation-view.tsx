'use client'

// React Imports
import { useEffect, useMemo, useRef } from 'react'

// Component Imports
import { ScrollArea } from '@/components/ui/scroll-area'
import ConversationHeader from '@/components/shadcn-studio/blocks/inbox-app-01/content/conversation-header'
import EmptyState from '@/components/shadcn-studio/blocks/inbox-app-01/content/empty-state'
import MessageBubble from '@/components/shadcn-studio/blocks/inbox-app-01/content/message-bubble'
import ReplyComposer from '@/components/shadcn-studio/blocks/inbox-app-01/content/reply-composer'

// Type Imports
import type {
  Contact,
  Conversation,
  MessageAuthor,
  SavedReply,
  Teammate
} from '@/components/shadcn-studio/blocks/inbox-app-01/inbox-app-01'

type ComposerMode = 'reply' | 'note'

type ConversationViewProps = {
  conversation: Conversation | null
  contacts: Contact[]
  teammates: Teammate[]
  currentUser: Teammate
  savedReplies: SavedReply[]
  onBack: () => void
  onToggleDetails: () => void
  onToggleStar: () => void
  onToggleSnooze: () => void
  onToggleAssignToMe: () => void
  onToggleSpam: () => void
  onToggleClose: () => void
  onSendMessage: (content: string, mode: ComposerMode) => void
}

const ConversationView = ({
  conversation,
  contacts,
  teammates,
  currentUser,
  savedReplies,
  onBack,
  onToggleDetails,
  onToggleStar,
  onToggleSnooze,
  onToggleAssignToMe,
  onToggleSpam,
  onToggleClose,
  onSendMessage
}: ConversationViewProps) => {
  const contact = contacts.find(c => c.id === conversation?.contactId)

  const bottomRef = useRef<HTMLDivElement>(null)
  const messageCount = conversation?.messages.length ?? 0

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: 'end' })
  }, [conversation?.id, messageCount])

  const directory = useMemo(() => {
    const map = new Map<string, MessageAuthor>()

    teammates.forEach(t => map.set(t.id, { id: t.id, name: t.name, initials: t.initials, avatar: t.avatar }))

    if (contact) {
      map.set(contact.id, { id: contact.id, name: contact.name, initials: contact.initials, avatar: contact.avatar })
    }

    return map
  }, [teammates, contact])

  if (!conversation) return <EmptyState />

  return (
    <div className='flex min-h-0 min-w-0 flex-1 flex-col'>
      <ConversationHeader
        conversation={conversation}
        contacts={contacts}
        currentUser={currentUser}
        onBack={onBack}
        onToggleDetails={onToggleDetails}
        onToggleStar={onToggleStar}
        onToggleSnooze={onToggleSnooze}
        onToggleAssignToMe={onToggleAssignToMe}
        onToggleSpam={onToggleSpam}
        onToggleClose={onToggleClose}
      />
      <ScrollArea className='min-h-0 flex-1 [&>[data-slot=scroll-area-viewport]>div]:block!'>
        <div className='flex flex-col gap-4 p-4'>
          {conversation.messages.map(message => {
            const customerFallback =
              message.authorType === 'customer' && contact
                ? { id: contact.id, name: contact.name, initials: contact.initials, avatar: contact.avatar }
                : { id: message.authorId, name: 'Unknown', initials: '?' }

            const author = directory.get(message.authorId) ?? customerFallback

            return (
              <MessageBubble
                key={message.id}
                message={message}
                author={author}
                isOwn={message.authorId === currentUser.id}
              />
            )
          })}
          <div ref={bottomRef} />
        </div>
      </ScrollArea>
      <ReplyComposer
        key={conversation.id}
        suggestions={conversation.suggestions}
        savedReplies={savedReplies}
        onSend={onSendMessage}
      />
    </div>
  )
}

export default ConversationView
