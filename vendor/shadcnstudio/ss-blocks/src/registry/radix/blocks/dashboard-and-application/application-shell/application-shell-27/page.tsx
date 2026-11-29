'use client'

// React Imports
import { useState } from 'react'
import type { ReactElement } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
import { Separator } from '@/components/ui/separator'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/motion-toggle-group'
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

type ChildNavItem = { id: string; label: string; href: string }

type SubNavItem = { id: string; label: string; href: string; items?: ChildNavItem[] }

type NavItem = {
  id: string
  label: string
  href: string
  icon: ReactElement
  items?: SubNavItem[]
  live?: boolean
}

const WORKSPACE_NAV: NavItem[] = [
  {
    id: 'insights',
    label: 'Insights',
    href: '#',
    icon: (
      <IconPlaceholder
        lucide='LayoutDashboardIcon'
        tabler='IconLayoutDashboard'
        hugeicons='DashboardSpeed01Icon'
        phosphor='GaugeIcon'
        remixicon='RiDashboard3Line'
      />
    )
  },
  {
    id: 'clients',
    label: 'Clients',
    href: '#',
    icon: (
      <IconPlaceholder
        lucide='Building2Icon'
        tabler='IconBuildingSkyscraper'
        hugeicons='Building02Icon'
        phosphor='BuildingsIcon'
        remixicon='RiBuilding3Line'
      />
    ),
    items: [
      { id: 'directory', label: 'Directory', href: '#' },
      {
        id: 'workspaces',
        label: 'Workspaces',
        href: '#',
        items: [
          { id: 'engineering', label: 'Engineering', href: '#' },
          { id: 'design', label: 'Design', href: '#' }
        ]
      },
      { id: 'engagement', label: 'Engagement', href: '#' }
    ]
  },
  {
    id: 'billing',
    label: 'Billing',
    href: '#',
    icon: (
      <IconPlaceholder
        lucide='ReceiptTextIcon'
        tabler='IconReceipt'
        hugeicons='ReceiptTextIcon'
        phosphor='ReceiptIcon'
        remixicon='RiReceiptLine'
      />
    )
  },
  {
    id: 'automations',
    label: 'Automations',
    href: '#',
    icon: (
      <IconPlaceholder
        lucide='WorkflowIcon'
        tabler='IconRoute'
        hugeicons='WorkflowSquare01Icon'
        phosphor='FlowArrowIcon'
        remixicon='RiFlowChart'
      />
    ),
    live: true
  },
  {
    id: 'helpdesk',
    label: 'Helpdesk',
    href: '#',
    icon: (
      <IconPlaceholder
        lucide='LifeBuoyIcon'
        tabler='IconLifebuoy'
        hugeicons='HelpCircleIcon'
        phosphor='LifebuoyIcon'
        remixicon='RiLifebuoyLine'
      />
    )
  }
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
    id: 'northwind-labs',
    name: 'Northwind Labs',
    email: 'northwind-labs@studio.io',
    colorClasses: 'bg-sky-600/20 text-sky-600  dark:bg-sky-400/20 dark:text-sky-400 ',
    icon: (
      <IconPlaceholder
        lucide='NavigationIcon'
        tabler='IconNavigation'
        hugeicons='NavigationIcon'
        phosphor='NavigationArrowIcon'
        remixicon='RiNavigationLine'
        className='size-[60%]'
      />
    )
  },
  {
    id: 'harbor-systems',
    name: 'Harbor Systems',
    email: 'harbor-systems@studio.io',
    colorClasses: 'bg-green-600/20 text-green-600 dark:bg-green-400/20 dark:text-green-400',
    icon: (
      <IconPlaceholder
        lucide='ShipIcon'
        tabler='IconShip'
        hugeicons='CargoShipIcon'
        phosphor='BoatIcon'
        remixicon='RiShipLine'
        className='size-[60%]'
      />
    )
  },
  {
    id: 'quartz-dynamics',
    name: 'Quartz Dynamics',
    email: 'quartz-dynamics@studio.io',
    colorClasses: 'bg-violet-600/20 text-violet-600 dark:bg-violet-400/20 dark:text-violet-400',
    icon: (
      <IconPlaceholder
        lucide='GemIcon'
        tabler='IconDiamond'
        hugeicons='Diamond02Icon'
        phosphor='DiamondIcon'
        remixicon='RiShapesLine'
        className='size-[60%]'
      />
    )
  }
]

const BREADCRUMB_SECTIONS = ['Documentation', 'Themes', 'GitHub'] as const

type HealthTone = 'success' | 'warning' | 'destructive'

const HEALTH_DOT_CLASSES: Record<HealthTone, string> = {
  success: 'bg-green-600 dark:bg-green-400',
  warning: 'bg-amber-600 dark:bg-amber-400',
  destructive: 'bg-destructive'
}

const HEALTH_TEXT_CLASSES: Record<HealthTone, string> = {
  success: 'text-green-600 dark:text-green-400',
  warning: 'text-amber-600 dark:text-amber-400',
  destructive: 'text-destructive'
}

type HealthItem = { id: string; label: string; status: string; tone: HealthTone }

const WORKSPACE_HEALTH: HealthItem[] = [
  { id: 'all-systems', label: 'All Systems', status: '30%', tone: 'success' },
  { id: 'api', label: 'API', status: 'Degraded', tone: 'destructive' },
  { id: 'database', label: 'Database', status: 'Operational', tone: 'success' },
  { id: 'automations', label: 'Automations', status: '2 Warnings', tone: 'warning' }
]

const OrgMark = ({ org, className }: { org: Organization; className?: string }) => (
  <Avatar className={cn('rounded-lg after:border-0', className)}>
    <AvatarFallback className={cn('rounded-lg', org.colorClasses)}>{org.icon}</AvatarFallback>
  </Avatar>
)

/* -------------------------------------------------------------------------------------------------
 * Application shell
 * -----------------------------------------------------------------------------------------------*/

const ApplicationShell = () => {
  const [activeItemId, setActiveItemId] = useState('insights')
  const [themeMode, setThemeMode] = useState<'light' | 'dark' | 'system'>('light')
  const [activeOrgId, setActiveOrgId] = useState('quartz-dynamics')
  const [breadcrumbPage, setBreadcrumbPage] = useState<(typeof BREADCRUMB_SECTIONS)[number]>('Documentation')
  const activeOrg = ORGANIZATIONS.find(org => org.id === activeOrgId) ?? ORGANIZATIONS[0]

  return (
    <div className='bg-background flex h-dvh w-full overflow-hidden'>
      <SidebarProvider>
        <Sidebar
          variant='floating'
          collapsible='icon'
          className='*:data-[slot=sidebar-inner]:group-data-[variant=floating]:bg-sidebar *:data-[slot=sidebar-inner]:group-data-[variant=floating]:rounded-xl'
        >
          <SidebarHeader className='gap-3 px-2 py-3'>
            <div className='flex items-center gap-2 group-data-[collapsible=icon]:flex-col group-data-[collapsible=icon]:gap-3'>
              <LogoSvg className='size-7 shrink-0' />
              <span className='truncate text-base font-semibold group-data-[collapsible=icon]:hidden'>
                shadcn/studio
              </span>
              <SidebarTrigger className='ml-auto group-data-[collapsible=icon]:ml-0 [&_svg]:size-4!' />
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
              <SidebarGroupLabel>Workspace</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {WORKSPACE_NAV.map(item => {
                    const isChildActive =
                      item.items?.some(
                        subItem => subItem.id === activeItemId || subItem.items?.some(c => c.id === activeItemId)
                      ) ?? false

                    return item.items ? (
                      <Collapsible key={item.id} defaultOpen className='group/collapsible'>
                        <SidebarMenuItem>
                          <CollapsibleTrigger asChild>
                            <SidebarMenuButton
                              isActive={activeItemId === item.id || isChildActive}
                              tooltip={item.label}
                              className='data-active:bg-background! data-active:text-foreground data-active:shadow-sm'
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
                            </SidebarMenuButton>
                          </CollapsibleTrigger>
                          <CollapsibleContent>
                            <SidebarMenuSub>
                              {item.items.map(subItem =>
                                subItem.items ? (
                                  <Collapsible key={subItem.id} defaultOpen className='group/nested'>
                                    <SidebarMenuSubItem>
                                      <CollapsibleTrigger asChild>
                                        <SidebarMenuSubButton
                                          isActive={
                                            activeItemId === subItem.id ||
                                            subItem.items.some(c => c.id === activeItemId)
                                          }
                                          className='data-active:bg-background! data-active:text-foreground cursor-pointer data-active:shadow-sm'
                                        >
                                          <span>{subItem.label}</span>
                                          <IconPlaceholder
                                            lucide='ChevronRightIcon'
                                            tabler='IconChevronRight'
                                            hugeicons='ArrowRight01Icon'
                                            phosphor='CaretRightIcon'
                                            remixicon='RiArrowRightSLine'
                                            className='ml-auto size-3.5 transition-transform duration-200 group-data-open/nested:rotate-90'
                                          />
                                        </SidebarMenuSubButton>
                                      </CollapsibleTrigger>
                                      <CollapsibleContent>
                                        <SidebarMenuSub className='mt-0.5'>
                                          {subItem.items.map(child => (
                                            <SidebarMenuSubItem key={child.id}>
                                              <SidebarMenuSubButton
                                                asChild
                                                isActive={activeItemId === child.id}
                                                onClick={() => setActiveItemId(child.id)}
                                                className='data-active:bg-background! data-active:text-foreground data-active:shadow-sm'
                                              >
                                                <a href={child.href}>{child.label}</a>
                                              </SidebarMenuSubButton>
                                            </SidebarMenuSubItem>
                                          ))}
                                        </SidebarMenuSub>
                                      </CollapsibleContent>
                                    </SidebarMenuSubItem>
                                  </Collapsible>
                                ) : (
                                  <SidebarMenuSubItem key={subItem.id}>
                                    <SidebarMenuSubButton
                                      asChild
                                      isActive={activeItemId === subItem.id}
                                      onClick={() => setActiveItemId(subItem.id)}
                                      className='data-active:bg-background! data-active:text-foreground data-active:shadow-sm'
                                    >
                                      <a href={subItem.href}>{subItem.label}</a>
                                    </SidebarMenuSubButton>
                                  </SidebarMenuSubItem>
                                )
                              )}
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
                          className='data-active:bg-background! data-active:text-foreground data-active:shadow-sm'
                          asChild
                        >
                          <a href={item.href}>
                            {item.icon}
                            <span>{item.label}</span>
                            {item.live && (
                              <span className='ml-auto flex size-2' aria-hidden='true'>
                                <span className='absolute inline-flex size-2 animate-ping rounded-full bg-amber-600 opacity-75 dark:bg-amber-400' />
                                <span className='relative inline-flex size-2 rounded-full bg-amber-600 dark:bg-amber-400' />
                              </span>
                            )}
                          </a>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    )
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>

          <SidebarFooter className='items-center gap-3 p-3'>
            <Card className='gap-2 border-none p-2 shadow-none group-data-[collapsible=icon]:hidden'>
              <CardHeader className='flex-row items-center justify-between gap-2 p-0'>
                <CardTitle className='text-xs font-semibold'>Workspace Health</CardTitle>
              </CardHeader>
              <CardContent className='bg-muted flex flex-col gap-1 rounded-md p-1'>
                {WORKSPACE_HEALTH.map(item => (
                  <div key={item.id} className='flex items-center justify-between p-1 text-xs'>
                    <span className='text-muted-foreground flex items-center gap-1.5'>
                      <span
                        className={cn('size-1.5 shrink-0 rounded-full', HEALTH_DOT_CLASSES[item.tone])}
                        aria-hidden='true'
                      />
                      {item.label}
                    </span>
                    <span className={cn('font-medium', HEALTH_TEXT_CLASSES[item.tone])}>{item.status}</span>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Separator className='my-1' />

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
          <SidebarEdgeToggle />
        </Sidebar>

        <SidebarInset>
          <header className='flex h-14 shrink-0 items-center justify-between gap-2 border-b px-3 sm:px-4'>
            <div className='flex items-center gap-2'>
              <SidebarTrigger className='md:hidden [&_svg]:size-4.5!' />
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <OrgMark org={activeOrg} className='size-5' />
                    <BreadcrumbLink href='#' className='hidden lg:inline'>
                      {activeOrg.name}
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <div className='flex items-center gap-1.5'>
                      <Avatar className='size-5'>
                        <AvatarImage src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-93.png' alt='' />
                        <AvatarFallback className='text-sm font-medium'>AP</AvatarFallback>
                      </Avatar>
                      <span className='hidden lg:inline'>@AjayDev</span>
                    </div>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        aria-label='Select folder'
                        className='hover:text-foreground flex items-center outline-none'
                      >
                        <IconPlaceholder
                          lucide='FolderIcon'
                          tabler='IconFolder'
                          hugeicons='Folder01Icon'
                          phosphor='FolderIcon'
                          remixicon='RiFolderLine'
                          className='size-3.5'
                        />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align='start' className='w-40'>
                        {BREADCRUMB_SECTIONS.map(section => (
                          <DropdownMenuItem key={section} onSelect={() => setBreadcrumbPage(section)}>
                            {section}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage>{breadcrumbPage}</BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            </div>

            <Button variant='ghost' size='icon-lg' className='relative'>
              <IconPlaceholder
                lucide='BellIcon'
                tabler='IconBell'
                hugeicons='Notification01Icon'
                phosphor='BellIcon'
                remixicon='RiNotificationLine'
                className='size-4.5'
              />
              <span className='bg-destructive absolute top-2 right-2.5 size-2 rounded-full' />
            </Button>
          </header>

          <div className='flex min-h-0 flex-1 flex-col overflow-y-auto'>
            <main className='flex flex-1 flex-col gap-4 p-4'>
              <div className='grid shrink-0 grid-cols-1 gap-4 sm:grid-cols-3'>
                {[0, 1, 2].map(index => (
                  <Card key={index} className='h-32'>
                    <CardContent className='h-full'>
                      <div className='h-full rounded-md border bg-[repeating-linear-gradient(45deg,var(--muted),var(--muted)_1px,var(--card)_2px,var(--card)_15px)]' />
                    </CardContent>
                  </Card>
                ))}
              </div>
              <Card className='h-200 shrink-0'>
                <CardContent className='h-full'>
                  <div className='h-full rounded-md border bg-[repeating-linear-gradient(45deg,var(--muted),var(--muted)_1px,var(--card)_2px,var(--card)_15px)]' />
                </CardContent>
              </Card>
            </main>
            <footer className='flex items-center justify-between gap-3 px-4 py-3 max-lg:flex-col sm:px-6 lg:gap-6'>
              <p className='text-muted-foreground text-sm text-balance max-lg:text-center'>
                {`©${new Date().getFullYear()}`}{' '}
                <a href='#' className='text-primary'>
                  shadcn/studio
                </a>
                , Made for better web design
              </p>
              <div className='text-muted-foreground *:hover:text-primary flex items-center gap-3 text-sm whitespace-nowrap max-sm:flex-wrap max-sm:justify-center sm:gap-4'>
                <a href='#'>Clients</a>
                <a href='#'>Automations</a>
                <a href='#'>Support</a>
                <a href='#'>Contact</a>
              </div>
            </footer>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </div>
  )
}

export default ApplicationShell
