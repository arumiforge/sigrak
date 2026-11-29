'use client'

// React Imports
import { type CSSProperties, useCallback, useMemo, useRef, useState } from 'react'

// Component Imports
import ChatSidebar from '@/components/shadcn-studio/blocks/chat-application-01/content/chat-sidebar'
import ChatWindow from '@/components/shadcn-studio/blocks/chat-application-01/content/chat-window'
import ProfileSheet from '@/components/shadcn-studio/blocks/chat-application-01/content/profile-sheet'

// Hook Imports
import { useIsMobile } from '@/hooks/use-custom-mobile'

// Util Imports
import { cn } from '@/lib/utils'

export type ChatUserStatus = 'online' | 'away' | 'busy' | 'offline'

export type ChatUser = {
  id: string
  name: string
  avatar?: string
  role?: string
  status: ChatUserStatus
  about?: string
  email?: string
  phone?: string
  company?: string
  country?: string
  website?: string
  timezone?: string
  location?: string
  availability?: string
  tags?: string[]
}

export type MessageType = 'text' | 'image' | 'file'
export type MessageStatus = 'sent' | 'delivered' | 'read'

export type Attachment = {
  id: string
  name: string
  size: string
  type: 'image' | 'file'
  url?: string
}

export type Message = {
  id: string
  senderId: string
  content: string
  type: MessageType
  timestamp: Date
  status: MessageStatus
  attachments?: Attachment[]
}

export type ConversationType = 'direct' | 'group'
export type ChatTab = 'all' | 'unread' | 'groups' | 'favourites'

export type Conversation = {
  id: string
  type: ConversationType
  contactId?: string
  groupName?: string
  groupAvatar?: string
  memberIds?: string[]
  messages: Message[]
  isPinned: boolean
  isMuted: boolean
  isFavourite: boolean
  unreadCount: number
  autoReplies: string[]
}

export type ChatTabCounts = Record<ChatTab, number>

export const CHAT_STATUS_DOT_CLASSES: Record<ChatUserStatus, string> = {
  online: 'bg-green-500',
  away: 'bg-yellow-500',
  busy: 'bg-red-500',
  offline: 'bg-muted-foreground'
}

export const getInitialsFromName = (name: string) =>
  name
    .split(' ')
    .map(namePart => namePart[0])
    .join('')

const AUTO_REPLY_DELAY_MS = 1500

const getConversationDisplayName = (conversation: Conversation, contacts: ChatUser[]): string => {
  if (conversation.type === 'group') {
    return conversation.groupName ?? 'Group'
  }

  return contacts.find(contact => contact.id === conversation.contactId)?.name ?? 'Unknown'
}

const getLastMessage = (conversation: Conversation): string => {
  const lastMessage = conversation.messages[conversation.messages.length - 1]

  if (!lastMessage) return ''
  if (lastMessage.type === 'image') return 'Photo'
  if (lastMessage.type === 'file') return lastMessage.attachments?.[0]?.name ?? 'File'

  return lastMessage.content
}

const getAutoReplySenderId = (conversation: Conversation, currentUserId: string): string => {
  if (conversation.type === 'direct' && conversation.contactId) {
    return conversation.contactId
  }

  return conversation.memberIds?.find(id => id !== currentUserId) ?? currentUserId
}

const useChatApp = (currentUser: ChatUser, contacts: ChatUser[], initialConversations: Conversation[]) => {
  // States
  const [conversations, setConversations] = useState<Conversation[]>(initialConversations)
  const [activeConversationId, setActiveConversationId] = useState<string | null>(initialConversations[0]?.id ?? null)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTab, setActiveTab] = useState<ChatTab>('all')
  const [profileSheetUserId, setProfileSheetUserId] = useState<string | null>(null)
  const [isTyping, setIsTyping] = useState(false)

  // Refs
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const activeConversation = useMemo(
    () => conversations.find(conversation => conversation.id === activeConversationId) ?? null,
    [activeConversationId, conversations]
  )

  const filteredConversations = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase()

    let filtered = conversations

    if (activeTab === 'unread') {
      filtered = filtered.filter(conversation => conversation.unreadCount > 0)
    } else if (activeTab === 'groups') {
      filtered = filtered.filter(conversation => conversation.type === 'group')
    } else if (activeTab === 'favourites') {
      filtered = filtered.filter(conversation => conversation.isFavourite)
    }

    if (normalizedQuery) {
      filtered = filtered.filter(conversation => {
        const displayName = getConversationDisplayName(conversation, contacts).toLowerCase()
        const lastMessage = getLastMessage(conversation).toLowerCase()

        return displayName.includes(normalizedQuery) || lastMessage.includes(normalizedQuery)
      })
    }

    return [...filtered].sort((a, b) => {
      if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1

      const aTime = a.messages[a.messages.length - 1]?.timestamp.getTime() ?? 0
      const bTime = b.messages[b.messages.length - 1]?.timestamp.getTime() ?? 0

      return bTime - aTime
    })
  }, [activeTab, contacts, conversations, searchQuery])

  const pinnedConversations = useMemo(() => filteredConversations.filter(c => c.isPinned), [filteredConversations])
  const unpinnedConversations = useMemo(() => filteredConversations.filter(c => !c.isPinned), [filteredConversations])

  const tabCounts = useMemo<ChatTabCounts>(
    () => ({
      all: conversations.length,
      unread: conversations.filter(c => c.unreadCount > 0).length,
      groups: conversations.filter(c => c.type === 'group').length,
      favourites: conversations.filter(c => c.isFavourite).length
    }),
    [conversations]
  )

  const activeDirectContact = useMemo(() => {
    if (!activeConversation || activeConversation.type !== 'direct') return null

    return contacts.find(contact => contact.id === activeConversation.contactId) ?? null
  }, [activeConversation, contacts])

  const typingContact = useMemo(() => {
    if (!isTyping || !activeConversation) return null

    const senderId = getAutoReplySenderId(activeConversation, currentUser.id)

    return contacts.find(contact => contact.id === senderId) ?? null
  }, [activeConversation, contacts, currentUser.id, isTyping])

  const profileSheetUser = useMemo(() => {
    if (!profileSheetUserId) return null
    if (profileSheetUserId === currentUser.id) return currentUser

    return contacts.find(contact => contact.id === profileSheetUserId) ?? null
  }, [contacts, currentUser, profileSheetUserId])

  const profileConversation = useMemo(
    () =>
      profileSheetUserId
        ? (conversations.find(c => c.type === 'direct' && c.contactId === profileSheetUserId) ?? null)
        : null,
    [conversations, profileSheetUserId]
  )

  const handleSelectConversation = useCallback((id: string) => {
    setActiveConversationId(id)
    setConversations(current => current.map(c => (c.id === id ? { ...c, unreadCount: 0 } : c)))
  }, [])

  const handleSendMessage = useCallback(
    (content: string) => {
      const trimmedContent = content.trim()

      if (!trimmedContent || !activeConversationId) return

      const conversationId = activeConversationId

      const newMessage: Message = {
        id: Date.now().toString(),
        senderId: currentUser.id,
        content: trimmedContent,
        type: 'text',
        timestamp: new Date(),
        status: 'sent'
      }

      setConversations(current =>
        current.map(c =>
          c.id === conversationId ? { ...c, messages: [...c.messages, newMessage], unreadCount: 0 } : c
        )
      )

      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current)
      }

      setIsTyping(true)

      typingTimeoutRef.current = setTimeout(() => {
        setIsTyping(false)

        setConversations(current => {
          const conversation = current.find(c => c.id === conversationId)

          if (!conversation || conversation.autoReplies.length === 0) {
            return current
          }

          const randomReply = conversation.autoReplies[Math.floor(Math.random() * conversation.autoReplies.length)]

          const replyMessage: Message = {
            id: `${Date.now()}-reply`,
            senderId: getAutoReplySenderId(conversation, currentUser.id),
            content: randomReply,
            type: 'text',
            timestamp: new Date(),
            status: 'read'
          }

          return current.map(c =>
            c.id === conversationId
              ? {
                  ...c,
                  messages: [...c.messages, replyMessage],
                  unreadCount: c.id === activeConversationId ? 0 : c.unreadCount + 1
                }
              : c
          )
        })
      }, AUTO_REPLY_DELAY_MS)
    },
    [activeConversationId, currentUser.id]
  )

  const handleOpenProfile = useCallback((userId: string) => {
    setProfileSheetUserId(userId)
  }, [])

  const handleCloseProfile = useCallback(() => {
    setProfileSheetUserId(null)
  }, [])

  return {
    conversations,
    activeConversationId,
    activeConversation,
    pinnedConversations,
    unpinnedConversations,
    tabCounts,
    searchQuery,
    activeTab,
    profileSheetUser,
    profileSheetUserId,
    profileConversation,
    activeDirectContact,
    typingContact,
    isTyping,
    setSearchQuery,
    setActiveTab,
    handleSelectConversation,
    handleSendMessage,
    handleOpenProfile,
    handleCloseProfile
  }
}

const ChatApplication01 = ({
  currentUser,
  contacts,
  conversations: initialConversations
}: {
  currentUser: ChatUser
  contacts: ChatUser[]
  conversations: Conversation[]
}) => {
  // States
  const [showThread, setShowThread] = useState(false)

  // Hooks
  const isMobile = useIsMobile()

  // The inline profile panel only renders at `lg:block` (1024px). Below that —
  // including the tablet range — the profile must render as a Sheet instead,
  // so this tracks that breakpoint separately from the phone-only `isMobile`.
  const showProfileAsSheet = useIsMobile(1024)

  const {
    activeConversationId,
    activeConversation,
    pinnedConversations,
    unpinnedConversations,
    tabCounts,
    searchQuery,
    activeTab,
    profileSheetUser,
    profileSheetUserId,
    profileConversation,
    activeDirectContact,
    typingContact,
    isTyping,
    setSearchQuery,
    setActiveTab,
    handleSelectConversation,
    handleSendMessage,
    handleOpenProfile,
    handleCloseProfile
  } = useChatApp(currentUser, contacts, initialConversations)

  // Vars
  const showProfile = Boolean(profileSheetUser)
  const isOwnProfile = profileSheetUserId === currentUser.id

  const profileSheetProps = {
    user: profileSheetUser,
    open: showProfile,
    onClose: handleCloseProfile,
    isOwnProfile,
    contactConversation: profileConversation
  }

  const handleConversationSelect = (id: string) => {
    handleSelectConversation(id)
    setShowThread(true)
  }

  const handleBackToList = () => {
    setShowThread(false)
  }

  return (
    <section className='p-3 2xl:py-16'>
      <div className='mx-auto max-w-7xl 2xl:px-6'>
        <div className='flex h-[calc(100dvh-4rem)] min-h-200 flex-col sm:h-[calc(100dvh-8rem)] 2xl:min-h-225'>
          <div
            className='bg-background grid h-full min-h-0 min-w-0 flex-1 grid-cols-1 overflow-hidden rounded-lg border transition-[grid-template-columns] duration-300 ease-out *:min-h-0 *:min-w-0 md:grid-cols-[19rem_minmax(0,1fr)] md:*:first:border-r lg:grid-cols-[22.5rem_minmax(0,1fr)_var(--profile-width)]'
            onClick={showProfile && !showProfileAsSheet ? handleCloseProfile : undefined}
            style={{ '--profile-width': showProfile && !showProfileAsSheet ? '20rem' : '0rem' } as CSSProperties}
          >
            <div
              className={cn(
                'bg-card transition-transform duration-300 ease-out will-change-transform max-md:col-start-1 max-md:row-start-1',
                showThread && 'max-md:pointer-events-none max-md:-translate-x-full'
              )}
            >
              <ChatSidebar
                currentUser={currentUser}
                pinnedConversations={pinnedConversations}
                unpinnedConversations={unpinnedConversations}
                tabCounts={tabCounts}
                contacts={contacts}
                activeConversationId={activeConversationId}
                searchQuery={searchQuery}
                activeTab={activeTab}
                onSearchQueryChange={setSearchQuery}
                onActiveTabChange={setActiveTab}
                onSelectConversation={handleConversationSelect}
                onOpenOwnProfile={() => handleOpenProfile(currentUser.id)}
              />
            </div>
            <div
              className={cn(
                'bg-background flex min-h-0 flex-col transition-transform duration-300 ease-out will-change-transform max-md:col-start-1 max-md:row-start-1',
                showThread ? 'max-md:translate-x-0' : 'max-md:pointer-events-none max-md:translate-x-full'
              )}
            >
              <ChatWindow
                currentUser={currentUser}
                conversation={activeConversation}
                activeDirectContact={activeDirectContact}
                contacts={contacts}
                isTyping={isTyping}
                typingContact={typingContact}
                onSendMessage={handleSendMessage}
                onOpenProfile={handleOpenProfile}
                onBack={isMobile ? handleBackToList : undefined}
              />
            </div>
            <div
              aria-hidden={!showProfile}
              onClick={event => event.stopPropagation()}
              className={cn(
                'hidden overflow-hidden border-l transition-colors duration-300 lg:block',
                !showProfile && 'pointer-events-none border-l-transparent'
              )}
            >
              <div
                className={cn(
                  'h-full w-80 transition-[opacity,transform] duration-300 ease-out',
                  showProfile ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
                )}
              >
                {profileSheetUser && <ProfileSheet {...profileSheetProps} variant='panel' />}
              </div>
            </div>
          </div>
        </div>
        {showProfileAsSheet && <ProfileSheet {...profileSheetProps} />}
      </div>
    </section>
  )
}

export default ChatApplication01
