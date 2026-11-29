'use client'

// React Imports
import { useId, useState, useSyncExternalStore } from 'react'
import type { ReactNode } from 'react'

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  useSidebar
} from '@/components/ui/sidebar'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

import SidebarEdgeToggle from '@/components/shadcn-studio/blocks/sidebar-edge-toggle'

// Types

type View = 'all' | 'starred' | 'paused' | 'archived'

type TeamId = 'design' | 'engineering' | 'marketing'

type TabId = 'projects' | 'tasks' | 'reports'

type RailPanel = 'insights' | 'deadlines'

type Presence = 'online' | 'away' | 'offline'

// Data

const AVATAR_BASE_URL = 'https://cdn.shadcnstudio.com/ss-assets/avatar'

const VIEWS: { id: View; label: string; count: number; icon: ReactNode }[] = [
  {
    id: 'all',
    label: 'All projects',
    count: 5,
    icon: (
      <IconPlaceholder
        lucide='FolderIcon'
        tabler='IconFolder'
        hugeicons='Folder01Icon'
        phosphor='FolderIcon'
        remixicon='RiFolderLine'
        className='size-4 shrink-0'
      />
    )
  },
  {
    id: 'starred',
    label: 'Starred',
    count: 2,
    icon: (
      <IconPlaceholder
        lucide='StarIcon'
        tabler='IconStar'
        hugeicons='StarIcon'
        phosphor='StarIcon'
        remixicon='RiStarLine'
        className='size-4 shrink-0'
      />
    )
  },
  {
    id: 'paused',
    label: 'Paused',
    count: 1,
    icon: (
      <IconPlaceholder
        lucide='ClockIcon'
        tabler='IconClock'
        hugeicons='Clock01Icon'
        phosphor='ClockIcon'
        remixicon='RiTimeLine'
        className='size-4 shrink-0'
      />
    )
  },
  {
    id: 'archived',
    label: 'Archived',
    count: 12,
    icon: (
      <IconPlaceholder
        lucide='ArchiveIcon'
        tabler='IconArchive'
        hugeicons='Archive04Icon'
        phosphor='ArchiveIcon'
        remixicon='RiArchiveLine'
        className='size-4 shrink-0'
      />
    )
  }
]

const TEAMS: { id: TeamId; label: string; count: number; dot: string }[] = [
  { id: 'design', label: 'Design', count: 2, dot: 'bg-violet-500' },
  { id: 'engineering', label: 'Engineering', count: 3, dot: 'bg-sky-500' },
  { id: 'marketing', label: 'Marketing', count: 1, dot: 'bg-amber-500' }
]

const TEAMMATES: {
  name: string
  role: string
  avatar: string
  presence: Presence
  workload: number
  openTasks: number
  note: string
}[] = [
  {
    name: 'Priya Nair',
    role: 'Product Designer',
    avatar: `${AVATAR_BASE_URL}/avatar-81.png`,
    presence: 'online',
    workload: 64,
    openTasks: 7,
    note: 'Working on onboarding screens'
  },
  {
    name: 'Daniel Okafor',
    role: 'Backend Engineer',
    avatar: `${AVATAR_BASE_URL}/avatar-74.png`,
    presence: 'away',
    workload: 92,
    openTasks: 11,
    note: 'Back at 2:00 PM'
  },
  {
    name: 'Mei Tanaka',
    role: 'Growth Marketer',
    avatar: `${AVATAR_BASE_URL}/avatar-93.png`,
    presence: 'offline',
    workload: 38,
    openTasks: 4,
    note: 'Offline until tomorrow'
  }
]

const PRESENCE_DOT: Record<Presence, string> = {
  online: 'bg-green-600 dark:bg-green-400',
  away: 'bg-amber-600 dark:bg-amber-400',
  offline: 'bg-muted-foreground'
}

const getWorkloadTone = (workload: number) =>
  workload >= 85
    ? 'bg-destructive'
    : workload >= 60
      ? 'bg-amber-600 dark:bg-amber-400'
      : 'bg-green-600 dark:bg-green-400'

const TABS: { id: TabId; label: string; title: string; description: string; icon: ReactNode; emptyIcon: ReactNode }[] =
  [
    {
      id: 'projects',
      label: 'Projects',
      title: 'No projects yet',
      description: 'Create a project or clear your filters to see work from your teams.',
      icon: (
        <IconPlaceholder
          lucide='FolderIcon'
          tabler='IconFolder'
          hugeicons='Folder01Icon'
          phosphor='FolderIcon'
          remixicon='RiFolderLine'
          className='size-4'
        />
      ),
      emptyIcon: (
        <IconPlaceholder
          lucide='TagIcon'
          tabler='IconTag'
          hugeicons='Tag01Icon'
          phosphor='TagIcon'
          remixicon='RiPriceTag3Line'
          className='size-6'
        />
      )
    },
    {
      id: 'tasks',
      label: 'Tasks',
      title: 'No tasks assigned',
      description: 'Tasks assigned to you will show up here as soon as your team adds them.',
      icon: (
        <IconPlaceholder
          lucide='ListChecksIcon'
          tabler='IconListCheck'
          hugeicons='ListChecks'
          phosphor='ListChecksIcon'
          remixicon='RiListCheck'
          className='size-4'
        />
      ),
      emptyIcon: (
        <IconPlaceholder
          lucide='TargetIcon'
          tabler='IconTarget'
          hugeicons='Target01Icon'
          phosphor='TargetIcon'
          remixicon='RiFocus2Line'
          className='size-6'
        />
      )
    },
    {
      id: 'reports',
      label: 'Reports',
      title: 'No reports available',
      description: 'Weekly delivery and budget reports are generated every Monday morning.',
      icon: (
        <IconPlaceholder
          lucide='FileTextIcon'
          tabler='IconFileText'
          hugeicons='File02Icon'
          phosphor='FileTextIcon'
          remixicon='RiFileTextLine'
          className='size-4'
        />
      ),
      emptyIcon: (
        <IconPlaceholder
          lucide='BarChart3Icon'
          tabler='IconChartBar'
          hugeicons='ChartColumnIcon'
          phosphor='ChartBarIcon'
          remixicon='RiBarChartLine'
          className='size-6'
        />
      )
    }
  ]

const INSIGHTS = [
  { label: 'Active projects', value: '5', delta: '+1', isGood: true },
  { label: 'On-time delivery', value: '92%', delta: '+4%', isGood: true },
  { label: 'Budget used', value: '68%', delta: '+6%', isGood: false },
  { label: 'At risk', value: '1', delta: '−1', isGood: true }
]

const DELIVERY_TREND = [
  { week: 'W1', onTime: 78, budget: 42 },
  { week: 'W2', onTime: 84, budget: 48 },
  { week: 'W3', onTime: 81, budget: 55 },
  { week: 'W4', onTime: 88, budget: 59 },
  { week: 'W5', onTime: 90, budget: 63 },
  { week: 'W6', onTime: 92, budget: 68 }
]

const DELIVERY_TREND_CONFIG = {
  onTime: { label: 'On-time delivery', color: 'var(--chart-1)' },
  budget: { label: 'Budget used', color: 'var(--chart-2)' }
} satisfies ChartConfig

const DEADLINES = [
  { id: 'd1', title: 'Design system v3 release', due: 'Oct 12' },
  { id: 'd2', title: 'Customer health dashboard review', due: 'Oct 18' },
  { id: 'd3', title: 'Onboarding redesign handoff', due: 'Oct 24' },
  { id: 'd4', title: 'Billing platform cutover', due: 'Nov 08' }
]

const PLAN_USAGE = { used: 8, total: 10 }

const SPRINT = { name: 'Sprint 14', progress: 68, daysLeft: 6 }

// Helpers

const getInitials = (name: string) =>
  name
    .split(' ')
    .map(part => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

const subscribeToWideScreen = (callback: () => void) => {
  const query = window.matchMedia('(min-width: 80rem)')

  query.addEventListener('change', callback)

  return () => query.removeEventListener('change', callback)
}

const useIsWideScreen = () =>
  useSyncExternalStore(
    subscribeToWideScreen,
    () => window.matchMedia('(min-width: 80rem)').matches,
    () => true
  )

// Empty state

const StackIcon = ({ children }: { children: ReactNode }) => {
  const gridId = useId()

  return (
    <div aria-hidden='true' className='relative flex h-32 w-full max-w-60 shrink-0 items-center justify-center'>
      <svg className='text-border absolute inset-0 size-full mask-[radial-gradient(ellipse_60%_60%_at_50%_50%,#000_30%,transparent_100%)]'>
        <defs>
          <pattern id={gridId} width='24' height='24' patternUnits='userSpaceOnUse'>
            <path d='M24 0H0V24' fill='none' stroke='var(--border)' strokeWidth='2.5' strokeDasharray='4 4' />
          </pattern>
        </defs>
        <rect width='100%' height='100%' fill={`url(#${gridId})`} />
      </svg>
      <div className='bg-card text-muted-foreground relative flex h-16 w-20 scale-x-95 -skew-y-12 items-center justify-center rounded-lg border shadow-[6px_10px_18px_-6px_rgb(0_0_0/0.12)]'>
        {children}
      </div>
    </div>
  )
}

const EmptyState = ({
  icon,
  title,
  description,
  children
}: {
  icon: ReactNode
  title: string
  description: string
  children?: ReactNode
}) => (
  <div className='flex flex-1 flex-col items-center justify-center gap-1 p-6 text-center'>
    <StackIcon>{icon}</StackIcon>
    <h3 className='mt-2 text-base font-semibold tracking-tight'>{title}</h3>
    <p className='text-muted-foreground max-w-64 text-sm text-balance'>{description}</p>
    {children && <div className='mt-4 flex flex-wrap items-center justify-center gap-2'>{children}</div>}
  </div>
)

// Sidebar

const TeammateItem = ({
  member,
  isOpen,
  onToggle
}: {
  member: (typeof TEAMMATES)[number]
  isOpen: boolean
  onToggle: () => void
}) => (
  <SidebarMenuItem>
    <SidebarMenuButton
      tooltip={member.name}
      aria-expanded={isOpen}
      onClick={onToggle}
      className='h-auto items-start py-1.5 group-data-[collapsible=icon]:items-center'
    >
      <span className='relative mt-0.5 shrink-0 group-data-[collapsible=icon]:mt-0'>
        <Avatar className='size-6 group-data-[collapsible=icon]:size-5'>
          <AvatarImage src={member.avatar} alt={member.name} />
          <AvatarFallback className='text-[10px]'>{getInitials(member.name)}</AvatarFallback>
        </Avatar>
        <span
          className={cn(
            'ring-sidebar absolute -right-0.5 -bottom-0.5 size-2 rounded-full ring-2',
            PRESENCE_DOT[member.presence]
          )}
        />
      </span>
      <span className='flex min-w-0 flex-1 flex-col gap-1.5 group-data-[collapsible=icon]:hidden'>
        <span className='flex items-center justify-between gap-2'>
          <span className='truncate text-sm leading-none'>{member.name}</span>
          <span className='text-muted-foreground text-[11px] tabular-nums'>{member.workload}%</span>
        </span>
        <span
          role='progressbar'
          aria-label={`${member.name} workload`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={member.workload}
          className='bg-muted block h-1 overflow-hidden rounded-full'
        >
          <span
            className={cn('block h-full rounded-full', getWorkloadTone(member.workload))}
            style={{ width: `${member.workload}%` }}
          />
        </span>
      </span>
    </SidebarMenuButton>
    {isOpen && (
      <div className='bg-sidebar-accent/50 mx-1 mt-1 flex flex-col gap-2 rounded-md p-2.5 text-xs group-data-[collapsible=icon]:hidden'>
        <div className='flex items-center justify-between gap-2'>
          <span className='font-medium'>{member.role}</span>
          <span className='text-muted-foreground'>{member.openTasks} open tasks</span>
        </div>
        <p className='text-muted-foreground'>{member.note}</p>
        <div className='flex gap-1.5'>
          <Button variant='outline' size='xs' className='flex-1'>
            <IconPlaceholder
              lucide='MessageSquareIcon'
              tabler='IconMessage'
              hugeicons='MessageIcon'
              phosphor='ChatCircleIcon'
              remixicon='RiMessage2Line'
              className='size-3.5'
            />
            Message
          </Button>
          <Button variant='outline' size='xs' className='flex-1'>
            <IconPlaceholder
              lucide='ListChecksIcon'
              tabler='IconListCheck'
              hugeicons='ListChecks'
              phosphor='ListChecksIcon'
              remixicon='RiListCheck'
              className='size-3.5'
            />
            Assign
          </Button>
        </div>
      </div>
    )}
  </SidebarMenuItem>
)

const AccountMenu = () => {
  const { isMobile } = useSidebar()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <SidebarMenuButton
            size='lg'
            className='data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground'
          >
            <Avatar className='rounded-lg after:rounded-[inherit]'>
              <AvatarImage src={`${AVATAR_BASE_URL}/avatar-78.png`} alt='Ajay Dev' className='rounded-[inherit]' />
              <AvatarFallback className='rounded-[inherit]'>AD</AvatarFallback>
            </Avatar>
            <div className='grid flex-1 text-left text-sm leading-tight'>
              <span className='truncate font-medium'>Ajay Dev</span>
              <span className='text-muted-foreground truncate text-xs'>ajay@studio.ss</span>
            </div>
            <IconPlaceholder
              lucide='ChevronRightIcon'
              tabler='IconChevronRight'
              hugeicons='ArrowRight01Icon'
              phosphor='CaretRightIcon'
              remixicon='RiArrowRightSLine'
              className='text-muted-foreground ml-auto size-4 shrink-0 transition-transform duration-200 [[data-popup-open]>&]:rotate-180'
            />
          </SidebarMenuButton>
        }
      />
      <DropdownMenuContent
        className='w-64 min-w-56 rounded-lg'
        side={isMobile ? 'bottom' : 'right'}
        align='start'
        sideOffset={isMobile ? 8 : 16}
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel className='p-0 font-normal'>
            <div className='flex items-center gap-2.5 px-2 py-2'>
              <Avatar className='size-10 rounded-lg after:rounded-[inherit]'>
                <AvatarImage src={`${AVATAR_BASE_URL}/avatar-78.png`} alt='Ajay Dev' className='rounded-[inherit]' />
                <AvatarFallback className='rounded-[inherit]'>AD</AvatarFallback>
              </Avatar>
              <div className='grid min-w-0 flex-1 text-sm leading-tight'>
                <span className='flex items-center gap-1.5'>
                  <span className='text-popover-foreground truncate font-medium'>Ajay Dev</span>
                  <Badge className='rounded-full px-1.5 py-0 text-[10px]'>Pro</Badge>
                </span>
                <span className='text-muted-foreground truncate text-xs'>ajay@studio.ss</span>
                <span className='text-muted-foreground mt-0.5 text-[11px]'>Product Lead</span>
              </div>
            </div>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <div className='flex flex-col gap-2 px-2 py-2'>
          <div className='flex items-center justify-between text-xs'>
            <span className='font-medium'>Active projects</span>
            <span className='text-muted-foreground tabular-nums'>
              {PLAN_USAGE.used} / {PLAN_USAGE.total}
            </span>
          </div>
          <div
            role='progressbar'
            aria-label='Active projects used'
            aria-valuemin={0}
            aria-valuemax={PLAN_USAGE.total}
            aria-valuenow={PLAN_USAGE.used}
            className='bg-muted h-1.5 overflow-hidden rounded-full'
          >
            <div
              className='bg-primary h-full rounded-full'
              style={{ width: `${(PLAN_USAGE.used / PLAN_USAGE.total) * 100}%` }}
            />
          </div>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem>
            <IconPlaceholder
              lucide='UserIcon'
              tabler='IconUser'
              hugeicons='User02Icon'
              phosphor='UserIcon'
              remixicon='RiUserLine'
            />
            My profile
          </DropdownMenuItem>
          <DropdownMenuItem>
            <IconPlaceholder
              lucide='SettingsIcon'
              tabler='IconSettings'
              hugeicons='SettingsIcon'
              phosphor='GearIcon'
              remixicon='RiSettings3Line'
            />
            Account settings
          </DropdownMenuItem>
          <DropdownMenuItem>
            <IconPlaceholder
              lucide='CreditCardIcon'
              tabler='IconCreditCard'
              hugeicons='CreditCardIcon'
              phosphor='CreditCardIcon'
              remixicon='RiBankCardLine'
            />
            Billing
          </DropdownMenuItem>
          <DropdownMenuItem>
            <IconPlaceholder
              lucide='UsersIcon'
              tabler='IconUsers'
              hugeicons='UserMultiple03Icon'
              phosphor='UsersIcon'
              remixicon='RiGroupLine'
            />
            Manage team
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <IconPlaceholder
            lucide='LogOutIcon'
            tabler='IconLogout'
            hugeicons='LogoutIcon'
            phosphor='SignOutIcon'
            remixicon='RiLogoutBoxLine'
          />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

// Side panels (opened from the right icon rail)

const InsightsPanel = () => {
  return (
    <div className='flex flex-col space-y-5 p-4'>
      <div className='grid grid-cols-2 gap-2'>
        {INSIGHTS.map(item => (
          <div key={item.label} className='flex flex-col gap-1 rounded-lg border p-3'>
            <span className='text-muted-foreground text-xs'>{item.label}</span>
            <span className='text-xl font-semibold tabular-nums'>{item.value}</span>
            <span
              className={cn(
                'text-xs font-medium',
                item.isGood ? 'text-green-600 dark:text-green-400' : 'text-amber-600 dark:text-amber-400'
              )}
            >
              {item.delta} vs last week
            </span>
          </div>
        ))}
      </div>

      <div className='flex flex-col gap-3 rounded-lg border p-3'>
        <div className='flex flex-col gap-1'>
          <span className='text-sm font-medium'>Delivery vs budget</span>
          <span className='text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]'>
            {Object.entries(DELIVERY_TREND_CONFIG).map(([key, item]) => (
              <span key={key} className='flex items-center gap-1'>
                <span className='size-2 rounded-full' style={{ backgroundColor: item.color }} />
                {item.label}
              </span>
            ))}
          </span>
        </div>
        <ChartContainer config={DELIVERY_TREND_CONFIG} className='aspect-auto h-36 w-full'>
          <BarChart accessibilityLayer data={DELIVERY_TREND} barGap={3} margin={{ left: 8, right: 8, top: 4 }}>
            <CartesianGrid vertical={false} strokeDasharray='4' stroke='var(--border)' />
            <XAxis
              dataKey='week'
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
            />
            <YAxis
              width={40}
              domain={[0, 100]}
              ticks={[0, 50, 100]}
              tickFormatter={value => `${value}%`}
              tickLine={false}
              axisLine={false}
              tickMargin={4}
              tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
            />
            <ChartTooltip cursor={{ fill: 'var(--muted)', radius: 4 }} content={<ChartTooltipContent />} />
            <Bar dataKey='onTime' fill='var(--color-onTime)' radius={[4, 4, 0, 0]} maxBarSize={12} />
            <Bar dataKey='budget' fill='var(--color-budget)' radius={[4, 4, 0, 0]} maxBarSize={12} />
          </BarChart>
        </ChartContainer>
      </div>
    </div>
  )
}

const DeadlinesPanel = () => {
  const [done, setDone] = useState<string[]>([])

  return (
    <div className='flex flex-col space-y-2 p-4'>
      <Button variant='outline' size='sm' className='w-full'>
        <IconPlaceholder
          lucide='PlusIcon'
          tabler='IconPlus'
          hugeicons='PlusSignIcon'
          phosphor='PlusIcon'
          remixicon='RiAddLine'
          className='size-4'
        />
        Add task
      </Button>
      <ul className='flex flex-col gap-2'>
        {DEADLINES.map(item => {
          const isDone = done.includes(item.id)

          return (
            <li key={item.id}>
              <label className='hover:bg-accent/50 flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors'>
                <input
                  type='checkbox'
                  checked={isDone}
                  onChange={() =>
                    setDone(current => (isDone ? current.filter(id => id !== item.id) : [...current, item.id]))
                  }
                  className='accent-primary mt-0.5 size-4'
                />
                <span className='grid gap-0.5 text-sm leading-tight'>
                  <span className={cn('font-medium', isDone && 'text-muted-foreground line-through')}>
                    {item.title}
                  </span>
                  <span className='text-muted-foreground text-xs'>Due {item.due}</span>
                </span>
              </label>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

const PANEL_META: Record<RailPanel, { title: string; description: string }> = {
  insights: { title: 'Portfolio insights', description: 'How your projects are trending this week.' },
  deadlines: { title: 'Upcoming deadlines', description: 'Milestones due across your projects.' }
}

const SidePanelBody = ({ panel, onClose }: { panel: RailPanel; onClose: () => void }) => (
  <div className='flex h-full min-h-0 flex-col'>
    <div className='flex items-start justify-between gap-2 border-b p-4'>
      <div className='grid gap-0.5'>
        <h2 className='text-sm font-semibold'>{PANEL_META[panel].title}</h2>
        <p className='text-muted-foreground text-xs'>{PANEL_META[panel].description}</p>
      </div>
      <Button variant='ghost' size='icon-sm' aria-label='Close panel' onClick={onClose}>
        <IconPlaceholder
          lucide='XIcon'
          tabler='IconX'
          hugeicons='Cancel01Icon'
          phosphor='XIcon'
          remixicon='RiCloseLine'
          className='size-4'
        />
      </Button>
    </div>
    <ScrollArea className='min-h-0 flex-1 [&_[data-slot=scroll-area-viewport]>div]:block!'>
      {panel === 'insights' ? <InsightsPanel /> : <DeadlinesPanel />}
    </ScrollArea>
  </div>
)

// Shell

const ApplicationShell32 = () => {
  const [tab, setTab] = useState<TabId>('projects')
  const [activeView, setActiveView] = useState<View>('all')
  const [activeTeam, setActiveTeam] = useState<TeamId | null>(null)
  const [openMember, setOpenMember] = useState<string | null>(null)
  const [mobilePane, setMobilePane] = useState<'overview' | 'details'>('overview')
  const [isNavOpen, setIsNavOpen] = useState(false)
  const [panel, setPanel] = useState<RailPanel | null>('insights')
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const isWideScreen = useIsWideScreen()

  const activeTab = TABS.find(item => item.id === tab) ?? TABS[0]

  const togglePanel = (next: RailPanel) => {
    if (panel === next && (isWideScreen || isDrawerOpen)) {
      setPanel(null)
      setIsDrawerOpen(false)

      return
    }

    setPanel(next)
    setIsDrawerOpen(true)
  }

  const closePanel = () => {
    setPanel(null)
    setIsDrawerOpen(false)
  }

  const sidebarBody = (
    <>
      <SidebarHeader className='gap-2 p-2'>
        <SidebarMenu>
          <SidebarMenuItem>
            <AccountMenu />
          </SidebarMenuItem>
        </SidebarMenu>
        <Button className='w-full group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:p-0'>
          <IconPlaceholder
            lucide='PlusIcon'
            tabler='IconPlus'
            hugeicons='PlusSignIcon'
            phosphor='PlusIcon'
            remixicon='RiAddLine'
            className='size-4'
          />
          <span className='group-data-[collapsible=icon]:hidden'>New project</span>
        </Button>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {VIEWS.map(item => (
                <SidebarMenuItem key={item.id}>
                  <SidebarMenuButton
                    tooltip={item.label}
                    isActive={activeView === item.id && !activeTeam}
                    onClick={() => {
                      setActiveView(item.id)
                      setActiveTeam(null)
                      setIsNavOpen(false)
                    }}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                  <SidebarMenuBadge>{item.count}</SidebarMenuBadge>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Teams</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {TEAMS.map(item => (
                <SidebarMenuItem key={item.id}>
                  <SidebarMenuButton
                    tooltip={item.label}
                    isActive={activeTeam === item.id}
                    onClick={() => {
                      setActiveTeam(item.id)
                      setIsNavOpen(false)
                    }}
                  >
                    <span className='flex size-4 shrink-0 items-center justify-center'>
                      <span className={cn('size-2 rounded-full', item.dot)} />
                    </span>
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                  <SidebarMenuBadge>{item.count}</SidebarMenuBadge>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Teammates</SidebarGroupLabel>
          <SidebarGroupAction title='Invite teammate' className='group-data-[collapsible=icon]:hidden'>
            <IconPlaceholder
              lucide='PlusIcon'
              tabler='IconPlus'
              hugeicons='PlusSignIcon'
              phosphor='PlusIcon'
              remixicon='RiAddLine'
              className='size-4'
            />
            <span className='sr-only'>Invite teammate</span>
          </SidebarGroupAction>
          <SidebarGroupContent>
            <SidebarMenu>
              {TEAMMATES.map(member => (
                <TeammateItem
                  key={member.name}
                  member={member}
                  isOpen={openMember === member.name}
                  onToggle={() => setOpenMember(current => (current === member.name ? null : member.name))}
                />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className='gap-2 p-2'>
        <div className='bg-sidebar-accent/50 flex flex-col gap-2.5 rounded-lg border p-3 group-data-[collapsible=icon]:hidden'>
          <div className='flex items-center justify-between gap-2'>
            <span className='flex items-center gap-1.5 text-xs font-medium'>
              <IconPlaceholder
                lucide='CalendarIcon'
                tabler='IconCalendar'
                hugeicons='Calendar03Icon'
                phosphor='CalendarBlankIcon'
                remixicon='RiCalendarLine'
                className='text-muted-foreground size-3.5'
              />
              {SPRINT.name}
            </span>
            <Badge className='rounded-full text-[10px] font-normal'>{SPRINT.daysLeft} days left</Badge>
          </div>
          <div
            role='progressbar'
            aria-label={`${SPRINT.name} progress`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={SPRINT.progress}
            className='bg-border h-1.5 overflow-hidden rounded-full'
          >
            <div className='bg-primary h-full rounded-full' style={{ width: `${SPRINT.progress}%` }} />
          </div>
          <div className='flex items-center justify-between text-[11px]'>
            <span className='text-muted-foreground'>{SPRINT.progress}% complete</span>
            <button type='button' className='text-primary font-medium hover:underline'>
              View sprint
            </button>
          </div>
        </div>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip='Support' size='sm'>
              <IconPlaceholder
                lucide='LifeBuoyIcon'
                tabler='IconLifebuoy'
                hugeicons='HelpCircleIcon'
                phosphor='LifebuoyIcon'
                remixicon='RiLifebuoyLine'
                className='size-4 shrink-0'
              />
              <span>Support</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip='Feedback' size='sm'>
              <IconPlaceholder
                lucide='MessageSquareIcon'
                tabler='IconMessage'
                hugeicons='MessageIcon'
                phosphor='ChatCircleIcon'
                remixicon='RiMessage2Line'
                className='size-4 shrink-0'
              />
              <span>Feedback</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </>
  )

  const railButtons: { id: RailPanel; label: string; icon: ReactNode }[] = [
    {
      id: 'insights',
      label: 'Insights',
      icon: (
        <IconPlaceholder
          lucide='BarChart3Icon'
          tabler='IconChartBar'
          hugeicons='ChartColumnIcon'
          phosphor='ChartBarIcon'
          remixicon='RiBarChartLine'
          className='size-4'
        />
      )
    },
    {
      id: 'deadlines',
      label: 'Deadlines',
      icon: (
        <IconPlaceholder
          lucide='CalendarIcon'
          tabler='IconCalendar'
          hugeicons='Calendar03Icon'
          phosphor='CalendarBlankIcon'
          remixicon='RiCalendarLine'
          className='size-4'
        />
      )
    }
  ]

  const railExtraButtons: { label: string; icon: ReactNode }[] = [
    {
      label: 'Reports',
      icon: (
        <IconPlaceholder
          lucide='FileTextIcon'
          tabler='IconFileText'
          hugeicons='File02Icon'
          phosphor='FileTextIcon'
          remixicon='RiFileTextLine'
          className='size-4'
        />
      )
    },
    {
      label: 'Settings',
      icon: (
        <IconPlaceholder
          lucide='SettingsIcon'
          tabler='IconSettings'
          hugeicons='SettingsIcon'
          phosphor='GearIcon'
          remixicon='RiSettings3Line'
          className='size-4'
        />
      )
    }
  ]

  return (
    <TooltipProvider>
      <div className='bg-sidebar h-dvh w-full overflow-hidden'>
        <SidebarProvider className='h-full min-h-0 max-lg:**:data-[slot=sidebar-gap]:hidden'>
          <Sidebar
            collapsible='icon'
            variant='floating'
            className='**:data-[slot=sidebar-inner]:bg-background **:data-[slot=sidebar-inner]:rounded-lg **:data-[slot=sidebar-inner]:border **:data-[slot=sidebar-inner]:shadow-sm max-lg:hidden!'
          >
            {sidebarBody}
            <SidebarEdgeToggle />
          </Sidebar>

          <Sheet open={isNavOpen} onOpenChange={setIsNavOpen}>
            <SheetContent side='left' showCloseButton={false} className='bg-background w-72 gap-0 p-0 lg:hidden'>
              <SheetTitle className='sr-only'>Workspace</SheetTitle>
              <SheetDescription className='sr-only'>Browse projects, teams and teammates.</SheetDescription>
              <div className='flex h-full min-h-0 flex-col'>{sidebarBody}</div>
            </SheetContent>
          </Sheet>

          <SidebarInset className='h-full min-h-0 min-w-0 flex-row gap-2 bg-transparent p-2 max-md:flex-col lg:pl-2'>
            <div className='bg-background flex items-center gap-2 rounded-lg border p-2 shadow-sm md:hidden'>
              <Button
                variant='ghost'
                size='icon-sm'
                aria-label='Open workspace menu'
                onClick={() => setIsNavOpen(true)}
              >
                <IconPlaceholder
                  lucide='MenuIcon'
                  tabler='IconMenu2'
                  hugeicons='Menu01Icon'
                  phosphor='ListIcon'
                  remixicon='RiMenuLine'
                  className='size-4'
                />
              </Button>
              <Tabs
                value={mobilePane}
                onValueChange={value => setMobilePane(value as 'overview' | 'details')}
                className='flex-1'
              >
                <TabsList className='w-full'>
                  <TabsTrigger value='overview' className='font-normal'>
                    Overview
                  </TabsTrigger>
                  <TabsTrigger value='details' className='font-normal'>
                    Details
                  </TabsTrigger>
                </TabsList>
              </Tabs>
              <Button
                variant='ghost'
                size='icon-sm'
                aria-label='Open side panel'
                onClick={() => {
                  setPanel(current => current ?? 'insights')
                  setIsDrawerOpen(true)
                }}
              >
                <IconPlaceholder
                  lucide='PanelLeftIcon'
                  tabler='IconLayoutSidebar'
                  hugeicons='PanelLeftIcon'
                  phosphor='SidebarSimpleIcon'
                  remixicon='RiSideBarLine'
                  className='size-4 -scale-x-100'
                />
              </Button>
            </div>

            <section
              aria-label='Workspace overview'
              className={cn(
                'bg-background flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-lg border shadow-sm md:w-80 md:flex-none lg:w-96 xl:w-[26rem]',
                mobilePane === 'details' && 'max-md:hidden'
              )}
            >
              <div className='flex items-center gap-2 p-3 pb-2'>
                <Button
                  variant='ghost'
                  size='icon-sm'
                  className='max-md:hidden lg:hidden'
                  aria-label='Open workspace menu'
                  onClick={() => setIsNavOpen(true)}
                >
                  <IconPlaceholder
                    lucide='MenuIcon'
                    tabler='IconMenu2'
                    hugeicons='Menu01Icon'
                    phosphor='ListIcon'
                    remixicon='RiMenuLine'
                    className='size-4'
                  />
                </Button>
                <h1 className='text-lg font-semibold'>Overview</h1>
              </div>

              <Tabs value={tab} onValueChange={value => setTab(value as TabId)} className='px-3 pb-3'>
                <TabsList className='w-full'>
                  {TABS.map(item => (
                    <TabsTrigger key={item.id} value={item.id} className='gap-1.5 font-normal'>
                      {item.icon}
                      {item.label}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>

              <Separator />

              <EmptyState icon={activeTab.emptyIcon} title={activeTab.title} description={activeTab.description} />
            </section>

            <section
              aria-label='Details'
              className={cn(
                'bg-background flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-lg border shadow-sm',
                mobilePane === 'overview' && 'max-md:hidden'
              )}
            >
              <EmptyState
                icon={
                  <IconPlaceholder
                    lucide='FolderIcon'
                    tabler='IconFolder'
                    hugeicons='Folder01Icon'
                    phosphor='FolderIcon'
                    remixicon='RiFolderLine'
                    className='size-6'
                  />
                }
                title="It's empty here"
                description='Choose an item to view its details.'
              >
                <Button size='sm'>
                  <IconPlaceholder
                    lucide='PlusIcon'
                    tabler='IconPlus'
                    hugeicons='PlusSignIcon'
                    phosphor='PlusIcon'
                    remixicon='RiAddLine'
                    className='size-4'
                  />
                  New project
                </Button>
                <Button variant='outline' size='sm'>
                  <IconPlaceholder
                    lucide='SparklesIcon'
                    tabler='IconSparkles'
                    hugeicons='SparklesIcon'
                    phosphor='SparkleIcon'
                    remixicon='RiSparkling2Line'
                    className='size-4'
                  />
                  Ask AI
                </Button>
              </EmptyState>
            </section>

            {panel && (
              <aside className='bg-background hidden w-80 shrink-0 flex-col overflow-hidden rounded-lg border shadow-sm xl:flex'>
                <SidePanelBody panel={panel} onClose={closePanel} />
              </aside>
            )}

            <nav aria-label='Tools' className='hidden w-11 shrink-0 flex-col items-center gap-1 pt-1 md:flex'>
              {railButtons.map(item => (
                <Tooltip key={item.id}>
                  <TooltipTrigger
                    render={
                      <Button
                        variant={panel === item.id ? 'secondary' : 'ghost'}
                        size='icon'
                        aria-label={item.label}
                        aria-pressed={panel === item.id}
                        onClick={() => togglePanel(item.id)}
                      >
                        {item.icon}
                      </Button>
                    }
                  />
                  <TooltipContent side='left'>{item.label}</TooltipContent>
                </Tooltip>
              ))}
              <Separator className='my-1 w-5' />
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button variant='ghost' size='icon' aria-label='Reports'>
                      <IconPlaceholder
                        lucide='FileTextIcon'
                        tabler='IconFileText'
                        hugeicons='File02Icon'
                        phosphor='FileTextIcon'
                        remixicon='RiFileTextLine'
                        className='size-4'
                      />
                    </Button>
                  }
                />
                <TooltipContent side='left'>Reports</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button variant='ghost' size='icon' aria-label='Settings'>
                      <IconPlaceholder
                        lucide='SettingsIcon'
                        tabler='IconSettings'
                        hugeicons='SettingsIcon'
                        phosphor='GearIcon'
                        remixicon='RiSettings3Line'
                        className='size-4'
                      />
                    </Button>
                  }
                />
                <TooltipContent side='left'>Settings</TooltipContent>
              </Tooltip>
            </nav>
          </SidebarInset>

          <Sheet open={!isWideScreen && isDrawerOpen && panel !== null} onOpenChange={open => !open && closePanel()}>
            <SheetContent side='right' showCloseButton={false} className='w-[22rem] max-w-[90vw] gap-0 p-0'>
              <SheetTitle className='sr-only'>{panel ? PANEL_META[panel].title : 'Panel'}</SheetTitle>
              <SheetDescription className='sr-only'>{panel ? PANEL_META[panel].description : ''}</SheetDescription>
              <div className='flex h-full min-h-0'>
                <div className='min-w-0 flex-1'>{panel && <SidePanelBody panel={panel} onClose={closePanel} />}</div>
                <Separator orientation='vertical' />
                <nav aria-label='Tools' className='flex w-12 shrink-0 flex-col items-center gap-1 pt-3'>
                  {railButtons.map(item => (
                    <Button
                      key={item.id}
                      variant={panel === item.id ? 'secondary' : 'ghost'}
                      size='icon'
                      aria-label={item.label}
                      aria-pressed={panel === item.id}
                      onClick={() => setPanel(item.id)}
                    >
                      {item.icon}
                    </Button>
                  ))}
                  <Separator className='my-1 w-5' />
                  {railExtraButtons.map(item => (
                    <Button key={item.label} variant='ghost' size='icon' aria-label={item.label}>
                      {item.icon}
                    </Button>
                  ))}
                </nav>
              </div>
            </SheetContent>
          </Sheet>
        </SidebarProvider>
      </div>
    </TooltipProvider>
  )
}

export default ApplicationShell32
