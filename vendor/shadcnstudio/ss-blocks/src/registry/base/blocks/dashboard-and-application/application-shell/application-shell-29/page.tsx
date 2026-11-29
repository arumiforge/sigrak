'use client'

// React Imports
import { useState } from 'react'
import type { CSSProperties, ReactElement } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider
} from '@/components/ui/sidebar'
import { cn } from '@/lib/utils'

import SidebarEdgeToggle from '@/components/shadcn-studio/blocks/sidebar-edge-toggle'
import LogoSvg from '@/assets/svg/logo'

/* -------------------------------------------------------------------------------------------------
 * Data
 * -----------------------------------------------------------------------------------------------*/

type BadgeTone = 'beta' | 'new' | 'pro'

type NavItem = {
  id: string
  label: string
  icon: ReactElement
  badge?: { label: string; tone: BadgeTone }
}

const BADGE_TONE_CLASSES: Record<BadgeTone, string> = {
  beta: 'border-rose-600/20 bg-rose-600/10 text-rose-700 dark:text-rose-400',
  new: 'border-sky-600/20 bg-sky-600/10 text-sky-700 dark:text-sky-400',
  pro: 'border-emerald-600/20 bg-emerald-600/10 text-emerald-700 dark:text-emerald-400'
}

const MAIN_NAV: NavItem[] = [
  {
    id: 'home',
    label: 'Home',
    icon: (
      <IconPlaceholder
        lucide='HouseIcon'
        tabler='IconHome'
        hugeicons='Home03Icon'
        phosphor='HouseIcon'
        remixicon='RiHome4Line'
      />
    )
  },
  {
    id: 'my-tasks',
    label: 'My Tasks',
    icon: (
      <IconPlaceholder
        lucide='SquareCheckBigIcon'
        tabler='IconCheckbox'
        hugeicons='CheckmarkSquare04Icon'
        phosphor='CheckSquareIcon'
        remixicon='RiCheckboxLine'
      />
    )
  },
  {
    id: 'inbox',
    label: 'Inbox',
    icon: (
      <IconPlaceholder
        lucide='InboxIcon'
        tabler='IconInbox'
        hugeicons='InboxIcon'
        phosphor='TrayIcon'
        remixicon='RiInboxLine'
      />
    )
  },
  {
    id: 'projects',
    label: 'Projects',
    icon: (
      <IconPlaceholder
        lucide='LayoutGridIcon'
        tabler='IconLayoutGrid'
        hugeicons='DashboardSquare02Icon'
        phosphor='StackIcon'
        remixicon='RiLayoutGridLine'
      />
    ),
    badge: { label: 'Beta', tone: 'beta' }
  },
  {
    id: 'timeline',
    label: 'Timeline',
    icon: (
      <IconPlaceholder
        lucide='CalendarRangeIcon'
        tabler='IconCalendarWeek'
        hugeicons='Calendar02Icon'
        phosphor='ChartBarHorizontalIcon'
        remixicon='RiBarChartHorizontalLine'
      />
    ),
    badge: { label: 'New', tone: 'new' }
  }
]

type ProjectItem = { id: string; label: string; icon: ReactElement; badge?: { label: string; tone: BadgeTone } }

const PROJECT_NAV: ProjectItem[] = [
  {
    id: 'website-redesign',
    label: 'Website Redesign',
    icon: (
      <IconPlaceholder
        lucide='LayoutTemplateIcon'
        tabler='IconLayoutBoard'
        hugeicons='LayoutTopIcon'
        phosphor='LayoutIcon'
        remixicon='RiLayoutTopLine'
      />
    )
  },
  {
    id: 'mobile-app',
    label: 'Mobile App v2',
    icon: (
      <IconPlaceholder
        lucide='SmartphoneIcon'
        tabler='IconDeviceMobile'
        hugeicons='SmartPhone01Icon'
        phosphor='DeviceMobileCameraIcon'
        remixicon='RiSmartphoneLine'
      />
    )
  },
  {
    id: 'marketing-launch',
    label: 'Marketing Launch',
    icon: (
      <IconPlaceholder
        lucide='RocketIcon'
        tabler='IconRocket'
        hugeicons='Rocket01Icon'
        phosphor='RocketIcon'
        remixicon='RiRocketLine'
      />
    ),
    badge: { label: 'Pro', tone: 'pro' }
  },
  {
    id: 'api-migration',
    label: 'API Migration',
    icon: (
      <IconPlaceholder
        lucide='DatabaseIcon'
        tabler='IconDatabase'
        hugeicons='DatabaseIcon'
        phosphor='DatabaseIcon'
        remixicon='RiDatabase2Line'
      />
    )
  }
]

const RESOURCE_NAV: ProjectItem[] = [
  {
    id: 'integrations',
    label: 'Integrations',
    icon: (
      <IconPlaceholder
        lucide='PlugIcon'
        tabler='IconPlug'
        hugeicons='Plug01Icon'
        phosphor='PlugIcon'
        remixicon='RiPlug3Line'
      />
    )
  },
  {
    id: 'templates',
    label: 'Templates',
    icon: (
      <IconPlaceholder
        lucide='CopyIcon'
        tabler='IconCopy'
        hugeicons='CopyIcon'
        phosphor='CopyIcon'
        remixicon='RiFileCopyLine'
      />
    )
  },
  {
    id: 'help',
    label: 'Help & Docs',
    icon: (
      <IconPlaceholder
        lucide='BookOpenIcon'
        tabler='IconBook'
        hugeicons='BookOpen01Icon'
        phosphor='BookOpenIcon'
        remixicon='RiBookOpenLine'
      />
    )
  }
]

const WORKSPACES = [
  {
    id: 'shadcn-studio',
    name: 'shadcn/studio',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/dropdown/icon-16.png',
    projects: 12,
    members: 8,
    seats: 10
  },
  {
    id: 'flyonui',
    name: 'FlyonUI',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/dropdown/icon-15.png',
    projects: 7,
    members: 5,
    seats: 10
  },
  {
    id: 'themeselection',
    name: 'ThemeSelection',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/dropdown/icon-17.png',
    projects: 9,
    members: 6,
    seats: 10
  },
  {
    id: 'pixinvent',
    name: 'Pixinvent',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/dropdown/icon-18.png',
    projects: 3,
    members: 4,
    seats: 5
  }
]

const TIMELINE_USERS = [
  { id: 'u1', name: 'Alex Morgan', avatar: 'avatar-79.png' },
  { id: 'u2', name: 'Priya Patel', avatar: 'avatar-84.png' },
  { id: 'u3', name: 'Sam Rivera', avatar: 'avatar-83.png' }
]

const AVATAR_BASE_URL = 'https://cdn.shadcnstudio.com/ss-assets/avatar'

const STATUS_OPTIONS = [
  { id: 'available', label: 'Available', dot: 'bg-emerald-500' },
  { id: 'focus', label: 'Focus mode', dot: 'bg-violet-500' },
  { id: 'away', label: 'Away', dot: 'bg-amber-500' }
]

const TIMELINE_VIEWS = ['Day', 'Week', 'Month'] as const

const RAIL_MENUS: Record<string, string[]> = {
  'rail-overview': ['Dashboard', 'Activity feed', 'Insights'],
  'rail-timeline': ['Gantt View', 'Milestones', 'Roadmap'],
  'rail-tasks': ['My tasks', 'Assigned by me', 'Backlog'],
  'rail-team': ['Members', 'Workload', 'Invite people'],
  'rail-goals': ['Objectives', 'Key results', 'Check-ins'],
  'rail-files': ['Recent', 'Shared with me', 'Starred'],
  'rail-notifications': ['Mark all as read', 'Mentions', 'Notification settings'],
  'rail-calendar': ['Today', 'This week', 'Schedule meeting'],
  'rail-settings': ['Profile', 'Workspace', 'Billing']
}

const UPCOMING_MILESTONES = [
  { id: 'design-review', title: 'Design review - Web', time: '10:00 AM - 11:00 AM', project: 'Website Redesign' },
  { id: 'standup', title: 'Daily standup', time: '11:30 AM - 11:45 AM', project: 'Mobile App v2' },
  { id: 'sprint-planning', title: 'Sprint 24 planning', time: '2:00 PM - 3:30 PM', project: 'Engineering' },
  { id: 'stakeholder-sync', title: 'Stakeholder sync', time: '4:00 PM - 4:30 PM', project: 'Q4 Marketing Launch' },
  { id: 'release-cut', title: 'Release candidate cut', time: '5:00 PM - 5:30 PM', project: 'API Migration' }
]

const RAIL_TOP: { id: string; label: string; icon: ReactElement }[] = [
  {
    id: 'rail-overview',
    label: 'Overview',
    icon: (
      <IconPlaceholder
        lucide='LayoutDashboardIcon'
        tabler='IconLayoutDashboard'
        hugeicons='DashboardSpeed01Icon'
        phosphor='SquaresFourIcon'
        remixicon='RiDashboardLine'
      />
    )
  },
  {
    id: 'rail-timeline',
    label: 'Timeline',
    icon: (
      <IconPlaceholder
        lucide='CalendarRangeIcon'
        tabler='IconCalendarWeek'
        hugeicons='Calendar02Icon'
        phosphor='ChartBarHorizontalIcon'
        remixicon='RiBarChartHorizontalLine'
      />
    )
  },
  {
    id: 'rail-tasks',
    label: 'Tasks',
    icon: (
      <IconPlaceholder
        lucide='ListChecksIcon'
        tabler='IconListCheck'
        hugeicons='ListChecks'
        phosphor='ListChecksIcon'
        remixicon='RiListCheck'
      />
    )
  },
  {
    id: 'rail-team',
    label: 'Team',
    icon: (
      <IconPlaceholder
        lucide='UsersIcon'
        tabler='IconUsers'
        hugeicons='UserGroup03Icon'
        phosphor='UsersIcon'
        remixicon='RiGroupLine'
      />
    )
  },
  {
    id: 'rail-goals',
    label: 'Goals',
    icon: (
      <IconPlaceholder
        lucide='TargetIcon'
        tabler='IconTarget'
        hugeicons='Target01Icon'
        phosphor='TargetIcon'
        remixicon='RiFocus2Line'
      />
    )
  },
  {
    id: 'rail-files',
    label: 'Files',
    icon: (
      <IconPlaceholder
        lucide='FolderIcon'
        tabler='IconFolder'
        hugeicons='Folder01Icon'
        phosphor='FolderIcon'
        remixicon='RiFolderLine'
      />
    )
  }
]

const RAIL_BOTTOM: { id: string; label: string; icon: ReactElement }[] = [
  {
    id: 'rail-notifications',
    label: 'Notifications',
    icon: (
      <IconPlaceholder
        lucide='BellIcon'
        tabler='IconBell'
        hugeicons='Notification03Icon'
        phosphor='BellIcon'
        remixicon='RiNotificationLine'
      />
    )
  },
  {
    id: 'rail-calendar',
    label: 'Calendar',
    icon: (
      <IconPlaceholder
        lucide='CalendarDaysIcon'
        tabler='IconCalendar'
        hugeicons='Calendar03Icon'
        phosphor='CalendarDotsIcon'
        remixicon='RiCalendarLine'
      />
    )
  },
  {
    id: 'rail-settings',
    label: 'Settings',
    icon: (
      <IconPlaceholder
        lucide='SettingsIcon'
        tabler='IconSettings'
        hugeicons='SettingsIcon'
        phosphor='GearIcon'
        remixicon='RiSettings3Line'
      />
    )
  }
]

/* -------------------------------------------------------------------------------------------------
 * Navigation pieces
 * -----------------------------------------------------------------------------------------------*/

const NAV_ITEM_ACTIVE_CLASSES =
  'data-active:bg-background data-active:text-foreground data-active:shadow-sm data-active:border'

const NavBadge = ({ tone, children }: { tone: BadgeTone; children: string }) => (
  <Badge variant='outline' className={cn('ml-1 h-4 rounded-sm px-1.5 text-[10px]', BADGE_TONE_CLASSES[tone])}>
    {children}
  </Badge>
)

const Chevron = ({ open }: { open: boolean }) => (
  <IconPlaceholder
    lucide='ChevronDownIcon'
    tabler='IconChevronDown'
    hugeicons='ArrowDown01Icon'
    phosphor='CaretDownIcon'
    remixicon='RiArrowDownSLine'
    className={cn('size-3.5 transition-transform duration-200', !open && '-rotate-90')}
  />
)

const ICON_BUTTON_CLASSES =
  'relative flex size-9 items-center justify-center rounded-lg text-primary-foreground transition-colors outline-none hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-white/40 data-popup-open:bg-white/15 data-popup-open:text-white data-[state=open]:bg-white/15 data-[state=open]:text-white [&_svg]:size-4'

const WorkspaceSwitcher = () => {
  const [workspaceId, setWorkspaceId] = useState(WORKSPACES[0].id)
  const workspace = WORKSPACES.find(item => item.id === workspaceId) ?? WORKSPACES[0]

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className='hover:bg-accent/50 data-popup-open:bg-accent/50 data-[state=open]:bg-accent/50 flex w-full items-center gap-3 p-2 text-left'>
        <img src={workspace.image} alt={workspace.name} className='size-9 shrink-0 rounded-lg' />
        <span className='grid min-w-0 flex-1 leading-tight'>
          <span className='truncate text-sm font-semibold'>{workspace.name}</span>
          <span className='text-muted-foreground truncate text-xs'>
            {workspace.projects} projects · {workspace.members} members
          </span>
        </span>
        <IconPlaceholder
          lucide='ChevronsUpDownIcon'
          tabler='IconSelector'
          hugeicons='UnfoldMoreIcon'
          phosphor='CaretUpDownIcon'
          remixicon='RiExpandUpDownLine'
          className='text-muted-foreground size-4 shrink-0'
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align='start' sideOffset={8} className='w-80 p-0'>
        <DropdownMenuGroup>
          <DropdownMenuLabel className='flex items-center justify-between px-3 pt-3 pb-1.5 text-xs'>
            <span className='text-muted-foreground font-medium tracking-wide uppercase'>Switch workspace</span>
            <span className='text-muted-foreground'>{WORKSPACES.length} available</span>
          </DropdownMenuLabel>
          <div className='flex flex-col gap-0.5 px-1.5 pb-1.5'>
            {WORKSPACES.map((item, index) => (
              <DropdownMenuItem key={item.id} onClick={() => setWorkspaceId(item.id)} className='gap-3 rounded-lg py-2'>
                <img src={item.image} alt={item.name} className='size-9 shrink-0 rounded-lg' />
                <span className='grid min-w-0 flex-1 leading-tight'>
                  <span className='truncate text-sm font-medium'>{item.name}</span>
                  <span className='text-muted-foreground truncate text-xs'>
                    {item.members}/{item.seats} seats
                  </span>
                </span>
                {item.id === workspaceId ? (
                  <span className='text-primary!'>
                    <IconPlaceholder
                      lucide='CheckIcon'
                      tabler='IconCheck'
                      hugeicons='Tick02Icon'
                      phosphor='CheckIcon'
                      remixicon='RiCheckLine'
                    />
                  </span>
                ) : (
                  <DropdownMenuShortcut>⌘{index + 1}</DropdownMenuShortcut>
                )}
              </DropdownMenuItem>
            ))}
          </div>
        </DropdownMenuGroup>
        <div className='bg-muted/50 mx-1.5 flex flex-col gap-1.5 rounded-lg px-3 py-2.5'>
          <div className='flex items-center justify-between text-xs'>
            <span className='font-medium'>Seats used</span>
            <span className='text-muted-foreground tabular-nums'>
              {workspace.members} / {workspace.seats}
            </span>
          </div>
          <div className='bg-border h-1.5 overflow-hidden rounded-full'>
            <div
              className='bg-primary h-full rounded-full'
              style={{ width: `${(workspace.members / workspace.seats) * 100}%` }}
            />
          </div>
        </div>
        <DropdownMenuSeparator className='mt-1.5' />
        <DropdownMenuGroup>
          <div className='px-1.5 pb-1.5'>
            <DropdownMenuItem className='rounded-lg'>
              <IconPlaceholder
                lucide='SettingsIcon'
                tabler='IconSettings'
                hugeicons='SettingsIcon'
                phosphor='GearIcon'
                remixicon='RiSettings3Line'
                className='size-4'
              />
              Workspace settings
              <DropdownMenuShortcut>⌘,</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem className='rounded-lg'>
              <IconPlaceholder
                lucide='UserPlusIcon'
                tabler='IconUserPlus'
                hugeicons='UserAddIcon'
                phosphor='UserPlusIcon'
                remixicon='RiUserAddLine'
                className='size-4'
              />
              Invite members
              <DropdownMenuShortcut>⌘I</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem className='bg-primary/10 text-primary hover:bg-primary/15 focus:bg-primary/15 focus:text-primary mt-1 justify-center rounded-lg'>
              <IconPlaceholder
                lucide='PlusIcon'
                tabler='IconPlus'
                hugeicons='PlusSignIcon'
                phosphor='PlusIcon'
                remixicon='RiAddLine'
                className='size-4'
              />
              Create workspace
            </DropdownMenuItem>
          </div>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const RailItem = ({
  item,
  active,
  onSelect,
  withRipple
}: {
  item: { id: string; label: string; icon: ReactElement }
  active: boolean
  onSelect: (id: string) => void
  withRipple?: boolean
}) => (
  <DropdownMenu>
    <DropdownMenuTrigger
      aria-label={item.label}
      title={item.label}
      onClick={() => onSelect(item.id)}
      className={cn(ICON_BUTTON_CLASSES, active && 'text-primary-foreground')}
    >
      {item.icon}
      {withRipple && (
        <span className='absolute top-1.5 right-1.5 flex size-2' aria-hidden='true'>
          <span className='absolute inline-flex size-full animate-ping rounded-full bg-rose-500 opacity-75' />
          <span className='relative inline-flex size-2 rounded-full bg-rose-500' />
        </span>
      )}
    </DropdownMenuTrigger>
    <DropdownMenuContent side='right' align='start' sideOffset={15} className='w-48 border'>
      <DropdownMenuGroup>
        <DropdownMenuLabel className='text-muted-foreground text-xs'>{item.label}</DropdownMenuLabel>
        {RAIL_MENUS[item.id]?.map(label => (
          <DropdownMenuItem key={label}>{label}</DropdownMenuItem>
        ))}
      </DropdownMenuGroup>
    </DropdownMenuContent>
  </DropdownMenu>
)

const ProfileMenu = () => {
  const [status, setStatus] = useState('available')
  const activeStatus = STATUS_OPTIONS.find(option => option.id === status) ?? STATUS_OPTIONS[0]

  return (
    <DropdownMenu>
      <DropdownMenuTrigger aria-label='Account' className='relative mt-1 rounded-full outline-none'>
        <Avatar className='size-7'>
          <AvatarImage src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-89.png' alt='Alex Parker' />
          <AvatarFallback className='text-[10px]'>AP</AvatarFallback>
        </Avatar>
        <span
          className={cn(
            'border-primary absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full border-2 transition-colors',
            activeStatus.dot
          )}
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent side='right' align='end' sideOffset={24} className='w-64 border p-0'>
        <div className='flex items-center gap-3 p-3'>
          <Avatar className='size-10'>
            <AvatarImage src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-89.png' alt='Alex Parker' />
            <AvatarFallback>AP</AvatarFallback>
          </Avatar>
          <div className='grid min-w-0 flex-1 leading-tight'>
            <span className='truncate text-sm font-semibold'>Alex Parker</span>
            <span className='text-muted-foreground truncate text-xs'>alex@thunderpm.io</span>
          </div>
        </div>
        <DropdownMenuSeparator className='my-0' />
        <DropdownMenuGroup>
          <DropdownMenuLabel className='text-muted-foreground px-3 pt-2 pb-1 text-xs'>Status</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={status} onValueChange={setStatus}>
            {STATUS_OPTIONS.map(option => (
              <DropdownMenuRadioItem key={option.id} value={option.id}>
                <span className={`size-2 rounded-full ${option.dot}`} />
                {option.label}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem>
            Profile
            <DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem>
            Preferences
            <DropdownMenuShortcut>⌘,</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem>
            Keyboard shortcuts
            <DropdownMenuShortcut>?</DropdownMenuShortcut>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant='destructive'>
          Sign out
          <DropdownMenuShortcut>⇧⌘Q</DropdownMenuShortcut>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const IconRail = ({ activeId, onSelect }: { activeId: string; onSelect: (id: string) => void }) => {
  const renderItem = (item: { id: string; label: string; icon: ReactElement }) => (
    <RailItem
      key={item.id}
      item={item}
      active={activeId === item.id}
      onSelect={onSelect}
      withRipple={item.id === 'rail-notifications'}
    />
  )

  return (
    <nav aria-label='Primary' className='bg-primary m-2.5 flex w-14 shrink-0 flex-col items-center rounded-2xl py-3'>
      <LogoSvg className='dark:[&_path]:stroke-primary dark:[&_rect]:fill-primary-foreground dark:[&_line]:stroke-primary [&_line]:stroke-primary [&_path]:stroke-primary [&_rect]:fill-primary-foreground mb-4 size-8 shrink-0' />
      <div className='flex flex-col gap-2'>{RAIL_TOP.map(renderItem)}</div>
      <div className='mt-auto flex flex-col items-center gap-2'>
        {RAIL_BOTTOM.map(renderItem)}
        <ProfileMenu />
      </div>
    </nav>
  )
}

const UpcomingGroup = () => (
  <SidebarGroup>
    <SidebarGroupLabel className='justify-between'>
      Upcoming
      <Badge className='h-5 min-w-5 px-1'>{UPCOMING_MILESTONES.length}</Badge>
    </SidebarGroupLabel>
    <SidebarGroupContent>
      <ol className='px-2 pt-2'>
        {UPCOMING_MILESTONES.map((item, index) => (
          <li key={item.id} className='flex gap-3'>
            <div className='flex flex-col items-center'>
              <span className='bg-primary/20 flex size-5 shrink-0 items-center justify-center rounded-full'>
                <span className='bg-primary size-3 rounded-full' />
              </span>
              {index < UPCOMING_MILESTONES.length - 1 && <span className='w-px flex-1 border' />}
            </div>
            <div className='min-w-0 pb-5 leading-tight'>
              <p className='truncate text-sm font-medium'>{item.title}</p>
              <p className='text-muted-foreground mt-1 text-xs'>{item.time}</p>
              <p className='text-muted-foreground mt-0.5 truncate text-xs'>{item.project}</p>
            </div>
          </li>
        ))}
      </ol>
    </SidebarGroupContent>
  </SidebarGroup>
)

/* -------------------------------------------------------------------------------------------------
 * Application shell
 * -----------------------------------------------------------------------------------------------*/

const ApplicationShell = () => {
  const [railId, setRailId] = useState('rail-timeline')
  const [activeId, setActiveId] = useState('projects')
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({ resources: true })
  const [isSidebarSheetOpen, setIsSidebarSheetOpen] = useState(false)
  const [timelineView, setTimelineView] = useState<(typeof TIMELINE_VIEWS)[number]>('Week')
  const [selectedUser, setSelectedUser] = useState('')
  const selectedUserLabel = TIMELINE_USERS.find(user => user.id === selectedUser)?.name ?? 'All'

  const toggleGroup = (id: string) => setOpenGroups(prev => ({ ...prev, [id]: !prev[id] }))

  const selectItem = (id: string) => {
    setActiveId(id)
    setIsSidebarSheetOpen(false)
  }

  const renderProjectLink = (item: ProjectItem) => (
    <SidebarMenuItem key={item.id}>
      <SidebarMenuButton
        isActive={activeId === item.id}
        onClick={() => selectItem(item.id)}
        className={NAV_ITEM_ACTIVE_CLASSES}
      >
        {item.icon}
        <span>{item.label}</span>
        {item.badge && <NavBadge tone={item.badge.tone}>{item.badge.label}</NavBadge>}
      </SidebarMenuButton>
    </SidebarMenuItem>
  )

  const sidebarBody = (
    <div className='bg-sidebar flex h-full w-full overflow-hidden'>
      <IconRail activeId={railId} onSelect={setRailId} />
      <div className='flex min-w-0 flex-1 flex-col'>
        <SidebarHeader className='p-3 pl-0'>
          <WorkspaceSwitcher />
        </SidebarHeader>

        <SidebarContent className='pr-1'>
          <SidebarGroup className='pl-0'>
            <SidebarGroupContent>
              <SidebarMenu>
                {MAIN_NAV.map(item => (
                  <SidebarMenuItem key={item.id}>
                    <SidebarMenuButton
                      isActive={activeId === item.id}
                      onClick={() => selectItem(item.id)}
                      className={NAV_ITEM_ACTIVE_CLASSES}
                    >
                      {item.icon}
                      <span>{item.label}</span>
                      {item.badge && <NavBadge tone={item.badge.tone}>{item.badge.label}</NavBadge>}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          <SidebarGroup className='pl-0'>
            <SidebarGroupLabel>Projects</SidebarGroupLabel>
            <SidebarGroupAction title='New project'>
              <IconPlaceholder
                lucide='PlusIcon'
                tabler='IconPlus'
                hugeicons='PlusSignIcon'
                phosphor='PlusIcon'
                remixicon='RiAddLine'
              />
              <span className='sr-only'>New project</span>
            </SidebarGroupAction>
            <SidebarGroupContent>
              <SidebarMenu>{PROJECT_NAV.map(renderProjectLink)}</SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          <SidebarGroup className='pl-0'>
            <SidebarGroupLabel
              className='cursor-pointer justify-between'
              onClick={() => toggleGroup('resources')}
              role='button'
            >
              Resources
              <Chevron open={openGroups.resources ?? false} />
            </SidebarGroupLabel>
            {openGroups.resources && (
              <SidebarGroupContent>
                <SidebarMenu>{RESOURCE_NAV.map(renderProjectLink)}</SidebarMenu>
              </SidebarGroupContent>
            )}
          </SidebarGroup>

          <UpcomingGroup />
        </SidebarContent>
      </div>
    </div>
  )

  return (
    <SidebarProvider
      className='bg-sidebar h-dvh overflow-hidden max-lg:**:data-[slot=sidebar-gap]:hidden'
      style={{ '--sidebar-width': '19.5rem', '--sidebar-width-icon': '4.75rem' } as CSSProperties}
    >
      <Sidebar collapsible='icon' className='data-[side=left]:border-r-0 max-lg:hidden!'>
        {sidebarBody}
        <SidebarEdgeToggle />
      </Sidebar>

      <Sheet open={isSidebarSheetOpen} onOpenChange={setIsSidebarSheetOpen}>
        <SheetContent side='left' showCloseButton={false} className='bg-sidebar w-[19.5rem] gap-0 p-0 lg:hidden'>
          <SheetHeader className='sr-only'>
            <SheetTitle>Project navigation</SheetTitle>
            <SheetDescription>Browse projects, timeline views and upcoming milestones.</SheetDescription>
          </SheetHeader>
          {sidebarBody}
        </SheetContent>
      </Sheet>

      <div className='flex min-w-0 flex-1 flex-col overflow-x-hidden overflow-y-auto'>
        <SidebarInset className='m-2 w-auto min-w-0 shrink-0 rounded-md border shadow-md'>
          <header className='flex flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 pt-4 pb-2 sm:px-6'>
            <div className='flex min-w-0 items-center gap-3'>
              <Button
                variant='ghost'
                size='icon-sm'
                className='lg:hidden'
                aria-label='Open sidebar'
                onClick={() => setIsSidebarSheetOpen(true)}
              >
                <IconPlaceholder
                  lucide='PanelLeftIcon'
                  tabler='IconLayoutSidebar'
                  hugeicons='SidebarLeftIcon'
                  phosphor='SidebarIcon'
                  remixicon='RiSideBarLine'
                  className='size-4.5'
                />
              </Button>
              <span className='bg-primary/10 text-primary flex size-11 shrink-0 items-center justify-center rounded-xl'>
                <IconPlaceholder
                  lucide='CalendarRangeIcon'
                  tabler='IconCalendarWeek'
                  hugeicons='Calendar02Icon'
                  phosphor='ChartBarHorizontalIcon'
                  remixicon='RiBarChartHorizontalLine'
                  className='size-5'
                />
              </span>
              <div className='min-w-0 leading-tight'>
                <h1 className='truncate text-xl font-semibold'>Project timeline</h1>
                <p className='text-muted-foreground truncate text-sm'>Sprint 24 · Sep 8 - Nov 16 · 5 projects</p>
              </div>
            </div>

            <div className='flex flex-wrap items-center gap-3'>
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button variant='outline' className='h-9'>
                      <div className='flex -space-x-2'>
                        {TIMELINE_USERS.map(user => {
                          const isActive = selectedUser === '' || selectedUser === user.id

                          return (
                            <Avatar
                              key={user.id}
                              size='sm'
                              className={cn(
                                'ring-background ring-2 transition-opacity',
                                !isActive ? 'opacity-30' : 'z-1'
                              )}
                            >
                              <AvatarImage src={`${AVATAR_BASE_URL}/${user.avatar}`} />
                              <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                          )
                        })}
                      </div>
                      <span className='max-sm:sr-only'>{selectedUserLabel}</span>
                      <IconPlaceholder
                        lucide='ChevronDownIcon'
                        tabler='IconChevronDown'
                        hugeicons='ArrowDown01Icon'
                        phosphor='CaretDownIcon'
                        remixicon='RiArrowDownSLine'
                        className='-me-1 opacity-60'
                      />
                    </Button>
                  }
                />
                <DropdownMenuContent align='end' className='min-w-40'>
                  <DropdownMenuItem onClick={() => setSelectedUser('')}>
                    All
                    {selectedUser === '' && (
                      <IconPlaceholder
                        lucide='CheckIcon'
                        tabler='IconCheck'
                        hugeicons='Tick02Icon'
                        phosphor='CheckIcon'
                        remixicon='RiCheckLine'
                        className='ml-auto size-4'
                      />
                    )}
                  </DropdownMenuItem>
                  {TIMELINE_USERS.map(user => (
                    <DropdownMenuItem key={user.id} onClick={() => setSelectedUser(user.id)}>
                      <Avatar size='sm'>
                        <AvatarImage src={`${AVATAR_BASE_URL}/${user.avatar}`} />
                        <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      {user.name}
                      {selectedUser === user.id && (
                        <IconPlaceholder
                          lucide='CheckIcon'
                          tabler='IconCheck'
                          hugeicons='Tick02Icon'
                          phosphor='CheckIcon'
                          remixicon='RiCheckLine'
                          className='ml-auto size-4'
                        />
                      )}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              <div
                className='bg-muted flex h-9 items-center gap-0.5 rounded-lg p-0.5'
                role='group'
                aria-label='Timeline scale'
              >
                {TIMELINE_VIEWS.map(view => (
                  <Button
                    key={view}
                    size='sm'
                    variant={timelineView === view ? 'secondary' : 'ghost'}
                    aria-pressed={timelineView === view}
                    className={cn('h-8 px-3 text-xs', timelineView === view && 'bg-background shadow-xs')}
                    onClick={() => setTimelineView(view)}
                  >
                    {view}
                  </Button>
                ))}
              </div>
              <Button variant='outline' className='h-9'>
                Today
              </Button>
            </div>
          </header>

          <main className='min-w-0 flex-1 p-4 pt-2'>
            <Card className='h-250'>
              <CardContent className='h-full'>
                <div className='h-full rounded-md border bg-[repeating-linear-gradient(45deg,var(--muted),var(--muted)_1px,var(--card)_2px,var(--card)_15px)]' />
              </CardContent>
            </Card>
          </main>
        </SidebarInset>

        <footer className='flex shrink-0 items-center justify-between gap-3 px-4 py-3 max-md:flex-col sm:px-6 md:gap-6'>
          <p className='text-muted-foreground text-sm text-balance max-md:text-center'>
            {`©${new Date().getFullYear()}`}{' '}
            <a href='#' className='text-primary'>
              shadcn/studio
            </a>
            , Made for better web design
          </p>
          <div className='text-muted-foreground *:hover:text-primary flex flex-wrap items-center gap-3 text-sm whitespace-nowrap min-[450px]:gap-4'>
            <a href='#'>Roadmap</a>
            <a href='#'>Integrations</a>
            <a href='#'>Help Center</a>
          </div>
        </footer>
      </div>
    </SidebarProvider>
  )
}

export default ApplicationShell
