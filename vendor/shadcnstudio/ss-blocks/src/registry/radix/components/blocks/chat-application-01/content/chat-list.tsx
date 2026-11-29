// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { ScrollArea } from '@/components/ui/scroll-area'
import ChatListItem from '@/components/shadcn-studio/blocks/chat-application-01/content/chat-list-item'

// Type Imports
import type {
  ChatTab,
  ChatUser,
  Conversation
} from '@/components/shadcn-studio/blocks/chat-application-01/chat-application-01'

const SECTION_LABELS: Record<ChatTab, string> = {
  all: 'Recent',
  unread: 'Unread',
  groups: 'Groups',
  favourites: 'Favourites'
}

const ChatList = ({
  pinnedConversations,
  unpinnedConversations,
  contacts,
  currentUser,
  activeConversationId,
  activeTab,
  onSelectConversation
}: {
  pinnedConversations: Conversation[]
  unpinnedConversations: Conversation[]
  contacts: ChatUser[]
  currentUser: ChatUser
  activeConversationId: string | null
  activeTab: ChatTab
  onSelectConversation: (id: string) => void
}) => {
  // Vars
  const sectionLabel = SECTION_LABELS[activeTab]
  const isEmpty = pinnedConversations.length === 0 && unpinnedConversations.length === 0

  const resolveContact = (conversation: Conversation) => {
    if (conversation.type === 'direct' && conversation.contactId) {
      return contacts.find(contact => contact.id === conversation.contactId)
    }

    return undefined
  }

  if (isEmpty) {
    return (
      <div className='text-muted-foreground flex h-full flex-col items-center justify-center gap-2 p-10 text-center'>
        <IconPlaceholder
          lucide='MessageSquareIcon'
          tabler='IconMessage'
          hugeicons='Message01Icon'
          phosphor='ChatCircleIcon'
          remixicon='RiMessage2Line'
          className='text-muted-foreground/40 size-9'
        />
        <p className='text-foreground text-sm font-medium'>No conversations</p>
      </div>
    )
  }

  const renderSection = (title: string, items: Conversation[]) => (
    <Collapsible defaultOpen>
      <CollapsibleTrigger className='text-muted-foreground hover:text-foreground flex w-full items-center justify-between gap-1 px-3 pb-2 text-xs font-medium [&[data-state=open]>svg]:rotate-180'>
        {title}
        <IconPlaceholder
          lucide='ChevronDownIcon'
          tabler='IconChevronDown'
          hugeicons='ArrowDown01Icon'
          phosphor='CaretDownIcon'
          remixicon='RiArrowDownSLine'
          className='size-3 transition-transform'
        />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className='flex flex-col gap-1 px-2'>
          {items.map(conversation => (
            <ChatListItem
              key={conversation.id}
              conversation={conversation}
              contact={resolveContact(conversation)}
              currentUser={currentUser}
              isActive={activeConversationId === conversation.id}
              onSelect={onSelectConversation}
            />
          ))}
        </div>
      </CollapsibleContent>
    </Collapsible>
  )

  return (
    <ScrollArea className='h-full min-h-0 overscroll-contain [&_[data-orientation=vertical][data-slot=scroll-area-scrollbar]]:w-1.5'>
      <div className='flex flex-col gap-3'>
        {pinnedConversations.length > 0 && renderSection('Pinned', pinnedConversations)}
        {unpinnedConversations.length > 0 && renderSection(sectionLabel, unpinnedConversations)}
      </div>
    </ScrollArea>
  )
}

export default ChatList
