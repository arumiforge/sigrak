'use client'

// React Imports
import type { ReactNode } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'

// Type Imports
import type {
  InboxFilter,
  InboxFolder,
  InboxFolderId,
  InboxView,
  InboxViewId,
  TeamInbox
} from '@/components/shadcn-studio/blocks/inbox-app-01/inbox-app-01'

// Util Imports
import { cn } from '@/lib/utils'

const folderIcons: Record<InboxFolderId, ReactNode> = {
  you: (
    <IconPlaceholder
      lucide='InboxIcon'
      tabler='IconInbox'
      hugeicons='InboxIcon'
      phosphor='TrayIcon'
      remixicon='RiInboxLine'
    />
  ),
  mentions: (
    <IconPlaceholder lucide='AtSignIcon' tabler='IconAt' hugeicons='AtIcon' phosphor='AtIcon' remixicon='RiAtLine' />
  ),
  created: (
    <IconPlaceholder
      lucide='SquarePenIcon'
      tabler='IconEdit'
      hugeicons='PencilEdit02Icon'
      phosphor='NotePencilIcon'
      remixicon='RiEditBoxLine'
    />
  ),
  all: (
    <IconPlaceholder
      lucide='MessagesSquareIcon'
      tabler='IconMessages'
      hugeicons='MessageMultiple01Icon'
      phosphor='ChatsIcon'
      remixicon='RiDiscussLine'
    />
  ),
  unassigned: (
    <IconPlaceholder
      lucide='CircleDashedIcon'
      tabler='IconCircleDashed'
      hugeicons='DashedLineCircleIcon'
      phosphor='CircleDashedIcon'
      remixicon='RiCircleLine'
    />
  ),
  spam: (
    <IconPlaceholder
      lucide='ShieldAlertIcon'
      tabler='IconShieldExclamation'
      hugeicons='ShieldQuestionMarkIcon'
      phosphor='ShieldWarningIcon'
      remixicon='RiShieldKeyholeLine'
    />
  )
}

const viewIcons: Record<InboxViewId, ReactNode> = {
  starred: (
    <IconPlaceholder
      lucide='StarIcon'
      tabler='IconStar'
      hugeicons='StarIcon'
      phosphor='StarIcon'
      remixicon='RiStarFill'
    />
  ),
  priority: (
    <IconPlaceholder
      lucide='ZapIcon'
      tabler='IconBolt'
      hugeicons='ZapIcon'
      phosphor='LightningIcon'
      remixicon='RiFlashlightLine'
    />
  ),
  snoozed: (
    <IconPlaceholder
      lucide='ClockIcon'
      tabler='IconClock'
      hugeicons='Clock01Icon'
      phosphor='ClockIcon'
      remixicon='RiTimeLine'
    />
  )
}

type InboxSidebarProps = {
  activeFilter: InboxFilter
  onFilterChange: (filter: InboxFilter) => void
  onNewConversation: () => void
  inboxFolders: InboxFolder[]
  inboxViews: InboxView[]
  teamInboxes: TeamInbox[]
  folderCounts: Record<InboxFolderId, number>
  viewCounts: Record<InboxViewId, number>
  teamCounts: Record<string, number>
}

const InboxSidebar = ({
  activeFilter,
  onFilterChange,
  onNewConversation,
  inboxFolders,
  inboxViews,
  teamInboxes,
  folderCounts,
  viewCounts,
  teamCounts
}: InboxSidebarProps) => {
  const isActive = (filter: InboxFilter) => activeFilter.type === filter.type && activeFilter.id === filter.id

  const renderItem = (filter: InboxFilter, label: string, count: number, icon: ReactNode) => {
    const active = isActive(filter)

    return (
      <Button
        key={`${filter.type}-${filter.id}`}
        variant={active ? 'secondary' : 'ghost'}
        aria-current={active ? 'true' : undefined}
        className={cn(
          'h-9 w-full justify-start gap-2 font-normal',
          active && 'bg-accent text-accent-foreground hover:bg-accent hover:text-accent-foreground font-medium'
        )}
        onClick={() => onFilterChange(filter)}
      >
        <span className='text-muted-foreground [&_svg]:size-4'>{icon}</span>
        <span className='flex-1 truncate text-left'>{label}</span>
        {count > 0 && <span className='text-muted-foreground text-xs tabular-nums'>{count}</span>}
      </Button>
    )
  }

  return (
    <aside className='bg-sidebar flex h-full w-64 shrink-0 flex-col border-r'>
      <div className='flex h-14 shrink-0 items-center justify-between border-b px-4'>
        <h1 className='text-base font-semibold'>Inbox</h1>
        <Button variant='ghost' size='icon' aria-label='New conversation' onClick={onNewConversation}>
          <IconPlaceholder
            lucide='SquarePenIcon'
            tabler='IconEdit'
            hugeicons='PencilEdit02Icon'
            phosphor='NotePencilIcon'
            remixicon='RiEditBoxLine'
          />
        </Button>
      </div>

      <ScrollArea className='min-h-0 flex-1 [&>[data-slot=scroll-area-viewport]>div]:block!'>
        <nav className='flex flex-col gap-0.5 p-2'>
          {inboxFolders.map(folder =>
            renderItem(
              { type: 'folder', id: folder.id },
              folder.title,
              folderCounts[folder.id] ?? 0,
              folderIcons[folder.id]
            )
          )}
        </nav>

        <div className='flex flex-col gap-0.5 p-2'>
          <p className='text-muted-foreground px-2 py-2 text-xs font-medium'>Views</p>
          {inboxViews.map(view =>
            renderItem({ type: 'view', id: view.id }, view.title, viewCounts[view.id] ?? 0, viewIcons[view.id])
          )}
        </div>

        <div className='flex flex-col gap-0.5 p-2'>
          <p className='text-muted-foreground px-2 py-2 text-xs font-medium'>Team inboxes</p>
          {teamInboxes.map(team =>
            renderItem(
              { type: 'team', id: team.id },
              team.name,
              teamCounts[team.id] ?? 0,
              <span className='flex size-5 items-center justify-center rounded bg-orange-500/15 text-xs'>🔥</span>
            )
          )}
        </div>
      </ScrollArea>
    </aside>
  )
}

export default InboxSidebar
