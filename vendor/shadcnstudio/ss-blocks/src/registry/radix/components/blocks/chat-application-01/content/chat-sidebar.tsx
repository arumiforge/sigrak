'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import ChatList from '@/components/shadcn-studio/blocks/chat-application-01/content/chat-list'
import InviteDialog from '@/components/shadcn-studio/blocks/chat-application-01/content/invite-dialog'
import {
  CHAT_STATUS_DOT_CLASSES,
  getInitialsFromName
} from '@/components/shadcn-studio/blocks/chat-application-01/chat-application-01'

// Type Imports
import type {
  ChatTab,
  ChatTabCounts,
  ChatUser,
  Conversation
} from '@/components/shadcn-studio/blocks/chat-application-01/chat-application-01'

// Util Imports
import { cn } from '@/lib/utils'

const TAB_ITEMS: { value: ChatTab; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'unread', label: 'Unread' },
  { value: 'groups', label: 'Groups' },
  { value: 'favourites', label: 'Fav' }
]

const ChatSidebar = ({
  currentUser,
  pinnedConversations,
  unpinnedConversations,
  tabCounts,
  contacts,
  activeConversationId,
  searchQuery,
  activeTab,
  onSearchQueryChange,
  onActiveTabChange,
  onSelectConversation,
  onOpenOwnProfile
}: {
  currentUser: ChatUser
  pinnedConversations: Conversation[]
  unpinnedConversations: Conversation[]
  tabCounts: ChatTabCounts
  contacts: ChatUser[]
  activeConversationId: string | null
  searchQuery: string
  activeTab: ChatTab
  onSearchQueryChange: (query: string) => void
  onActiveTabChange: (tab: ChatTab) => void
  onSelectConversation: (id: string) => void
  onOpenOwnProfile: () => void
}) => {
  // States
  const [isInviteDialogOpen, setIsInviteDialogOpen] = useState(false)

  return (
    <div className='flex h-full flex-col gap-3 py-3'>
      <div className='px-3'>
        <div className='flex items-center justify-between gap-2'>
          <div className='flex min-w-0 items-center gap-2'>
            <button
              type='button'
              onClick={onOpenOwnProfile}
              className='ring-offset-background relative shrink-0 rounded-full transition-opacity hover:opacity-80'
              title='My profile'
            >
              <Avatar className='size-8'>
                <AvatarImage src={currentUser.avatar} alt={currentUser.name} />
                <AvatarFallback className='text-xs'>{getInitialsFromName(currentUser.name)}</AvatarFallback>
              </Avatar>
              <span
                className={cn(
                  'ring-background absolute right-0 bottom-0 size-2.5 rounded-full ring-2',
                  CHAT_STATUS_DOT_CLASSES[currentUser.status]
                )}
              />
            </button>

            <h2 className='truncate text-lg font-semibold'>Chats</h2>
          </div>

          <Button
            type='button'
            variant='ghost'
            size='icon-sm'
            aria-label='Invite to chat'
            onClick={() => setIsInviteDialogOpen(true)}
          >
            <IconPlaceholder
              lucide='UserPlusIcon'
              tabler='IconUserPlus'
              hugeicons='UserAdd01Icon'
              phosphor='UserPlusIcon'
              remixicon='RiUserAddLine'
              className='size-4'
            />
          </Button>
        </div>

        <InviteDialog open={isInviteDialogOpen} onOpenChange={setIsInviteDialogOpen} contacts={contacts} />
      </div>

      <Separator />

      <div className='px-3'>
        <InputGroup className='h-9'>
          <InputGroupAddon>
            <IconPlaceholder
              lucide='SearchIcon'
              tabler='IconSearch'
              hugeicons='SearchIcon'
              phosphor='MagnifyingGlassIcon'
              remixicon='RiSearchLine'
              className='size-4'
            />
          </InputGroupAddon>
          <InputGroupInput
            placeholder='Search conversations...'
            value={searchQuery}
            onChange={event => onSearchQueryChange(event.target.value)}
          />
        </InputGroup>
      </div>

      <Tabs value={activeTab} onValueChange={value => onActiveTabChange(value as ChatTab)}>
        <TabsList variant='line' className='w-full border-b **:data-[slot=tabs-trigger]:border-x-0'>
          {TAB_ITEMS.map(tab => {
            const count = tabCounts[tab.value]

            return (
              <TabsTrigger key={tab.value} value={tab.value} className='gap-1 text-xs font-normal'>
                {tab.label}
                {count > 0 && <span className='text-muted-foreground text-xs'>({count})</span>}
              </TabsTrigger>
            )
          })}
        </TabsList>
      </Tabs>

      <div className='min-h-0 flex-1 overflow-hidden'>
        <ChatList
          pinnedConversations={pinnedConversations}
          unpinnedConversations={unpinnedConversations}
          contacts={contacts}
          currentUser={currentUser}
          activeConversationId={activeConversationId}
          activeTab={activeTab}
          onSelectConversation={onSelectConversation}
        />
      </div>
    </div>
  )
}

export default ChatSidebar
