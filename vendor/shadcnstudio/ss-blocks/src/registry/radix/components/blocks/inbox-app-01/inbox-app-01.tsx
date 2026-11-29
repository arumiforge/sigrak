'use client'

// React Imports
import { useEffect, useMemo, useState } from 'react'

// Component Imports
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import ConversationList from '@/components/shadcn-studio/blocks/inbox-app-01/content/conversation-list'
import ConversationView from '@/components/shadcn-studio/blocks/inbox-app-01/content/conversation-view'
import DetailsPanel from '@/components/shadcn-studio/blocks/inbox-app-01/content/details-panel'
import InboxSidebar from '@/components/shadcn-studio/blocks/inbox-app-01/content/inbox-sidebar'
import NewConversationDialog from '@/components/shadcn-studio/blocks/inbox-app-01/content/new-conversation-dialog'

// Util Imports
import { cn } from '@/lib/utils'

export type ConversationStatus = 'open' | 'snoozed' | 'closed'

export type ConversationPriority = 'none' | 'low' | 'medium' | 'high' | 'urgent'

export type MessageAuthorType = 'customer' | 'agent' | 'note'

export type Channel = 'chat' | 'email' | 'social' | 'phone'

export type PresenceStatus = 'online' | 'away' | 'offline'

export type InboxFolderId = 'you' | 'mentions' | 'created' | 'all' | 'unassigned' | 'spam'

export type InboxViewId = 'starred' | 'priority' | 'snoozed'

export type InboxFilter =
  | { type: 'folder'; id: InboxFolderId }
  | { type: 'view'; id: InboxViewId }
  | { type: 'team'; id: string }

export type Teammate = {
  id: string
  name: string
  initials: string
  avatar?: string
}

export type Contact = {
  id: string
  name: string
  initials: string
  email: string
  company?: string
  location?: string
  avatar?: string
  status?: PresenceStatus
}

export type AttachmentType = 'image' | 'file'

export type MessageAttachment = {
  id: string
  name: string
  size: string
  type: AttachmentType
  url: string
}

export type Message = {
  id: string
  authorId: string
  authorType: MessageAuthorType
  content: string
  createdAt: string
  delivery?: 'sent' | 'seen' | 'not-seen'
  attachments?: MessageAttachment[]
}

export type MessageAuthor = {
  id: string
  name: string
  initials: string
  avatar?: string
}

export type Conversation = {
  id: string
  subject: string
  contactId: string
  channel: Channel
  status: ConversationStatus
  priority: ConversationPriority
  assigneeId: string | null
  teamInbox: string | null
  tags: string[]
  unreadCount: number
  starred: boolean
  mentioned: boolean
  createdByMe: boolean
  isSpam: boolean
  createdAt: string
  updatedAt: string
  messages: Message[]
  suggestions?: string[]
}

export type SortOption = 'latest' | 'oldest' | 'priority' | 'unread'

export type SavedReply = {
  id: string
  title: string
  body: string
}

export type InboxFolder = { id: InboxFolderId; title: string }
export type InboxView = { id: InboxViewId; title: string }
export type TeamInbox = { id: string; name: string }

export const statusLabel: Record<ConversationStatus, string> = {
  open: 'Open',
  snoozed: 'Snoozed',
  closed: 'Closed'
}

export const priorityLabel: Record<ConversationPriority, string> = {
  none: 'No priority',
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  urgent: 'Urgent'
}

export const channelLabel: Record<Channel, string> = {
  chat: 'Chat',
  email: 'Email',
  social: 'Social',
  phone: 'Phone'
}

export const presenceLabel: Record<PresenceStatus, string> = {
  online: 'Online',
  away: 'Away',
  offline: 'Offline'
}

export const priorityRank: Record<ConversationPriority, number> = {
  none: 0,
  low: 1,
  medium: 2,
  high: 3,
  urgent: 4
}

export const presenceDotClass = (status: PresenceStatus): string => {
  switch (status) {
    case 'online':
      return 'bg-emerald-600 dark:bg-emerald-400'
    case 'away':
      return 'bg-amber-600 dark:bg-amber-400'
    case 'offline':
    default:
      return 'bg-muted-foreground'
  }
}

export const formatRelativeTime = (iso: string): string => {
  const date = new Date(iso)
  const minutes = Math.round((Date.now() - date.getTime()) / 60_000)

  if (minutes < 1) return 'Now'
  if (minutes < 60) return `${minutes}m`

  const hours = Math.floor(minutes / 60)

  if (hours < 24) return `${hours}h`

  const days = Math.floor(hours / 24)

  if (days < 7) return `${days}d`

  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

export const formatMessageTimestamp = (iso: string): string => {
  const date = new Date(iso)
  const isToday = date.toDateString() === new Date().toDateString()
  const time = date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })

  return isToday ? time : `${date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}, ${time}`
}

export const formatBytes = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes'

  const units = ['Bytes', 'KB', 'MB', 'GB']
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)

  return `${Number.parseFloat((bytes / Math.pow(1024, exponent)).toFixed(1))} ${units[exponent]}`
}

const useMediaQuery = (query: string) => {
  const [matches, setMatches] = useState(false)

  useEffect(() => {
    const mql = window.matchMedia(query)
    const onChange = () => setMatches(mql.matches)

    onChange()
    mql.addEventListener('change', onChange)

    return () => mql.removeEventListener('change', onChange)
  }, [query])

  return matches
}

const matchesFilter = (conversation: Conversation, filter: InboxFilter, currentUserId: string) => {
  const isSpamFolder = filter.type === 'folder' && filter.id === 'spam'

  if (conversation.isSpam && !isSpamFolder) return false

  switch (filter.type) {
    case 'folder':
      switch (filter.id) {
        case 'you':
          return conversation.assigneeId === currentUserId
        case 'mentions':
          return conversation.mentioned
        case 'created':
          return conversation.createdByMe
        case 'all':
          return true
        case 'unassigned':
          return conversation.assigneeId === null
        case 'spam':
          return conversation.isSpam
        default:
          return true
      }

    case 'view':
      switch (filter.id) {
        case 'starred':
          return conversation.starred
        case 'priority':
          return conversation.priority === 'high' || conversation.priority === 'urgent'
        case 'snoozed':
          return conversation.status === 'snoozed'
        default:
          return true
      }

    case 'team':
      return conversation.teamInbox === filter.id
    default:
      return true
  }
}

const sortConversations = (list: Conversation[], sortBy: SortOption) => {
  const sorted = [...list]

  switch (sortBy) {
    case 'oldest':
      return sorted.sort((a, b) => new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime())
    case 'priority':
      return sorted.sort((a, b) => priorityRank[b.priority] - priorityRank[a.priority])
    case 'unread':
      return sorted.sort((a, b) => b.unreadCount - a.unreadCount)
    case 'latest':
    default:
      return sorted.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
  }
}

const defaultFilter: InboxFilter = { type: 'folder', id: 'you' }

let messageCounter = 0

export interface Inbox01Props {
  conversations: Conversation[]
  contacts: Contact[]
  teammates: Teammate[]
  currentUser: Teammate
  inboxFolders: InboxFolder[]
  inboxViews: InboxView[]
  teamInboxes: TeamInbox[]
  savedReplies: SavedReply[]
  knownTags: string[]
  className?: string
}

const Inbox01 = ({
  conversations: initialConversations,
  contacts,
  teammates,
  currentUser,
  inboxFolders,
  inboxViews,
  teamInboxes,
  savedReplies,
  knownTags,
  className
}: Inbox01Props) => {
  const [conversations, setConversations] = useState<Conversation[]>(initialConversations)
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null)
  const [activeFilter, setActiveFilter] = useState<InboxFilter>(defaultFilter)
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState<SortOption>('latest')

  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const [isDetailsOpen, setIsDetailsOpen] = useState(true)
  const [sidebarSheet, setSidebarSheet] = useState(false)
  const [detailsSheet, setDetailsSheet] = useState(false)
  const [isNewConversationOpen, setIsNewConversationOpen] = useState(false)
  const [mounted, setMounted] = useState(false)

  const sidebarIsColumn = useMediaQuery('(min-width: 1024px)')
  const detailsIsColumn = useMediaQuery('(min-width: 1280px)')

  useEffect(() => {
    setMounted(true)
  }, [])

  const conversation = conversations.find(c => c.id === selectedConversationId) ?? null

  const filteredConversations = useMemo(() => {
    const byFilter = conversations.filter(c => matchesFilter(c, activeFilter, currentUser.id))

    const bySearch = search.trim()
      ? byFilter.filter(c => c.subject.toLowerCase().includes(search.trim().toLowerCase()))
      : byFilter

    return sortConversations(bySearch, sortBy)
  }, [conversations, activeFilter, search, sortBy, currentUser.id])

  const filterTitle = useMemo(() => {
    if (activeFilter.type === 'folder') {
      return inboxFolders.find(f => f.id === activeFilter.id)?.title ?? 'Inbox'
    }

    if (activeFilter.type === 'view') {
      return inboxViews.find(v => v.id === activeFilter.id)?.title ?? 'View'
    }

    return teamInboxes.find(t => t.id === activeFilter.id)?.name ?? 'Team inbox'
  }, [activeFilter, inboxFolders, inboxViews, teamInboxes])

  const folderCounts = useMemo(() => {
    const counts = {} as Record<InboxFolderId, number>

    inboxFolders.forEach(folder => {
      counts[folder.id] = conversations.filter(c =>
        matchesFilter(c, { type: 'folder', id: folder.id }, currentUser.id)
      ).length
    })

    return counts
  }, [conversations, inboxFolders, currentUser.id])

  const viewCounts = useMemo(() => {
    const counts = {} as Record<InboxViewId, number>

    inboxViews.forEach(view => {
      counts[view.id] = conversations.filter(c =>
        matchesFilter(c, { type: 'view', id: view.id }, currentUser.id)
      ).length
    })

    return counts
  }, [conversations, inboxViews, currentUser.id])

  const teamCounts = useMemo(() => {
    const counts: Record<string, number> = {}

    conversations.forEach(c => {
      if (c.teamInbox) counts[c.teamInbox] = (counts[c.teamInbox] ?? 0) + 1
    })

    return counts
  }, [conversations])

  const updateConversation = (id: string, updater: (conversation: Conversation) => Conversation) => {
    setConversations(current => current.map(c => (c.id === id ? updater(c) : c)))
  }

  const handleSelectConversation = (id: string) => {
    setSelectedConversationId(id)
    updateConversation(id, c => ({ ...c, unreadCount: 0 }))

    if (!detailsIsColumn) setDetailsSheet(false)
  }

  const handleFilterChange = (filter: InboxFilter) => {
    setActiveFilter(filter)
    setSelectedConversationId(current => {
      if (!current) return null

      const selected = conversations.find(c => c.id === current)

      return selected && matchesFilter(selected, filter, currentUser.id) ? current : null
    })
  }

  const handleToggleSidebar = () => (sidebarIsColumn ? setIsSidebarOpen(open => !open) : setSidebarSheet(open => !open))
  const handleToggleDetails = () => (detailsIsColumn ? setIsDetailsOpen(open => !open) : setDetailsSheet(open => !open))

  const handleBack = () => {
    setDetailsSheet(false)
    setSelectedConversationId(null)
  }

  const handleSendMessage = (content: string, mode: 'reply' | 'note') => {
    if (!conversation) return
    if (!content.trim()) return

    messageCounter += 1

    const message: Message = {
      id: `local-message-${conversation.id}-${messageCounter}`,
      authorId: currentUser.id,
      authorType: mode === 'note' ? 'note' : 'agent',
      content,
      createdAt: new Date().toISOString(),
      delivery: mode === 'note' ? undefined : 'sent'
    }

    updateConversation(conversation.id, c => ({
      ...c,
      messages: [...c.messages, message],
      updatedAt: message.createdAt
    }))
  }

  const handleToggleStar = () =>
    conversation && updateConversation(conversation.id, c => ({ ...c, starred: !c.starred }))

  const handleToggleSnooze = () =>
    conversation &&
    updateConversation(conversation.id, c => ({
      ...c,
      status: c.status === 'snoozed' ? 'open' : 'snoozed'
    }))

  const handleToggleAssignToMe = () =>
    conversation &&
    updateConversation(conversation.id, c => ({
      ...c,
      assigneeId: c.assigneeId === currentUser.id ? null : currentUser.id
    }))

  const handleToggleSpam = () => {
    if (!conversation) return

    const nextIsSpam = !conversation.isSpam

    updateConversation(conversation.id, c => ({ ...c, isSpam: nextIsSpam }))

    if (!matchesFilter({ ...conversation, isSpam: nextIsSpam }, activeFilter, currentUser.id)) {
      setSelectedConversationId(null)
      setDetailsSheet(false)
    }
  }

  const handleToggleClose = () =>
    conversation &&
    updateConversation(conversation.id, c => ({
      ...c,
      status: c.status === 'closed' ? 'open' : 'closed'
    }))

  const handleAssign = (id: string | null) =>
    conversation && updateConversation(conversation.id, c => ({ ...c, assigneeId: id }))

  const handleTeamInboxChange = (id: string | null) =>
    conversation && updateConversation(conversation.id, c => ({ ...c, teamInbox: id }))

  const handlePriorityChange = (priority: ConversationPriority) =>
    conversation && updateConversation(conversation.id, c => ({ ...c, priority }))

  const handleStatusChange = (status: ConversationStatus) =>
    conversation && updateConversation(conversation.id, c => ({ ...c, status }))

  const handleAddTag = (tag: string) =>
    conversation &&
    updateConversation(conversation.id, c => (c.tags.includes(tag) ? c : { ...c, tags: [...c.tags, tag] }))

  const handleRemoveTag = (tag: string) =>
    conversation && updateConversation(conversation.id, c => ({ ...c, tags: c.tags.filter(t => t !== tag) }))

  return (
    <section className={cn('p-3', className)}>
      <div className='h-[calc(100dvh-2rem)] min-h-175'>
        <div className='bg-card flex h-full w-full overflow-hidden rounded-lg border'>
          <div
            className={cn(
              'hidden min-h-0 shrink-0 overflow-hidden lg:block',
              mounted && 'transition-[width] duration-300 ease-out',
              isSidebarOpen ? 'lg:w-64' : 'lg:w-0'
            )}
          >
            <InboxSidebar
              activeFilter={activeFilter}
              onFilterChange={handleFilterChange}
              onNewConversation={() => setIsNewConversationOpen(true)}
              inboxFolders={inboxFolders}
              inboxViews={inboxViews}
              teamInboxes={teamInboxes}
              folderCounts={folderCounts}
              viewCounts={viewCounts}
              teamCounts={teamCounts}
            />
          </div>

          {!sidebarIsColumn && (
            <Sheet open={sidebarSheet} onOpenChange={setSidebarSheet}>
              <SheetContent side='left' className='w-64 p-0' showCloseButton={false}>
                <SheetTitle className='sr-only'>Inbox folders</SheetTitle>
                <SheetDescription className='sr-only'>Browse folders, views and team inboxes.</SheetDescription>
                <InboxSidebar
                  activeFilter={activeFilter}
                  onFilterChange={filter => {
                    handleFilterChange(filter)
                    setSidebarSheet(false)
                  }}
                  onNewConversation={() => {
                    setSidebarSheet(false)
                    setIsNewConversationOpen(true)
                  }}
                  inboxFolders={inboxFolders}
                  inboxViews={inboxViews}
                  teamInboxes={teamInboxes}
                  folderCounts={folderCounts}
                  viewCounts={viewCounts}
                  teamCounts={teamCounts}
                />
              </SheetContent>
            </Sheet>
          )}

          <div
            className={cn(
              'flex min-h-0 w-full shrink-0 flex-col md:w-[20rem] xl:w-[22rem]',
              conversation && 'max-md:hidden'
            )}
          >
            <ConversationList
              title={filterTitle}
              conversations={filteredConversations}
              contacts={contacts}
              selectedConversationId={selectedConversationId}
              onSelect={handleSelectConversation}
              search={search}
              onSearchChange={setSearch}
              sortBy={sortBy}
              onSortChange={setSortBy}
              onToggleSidebar={handleToggleSidebar}
            />
          </div>

          <div className={cn('flex min-h-0 min-w-0 flex-1 flex-col', !conversation && 'max-md:hidden')}>
            <ConversationView
              conversation={conversation}
              contacts={contacts}
              teammates={teammates}
              currentUser={currentUser}
              savedReplies={savedReplies}
              onBack={handleBack}
              onToggleDetails={handleToggleDetails}
              onToggleStar={handleToggleStar}
              onToggleSnooze={handleToggleSnooze}
              onToggleAssignToMe={handleToggleAssignToMe}
              onToggleSpam={handleToggleSpam}
              onToggleClose={handleToggleClose}
              onSendMessage={handleSendMessage}
            />
          </div>

          <div
            className={cn(
              'hidden min-h-0 shrink-0 overflow-hidden xl:block',
              mounted && 'transition-[width] duration-300 ease-out',
              isDetailsOpen && conversation ? 'xl:w-80' : 'xl:w-0'
            )}
          >
            {conversation && (
              <DetailsPanel
                conversation={conversation}
                contacts={contacts}
                teammates={teammates}
                teamInboxes={teamInboxes}
                knownTags={knownTags}
                onAssign={handleAssign}
                onTeamInboxChange={handleTeamInboxChange}
                onPriorityChange={handlePriorityChange}
                onStatusChange={handleStatusChange}
                onSpamToggle={handleToggleSpam}
                onAddTag={handleAddTag}
                onRemoveTag={handleRemoveTag}
              />
            )}
          </div>

          {!detailsIsColumn && (
            <Sheet open={detailsSheet && Boolean(conversation)} onOpenChange={setDetailsSheet}>
              <SheetContent side='right' className='w-80 p-0' showCloseButton={false}>
                <SheetTitle className='sr-only'>Conversation details</SheetTitle>
                <SheetDescription className='sr-only'>
                  View and manage assignee, priority, status, tags and shared files.
                </SheetDescription>
                {conversation && (
                  <DetailsPanel
                    conversation={conversation}
                    contacts={contacts}
                    teammates={teammates}
                    teamInboxes={teamInboxes}
                    knownTags={knownTags}
                    onAssign={handleAssign}
                    onTeamInboxChange={handleTeamInboxChange}
                    onPriorityChange={handlePriorityChange}
                    onStatusChange={handleStatusChange}
                    onSpamToggle={handleToggleSpam}
                    onAddTag={handleAddTag}
                    onRemoveTag={handleRemoveTag}
                  />
                )}
              </SheetContent>
            </Sheet>
          )}
        </div>
      </div>

      <NewConversationDialog open={isNewConversationOpen} onOpenChange={setIsNewConversationOpen} />
    </section>
  )
}

export default Inbox01
