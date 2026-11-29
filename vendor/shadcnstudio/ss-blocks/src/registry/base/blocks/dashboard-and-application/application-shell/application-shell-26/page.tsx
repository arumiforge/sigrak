'use client'

// React Imports
import { useState } from 'react'
import type { ReactElement } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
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
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarTrigger
} from '@/components/ui/sidebar'
import { cn } from '@/lib/utils'

import SidebarEdgeToggle from '@/components/shadcn-studio/blocks/sidebar-edge-toggle'
import LogoSvg from '@/assets/svg/logo'

/* -------------------------------------------------------------------------------------------------
 * Navigation data
 * -----------------------------------------------------------------------------------------------*/

type SubNavItem = { id: string; label: string; href: string }

type NavItem = {
  id: string
  label: string
  href: string
  icon: ReactElement
  items?: SubNavItem[]
}

const PLATFORM_NAV: NavItem[] = [
  {
    id: 'overview',
    label: 'Overview',
    href: '#',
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
    id: 'timeline',
    label: 'Timeline',
    href: '#',
    icon: (
      <IconPlaceholder
        lucide='CalendarClockIcon'
        tabler='IconCalendarTime'
        hugeicons='CalendarSetting01Icon'
        phosphor='CalendarCheckIcon'
        remixicon='RiCalendarScheduleLine'
      />
    )
  },
  {
    id: 'tickets',
    label: 'Tickets',
    href: '#',
    icon: (
      <IconPlaceholder
        lucide='TargetIcon'
        tabler='IconTarget'
        hugeicons='TargetIcon'
        phosphor='TargetIcon'
        remixicon='RiFocus2Line'
      />
    ),
    items: [
      { id: 'triage', label: 'Triage', href: '#' },
      { id: 'in-progress', label: 'In Progress', href: '#' },
      { id: 'shipped', label: 'Shipped', href: '#' }
    ]
  },
  {
    id: 'people',
    label: 'People',
    href: '#',
    icon: (
      <IconPlaceholder
        lucide='UsersIcon'
        tabler='IconUsers'
        hugeicons='UserMultiple03Icon'
        phosphor='UsersIcon'
        remixicon='RiGroupLine'
      />
    ),
    items: [
      { id: 'directory', label: 'Directory', href: '#' },
      { id: 'roles-access', label: 'Roles & Access', href: '#' },
      { id: 'invitations', label: 'Invitations', href: '#' }
    ]
  },
  {
    id: 'automations',
    label: 'Automations',
    href: '#',
    icon: (
      <IconPlaceholder
        lucide='WorkflowIcon'
        tabler='IconRoute'
        hugeicons='WorkflowSquare02Icon'
        phosphor='FlowArrowIcon'
        remixicon='RiFlowChart'
      />
    )
  }
]

type ProjectColor = 'blue' | 'violet' | 'green' | 'orange' | 'rose'

const PROJECT_COLOR_CLASSES: Record<ProjectColor, string> = {
  blue: 'border-sky-500 dark:border-sky-400',
  violet: 'border-violet-500 dark:border-violet-400',
  green: 'border-green-500 dark:border-green-400',
  orange: 'border-orange-500 dark:border-orange-400',
  rose: 'border-rose-500 dark:border-rose-400'
}

type ActiveProject = { id: string; name: string; color: ProjectColor }

const ACTIVE_PROJECTS: ActiveProject[] = [
  { id: 'growth-experiments', name: 'Growth Experiments', color: 'blue' },
  { id: 'payments-gateway', name: 'Payments Gateway', color: 'violet' },
  { id: 'customer-portal', name: 'Customer Portal', color: 'green' },
  { id: 'data-pipeline', name: 'Data Pipeline', color: 'orange' },
  { id: 'security-audit', name: 'Security Audit', color: 'rose' }
]

type Organization = {
  id: string
  name: string
  email: string
  colorClasses: string
  icon: ReactElement
}

const ORGANIZATIONS: Organization[] = [
  {
    id: 'nimbus-labs',
    name: 'Nimbus Labs',
    email: 'nimbus-labs@studio.io',
    colorClasses:
      'bg-sky-600/20 text-sky-600 focus:text-sky-600 dark:bg-sky-400/20 dark:text-sky-400 dark:focus:text-sky-400',
    icon: (
      <IconPlaceholder
        lucide='CloudIcon'
        tabler='IconCloud'
        hugeicons='CloudIcon'
        phosphor='CloudIcon'
        remixicon='RiCloudLine'
        className='size-[60%]'
      />
    )
  },
  {
    id: 'solstice-corp',
    name: 'Solstice Corp',
    email: 'solstice-corp@studio.io',
    colorClasses: 'bg-amber-600/20 text-amber-600 focus:text-amber-600 dark:bg-amber-400/20 dark:text-amber-400',
    icon: (
      <IconPlaceholder
        lucide='SunMediumIcon'
        tabler='IconSunLow'
        hugeicons='Sun01Icon'
        phosphor='SunDimIcon'
        remixicon='RiSunLine'
        className='size-[60%]'
      />
    )
  },
  {
    id: 'vertex-dynamics',
    name: 'Vertex Dynamics',
    email: 'vertex-dynamics@studio.io',
    colorClasses: 'bg-violet-600/20 text-violet-600 dark:bg-violet-400/20 dark:text-violet-400',
    icon: (
      <IconPlaceholder
        lucide='ZapIcon'
        tabler='IconBolt'
        hugeicons='FlashIcon'
        phosphor='LightningIcon'
        remixicon='RiFlashlightLine'
        className='size-[60%]'
      />
    )
  }
]

const OrgMark = ({ org, className }: { org: Organization; className?: string }) => (
  <Avatar className={cn('rounded-lg', className)}>
    <AvatarFallback className={cn('rounded-lg', org.colorClasses)}>{org.icon}</AvatarFallback>
  </Avatar>
)

/* -------------------------------------------------------------------------------------------------
 * Application shell
 * -----------------------------------------------------------------------------------------------*/

const ApplicationShell = () => {
  const [activeItemId, setActiveItemId] = useState('overview')
  const [themeMode, setThemeMode] = useState<'light' | 'dark' | 'system'>('light')
  const [activeOrgId, setActiveOrgId] = useState('solstice-corp')
  const activeOrg = ORGANIZATIONS.find(org => org.id === activeOrgId) ?? ORGANIZATIONS[0]

  return (
    <div className='bg-sidebar flex h-dvh w-full overflow-hidden'>
      <SidebarProvider>
        <Sidebar collapsible='icon' className='group-data-[side=left]:border-r-0'>
          <SidebarHeader className='gap-3 px-2 py-3'>
            <div className='flex items-center gap-2 group-data-[collapsible=icon]:flex-col group-data-[collapsible=icon]:gap-3'>
              <LogoSvg className='size-7 shrink-0' />
              <span className='truncate text-base font-semibold group-data-[collapsible=icon]:hidden'>
                shadcn/studio
              </span>
              <div className='ml-auto flex shrink-0 items-center gap-0.5 group-data-[collapsible=icon]:ml-0 group-data-[collapsible=icon]:flex-col'>
                <Button variant='ghost' size='icon-sm' aria-label='Notifications' className='relative'>
                  <IconPlaceholder
                    lucide='BellIcon'
                    tabler='IconBell'
                    hugeicons='Notification01Icon'
                    phosphor='BellIcon'
                    remixicon='RiNotificationLine'
                  />
                  <span className='bg-primary absolute top-1.5 right-1.5 size-1.5 rounded-full' aria-hidden='true' />
                </Button>
                <SidebarTrigger className='[&_svg]:size-4!' />
              </div>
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
            <Button
              variant='ghost'
              size='icon-sm'
              aria-label='Search'
              className='hidden w-full group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center'
            >
              <IconPlaceholder
                lucide='SearchIcon'
                tabler='IconSearch'
                hugeicons='SearchIcon'
                phosphor='MagnifyingGlassIcon'
                remixicon='RiSearchLine'
              />
            </Button>
          </SidebarHeader>

          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Platform</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {PLATFORM_NAV.map(item => {
                    const isChildActive = item.items?.some(subItem => subItem.id === activeItemId) ?? false

                    return item.items ? (
                      <Collapsible key={item.id} defaultOpen className='group/collapsible'>
                        <SidebarMenuItem>
                          <CollapsibleTrigger
                            render={
                              <SidebarMenuButton
                                isActive={activeItemId === item.id || isChildActive}
                                tooltip={item.label}
                                className='data-active:bg-background data-active:text-foreground data-active:shadow-sm'
                              />
                            }
                          >
                            {item.icon}
                            <span>{item.label}</span>
                            <IconPlaceholder
                              lucide='ChevronRightIcon'
                              tabler='IconChevronRight'
                              hugeicons='ArrowRight01Icon'
                              phosphor='CaretRightIcon'
                              remixicon='RiArrowRightSLine'
                              className='ml-auto transition-transform duration-200 group-data-open/collapsible:rotate-90'
                            />
                          </CollapsibleTrigger>
                          <CollapsibleContent>
                            <SidebarMenuSub>
                              {item.items.map(subItem => (
                                <SidebarMenuSubItem key={subItem.id}>
                                  <SidebarMenuSubButton
                                    isActive={activeItemId === subItem.id}
                                    onClick={() => setActiveItemId(subItem.id)}
                                    className='data-active:bg-background data-active:text-foreground data-active:shadow-sm'
                                    render={<a href={subItem.href} />}
                                  >
                                    {subItem.label}
                                  </SidebarMenuSubButton>
                                </SidebarMenuSubItem>
                              ))}
                            </SidebarMenuSub>
                          </CollapsibleContent>
                        </SidebarMenuItem>
                      </Collapsible>
                    ) : (
                      <SidebarMenuItem key={item.id}>
                        <SidebarMenuButton
                          isActive={activeItemId === item.id}
                          tooltip={item.label}
                          onClick={() => setActiveItemId(item.id)}
                          className='data-active:bg-background data-active:text-foreground data-active:shadow-sm'
                          render={<a href={item.href} />}
                        >
                          {item.icon}
                          <span>{item.label}</span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    )
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <Collapsible defaultOpen className='group/active-projects'>
              <SidebarGroup>
                <CollapsibleTrigger
                  nativeButton={false}
                  render={<SidebarGroupLabel className='flex w-full cursor-pointer items-center justify-between' />}
                >
                  Active Projects
                  <IconPlaceholder
                    lucide='ChevronDownIcon'
                    tabler='IconChevronDown'
                    hugeicons='ArrowDown01Icon'
                    phosphor='CaretDownIcon'
                    remixicon='RiArrowDownSLine'
                    className='size-3.5 transition-transform duration-200 group-data-closed/active-projects:-rotate-90'
                  />
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <SidebarGroupContent>
                    <SidebarMenu>
                      {ACTIVE_PROJECTS.map(project => (
                        <SidebarMenuItem key={project.id}>
                          <SidebarMenuButton tooltip={project.name} render={<a href='#' />}>
                            <span
                              className={cn(
                                'size-3 shrink-0 rounded-full border-2',
                                PROJECT_COLOR_CLASSES[project.color]
                              )}
                              aria-hidden='true'
                            />
                            <span>{project.name}</span>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      ))}
                    </SidebarMenu>
                  </SidebarGroupContent>
                </CollapsibleContent>
              </SidebarGroup>
            </Collapsible>
          </SidebarContent>

          <SidebarFooter className='gap-3 p-3'>
            <Card className='gap-2 border-none p-3 shadow-none group-data-[collapsible=icon]:hidden'>
              <CardHeader className='gap-0.5 p-0'>
                <CardTitle className='text-xs font-semibold'>AI Credits</CardTitle>
              </CardHeader>
              <CardContent className='p-0'>
                <p className='text-muted-foreground text-xs'>Usage renews automatically at the next billing cycle</p>
              </CardContent>
              <CardFooter className='flex-col items-stretch gap-1.5 p-0'>
                <Progress
                  value={64}
                  className='**:data-[slot=progress-indicator]:animate-progress-bar-stripes **:data-[slot=progress-indicator]:bg-green-600 **:data-[slot=progress-indicator]:bg-[linear-gradient(45deg,rgba(255,255,255,0.28)_25%,transparent_25%,transparent_50%,rgba(255,255,255,0.28)_50%,rgba(255,255,255,0.28)_75%,transparent_75%,transparent)] **:data-[slot=progress-indicator]:bg-size-[0.75rem_0.75rem] *:data-[slot=progress-track]:h-2 *:data-[slot=progress-track]:bg-green-600/20 dark:**:data-[slot=progress-indicator]:bg-green-400 dark:*:data-[slot=progress-track]:bg-green-400/20'
                />
                <div className='flex items-center justify-between text-xs'>
                  <span>
                    <span className='text-foreground font-semibold'>64%</span> Used
                  </span>
                  <span className='text-muted-foreground'>36% Remaining</span>
                </div>
              </CardFooter>
            </Card>

            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <SidebarMenuButton
                    size='lg'
                    className='data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground'
                  />
                }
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
              </DropdownMenuTrigger>
              <DropdownMenuContent side='top' align='start' className='w-64'>
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Organizations</DropdownMenuLabel>
                  <DropdownMenuRadioGroup value={activeOrgId} onValueChange={setActiveOrgId}>
                    {ORGANIZATIONS.map(org => (
                      <DropdownMenuRadioItem key={org.id} value={org.id}>
                        <OrgMark org={org} className='size-4' />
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
                <DropdownMenuSeparator />
                <div className='flex items-center justify-between gap-2 px-2 py-1.5 select-none'>
                  <span className='text-sm'>Theme</span>
                  <ToggleGroup
                    type='single'
                    defaultValue={[themeMode]}
                    className='bg-primary/10 overflow-hidden rounded-full p-0.5'
                  >
                    <ToggleGroupItem
                      value='light'
                      aria-label='Toggle light'
                      className='size-6 min-w-6 px-0!'
                      motionProps={{
                        className:
                          '[&_[data-slot=active-toggle-group-item]]:bg-background text-foreground [&_[data-slot=active-toggle-group-item]]:!rounded-full'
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
                      className='size-6 min-w-6 px-0!'
                      motionProps={{
                        className:
                          '[&_[data-slot=active-toggle-group-item]]:bg-background text-foreground [&_[data-slot=active-toggle-group-item]]:!rounded-full'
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
                      className='size-6 min-w-6 px-0!'
                      motionProps={{
                        className:
                          '[&_[data-slot=active-toggle-group-item]]:bg-background text-foreground [&_[data-slot=active-toggle-group-item]]:!rounded-full'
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
          <SidebarEdgeToggle />
        </Sidebar>

        <SidebarInset className='m-2 rounded-lg border shadow-lg'>
          <header className='flex h-14 shrink-0 items-center gap-3 border-b px-3 sm:px-4'>
            <SidebarTrigger className='md:hidden [&_svg]:size-4.5!' />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href='#'>Home</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink href='#'>Dashboard</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>Free</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </header>

          <div className='flex min-h-0 flex-1 flex-col overflow-y-auto'>
            <main className='flex-1 p-4'>
              <Card className='h-250'>
                <CardContent className='h-full'>
                  <div className='h-full rounded-md border bg-[repeating-linear-gradient(45deg,var(--muted),var(--muted)_1px,var(--card)_2px,var(--card)_15px)]' />
                </CardContent>
              </Card>
            </main>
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
                <a href='#'>Support</a>
              </div>
            </footer>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </div>
  )
}

export default ApplicationShell
