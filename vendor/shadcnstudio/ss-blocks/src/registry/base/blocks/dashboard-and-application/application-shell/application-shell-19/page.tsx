import type { ReactElement } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbPage } from '@/components/ui/breadcrumb'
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

import SearchDialog from '@/components/shadcn-studio/blocks/dialog-search'
import LanguageDropdown from '@/components/shadcn-studio/blocks/dropdown-language'
import ActivityDialog from '@/components/shadcn-studio/blocks/dialog-activity'
import NotificationDropdown from '@/components/shadcn-studio/blocks/dropdown-notification'
import ProfileDropdown from '@/components/shadcn-studio/blocks/dropdown-profile'

import LogoSvg from '@/assets/svg/logo'

type MenuSubItem = {
  label: string
  href: string
}

type MenuItem = {
  icon: ReactElement
  label: string
  isActive?: boolean
} & (
  | {
      href: string
      items?: never
    }
  | { href?: never; items: MenuSubItem[] }
)

const generalItems: MenuItem[] = [
  {
    icon: (
      <IconPlaceholder
        lucide='LayoutDashboardIcon'
        tabler='IconLayoutDashboard'
        hugeicons='DashboardSquare02Icon'
        phosphor='SquaresFourIcon'
        remixicon='RiDashboardLine'
      />
    ),
    label: 'Dashboard',
    href: '#',
    isActive: true
  },
  {
    icon: (
      <IconPlaceholder
        lucide='ChartPieIcon'
        tabler='IconChartPie2'
        hugeicons='PieChartIcon'
        phosphor='ChartPieIcon'
        remixicon='RiPieChartLine'
      />
    ),
    label: 'Analytics',
    href: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='FileTextIcon'
        tabler='IconFileText'
        hugeicons='File02Icon'
        phosphor='FileTextIcon'
        remixicon='RiFileTextLine'
      />
    ),
    label: 'Reports',
    href: '#'
  }
]

const workspaceItems: MenuItem[] = [
  {
    icon: (
      <IconPlaceholder
        lucide='FolderIcon'
        tabler='IconFolder'
        hugeicons='Folder02Icon'
        phosphor='FolderIcon'
        remixicon='RiFolderLine'
      />
    ),
    label: 'Projects',
    items: [
      { label: 'All Projects', href: '#' },
      { label: 'New Project', href: '#' }
    ]
  },
  {
    icon: (
      <IconPlaceholder
        lucide='ListTodoIcon'
        tabler='IconListDetails'
        hugeicons='ListTodo'
        phosphor='ListChecksIcon'
        remixicon='RiListCheck3'
      />
    ),
    label: 'Tasks',
    href: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='CalendarIcon'
        tabler='IconCalendar'
        hugeicons='Calendar01Icon'
        phosphor='CalendarIcon'
        remixicon='RiCalendarLine'
      />
    ),
    label: 'Calendar',
    href: '#'
  }
]

const teamItems: MenuItem[] = [
  {
    icon: (
      <IconPlaceholder
        lucide='UsersIcon'
        tabler='IconUsers'
        hugeicons='UserMultiple03Icon'
        phosphor='UsersIcon'
        remixicon='RiGroupLine'
      />
    ),
    label: 'Members',
    href: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='ShieldCheckIcon'
        tabler='IconShieldCheck'
        hugeicons='ShieldCheck'
        phosphor='ShieldCheckIcon'
        remixicon='RiShieldCheckLine'
      />
    ),
    label: 'Roles & Permissions',
    href: '#'
  }
]

const settingsItems: MenuItem[] = [
  {
    icon: (
      <IconPlaceholder
        lucide='SettingsIcon'
        tabler='IconSettings'
        hugeicons='SettingsIcon'
        phosphor='GearIcon'
        remixicon='RiSettings3Line'
      />
    ),
    label: 'General',
    href: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='BellIcon'
        tabler='IconBell'
        hugeicons='Notification01Icon'
        phosphor='BellIcon'
        remixicon='RiNotificationLine'
      />
    ),
    label: 'Notifications',
    href: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='CreditCardIcon'
        tabler='IconCreditCard'
        hugeicons='CreditCardIcon'
        phosphor='CreditCardIcon'
        remixicon='RiBankCardLine'
      />
    ),
    label: 'Billing',
    href: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='PlugIcon'
        tabler='IconPlug'
        hugeicons='Plug01Icon'
        phosphor='PlugIcon'
        remixicon='RiPlug3Line'
      />
    ),
    label: 'Integrations',
    href: '#'
  }
]

const SidebarGroupedMenuItems = ({ data, groupLabel }: { data: MenuItem[]; groupLabel?: string }) => {
  return (
    <SidebarGroup>
      {groupLabel && <SidebarGroupLabel>{groupLabel}</SidebarGroupLabel>}
      <SidebarGroupContent>
        <SidebarMenu>
          {data.map(item =>
            item.items ? (
              <Collapsible className='group/collapsible' key={item.label}>
                <SidebarMenuItem>
                  <CollapsibleTrigger
                    render={
                      <SidebarMenuButton
                        tooltip={item.label}
                        className='hover:bg-primary/10 data-active:bg-background/10'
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
                        <SidebarMenuSubItem key={subItem.label}>
                          <SidebarMenuSubButton className='hover:bg-primary/10' render={<a href={subItem.href} />}>
                            {subItem.label}
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      ))}
                    </SidebarMenuSub>
                  </CollapsibleContent>
                </SidebarMenuItem>
              </Collapsible>
            ) : (
              <SidebarMenuItem key={item.label}>
                <SidebarMenuButton
                  isActive={item.isActive}
                  tooltip={item.label}
                  className='hover:bg-primary/10 data-active:bg-primary/10'
                  render={<a href={item.href} />}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )
          )}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}

const ApplicationShell = () => {
  return (
    <div className='bg-muted flex h-dvh w-full overflow-hidden'>
      <SidebarProvider className='bg-muted has-data-[variant=inset]:bg-muted'>
        <Sidebar
          collapsible='icon'
          variant='inset'
          className='bg-muted *:data-[slot="sidebar-inner"]:bg-muted group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4)))]! data-[slot="sidebar-container"]:border-0!'
        >
          <SidebarHeader>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton size='lg' className='gap-2.5 bg-transparent! [&>svg]:size-8' render={<a href='#' />}>
                  <LogoSvg className='[&_rect]:fill-sidebar [&_rect:first-child]:fill-primary' />
                  <div className='flex flex-col items-start'>
                    <span className='text-lg font-semibold text-nowrap'>Shadcn Studio</span>
                    <span className='text-muted-foreground text-xs font-light text-nowrap'>Dashboard Template</span>
                  </div>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroupedMenuItems data={generalItems} groupLabel='General' />
            <div className='hidden group-data-[collapsible=icon]:block' aria-hidden='true'>
              <Separator className='my-2' />
            </div>
            <SidebarGroupedMenuItems data={workspaceItems} groupLabel='Workspace' />
            <div className='hidden group-data-[collapsible=icon]:block' aria-hidden='true'>
              <Separator className='my-2' />
            </div>
            <SidebarGroupedMenuItems data={teamItems} groupLabel='Team' />
            <div className='hidden group-data-[collapsible=icon]:block' aria-hidden='true'>
              <Separator className='my-2' />
            </div>
            <SidebarGroupedMenuItems data={settingsItems} groupLabel='Settings' />
          </SidebarContent>
          <SidebarFooter className='group-data-[collapsible=icon]:-rotate-90'>
            <Button
              size='sm'
              className='hidden group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:w-fit'
              render={<a href='#' />}
              nativeButton={false}
            >
              Visit site
            </Button>
            <div className='group-data-[collapsible=icon]:hidden'>
              <a
                href='#'
                className='group/home-card relative isolate flex h-36 flex-col justify-between overflow-hidden rounded-xl p-4 shadow-sm transition-shadow duration-300 hover:shadow-lg'
              >
                <img
                  src='https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/dashboard-shell/bg-landscape.png?width=280&format=auto'
                  alt=''
                  loading='lazy'
                  aria-hidden='true'
                  className='absolute inset-0 -z-20 size-full object-cover transition-transform duration-500 ease-out group-hover/home-card:scale-110'
                />
                <div className='from-foreground/60 absolute inset-0 -z-10 bg-linear-to-b from-75% to-transparent' />
                <div>
                  <p className='text-base font-semibold text-white'>Visit Website</p>
                  <p className='text-xs text-white/80'>Explore the landing experience</p>
                </div>
                <span className='bg-primary text-primary-foreground ml-auto flex size-8 shrink-0 items-center justify-center rounded-full shadow transition-transform duration-300 group-hover/home-card:translate-x-1'>
                  <IconPlaceholder
                    lucide='ArrowRightIcon'
                    tabler='IconArrowRight'
                    hugeicons='ArrowRightIcon'
                    phosphor='ArrowRightIcon'
                    remixicon='RiArrowRightLine'
                    className='size-4'
                  />
                </span>
              </a>
            </div>
          </SidebarFooter>
        </Sidebar>
        <div className='bg-card flex flex-1 flex-col overflow-hidden md:mt-4 md:rounded-tl-xl md:border'>
          <header className='bg-card sticky top-0 z-50 rounded-t-xl border-b'>
            <div className='flex items-center gap-2 px-4 py-2'>
              <div className='flex min-w-0 items-center gap-2'>
                <SidebarTrigger className='[&_svg]:size-5!' />
                <Separator orientation='vertical' className='h-5! data-vertical:self-center' />
                <Breadcrumb className='max-lg:hidden'>
                  <BreadcrumbList>
                    <BreadcrumbItem>
                      <BreadcrumbPage>Dashboard</BreadcrumbPage>
                    </BreadcrumbItem>
                  </BreadcrumbList>
                </Breadcrumb>
              </div>
              <div className='flex flex-1 justify-center px-2'>
                <SearchDialog
                  className='w-full max-w-md'
                  trigger={
                    <>
                      <Button
                        variant='outline'
                        size='sm'
                        className='text-muted-foreground! hidden w-full max-w-md justify-start gap-2 px-2.5 font-normal sm:flex'
                      >
                        <IconPlaceholder
                          lucide='SearchIcon'
                          tabler='IconSearch'
                          hugeicons='SearchIcon'
                          phosphor='MagnifyingGlassIcon'
                          remixicon='RiSearchLine'
                          className='size-4'
                        />
                        <span>Search...</span>
                      </Button>
                      <Button variant='ghost' size='icon' className='sm:hidden'>
                        <IconPlaceholder
                          lucide='SearchIcon'
                          tabler='IconSearch'
                          hugeicons='SearchIcon'
                          phosphor='MagnifyingGlassIcon'
                          remixicon='RiSearchLine'
                        />
                        <span className='sr-only'>Search</span>
                      </Button>
                    </>
                  }
                />
              </div>
              <div className='flex items-center gap-1.5'>
                <LanguageDropdown
                  trigger={
                    <Button variant='ghost' size='icon'>
                      <IconPlaceholder
                        lucide='LanguagesIcon'
                        tabler='IconLanguage'
                        hugeicons='LanguageCircleIcon'
                        phosphor='TranslateIcon'
                        remixicon='RiTranslate2'
                      />
                      <span className='sr-only'>Language</span>
                    </Button>
                  }
                />
                <ActivityDialog
                  trigger={
                    <Button variant='ghost' size='icon'>
                      <IconPlaceholder
                        lucide='ActivityIcon'
                        tabler='IconActivity'
                        hugeicons='WaveTriangleIcon'
                        phosphor='Pulse'
                        remixicon='RiPulseLine'
                      />
                      <span className='sr-only'>Activity</span>
                    </Button>
                  }
                />
                <NotificationDropdown
                  trigger={
                    <Button variant='ghost' size='icon' className='relative'>
                      <IconPlaceholder
                        lucide='BellIcon'
                        tabler='IconBell'
                        hugeicons='Notification01Icon'
                        phosphor='BellIcon'
                        remixicon='RiNotificationLine'
                      />
                      <span className='bg-destructive absolute top-[14%] right-[23%] size-2 rounded-full' />
                      <span className='sr-only'>Notifications</span>
                    </Button>
                  }
                />
                <ProfileDropdown
                  trigger={
                    <Button variant='ghost' size='icon' className='rounded-full' aria-label='Open profile menu'>
                      <Avatar className='size-8'>
                        <AvatarImage src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-1.png' />
                        <AvatarFallback>JD</AvatarFallback>
                      </Avatar>
                    </Button>
                  }
                />
              </div>
            </div>
          </header>
          <div className='flex min-h-0 flex-1 flex-col overflow-y-auto'>
            <main className='flex-1 p-4 sm:p-6'>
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
                <a href='#'>Help Center</a>
                <a href='#'>Privacy</a>
                <a href='#'>Terms</a>
              </div>
            </footer>
          </div>
        </div>
      </SidebarProvider>
    </div>
  )
}

export default ApplicationShell
