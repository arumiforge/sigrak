'use client'

// React Imports
import { useRef, useState, type CSSProperties, type ReactNode } from 'react'

// Component Imports
import { Sidebar, SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import AgentSidebar from '@/components/shadcn-studio/blocks/ai-agent-application-01/content/agent-sidebar'
import ChatView from '@/components/shadcn-studio/blocks/ai-agent-application-01/content/chat-view'
import HomeView from '@/components/shadcn-studio/blocks/ai-agent-application-01/content/home-view'

export type AppUser = {
  name: string
  email: string
  avatar: string
  plan: string
}

export type MessageAttachment = {
  id: string
  name: string
  size: string
  type: 'image' | 'file'
  url: string
}

export type ChatMessage = {
  id: string
  role: 'user' | 'assistant'
  content: string
  attachments?: MessageAttachment[]
}

export type SidebarChat = {
  id: string
  title: string
  messages: ChatMessage[]
  projectId?: string
  isPinned?: boolean
}

export type SidebarProject = {
  id: string
  title: string
}

export type AiAgent = {
  id: string
  name: string
  description: string
  icon: ReactNode
}

export type SuggestionCard = {
  id: string
  title: string
  description: string
  icon: ReactNode
}

export type NavAction = {
  id: string
  label: string
  action: 'new-chat' | 'search' | 'temporary-chat'
  icon: ReactNode
}

export type ProfileMenuItem = {
  id: string
  label: string
  icon: ReactNode
  variant?: 'default' | 'destructive'
}

export type AiAgentApplication01Props = {
  currentUser: AppUser
  navItems: NavAction[]
  chats: SidebarChat[]
  projects: SidebarProject[]
  agents: AiAgent[]
  defaultAgentId: string
  suggestions: SuggestionCard[]
  mockReplies: string[]
  profileMenuItems: ProfileMenuItem[]
}

export const getInitialsFromName = (name: string) =>
  name
    .split(' ')
    .map(part => part[0])
    .join('')

type ViewMode = 'home' | 'chat' | 'temporary'

const REPLY_DELAY_MS = 1200

const AiAgentApplication01 = (props: AiAgentApplication01Props) => {
  const {
    currentUser,
    navItems,
    chats: initialChats,
    projects,
    agents,
    defaultAgentId,
    suggestions,
    mockReplies,
    profileMenuItems
  } = props

  // States
  const [view, setView] = useState<ViewMode>('home')
  const [chats, setChats] = useState<SidebarChat[]>(initialChats)
  const [activeChatId, setActiveChatId] = useState<string | null>(null)
  const [tempMessages, setTempMessages] = useState<ChatMessage[]>([])
  const [isAssistantTyping, setIsAssistantTyping] = useState(false)
  const [selectedAgentId, setSelectedAgentId] = useState(defaultAgentId)

  // Refs
  const messageIdRef = useRef(0)
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Vars
  const activeChat = chats.find(chat => chat.id === activeChatId) ?? null

  const nextMessageId = (prefix: string) => {
    messageIdRef.current += 1

    return `${prefix}-${messageIdRef.current}`
  }

  const handleNewChat = () => {
    setView('home')
    setActiveChatId(null)
  }

  const handleSelectChat = (id: string) => {
    setActiveChatId(id)
    setView('chat')
  }

  const handleGoTemporary = () => {
    setView('temporary')
  }

  const handleExitTemporary = () => {
    setView('home')
  }

  const handleClearTempChat = () => {
    setTempMessages([])
  }

  const queueAssistantReply = (target: 'temporary' | string) => {
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current)
    }

    setIsAssistantTyping(true)

    typingTimeoutRef.current = setTimeout(() => {
      setIsAssistantTyping(false)

      const reply: ChatMessage = {
        id: nextMessageId('assistant'),
        role: 'assistant',
        content: mockReplies[Math.floor(Math.random() * mockReplies.length)]
      }

      if (target === 'temporary') {
        setTempMessages(current => [...current, reply])
      } else {
        setChats(current =>
          current.map(chat => (chat.id === target ? { ...chat, messages: [...chat.messages, reply] } : chat))
        )
      }
    }, REPLY_DELAY_MS)
  }

  const handleSend = (content: string, attachments?: MessageAttachment[]) => {
    const trimmed = content.trim()

    if (!trimmed && (!attachments || attachments.length === 0)) {
      return
    }

    const userMessage: ChatMessage = {
      id: nextMessageId('user'),
      role: 'user',
      content: trimmed,
      attachments
    }

    if (view === 'temporary') {
      setTempMessages(current => [...current, userMessage])
      queueAssistantReply('temporary')

      return
    }

    if (view === 'chat' && activeChatId) {
      setChats(current =>
        current.map(chat => (chat.id === activeChatId ? { ...chat, messages: [...chat.messages, userMessage] } : chat))
      )
      queueAssistantReply(activeChatId)

      return
    }

    const newChatId = `chat-${Date.now()}`

    const newChat: SidebarChat = {
      id: newChatId,
      title: trimmed || 'New chat',
      messages: [userMessage]
    }

    setChats(current => [newChat, ...current])
    setActiveChatId(newChatId)
    setView('chat')
    queueAssistantReply(newChatId)
  }

  const composerProps = {
    agents,
    selectedAgentId,
    onSelectAgent: setSelectedAgentId,
    onSend: handleSend
  }

  return (
    <div className='bg-muted flex h-dvh w-full overflow-hidden'>
      <SidebarProvider
        className='h-dvh'
        mobileBreakpoint={1024}
        style={{ '--sidebar-width': '19rem', '--sidebar-width-icon': '3.5rem' } as CSSProperties}
      >
        <Sidebar
          collapsible='icon'
          variant='floating'
          className='p-4 *:data-[slot=sidebar-inner]:rounded-xl *:data-[slot=sidebar-inner]:border *:data-[slot=sidebar-inner]:shadow-xl'
        >
          <AgentSidebar
            currentUser={currentUser}
            navItems={navItems}
            chats={chats}
            projects={projects}
            activeChatId={activeChatId}
            view={view}
            profileMenuItems={profileMenuItems}
            onNewChat={handleNewChat}
            onGoTemporary={handleGoTemporary}
            onSelectChat={handleSelectChat}
          />
        </Sidebar>

        <SidebarInset className='bg-background my-4 mr-4 min-h-0 overflow-hidden rounded-xl border shadow-xl max-lg:m-4'>
          {view === 'home' && (
            <HomeView
              currentUser={currentUser}
              suggestions={suggestions}
              composerProps={composerProps}
              onGoTemporary={handleGoTemporary}
            />
          )}

          {view === 'chat' && activeChat && (
            <ChatView
              variant='chat'
              title={activeChat.title}
              messages={activeChat.messages}
              currentUser={currentUser}
              isAssistantTyping={isAssistantTyping}
              composerProps={composerProps}
              onNewChat={handleNewChat}
            />
          )}

          {view === 'temporary' && (
            <ChatView
              variant='temporary'
              messages={tempMessages}
              currentUser={currentUser}
              isAssistantTyping={isAssistantTyping}
              composerProps={composerProps}
              onExitTemporary={handleExitTemporary}
              onClearTemp={handleClearTempChat}
            />
          )}
        </SidebarInset>
      </SidebarProvider>
    </div>
  )
}

export default AiAgentApplication01
