'use client'

// React Imports
import { Fragment } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import NotificationListItem from '@/components/shadcn-studio/blocks/inbox-app-03/content/notification-item'

// Type Imports
import type {
  DisplayProperty,
  NotificationItem,
  NotificationOrdering,
  NotificationTab,
  Person
} from '@/components/shadcn-studio/blocks/inbox-app-03/inbox-app-03'

const DISPLAY_PROPERTY_OPTIONS: { prop: DisplayProperty; label: string }[] = [
  { prop: 'id', label: 'ID' },
  { prop: 'status', label: 'Status' }
]

const ORDERING_OPTIONS: NotificationOrdering[] = ['newest', 'oldest', 'priority']

type NotificationListPanelProps = {
  tab: NotificationTab
  items: NotificationItem[]
  groupedByTeam: Record<string, NotificationItem[]>
  activeId: string | null
  people: Person[]
  displayProperties: DisplayProperty[]
  ordering: NotificationOrdering
  showRead: boolean
  totalCount: number
  unreadCount: number
  starredCount: number
  teamsCount: number
  onTabChange: (tab: NotificationTab) => void
  onSelect: (id: string) => void
  onToggleRead: (id: string) => void
  onToggleStar: (id: string) => void
  onToggleSnooze: (id: string) => void
  onToggleArchive: (id: string) => void
  onDelete: (id: string) => void
  onMarkAllAsRead: () => void
  onArchiveAllRead: () => void
  onDeleteAllRead: () => void
  onSetOrdering: (ordering: NotificationOrdering) => void
  onToggleShowRead: () => void
  onToggleDisplayProperty: (property: DisplayProperty) => void
}

const NotificationListPanel = ({
  tab,
  items,
  groupedByTeam,
  activeId,
  people,
  displayProperties,
  ordering,
  showRead,
  totalCount,
  unreadCount,
  starredCount,
  teamsCount,
  onTabChange,
  onSelect,
  onToggleRead,
  onToggleStar,
  onToggleSnooze,
  onToggleArchive,
  onDelete,
  onMarkAllAsRead,
  onArchiveAllRead,
  onDeleteAllRead,
  onSetOrdering,
  onToggleShowRead,
  onToggleDisplayProperty
}: NotificationListPanelProps) => {
  const itemProps = {
    people,
    displayProperties,
    onSelect,
    onToggleRead,
    onToggleStar,
    onToggleSnooze,
    onToggleArchive,
    onDelete
  }

  return (
    <div className='flex h-full min-h-0 flex-col'>
      <div className='flex h-14 shrink-0 items-center justify-between gap-2 border-b px-4'>
        <h2 className='text-sm font-semibold'>Inbox</h2>

        <div className='flex items-center gap-1'>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant='ghost' size='icon' aria-label='Inbox options'>
                <IconPlaceholder
                  lucide='MoreHorizontalIcon'
                  tabler='IconDots'
                  hugeicons='MoreHorizontalIcon'
                  phosphor='DotsThreeIcon'
                  remixicon='RiMoreLine'
                />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end'>
              <DropdownMenuGroup>
                <DropdownMenuItem onClick={onArchiveAllRead}>Archive all read</DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem variant='destructive' onClick={onDeleteAllRead}>
                  Delete all read
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant='ghost' size='icon' aria-label='Mark all as read' onClick={onMarkAllAsRead}>
                <IconPlaceholder
                  lucide='CheckCheckIcon'
                  tabler='IconChecks'
                  hugeicons='CheckmarkBadge02Icon'
                  phosphor='ChecksIcon'
                  remixicon='RiCheckDoubleLine'
                />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Mark all as read</TooltipContent>
          </Tooltip>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant='ghost' size='icon' aria-label='Filter'>
                <IconPlaceholder
                  lucide='FunnelIcon'
                  tabler='IconFilter'
                  hugeicons='FilterIcon'
                  phosphor='FunnelIcon'
                  remixicon='RiFilterLine'
                />
              </Button>
            </PopoverTrigger>
            <PopoverContent align='end' className='w-64 p-0'>
              <div className='space-y-4 p-3'>
                <div>
                  <p className='text-muted-foreground mb-2 text-xs font-semibold tracking-widest uppercase'>Display</p>
                  <div className='flex flex-wrap gap-1.5'>
                    {DISPLAY_PROPERTY_OPTIONS.map(({ prop, label }) => (
                      <Button
                        key={prop}
                        variant={displayProperties.includes(prop) ? 'default' : 'outline'}
                        className='h-6 rounded-full px-2.5 text-xs'
                        onClick={() => onToggleDisplayProperty(prop)}
                      >
                        {label}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className='border-t pt-3'>
                  <p className='text-muted-foreground mb-2 text-xs font-semibold tracking-widest uppercase'>Order</p>
                  <div className='flex flex-wrap gap-1.5'>
                    {ORDERING_OPTIONS.map(option => (
                      <Button
                        key={option}
                        variant={ordering === option ? 'default' : 'outline'}
                        className='h-6 rounded-full px-2.5 text-xs capitalize'
                        onClick={() => onSetOrdering(option)}
                      >
                        {option}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className='border-t pt-3'>
                  <div className='flex items-center justify-between py-1'>
                    <span className='text-sm'>Show read</span>
                    <Switch checked={showRead} onCheckedChange={onToggleShowRead} />
                  </div>
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>

      <Tabs value={tab} onValueChange={value => onTabChange(value as NotificationTab)}>
        <TabsList variant='line' className='h-auto w-full gap-0 rounded-none border-b p-0'>
          <TabsTrigger value='all' className='gap-1.5 border-0 group-data-horizontal/tabs:after:-bottom-[0.5px]'>
            All
            {totalCount > 0 && <Badge variant='secondary'>{totalCount}</Badge>}
          </TabsTrigger>
          <TabsTrigger value='unread' className='gap-1.5 border-0 group-data-horizontal/tabs:after:-bottom-[0.5px]'>
            Unread
            {unreadCount > 0 && <Badge variant='secondary'>{unreadCount}</Badge>}
          </TabsTrigger>
          <TabsTrigger value='teams' className='gap-1.5 border-0 group-data-horizontal/tabs:after:-bottom-[0.5px]'>
            Teams
            {teamsCount > 0 && <Badge variant='secondary'>{teamsCount}</Badge>}
          </TabsTrigger>
          <TabsTrigger value='starred' className='gap-1.5 border-0 group-data-horizontal/tabs:after:-bottom-[0.5px]'>
            Starred
            {starredCount > 0 && <Badge variant='secondary'>{starredCount}</Badge>}
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {items.length === 0 ? (
        <div className='flex flex-1 flex-col items-center justify-center gap-2 py-16'>
          <IconPlaceholder
            lucide='InboxIcon'
            tabler='IconInbox'
            hugeicons='InboxIcon'
            phosphor='TrayIcon'
            remixicon='RiInboxLine'
            className='text-muted-foreground size-10'
          />
          <p className='text-muted-foreground text-sm'>No notifications</p>
        </div>
      ) : tab === 'teams' ? (
        <ScrollArea className='min-h-0 flex-1 [&>[data-slot=scroll-area-viewport]>div]:block!'>
          {Object.entries(groupedByTeam).map(([teamName, teamItems]) => (
            <Fragment key={teamName}>
              <div className='bg-muted/40 border-b px-4 py-1.5'>
                <span className='text-muted-foreground text-xs font-semibold tracking-wider uppercase'>{teamName}</span>
              </div>
              {teamItems.map(item => (
                <NotificationListItem key={item.id} item={item} isActive={item.id === activeId} {...itemProps} />
              ))}
            </Fragment>
          ))}
        </ScrollArea>
      ) : (
        <ScrollArea className='min-h-0 flex-1 [&>[data-slot=scroll-area-viewport]>div]:block!'>
          {items.map(item => (
            <NotificationListItem key={item.id} item={item} isActive={item.id === activeId} {...itemProps} />
          ))}
        </ScrollArea>
      )}
    </div>
  )
}

export default NotificationListPanel
