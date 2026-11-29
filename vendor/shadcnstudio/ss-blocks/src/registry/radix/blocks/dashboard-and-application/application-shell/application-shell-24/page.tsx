'use client'

// React Imports
import { useState } from 'react'
import type { ReactElement, ReactNode } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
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
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Kbd } from '@/components/ui/kbd'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/motion-toggle-group'
import { Progress } from '@/components/ui/progress'
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable'
import { Separator } from '@/components/ui/separator'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger
} from '@/components/ui/sidebar'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { useIsMobile } from '@/hooks/use-custom-mobile'
import { cn } from '@/lib/utils'

import LogoSvg from '@/assets/svg/logo'

/* -------------------------------------------------------------------------------------------------
 * Navigation sidebar data
 * -----------------------------------------------------------------------------------------------*/

type NavItem = { id: string; label: string; icon: ReactElement; count?: number }

const WORKSPACE_NAV: NavItem[] = [
  {
    id: 'overview',
    label: 'Overview',
    icon: (
      <IconPlaceholder
        lucide='LayoutDashboardIcon'
        tabler='IconLayoutDashboard'
        hugeicons='DashboardSquare02Icon'
        phosphor='SquaresFourIcon'
        remixicon='RiDashboardLine'
      />
    )
  },
  {
    id: 'escalations',
    label: 'Escalations',
    icon: (
      <IconPlaceholder
        lucide='Share2Icon'
        tabler='IconShare'
        hugeicons='Share08Icon'
        phosphor='ShareNetworkIcon'
        remixicon='RiShare2Line'
      />
    )
  },
  {
    id: 'tasks',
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
    id: 'inbox',
    label: 'Inbox',
    count: 9,
    icon: (
      <IconPlaceholder
        lucide='MailIcon'
        tabler='IconMail'
        hugeicons='MailIcon'
        phosphor='EnvelopeIcon'
        remixicon='RiMailLine'
      />
    )
  },
  {
    id: 'clients',
    label: 'Clients',
    icon: (
      <IconPlaceholder
        lucide='Building2Icon'
        tabler='IconBuilding'
        hugeicons='Building02Icon'
        phosphor='BuildingOfficeIcon'
        remixicon='RiBuilding2Line'
      />
    )
  },
  {
    id: 'reports',
    label: 'Reports',
    icon: (
      <IconPlaceholder
        lucide='BarChart3Icon'
        tabler='IconChartBar'
        hugeicons='ChartColumnIcon'
        phosphor='ChartBarIcon'
        remixicon='RiBarChart2Line'
      />
    )
  }
]

type Recipient = { name: string; avatarSrc: string }

const RECIPIENTS: Recipient[] = [
  { name: 'Maya Chen', avatarSrc: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-76.png' },
  { name: 'Lucas Ferreira', avatarSrc: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-74.png' },
  { name: 'Priya Nair', avatarSrc: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-81.png' },
  { name: 'Daniel Osei', avatarSrc: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-75.png' },
  { name: 'Grace Kim', avatarSrc: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-80.png' },
  { name: 'Victor Alvarez', avatarSrc: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-77.png' }
]

type Workspace = { id: string; name: string; image: string }

const WORKSPACES: Workspace[] = [
  {
    id: 'shadcn-studio',
    name: 'shadcn/studio',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/dropdown/icon-16.png'
  },
  {
    id: 'flyonui',
    name: 'FlyonUI',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/dropdown/icon-15.png'
  },
  {
    id: 'themeselection',
    name: 'ThemeSelection',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/dropdown/icon-17.png'
  },
  {
    id: 'pixinvent',
    name: 'Pixinvent',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/dropdown/icon-18.png'
  }
]

type Organization = { id: string; name: string; email: string; image: string }

const ORGANIZATIONS: Organization[] = [
  {
    id: 'claude',
    name: 'Claude',
    email: 'claude@studio.io',
    image: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/claude-icon.png'
  },
  {
    id: 'vercel',
    name: 'Vercel',
    email: 'vercel@studio.io',
    image: 'https://github.com/vercel.png'
  },
  {
    id: 'cline',
    name: 'Cline',
    email: 'cline@studio.io',
    image: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/cline-icon.png'
  }
]

const OrgMark = ({ org, className }: { org: Organization; className?: string }) => (
  <Avatar className={cn('rounded-lg after:border-0', className)}>
    <AvatarImage src={org.image} alt={org.name} className='object-contain' />
    <AvatarFallback className='rounded-lg text-xs font-semibold'>{org.name.charAt(0)}</AvatarFallback>
  </Avatar>
)

/* -------------------------------------------------------------------------------------------------
 * Skeleton building blocks — one distinct, realistic skeleton composition per tab.
 * -----------------------------------------------------------------------------------------------*/

const SkeletonOverviewGrid = () => (
  <div className='grid grid-cols-2 gap-3 sm:grid-cols-3'>
    {Array.from({ length: 6 }).map((_, index) => (
      <div key={index} className='rounded-md border p-3'>
        <Skeleton className='mb-3 h-16 w-full' />
        <Skeleton className='mb-1.5 h-3 w-4/5' />
        <Skeleton className='h-3 w-2/5' />
      </div>
    ))}
  </div>
)

const SkeletonCallsGrid = () => (
  <div className='grid grid-cols-2 gap-3 sm:grid-cols-3'>
    {Array.from({ length: 6 }).map((_, index) => (
      <div key={index} className='flex flex-col items-center gap-2 rounded-md border p-4'>
        <Skeleton className='size-12 shrink-0' />
        <Skeleton className='h-3 w-3/4' />
        <Skeleton className='h-2.5 w-1/2' />
      </div>
    ))}
  </div>
)

const SkeletonFilesList = () => (
  <div className='flex flex-col gap-1.5'>
    {Array.from({ length: 6 }).map((_, index) => (
      <div key={index} className='flex items-center gap-3 p-2'>
        <Skeleton className='size-8 shrink-0' />
        <Skeleton className='h-3 flex-1' />
        <Skeleton className='h-2.5 w-10 shrink-0' />
      </div>
    ))}
  </div>
)

const SkeletonDetailRows = () => (
  <div className='flex flex-col gap-5'>
    {Array.from({ length: 3 }).map((_, groupIndex) => (
      <div key={groupIndex} className='flex flex-col gap-2.5'>
        <Skeleton className='h-2.5 w-20' />
        {Array.from({ length: 3 }).map((__, rowIndex) => (
          <div key={rowIndex} className='flex items-center justify-between gap-3'>
            <Skeleton className='h-3 w-1/3' />
            <Skeleton className='h-3 w-2/5' />
          </div>
        ))}
      </div>
    ))}
  </div>
)

const SkeletonComments = () => (
  <div className='flex flex-col'>
    {Array.from({ length: 12 }).map((_, index) => (
      <div key={index} className='flex gap-3 border-b py-3.5 last:border-b-0'>
        <Skeleton className='size-8 shrink-0' />
        <div className='min-w-0 flex-1'>
          <Skeleton className='mb-1.5 h-3 w-1/3' />
          <Skeleton className='mb-1 h-2.5 w-full' />
          <Skeleton className='h-2.5 w-4/5' />
        </div>
      </div>
    ))}
  </div>
)

const SkeletonSettingsForm = () => (
  <div className='flex flex-col gap-4'>
    {Array.from({ length: 4 }).map((_, index) => (
      <div key={index} className='flex flex-col gap-1.5'>
        <Skeleton className='h-2.5 w-24' />
        <Skeleton className='h-9 w-full' />
      </div>
    ))}
    <div className='flex items-center justify-between rounded-md border p-3'>
      <Skeleton className='h-3 w-2/5' />
      <Skeleton className='h-5 w-9' />
    </div>
  </div>
)

const SkeletonWebhooksTable = () => (
  <div className='overflow-hidden rounded-md border'>
    <div className='bg-muted/50 flex items-center gap-3 border-b p-2.5'>
      {[35, 20, 20, 15].map((width, index) => (
        <Skeleton key={index} className='h-2.5' style={{ width: `${width}%` }} />
      ))}
    </div>
    {Array.from({ length: 5 }).map((_, index) => (
      <div key={index} className='flex items-center gap-3 border-b p-2.5 last:border-b-0'>
        <Skeleton className='h-3 w-[35%]' />
        <Skeleton className='h-5 w-16' />
        <Skeleton className='h-3 w-[15%]' />
        <Skeleton className='h-3 w-[15%]' />
      </div>
    ))}
  </div>
)

const SkeletonEventsColumns = () => (
  <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
    {Array.from({ length: 2 }).map((_, columnIndex) => (
      <div key={columnIndex} className='flex flex-col gap-2'>
        <Skeleton className='mb-1 h-2.5 w-16' />
        {Array.from({ length: 4 }).map((__, rowIndex) => (
          <div key={rowIndex} className='flex items-center gap-2 rounded-md border p-2'>
            <Skeleton className='size-5 shrink-0' />
            <Skeleton className='h-2.5 flex-1' />
          </div>
        ))}
      </div>
    ))}
  </div>
)

/* -------------------------------------------------------------------------------------------------
 * Resizable panel section — a titled or tab-only panel that owns its own Tabs
 * -----------------------------------------------------------------------------------------------*/

type PanelTabDef = { value: string; label: string; badge?: number; content: ReactNode }

interface PanelSectionProps {
  title?: string
  tabs: PanelTabDef[]
}

const PanelSection = ({ title, tabs }: PanelSectionProps) => {
  const [active, setActive] = useState(tabs[0]?.value)

  const moreButton = (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant='ghost' size='icon-sm' aria-label='Panel options'>
          <IconPlaceholder
            lucide='EllipsisIcon'
            tabler='IconDots'
            hugeicons='MoreHorizontalIcon'
            phosphor='DotsThreeIcon'
            remixicon='RiMoreLine'
          />
        </Button>
      </TooltipTrigger>
      <TooltipContent>More options</TooltipContent>
    </Tooltip>
  )

  return (
    <div className='bg-card flex h-full min-w-0 flex-col overflow-hidden'>
      <Tabs value={active} onValueChange={setActive} className='min-h-0 flex-1'>
        <div className='flex h-11 shrink-0 items-center justify-end gap-2 border-b px-3'>
          {title && <h2 className='mr-auto truncate text-sm font-semibold'>{title}</h2>}
          {moreButton}
        </div>
        <div className='shrink-0 border-b p-2'>
          <TabsList>
            {tabs.map(tab => (
              <TabsTrigger key={tab.value} value={tab.value} className='gap-1.5'>
                {tab.label}
                {tab.badge !== undefined && (
                  <Badge variant='outline' className='h-4 min-w-4 rounded-full px-1 text-[10px]'>
                    {tab.badge}
                  </Badge>
                )}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        {tabs.map(tab => (
          <TabsContent key={tab.value} value={tab.value} className='min-h-0 overflow-y-auto p-3.5'>
            {tab.content}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Tasks rail — a task/to-do panel matching the shell's Tasks workspace nav item: grouped
 * checklists with priority, due date, and assignees, plus a lightweight progress summary.
 * -----------------------------------------------------------------------------------------------*/

type TaskPriority = 'high' | 'medium' | 'low'

const TASK_PRIORITY_CLASSES: Record<TaskPriority, string> = {
  high: 'bg-rose-600 dark:bg-rose-400',
  medium: 'bg-orange-600 dark:bg-orange-400',
  low: 'bg-sky-600 dark:bg-sky-400'
}

type TaskItem = {
  id: string
  title: string
  project: string
  due: string
  priority: TaskPriority
  assignees: string[]
  defaultChecked: boolean
}

type TaskGroup = { label: string; tasks: TaskItem[] }

const TASK_GROUPS: TaskGroup[] = [
  {
    label: 'Today',
    tasks: [
      {
        id: 'follow-up-acme',
        title: 'Follow up with Acme Corp escalation',
        project: 'Escalations',
        due: 'Due 2:00 PM',
        priority: 'high',
        assignees: ['avatar-76.png'],
        defaultChecked: false
      },
      {
        id: 'qbr-slides',
        title: 'Prepare QBR slides for Nimbus',
        project: 'Clients',
        due: 'Due 4:30 PM',
        priority: 'medium',
        assignees: ['avatar-74.png', 'avatar-78.png'],
        defaultChecked: false
      },
      {
        id: 'inbox-backlog',
        title: 'Clear support inbox backlog',
        project: 'Inbox',
        due: 'Due 5:00 PM',
        priority: 'low',
        assignees: ['avatar-75.png'],
        defaultChecked: true
      }
    ]
  },
  {
    label: 'This week',
    tasks: [
      {
        id: 'renewal-review',
        title: 'Review renewal terms for Pixinvent',
        project: 'Clients',
        due: 'Due Thu',
        priority: 'medium',
        assignees: ['avatar-80.png'],
        defaultChecked: false
      },
      {
        id: 'usage-report',
        title: 'Export monthly usage report',
        project: 'Reports',
        due: 'Due Fri',
        priority: 'low',
        assignees: [],
        defaultChecked: false
      }
    ]
  }
]

const TasksRail = () => {
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(TASK_GROUPS.map(group => [group.label, true]))
  )

  const [checkedTasks, setCheckedTasks] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(TASK_GROUPS.flatMap(group => group.tasks.map(task => [task.id, task.defaultChecked])))
  )

  const totalTasks = TASK_GROUPS.reduce((sum, group) => sum + group.tasks.length, 0)
  const completedTasks = Object.values(checkedTasks).filter(Boolean).length
  const progressPercent = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100)

  return (
    <div className='flex h-full flex-col'>
      <div className='flex h-14 shrink-0 items-center justify-between border-b px-4'>
        <h2 className='text-base font-semibold'>Tasks</h2>
        <Button variant='ghost' size='icon' aria-label='Add task'>
          <IconPlaceholder
            lucide='PlusIcon'
            tabler='IconPlus'
            hugeicons='PlusSignIcon'
            phosphor='PlusIcon'
            remixicon='RiAddLine'
          />
        </Button>
      </div>

      <div className='shrink-0 border-b p-4'>
        <div className='flex items-center justify-between gap-2'>
          <span className='text-sm font-medium'>Today&apos;s progress</span>
          <span className='text-muted-foreground text-xs'>
            {completedTasks} of {totalTasks} done
          </span>
        </div>
        <Progress value={progressPercent} className='mt-2 h-1.5' />
      </div>

      <div className='min-h-0 flex-1 overflow-y-auto'>
        <div className='flex flex-col gap-1 p-2'>
          {TASK_GROUPS.map(group => (
            <Collapsible
              key={group.label}
              open={openGroups[group.label]}
              onOpenChange={open => setOpenGroups(current => ({ ...current, [group.label]: open }))}
            >
              <CollapsibleTrigger asChild>
                <button
                  type='button'
                  className='hover:bg-accent flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium'
                >
                  <IconPlaceholder
                    lucide='ChevronRightIcon'
                    tabler='IconChevronRight'
                    hugeicons='ArrowRight01Icon'
                    phosphor='CaretRightIcon'
                    remixicon='RiArrowRightSLine'
                    className={cn(
                      'text-muted-foreground size-4 shrink-0 transition-transform',
                      openGroups[group.label] && 'rotate-90'
                    )}
                  />
                  <span className='flex-1 truncate text-left'>{group.label}</span>
                  <Badge variant='secondary' className='rounded-full px-1.5 text-xs'>
                    {group.tasks.length}
                  </Badge>
                </button>
              </CollapsibleTrigger>
              <CollapsibleContent className='flex flex-col gap-2 py-1 pb-2'>
                {group.tasks.map(task => {
                  const checked = checkedTasks[task.id]

                  return (
                    <div key={task.id} className='bg-background flex items-start gap-3 rounded-lg border p-3'>
                      <Checkbox
                        checked={checked}
                        onCheckedChange={value =>
                          setCheckedTasks(current => ({ ...current, [task.id]: value === true }))
                        }
                        className='mt-0.5'
                      />
                      <div className='min-w-0 flex-1'>
                        <p
                          className={cn(
                            'truncate text-sm font-medium',
                            checked && 'text-muted-foreground line-through'
                          )}
                        >
                          {task.title}
                        </p>
                        <div className='mt-1 flex items-center gap-1.5'>
                          <span
                            className={cn('size-1.5 shrink-0 rounded-full', TASK_PRIORITY_CLASSES[task.priority])}
                            aria-hidden='true'
                          />
                          <p className='text-muted-foreground truncate text-xs'>
                            {task.project} · {task.due}
                          </p>
                        </div>
                      </div>
                      {task.assignees.length > 0 && (
                        <div className='mt-0.5 flex shrink-0 -space-x-2'>
                          {task.assignees.map(avatar => (
                            <Avatar key={avatar} size='sm' className='ring-background ring-2'>
                              <AvatarImage src={`https://cdn.shadcnstudio.com/ss-assets/avatar/${avatar}`} />
                              <AvatarFallback>U</AvatarFallback>
                            </Avatar>
                          ))}
                        </div>
                      )}
                    </div>
                  )
                })}
              </CollapsibleContent>
            </Collapsible>
          ))}
        </div>
      </div>

      <div className='flex flex-col gap-2 border-t p-4'>
        <Button className='w-full'>
          <IconPlaceholder
            lucide='PlusIcon'
            tabler='IconPlus'
            hugeicons='PlusSignIcon'
            phosphor='PlusIcon'
            remixicon='RiAddLine'
            className='size-4'
          />
          <span>New Task</span>
        </Button>
        <Button variant='outline' className='w-full'>
          <IconPlaceholder
            lucide='ListChecksIcon'
            tabler='IconListCheck'
            hugeicons='ListChecks'
            phosphor='ListChecksIcon'
            remixicon='RiListCheck'
            className='size-4'
          />
          <span>View All Tasks</span>
        </Button>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Application shell
 * -----------------------------------------------------------------------------------------------*/

const ApplicationShell = () => {
  const [activeNavId, setActiveNavId] = useState('today')
  const [activeWorkspaceId, setActiveWorkspaceId] = useState('shadcn-studio')
  const [activeOrgId, setActiveOrgId] = useState('vercel')
  const [themeMode, setThemeMode] = useState<'light' | 'dark' | 'system'>('light')
  const [isTasksOpen, setIsTasksOpen] = useState(true)
  const [isDetailsVisible, setIsDetailsVisible] = useState(true)
  const [isWorkbenchVisible, setIsWorkbenchVisible] = useState(true)

  const isStackedLayout = useIsMobile(900)
  const isTasksMobile = useIsMobile(1280)

  const activeNav = WORKSPACE_NAV.find(item => item.id === activeNavId) ?? WORKSPACE_NAV[0]
  const activeWorkspace = WORKSPACES.find(workspace => workspace.id === activeWorkspaceId) ?? WORKSPACES[0]
  const activeOrg = ORGANIZATIONS.find(org => org.id === activeOrgId) ?? ORGANIZATIONS[0]

  const overviewTabs: PanelTabDef[] = [
    { value: 'overview', label: 'Overview', content: <SkeletonOverviewGrid /> },
    { value: 'calls', label: 'Calls', badge: 3, content: <SkeletonCallsGrid /> },
    { value: 'files', label: 'Files', content: <SkeletonFilesList /> }
  ]

  const detailsTabs: PanelTabDef[] = [
    { value: 'comments', label: 'Comments', badge: 12, content: <SkeletonComments /> },
    { value: 'details', label: 'Details', content: <SkeletonDetailRows /> }
  ]

  const workbenchTabs: PanelTabDef[] = [
    { value: 'settings', label: 'Settings', content: <SkeletonSettingsForm /> },
    { value: 'webhooks', label: 'Webhooks', content: <SkeletonWebhooksTable /> },
    { value: 'events', label: 'Events', badge: 8, content: <SkeletonEventsColumns /> }
  ]

  const showAllPanels = () => {
    setIsDetailsVisible(true)
    setIsWorkbenchVisible(true)
    setIsTasksOpen(true)
  }

  const renderWorkspace = () => (
    <ResizablePanelGroup
      key={`outer-${isDetailsVisible}`}
      orientation={isStackedLayout ? 'vertical' : 'horizontal'}
      className='min-h-0 flex-1 overflow-hidden rounded-xl border shadow-sm'
    >
      {isDetailsVisible && (
        <>
          <ResizablePanel defaultSize={isStackedLayout ? '40%' : '50%'} minSize='25%'>
            <PanelSection title='Details' tabs={detailsTabs} />
          </ResizablePanel>
          <ResizableHandle withHandle />
        </>
      )}
      <ResizablePanel defaultSize={isDetailsVisible ? '50%' : '100%'} minSize='25%'>
        <ResizablePanelGroup key={`inner-${isWorkbenchVisible}`} orientation='vertical'>
          <ResizablePanel defaultSize={isWorkbenchVisible ? '38%' : '100%'} minSize='20%'>
            <PanelSection title='Overview' tabs={overviewTabs} />
          </ResizablePanel>
          {isWorkbenchVisible && (
            <>
              <ResizableHandle withHandle />
              <ResizablePanel defaultSize='62%' minSize='20%' maxSize='75%'>
                <PanelSection title='Workbench' tabs={workbenchTabs} />
              </ResizablePanel>
            </>
          )}
        </ResizablePanelGroup>
      </ResizablePanel>
    </ResizablePanelGroup>
  )

  return (
    <div className='flex h-dvh w-full overflow-hidden'>
      <SidebarProvider>
        <Sidebar collapsible='icon'>
          <SidebarHeader className='gap-3 border-b px-2 py-3'>
            <div className='flex items-center gap-2 group-data-[collapsible=icon]:w-full group-data-[collapsible=icon]:justify-center'>
              <LogoSvg className='size-7 shrink-0' />
              <span className='text-base font-semibold group-data-[collapsible=icon]:hidden'>Studio</span>
            </div>
            <InputGroup className='input-sm group-data-[collapsible=icon]:hidden'>
              <InputGroupAddon>
                <IconPlaceholder
                  lucide='SearchIcon'
                  tabler='IconSearch'
                  hugeicons='SearchIcon'
                  phosphor='MagnifyingGlassIcon'
                  remixicon='RiSearchLine'
                />
              </InputGroupAddon>
              <InputGroupInput placeholder='Search...' />
              <InputGroupAddon align='inline-end'>
                <Kbd>⌘K</Kbd>
              </InputGroupAddon>
            </InputGroup>
          </SidebarHeader>

          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Workspace</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {WORKSPACE_NAV.map(item => (
                    <SidebarMenuItem key={item.id}>
                      <SidebarMenuButton
                        isActive={activeNavId === item.id}
                        tooltip={item.label}
                        onClick={() => setActiveNavId(item.id)}
                      >
                        {item.icon}
                        <span>{item.label}</span>
                      </SidebarMenuButton>
                      {item.count !== undefined && (
                        <SidebarMenuBadge className='bg-background border group-data-[collapsible=icon]:hidden'>
                          {item.count}
                        </SidebarMenuBadge>
                      )}
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <SidebarGroup>
              <SidebarGroupLabel>Recipients</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {RECIPIENTS.map(recipient => (
                    <SidebarMenuItem key={recipient.name}>
                      <SidebarMenuButton tooltip={recipient.name} className='h-9'>
                        <Avatar className='size-5'>
                          <AvatarImage src={recipient.avatarSrc} alt={recipient.name} />
                          <AvatarFallback>
                            {recipient.name
                              .split(' ')
                              .map(n => n[0])
                              .join('')}
                          </AvatarFallback>
                        </Avatar>
                        <span>{recipient.name}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>

          <SidebarFooter className='gap-3 border-t p-3'>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton
                  size='lg'
                  className='data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground'
                >
                  <OrgMark org={activeOrg} className='size-8' />
                  <div className='grid flex-1 text-left text-sm leading-tight'>
                    <span className='truncate font-medium'>{activeOrg.name}</span>
                    <span className='text-muted-foreground truncate text-xs'>{activeOrg.email}</span>
                  </div>
                  <IconPlaceholder
                    lucide='ChevronsUpDownIcon'
                    tabler='IconSelector'
                    hugeicons='UnfoldMoreIcon'
                    phosphor='CaretUpDownIcon'
                    remixicon='RiExpandUpDownLine'
                    className='ml-auto size-4'
                  />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent side='top' align='start' className='w-64'>
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Organizations</DropdownMenuLabel>
                  <DropdownMenuRadioGroup value={activeOrgId} onValueChange={setActiveOrgId}>
                    {ORGANIZATIONS.map(org => (
                      <DropdownMenuRadioItem key={org.id} value={org.id}>
                        <OrgMark org={org} className='size-4 rounded-full text-[9px]' />
                        {org.name}
                      </DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                  <DropdownMenuItem>
                    <IconPlaceholder
                      lucide='PlusIcon'
                      tabler='IconPlus'
                      hugeicons='PlusSignIcon'
                      phosphor='PlusIcon'
                      remixicon='RiAddLine'
                      className='size-4'
                    />
                    New Organization
                  </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem>
                    <IconPlaceholder
                      lucide='UserIcon'
                      tabler='IconUser'
                      hugeicons='User02Icon'
                      phosphor='UserIcon'
                      remixicon='RiUserLine'
                      className='size-4'
                    />
                    Profile
                    <DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut>
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <IconPlaceholder
                      lucide='CreditCardIcon'
                      tabler='IconCreditCard'
                      hugeicons='CreditCardIcon'
                      phosphor='CreditCardIcon'
                      remixicon='RiBankCardLine'
                      className='size-4'
                    />
                    Billing
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <IconPlaceholder
                      lucide='SettingsIcon'
                      tabler='IconSettings'
                      hugeicons='SettingsIcon'
                      phosphor='GearIcon'
                      remixicon='RiSettings3Line'
                      className='size-4'
                    />
                    Preferences
                  </DropdownMenuItem>
                </DropdownMenuGroup>
                <div className='flex items-center justify-between gap-2 px-2 py-1.5 select-none'>
                  <span className='text-sm'>Theme</span>
                  <ToggleGroup
                    type='single'
                    defaultValue={themeMode}
                    className='bg-primary/10 overflow-hidden rounded-full p-0.5'
                  >
                    <ToggleGroupItem
                      value='light'
                      aria-label='Toggle light'
                      className='h-6 min-w-6 px-1!'
                      buttonProps={{
                        className:
                          'aria-[checked=true]:[&_[data-slot=active-toggle-group-item]]:bg-background text-foreground [&_[data-slot=active-toggle-group-item]]:!rounded-full'
                      }}
                      onClick={() => setThemeMode('light')}
                    >
                      <IconPlaceholder
                        lucide='SunMediumIcon'
                        tabler='IconSunLow'
                        hugeicons='Sun01Icon'
                        phosphor='SunDimIcon'
                        remixicon='RiSunLine'
                        className='text-primary size-3.5'
                      />
                    </ToggleGroupItem>
                    <ToggleGroupItem
                      value='dark'
                      aria-label='Toggle dark'
                      className='h-6 min-w-6 px-1!'
                      buttonProps={{
                        className:
                          'aria-[checked=true]:[&_[data-slot=active-toggle-group-item]]:bg-background text-foreground [&_[data-slot=active-toggle-group-item]]:!rounded-full'
                      }}
                      onClick={() => setThemeMode('dark')}
                    >
                      <IconPlaceholder
                        lucide='MoonIcon'
                        tabler='IconMoon'
                        hugeicons='Moon02Icon'
                        phosphor='MoonIcon'
                        remixicon='RiMoonLine'
                        className='text-primary size-3.5'
                      />
                    </ToggleGroupItem>
                    <ToggleGroupItem
                      value='system'
                      aria-label='Toggle system'
                      className='h-6 min-w-6 px-1!'
                      buttonProps={{
                        className:
                          'aria-[checked=true]:[&_[data-slot=active-toggle-group-item]]:bg-background text-foreground [&_[data-slot=active-toggle-group-item]]:!rounded-full'
                      }}
                      onClick={() => setThemeMode('system')}
                    >
                      <IconPlaceholder
                        lucide='LaptopMinimalIcon'
                        tabler='IconDeviceLaptop'
                        hugeicons='LaptopIcon'
                        phosphor='LaptopIcon'
                        remixicon='RiMacbookLine'
                        className='text-primary size-3.5'
                      />
                    </ToggleGroupItem>
                  </ToggleGroup>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem variant='destructive'>
                    <IconPlaceholder
                      lucide='LogOutIcon'
                      tabler='IconLogout'
                      hugeicons='LogoutIcon'
                      phosphor='SignOutIcon'
                      remixicon='RiLogoutBoxLine'
                      className='size-4'
                    />
                    Sign Out
                    <DropdownMenuShortcut>⇧⌘Q</DropdownMenuShortcut>
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarFooter>
        </Sidebar>

        <SidebarInset>
          <header className='flex h-14 shrink-0 items-center justify-between gap-2 border-b px-3 sm:px-4'>
            <div className='flex min-w-0 items-center gap-1'>
              <SidebarTrigger className='[&_svg]:size-4.5!' />
              <Separator orientation='vertical' className='hidden h-4! data-vertical:self-center sm:block' />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant='ghost' className='h-8 gap-1.5 px-2 font-semibold'>
                    <img src={activeWorkspace.image} alt={activeWorkspace.name} className='size-5 shrink-0 rounded' />
                    <span className='max-w-32 truncate'>{activeWorkspace.name}</span>
                    <IconPlaceholder
                      lucide='ChevronDownIcon'
                      tabler='IconChevronDown'
                      hugeicons='ArrowDown01Icon'
                      phosphor='CaretDownIcon'
                      remixicon='RiArrowDownSLine'
                      className='text-muted-foreground size-3.5'
                    />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align='start' className='w-56'>
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuRadioGroup value={activeWorkspaceId} onValueChange={setActiveWorkspaceId}>
                      {WORKSPACES.map(workspace => (
                        <DropdownMenuRadioItem key={workspace.id} value={workspace.id}>
                          <img src={workspace.image} alt={workspace.name} className='size-5 shrink-0 rounded' />
                          {workspace.name}
                        </DropdownMenuRadioItem>
                      ))}
                    </DropdownMenuRadioGroup>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem>
                      <IconPlaceholder
                        lucide='PlusIcon'
                        tabler='IconPlus'
                        hugeicons='PlusSignIcon'
                        phosphor='PlusIcon'
                        remixicon='RiAddLine'
                        className='size-4'
                      />
                      Add New Workspace
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            <div className='flex shrink-0 items-center gap-1.5'>
              <Button variant='ghost' size='sm'>
                <IconPlaceholder
                  lucide='HelpCircleIcon'
                  tabler='IconHelp'
                  hugeicons='HelpCircleIcon'
                  phosphor='QuestionIcon'
                  remixicon='RiQuestionLine'
                  className='size-4'
                />
                <span className='max-sm:hidden'>Help</span>
              </Button>
              <Button size='sm'>
                <IconPlaceholder
                  lucide='SparklesIcon'
                  tabler='IconSparkles'
                  hugeicons='SparklesIcon'
                  phosphor='SparkleIcon'
                  remixicon='RiSparkling2Line'
                  className='size-4'
                />
                <span className='max-sm:hidden'>AI Assistant</span>
              </Button>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant={isTasksOpen ? 'secondary' : 'outline'}
                    size='icon-sm'
                    aria-label='Toggle tasks'
                    onClick={() => setIsTasksOpen(current => !current)}
                  >
                    <IconPlaceholder
                      lucide='ListChecksIcon'
                      tabler='IconListCheck'
                      hugeicons='ListChecks'
                      phosphor='ListChecksIcon'
                      remixicon='RiListCheck'
                    />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{isTasksOpen ? 'Hide tasks' : 'Show tasks'}</TooltipContent>
              </Tooltip>
            </div>
          </header>

          <div className='flex h-[41px] shrink-0 items-center justify-between gap-2 border-b px-3 sm:px-4'>
            <span className='sr-only'>{activeNav.label}</span>
            <div className='text-muted-foreground flex items-center gap-1.5 text-xs max-sm:hidden'>
              <IconPlaceholder
                lucide='CircleCheckIcon'
                tabler='IconCircleCheck'
                hugeicons='CheckmarkCircle02Icon'
                phosphor='CheckCircleIcon'
                remixicon='RiCheckboxCircleLine'
                className='size-3.5 text-emerald-600 dark:text-emerald-400'
              />
              <span>All changes saved · Synced just now</span>
            </div>

            <div className='flex shrink-0 items-center gap-1.5'>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant={isDetailsVisible ? 'secondary' : 'ghost'}
                    size='icon-sm'
                    aria-label='Toggle main content panels'
                    aria-pressed={isDetailsVisible}
                    onClick={() => setIsDetailsVisible(current => !current)}
                  >
                    <IconPlaceholder
                      lucide='Columns2Icon'
                      tabler='IconColumns2'
                      hugeicons='Columns2'
                      phosphor='SquareSplitHorizontalIcon'
                      remixicon='RiLayoutColumnLine'
                    />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{isDetailsVisible ? 'Hide details panel' : 'Show details panel'}</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant={isWorkbenchVisible ? 'secondary' : 'ghost'}
                    size='icon-sm'
                    aria-label='Toggle workbench panel'
                    aria-pressed={isWorkbenchVisible}
                    onClick={() => setIsWorkbenchVisible(current => !current)}
                  >
                    <IconPlaceholder
                      lucide='PanelBottomIcon'
                      tabler='IconLayoutBottombar'
                      hugeicons='LayoutBottomIcon'
                      phosphor='SquareHalfBottomIcon'
                      remixicon='RiLayoutBottomLine'
                    />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{isWorkbenchVisible ? 'Hide workbench panel' : 'Show workbench panel'}</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant='ghost' size='icon-sm' aria-label='Show all panels' onClick={showAllPanels}>
                    <IconPlaceholder
                      lucide='PanelsTopLeftIcon'
                      tabler='IconColumns3'
                      hugeicons='LayoutThreeColumnIcon'
                      phosphor='SquareSplitHorizontalIcon'
                      remixicon='RiLayoutColumnLine'
                    />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Show all panels</TooltipContent>
              </Tooltip>
            </div>
          </div>

          <div className='flex min-h-0 flex-1 flex-col overflow-y-auto'>
            <div className='flex min-h-150 flex-1 flex-col p-3'>{renderWorkspace()}</div>
            <footer className='flex shrink-0 items-center justify-between gap-3 px-4 py-3 max-md:flex-col sm:px-6 md:gap-6'>
              <p className='text-muted-foreground text-sm text-balance max-md:text-center'>
                {`©${new Date().getFullYear()}`}{' '}
                <a href='#' className='text-primary'>
                  shadcn/studio
                </a>
                , Made for better web design
              </p>
              <div className='text-muted-foreground *:hover:text-primary flex flex-wrap items-center gap-3 text-sm whitespace-nowrap min-[450px]:gap-4'>
                <a href='#'>Documentation</a>
                <a href='#'>Shortcuts</a>
                <a href='#'>Feedback</a>
              </div>
            </footer>
          </div>
        </SidebarInset>

        {!isTasksMobile && (
          <aside
            className={cn(
              'bg-background flex shrink-0 flex-col overflow-hidden border-l transition-[width] duration-300 ease-in-out',
              isTasksOpen ? 'w-70 2xl:w-75' : 'w-0'
            )}
          >
            <div className='flex h-full w-70 flex-col 2xl:w-75'>
              <TasksRail />
            </div>
          </aside>
        )}
      </SidebarProvider>

      <Sheet open={isTasksOpen && isTasksMobile} onOpenChange={setIsTasksOpen}>
        <SheetContent side='right' showCloseButton={false} className='flex flex-col gap-0 p-0 sm:max-w-sm'>
          <SheetHeader className='sr-only'>
            <SheetTitle>Tasks</SheetTitle>
            <SheetDescription>View your tasks, priorities, and progress.</SheetDescription>
          </SheetHeader>
          <TasksRail />
        </SheetContent>
      </Sheet>
    </div>
  )
}

export default ApplicationShell
