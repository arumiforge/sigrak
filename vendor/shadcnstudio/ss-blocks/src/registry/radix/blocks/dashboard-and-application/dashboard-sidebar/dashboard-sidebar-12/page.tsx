'use client'

import { useState, type ReactElement } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarTrigger
} from '@/components/ui/sidebar'

type MenuSubItem = {
  label: string
  href: string
}

type MenuItem = {
  icon: ReactElement
  label: string
  isActive?: boolean
} & ({ href: string; items?: never; chevron?: boolean } | { href?: never; items: MenuSubItem[]; chevron?: never })

type FavoriteItem = {
  icon: ReactElement
  label: string
  type: string
  href: string
}

const favoriteItems: FavoriteItem[] = [
  {
    icon: (
      <IconPlaceholder
        lucide='Building2Icon'
        tabler='IconBuilding'
        hugeicons='Building02Icon'
        phosphor='BuildingOfficeIcon'
        remixicon='RiBuilding2Line'
      />
    ),
    label: 'Anthropic',
    type: 'Company',
    href: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='UserIcon'
        tabler='IconUser'
        hugeicons='User02Icon'
        phosphor='UserIcon'
        remixicon='RiUserLine'
      />
    ),
    label: 'David Kim',
    type: 'Person',
    href: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='TargetIcon'
        tabler='IconTarget'
        hugeicons='TargetIcon'
        phosphor='TargetIcon'
        remixicon='RiFocus3Line'
      />
    ),
    label: 'Platform expansion',
    type: 'Opportunity',
    href: '#'
  }
]

const dashboardItems: MenuItem[] = [
  {
    icon: (
      <IconPlaceholder
        lucide='ChartLineIcon'
        tabler='IconChartLine'
        hugeicons='Chart03Icon'
        phosphor='ChartLineIcon'
        remixicon='RiLineChartLine'
        className='text-indigo-600 dark:text-indigo-400'
      />
    ),
    label: 'Analytics',
    href: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='LayoutDashboardIcon'
        tabler='IconLayoutDashboard'
        hugeicons='DashboardSpeed01Icon'
        phosphor='SquaresFourIcon'
        remixicon='RiDashboard3Line'
        className='text-sky-600 dark:text-sky-400'
      />
    ),
    label: 'CRM Overview',
    href: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='TrendingUpIcon'
        tabler='IconTrendingUp'
        hugeicons='TradeUpIcon'
        phosphor='TrendUpIcon'
        remixicon='RiLineChartLine'
        className='text-emerald-600 dark:text-emerald-400'
      />
    ),
    label: 'Sales',
    href: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='FilterIcon'
        tabler='IconFilter'
        hugeicons='FilterIcon'
        phosphor='FunnelIcon'
        remixicon='RiFilter3Line'
        className='text-violet-600 dark:text-violet-400'
      />
    ),
    label: 'Leads',
    href: '#'
  }
]

const crmItems: MenuItem[] = [
  {
    icon: (
      <IconPlaceholder
        lucide='UsersIcon'
        tabler='IconUsers'
        hugeicons='UserMultiple03Icon'
        phosphor='UsersIcon'
        remixicon='RiGroupLine'
        className='text-indigo-600 dark:text-indigo-400'
      />
    ),
    label: 'People',
    href: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='Building2Icon'
        tabler='IconBuilding'
        hugeicons='Building02Icon'
        phosphor='BuildingOfficeIcon'
        remixicon='RiBuilding2Line'
        className='text-blue-600 dark:text-blue-400'
      />
    ),
    label: 'Companies',
    href: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='TargetIcon'
        tabler='IconTarget'
        hugeicons='TargetIcon'
        phosphor='TargetIcon'
        remixicon='RiFocus3Line'
        className='text-rose-600 dark:text-rose-400'
      />
    ),
    label: 'Opportunities',
    href: '#'
  }
]

const workspaceItems: MenuItem[] = [
  {
    icon: (
      <IconPlaceholder
        lucide='ListTodoIcon'
        tabler='IconListCheck'
        hugeicons='TaskDone01Icon'
        phosphor='ListChecksIcon'
        remixicon='RiListCheck2'
        className='text-emerald-600 dark:text-emerald-400'
      />
    ),
    label: 'Tasks',
    href: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='StickyNoteIcon'
        tabler='IconNote'
        hugeicons='StickyNote03Icon'
        phosphor='NoteBlankIcon'
        remixicon='RiStickyNoteLine'
        className='text-teal-600 dark:text-teal-400'
      />
    ),
    label: 'Notes',
    href: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='WorkflowIcon'
        tabler='IconSitemap'
        hugeicons='WorkflowSquare03Icon'
        phosphor='FlowArrowIcon'
        remixicon='RiFlowChart'
        className='text-amber-600 dark:text-amber-400'
      />
    ),
    label: 'Workflows',
    items: [
      { label: 'Workflows', href: '#' },
      { label: 'Workflow Runs', href: '#' },
      { label: 'Workflow Versions', href: '#' }
    ]
  }
]

const viewItems: MenuItem[] = [
  {
    icon: (
      <IconPlaceholder
        lucide='TableIcon'
        tabler='IconTable'
        hugeicons='Table01Icon'
        phosphor='TableIcon'
        remixicon='RiTable2'
        className='text-muted-foreground'
      />
    ),
    label: 'Table',
    items: [
      { label: 'Companies', href: '#' },
      { label: 'People', href: '#' },
      { label: 'Opportunities', href: '#' },
      { label: 'Tasks', href: '#' },
      { label: 'Notes', href: '#' }
    ]
  },
  {
    icon: (
      <IconPlaceholder
        lucide='Rows3Icon'
        tabler='IconLayoutKanban'
        hugeicons='KanbanIcon'
        phosphor='KanbanIcon'
        remixicon='RiLayoutColumnLine'
        className='text-muted-foreground'
      />
    ),
    label: 'Kanban',
    items: [
      { label: 'Companies', href: '#' },
      { label: 'Opportunities', href: '#' },
      { label: 'Tasks', href: '#' },
      { label: 'Notes', href: '#' }
    ]
  },
  {
    icon: (
      <IconPlaceholder
        lucide='LayoutGridIcon'
        tabler='IconLayoutGrid'
        hugeicons='GridIcon'
        phosphor='GridFourIcon'
        remixicon='RiLayoutGridLine'
        className='text-muted-foreground'
      />
    ),
    label: 'Grid',
    items: [{ label: 'People', href: '#' }]
  },
  {
    icon: (
      <IconPlaceholder
        lucide='CalendarIcon'
        tabler='IconCalendar'
        hugeicons='Calendar04Icon'
        phosphor='CalendarBlankIcon'
        remixicon='RiCalendarLine'
        className='text-muted-foreground'
      />
    ),
    label: 'Calendar',
    items: [
      { label: 'Companies', href: '#' },
      { label: 'People', href: '#' },
      { label: 'Opportunities', href: '#' },
      { label: 'Tasks', href: '#' },
      { label: 'Notes', href: '#' }
    ]
  }
]

const systemItems: MenuItem[] = [
  {
    icon: (
      <IconPlaceholder
        lucide='SettingsIcon'
        tabler='IconSettings'
        hugeicons='SettingsIcon'
        phosphor='GearIcon'
        remixicon='RiSettings3Line'
        className='text-muted-foreground'
      />
    ),
    label: 'Settings',
    href: '#',
    isActive: true
  },
  {
    icon: (
      <IconPlaceholder
        lucide='LogInIcon'
        tabler='IconLogin'
        hugeicons='Login03Icon'
        phosphor='SignInIcon'
        remixicon='RiLoginBoxLine'
        className='text-muted-foreground'
      />
    ),
    label: 'Auth',
    items: [
      { label: 'Sign In', href: '#' },
      { label: 'Sign Up', href: '#' },
      { label: 'Forgot Password', href: '#' }
    ]
  }
]

const SidebarFavorites = () => {
  return (
    <SidebarGroup>
      <SidebarGroupLabel className='text-muted-foreground/70 h-7 text-[0.6875rem] font-medium'>
        Favorites
      </SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {favoriteItems.map(favorite => (
            <SidebarMenuItem key={favorite.label}>
              <SidebarMenuButton tooltip={favorite.label} asChild>
                <a href={favorite.href}>
                  {favorite.icon}
                  <span className='truncate'>{favorite.label}</span>
                  <span className='text-muted-foreground ml-auto shrink-0 text-xs'>{favorite.type}</span>
                </a>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}

const SidebarGroupedMenuItems = ({ data, groupLabel }: { data: MenuItem[]; groupLabel?: string }) => {
  return (
    <SidebarGroup>
      {groupLabel && (
        <SidebarGroupLabel className='text-muted-foreground/70 h-7 text-[0.6875rem] font-medium'>
          {groupLabel}
        </SidebarGroupLabel>
      )}
      <SidebarGroupContent>
        <SidebarMenu>
          {data.map(item =>
            item.items ? (
              <Collapsible className='group/collapsible' key={item.label}>
                <SidebarMenuItem>
                  <CollapsibleTrigger asChild>
                    <SidebarMenuButton tooltip={item.label} className='truncate'>
                      {item.icon}
                      <span>{item.label}</span>
                      <IconPlaceholder
                        lucide='ChevronRightIcon'
                        tabler='IconChevronRight'
                        hugeicons='ArrowRight01Icon'
                        phosphor='CaretRightIcon'
                        remixicon='RiArrowRightSLine'
                        className='ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90'
                      />
                    </SidebarMenuButton>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <SidebarMenuSub>
                      {item.items.map(subItem => (
                        <SidebarMenuSubItem key={subItem.label}>
                          <SidebarMenuSubButton asChild>
                            <a href={subItem.href}>{subItem.label}</a>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      ))}
                    </SidebarMenuSub>
                  </CollapsibleContent>
                </SidebarMenuItem>
              </Collapsible>
            ) : (
              <SidebarMenuItem key={item.label}>
                <SidebarMenuButton tooltip={item.label} isActive={item.isActive} asChild>
                  <a href={item.href}>
                    {item.icon}
                    <span>{item.label}</span>
                    {item.chevron && (
                      <IconPlaceholder
                        lucide='ChevronRightIcon'
                        tabler='IconChevronRight'
                        hugeicons='ArrowRight01Icon'
                        phosphor='CaretRightIcon'
                        remixicon='RiArrowRightSLine'
                        className='text-muted-foreground ml-auto size-3.5!'
                      />
                    )}
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )
          )}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}

type Workspace = {
  id: string
  name: string
  plan: string
  logo: string
}

const workspaces: Workspace[] = [
  {
    id: 'shadcnstudio',
    name: 'Shadcn Studio',
    plan: 'Business plan',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/logo/logo.png'
  },
  {
    id: 'northwind',
    name: 'Northwind Traders',
    plan: 'Team plan',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/asana-icon-circle.png'
  },
  {
    id: 'globex',
    name: 'Globex Logistics',
    plan: 'Free plan',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/webflow-icon-circle.png'
  }
]

const WorkspaceMark = ({ workspace, className }: { workspace: Workspace; className?: string }) => (
  <Avatar className={`rounded-md ${className ?? ''}`}>
    <AvatarImage src={`${workspace.logo}?width=64&format=auto`} alt={`${workspace.name} logo`} loading='lazy' />
    <AvatarFallback className='rounded-md font-semibold'>{workspace.name.charAt(0)}</AvatarFallback>
  </Avatar>
)

const WorkspaceSwitcher = () => {
  const [activeWorkspace, setActiveWorkspace] = useState(workspaces[0]!)

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size='lg'
              className='data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground'
            >
              <WorkspaceMark workspace={activeWorkspace} className='size-8 text-xs' />
              <div className='grid flex-1 text-left leading-tight'>
                <span className='truncate text-sm font-semibold'>{activeWorkspace.name}</span>
                <span className='text-muted-foreground truncate text-xs'>{activeWorkspace.plan}</span>
              </div>
              <IconPlaceholder
                lucide='ChevronsUpDownIcon'
                tabler='IconArrowsUpDown'
                hugeicons='UnfoldMoreIcon'
                phosphor='CaretUpDownIcon'
                remixicon='RiExpandUpDownLine'
                className='ml-auto size-4 opacity-70'
              />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent className='w-60' side='bottom' align='start' sideOffset={4}>
            <DropdownMenuGroup>
              <DropdownMenuLabel className='text-muted-foreground text-xs font-normal'>
                {activeWorkspace.name}
              </DropdownMenuLabel>
              <DropdownMenuItem>
                <IconPlaceholder
                  lucide='SettingsIcon'
                  tabler='IconSettings'
                  hugeicons='SettingsIcon'
                  phosphor='GearIcon'
                  remixicon='RiSettings3Line'
                />
                Settings
              </DropdownMenuItem>
              <DropdownMenuItem>
                <IconPlaceholder
                  lucide='UsersIcon'
                  tabler='IconUsers'
                  hugeicons='UserMultiple03Icon'
                  phosphor='UsersIcon'
                  remixicon='RiGroupLine'
                />
                Invite and manage members
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <IconPlaceholder
                  lucide='ReplaceIcon'
                  tabler='IconReplace'
                  hugeicons='ArrowDataTransferHorizontalIcon'
                  phosphor='ArrowsLeftRightIcon'
                  remixicon='RiShuffleLine'
                  className='text-muted-foreground'
                />
                Switch workspace
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className='w-60'>
                <DropdownMenuGroup>
                  {workspaces.map(workspace => (
                    <DropdownMenuCheckboxItem
                      key={workspace.id}
                      checked={workspace.id === activeWorkspace.id}
                      onCheckedChange={() => setActiveWorkspace(workspace)}
                    >
                      <WorkspaceMark workspace={workspace} className='size-5 text-[0.625rem]' />
                      <span className='truncate'>{workspace.name}</span>
                    </DropdownMenuCheckboxItem>
                  ))}
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem>
                    <IconPlaceholder
                      lucide='PlusIcon'
                      tabler='IconPlus'
                      hugeicons='PlusSignIcon'
                      phosphor='PlusIcon'
                      remixicon='RiAddLine'
                      className='text-muted-foreground'
                    />
                    Create or join a workspace…
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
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
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}

type Identity = {
  id: string
  name: string
  email: string
  role: string
  initials: string
  avatar?: string
}

const identities: Identity[] = [
  {
    id: 'alex-morgan',
    name: 'Alex Morgan',
    email: 'alex.morgan@nexacrm.app',
    role: 'Admin',
    initials: 'AM',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-1.png'
  },
  {
    id: 'jamie-chen',
    name: 'Jamie Chen',
    email: 'jamie.chen@nexacrm.app',
    role: 'Manager',
    initials: 'JC',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-2.png'
  },
  {
    id: 'riley-patel',
    name: 'Riley Patel',
    email: 'riley.patel@nexacrm.app',
    role: 'Sales Rep',
    initials: 'RP',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-3.png'
  },
  {
    id: 'sam-rivera',
    name: 'Sam Rivera',
    email: 'sam.rivera@nexacrm.app',
    role: 'Viewer',
    initials: 'SR',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-4.png'
  }
]

const SidebarUserDropdown = () => {
  const [activeIdentity, setActiveIdentity] = useState(identities[0]!)

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size='lg'
              className='data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground'
            >
              <Avatar>
                {activeIdentity.avatar && <AvatarImage src={activeIdentity.avatar} alt={activeIdentity.name} />}
                <AvatarFallback>{activeIdentity.initials}</AvatarFallback>
              </Avatar>
              <div className='grid flex-1 text-left leading-tight'>
                <span className='truncate text-sm font-medium'>{activeIdentity.name}</span>
                <span className='text-muted-foreground truncate text-xs'>{activeIdentity.role}</span>
              </div>
              <IconPlaceholder
                lucide='ChevronsUpDownIcon'
                tabler='IconArrowsUpDown'
                hugeicons='UnfoldMoreIcon'
                phosphor='CaretUpDownIcon'
                remixicon='RiExpandUpDownLine'
                className='ml-auto size-4 opacity-70'
              />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent className='w-56' side='top' align='start' sideOffset={4}>
            <div className='flex items-center gap-2 px-1.5 py-1.5'>
              <Avatar>
                {activeIdentity.avatar && <AvatarImage src={activeIdentity.avatar} alt={activeIdentity.name} />}
                <AvatarFallback>{activeIdentity.initials}</AvatarFallback>
              </Avatar>
              <div className='grid flex-1 text-left leading-tight'>
                <span className='truncate text-sm font-medium'>{activeIdentity.name}</span>
                <span className='text-muted-foreground truncate text-xs'>{activeIdentity.email}</span>
              </div>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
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
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuLabel className='text-muted-foreground text-xs font-normal'>
                Signed in as - demo
              </DropdownMenuLabel>
              <DropdownMenuRadioGroup
                value={activeIdentity.id}
                onValueChange={id => {
                  const next = identities.find(identity => identity.id === id)

                  if (next) setActiveIdentity(next)
                }}
              >
                {identities.map(identity => (
                  <DropdownMenuRadioItem key={identity.id} value={identity.id}>
                    <span className='flex min-w-0 flex-1 items-center gap-2'>
                      <Avatar className='size-5.5'>
                        {identity.avatar && <AvatarImage src={identity.avatar} alt={identity.name} />}
                        <AvatarFallback className='text-[0.625rem]'>{identity.initials}</AvatarFallback>
                      </Avatar>
                      <span className='flex min-w-0 flex-1 items-center justify-between gap-2'>
                        <span className='truncate'>{identity.name}</span>
                        <span className='text-muted-foreground shrink-0 text-xs'>{identity.role}</span>
                      </span>
                    </span>
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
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
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}

const SidebarPage = () => {
  return (
    <div className='flex min-h-dvh w-full'>
      <SidebarProvider>
        <Sidebar collapsible='icon'>
          <SidebarHeader>
            <WorkspaceSwitcher />
          </SidebarHeader>
          <SidebarContent>
            <SidebarFavorites />
            <SidebarGroupedMenuItems data={dashboardItems} groupLabel='Dashboards' />
            <SidebarGroupedMenuItems data={crmItems} groupLabel='CRM' />
            <SidebarGroupedMenuItems data={workspaceItems} groupLabel='Workspace' />
            <SidebarGroupedMenuItems data={viewItems} groupLabel='Views' />
            <SidebarGroupedMenuItems data={systemItems} groupLabel='System' />
          </SidebarContent>
          <SidebarFooter>
            <SidebarUserDropdown />
          </SidebarFooter>
        </Sidebar>
        <div className='flex flex-1 flex-col'>
          <header className='bg-card sticky top-0 z-50 flex h-13.75 items-center justify-between gap-6 border-b px-4 max-lg:py-2 sm:px-6'>
            <div className='border-card-foreground/10 size-full bg-[repeating-linear-gradient(45deg,color-mix(in_oklab,var(--card-foreground)10%,transparent),color-mix(in_oklab,var(--card-foreground)10%,transparent)_1px,var(--card)_2px,var(--card)_15px)] max-lg:hidden' />
            <SidebarTrigger className='md:hidden' />
          </header>
          <main className='size-full flex-1 px-4 py-6 sm:px-6'>
            <Card className='h-250 shadow-none'>
              <CardContent className='h-full'>
                <div className='border-card-foreground/10 h-full rounded-md border bg-[repeating-linear-gradient(45deg,color-mix(in_oklab,var(--card-foreground)10%,transparent),color-mix(in_oklab,var(--card-foreground)10%,transparent)_1px,var(--card)_2px,var(--card)_15px)]' />
              </CardContent>
            </Card>
          </main>
          <footer className='bg-card h-10 border-t px-4 sm:px-6'>
            <div className='border-card-foreground/10 h-full bg-[repeating-linear-gradient(45deg,color-mix(in_oklab,var(--card-foreground)10%,transparent),color-mix(in_oklab,var(--card-foreground)10%,transparent)_1px,var(--card)_2px,var(--card)_15px)]' />
          </footer>
        </div>
      </SidebarProvider>
    </div>
  )
}

export default SidebarPage
