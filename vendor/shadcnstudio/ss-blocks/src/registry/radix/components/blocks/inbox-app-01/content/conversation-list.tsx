'use client'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { ScrollArea } from '@/components/ui/scroll-area'
import ConversationListItem from '@/components/shadcn-studio/blocks/inbox-app-01/content/conversation-list-item'

// Type Imports
import type { Contact, Conversation, SortOption } from '@/components/shadcn-studio/blocks/inbox-app-01/inbox-app-01'

const sortLabels: Record<SortOption, string> = {
  latest: 'Last activity',
  oldest: 'Oldest first',
  priority: 'Priority',
  unread: 'Unread first'
}

type ConversationListProps = {
  title: string
  conversations: Conversation[]
  contacts: Contact[]
  selectedConversationId: string | null
  onSelect: (id: string) => void
  search: string
  onSearchChange: (value: string) => void
  sortBy: SortOption
  onSortChange: (value: SortOption) => void
  onToggleSidebar: () => void
}

const ConversationList = ({
  title,
  conversations,
  contacts,
  selectedConversationId,
  onSelect,
  search,
  onSearchChange,
  sortBy,
  onSortChange,
  onToggleSidebar
}: ConversationListProps) => {
  const openCount = conversations.filter(c => c.status === 'open').length

  return (
    <div className='flex h-full min-h-0 w-full flex-col border-r'>
      <div className='flex h-14 shrink-0 items-center gap-1.5 border-b px-3'>
        <Button variant='ghost' size='icon' aria-label='Toggle folders' onClick={onToggleSidebar}>
          <IconPlaceholder
            lucide='PanelLeftIcon'
            tabler='IconLayoutSidebar'
            hugeicons='SidebarLeftIcon'
            phosphor='SidebarIcon'
            remixicon='RiSideBarLine'
          />
        </Button>
        <h2 className='truncate text-base font-semibold'>{title}</h2>
        <span className='text-muted-foreground text-sm tabular-nums'>{conversations.length}</span>
      </div>

      <div className='flex flex-col gap-2 border-b p-3'>
        <InputGroup className='h-8 bg-transparent'>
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
            placeholder='Search conversations'
            value={search}
            onChange={event => onSearchChange(event.target.value)}
          />
        </InputGroup>
        <div className='flex items-center justify-between px-1'>
          <span className='text-muted-foreground text-xs font-medium tabular-nums'>{openCount} Open</span>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant='ghost' size='sm' className='text-muted-foreground gap-1'>
                <IconPlaceholder
                  lucide='ArrowDownWideNarrowIcon'
                  tabler='IconArrowsSort'
                  hugeicons='SortByDown01Icon'
                  phosphor='SortDescendingIcon'
                  remixicon='RiSortDesc'
                />
                {sortLabels[sortBy]}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end'>
              <DropdownMenuRadioGroup value={sortBy} onValueChange={value => onSortChange(value as SortOption)}>
                {(Object.keys(sortLabels) as SortOption[]).map(option => (
                  <DropdownMenuRadioItem key={option} value={option}>
                    {sortLabels[option]}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <ScrollArea className='min-h-0 flex-1 [&>[data-slot=scroll-area-viewport]>div]:block!'>
        {conversations.length === 0 ? (
          <p className='text-muted-foreground p-6 text-center text-sm'>No conversations here.</p>
        ) : (
          <ul className='flex flex-col gap-1 p-3'>
            {conversations.map(conversation => (
              <ConversationListItem
                key={conversation.id}
                conversation={conversation}
                contacts={contacts}
                active={conversation.id === selectedConversationId}
                onSelect={() => onSelect(conversation.id)}
              />
            ))}
          </ul>
        )}
      </ScrollArea>
    </div>
  )
}

export default ConversationList
