import type { ReactElement } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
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
import FacebookIcon from '@/assets/svg/facebook-icon'
import InstagramIcon from '@/assets/svg/instagram-icon'
import LinkedinIcon from '@/assets/svg/linkedin-icon'
import TwitterIcon from '@/assets/svg/twitter-icon'

type MenuSubItem = {
  label: string
  href: string
  badge?: string
}

type MenuItem = {
  icon: ReactElement
  label: string
} & (
  | {
      href: string
      badge?: string
      items?: never
    }
  | { href?: never; badge?: never; items: MenuSubItem[] }
)

const menuItems: MenuItem[] = [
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
    label: 'Dashboard',
    href: '#'
  }
]

const pagesItems: MenuItem[] = [
  {
    icon: (
      <IconPlaceholder
        lucide='CircleUserIcon'
        tabler='IconUserCircle'
        hugeicons='UserCircle02Icon'
        phosphor='UserCircleIcon'
        remixicon='RiAccountCircleLine'
      />
    ),
    label: 'User Profile',
    href: '#'
  },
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
    label: 'Account Settings',
    href: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='CircleQuestionMarkIcon'
        tabler='IconHelp'
        hugeicons='HelpCircleIcon'
        phosphor='QuestionIcon'
        remixicon='RiQuestionLine'
      />
    ),
    label: 'FAQ',
    href: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='DollarSignIcon'
        tabler='IconCurrencyDollar'
        hugeicons='Dollar02Icon'
        phosphor='CurrencyDollarIcon'
        remixicon='RiMoneyDollarCircleLine'
      />
    ),
    label: 'Pricing',
    href: '#',
    badge: '3'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='LayoutGridIcon'
        tabler='IconLayoutGrid'
        hugeicons='GridViewIcon'
        phosphor='SquaresFourIcon'
        remixicon='RiFunctionLine'
      />
    ),
    label: 'Misc',
    items: [
      { label: 'Error', href: '#' },
      { label: 'Coming Soon', href: '#' },
      { label: 'Not Authorized', href: '#' },
      { label: 'Under Maintenance', href: '#' }
    ]
  },
  {
    icon: (
      <IconPlaceholder
        lucide='LockKeyholeIcon'
        tabler='IconLock'
        hugeicons='SquareLock02Icon'
        phosphor='LockKeyIcon'
        remixicon='RiLockLine'
      />
    ),
    label: 'Authentication',
    items: [
      { label: 'Login', href: '#' },
      { label: 'Register', href: '#' },
      { label: 'Verify Email', href: '#' },
      { label: 'Forget Password', href: '#' },
      { label: 'Reset Password', href: '#' },
      { label: 'Two Steps', href: '#' }
    ]
  },
  {
    icon: (
      <IconPlaceholder
        lucide='LayoutListIcon'
        tabler='IconListDetails'
        hugeicons='ParagraphBulletsPoint01Icon'
        phosphor='ListBulletsIcon'
        remixicon='RiListCheck2'
      />
    ),
    label: 'Wizard Examples',
    items: [
      { label: 'Checkout', href: '#' },
      { label: 'Property Listing', href: '#' },
      { label: 'Create Deal', href: '#' }
    ]
  },
  {
    icon: (
      <IconPlaceholder
        lucide='CopyIcon'
        tabler='IconCopy'
        hugeicons='CopyIcon'
        phosphor='CopyIcon'
        remixicon='RiFileCopyLine'
      />
    ),
    label: 'Modal Examples',
    href: '#'
  }
]

const chartMapsItems: MenuItem[] = [
  {
    icon: (
      <IconPlaceholder
        lucide='ChartLineIcon'
        tabler='IconChartLine'
        hugeicons='Chart03Icon'
        phosphor='ChartLineIcon'
        remixicon='RiLineChartLine'
      />
    ),
    label: 'Charts',
    href: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='MapPinIcon'
        tabler='IconMapPin'
        hugeicons='Location01Icon'
        phosphor='MapPinIcon'
        remixicon='RiMapPinLine'
      />
    ),
    label: 'Maps',
    href: '#'
  }
]

const applicationsItems: MenuItem[] = [
  {
    icon: (
      <IconPlaceholder
        lucide='MailIcon'
        tabler='IconMail'
        hugeicons='MailIcon'
        phosphor='EnvelopeIcon'
        remixicon='RiMailLine'
      />
    ),
    label: 'Email',
    href: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='MessageSquareTextIcon'
        tabler='IconMessage'
        hugeicons='Chat01Icon'
        phosphor='ChatTextIcon'
        remixicon='RiMessageLine'
      />
    ),
    label: 'Chat',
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
    label: 'Users',
    items: [
      { label: 'List', href: '#' },
      { label: 'View', href: '#' }
    ]
  },
  {
    icon: (
      <IconPlaceholder
        lucide='ShieldCheckIcon'
        tabler='IconShieldCheck'
        hugeicons='ShieldCheck'
        phosphor='ShieldCheckIcon'
        remixicon='RiShieldKeyholeLine'
      />
    ),
    label: 'Roles & Permissions',
    items: [
      { label: 'Roles', href: '#', badge: '4' },
      { label: 'Permissions', href: '#' }
    ]
  },
  {
    icon: (
      <IconPlaceholder
        lucide='CalendarIcon'
        tabler='IconCalendar'
        hugeicons='Calendar04Icon'
        phosphor='CalendarBlankIcon'
        remixicon='RiCalendarLine'
      />
    ),
    label: 'Calendar',
    href: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='FolderIcon'
        tabler='IconFolder'
        hugeicons='Folder01Icon'
        phosphor='FolderIcon'
        remixicon='RiFolderLine'
      />
    ),
    label: 'File Manager',
    href: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='LayoutGridIcon'
        tabler='IconLayoutGrid'
        hugeicons='GridViewIcon'
        phosphor='SquaresFourIcon'
        remixicon='RiFunctionLine'
      />
    ),
    label: 'Kanban',
    href: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='TrendingUpIcon'
        tabler='IconTrendingUp'
        hugeicons='TradeUpIcon'
        phosphor='TrendUpIcon'
        remixicon='RiArrowRightUpLongLine'
      />
    ),
    label: 'Point of Sale',
    items: [
      { label: 'New Order', href: '#' },
      { label: 'Order List', href: '#' },
      { label: 'Customers', href: '#' }
    ]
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
                  <CollapsibleTrigger asChild>
                    <SidebarMenuButton tooltip={item.label}>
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
                      {item.items.map(subItem => (
                        <SidebarMenuSubItem key={subItem.label}>
                          <SidebarMenuSubButton className='justify-between' asChild>
                            <a href={subItem.href}>
                              {subItem.label}
                              {subItem.badge && (
                                <span className='bg-primary/10 flex h-5 min-w-5 items-center justify-center rounded-full text-xs'>
                                  {subItem.badge}
                                </span>
                              )}
                            </a>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      ))}
                    </SidebarMenuSub>
                  </CollapsibleContent>
                </SidebarMenuItem>
              </Collapsible>
            ) : (
              <SidebarMenuItem key={item.label}>
                <SidebarMenuButton tooltip={item.label} asChild>
                  <a href={item.href}>
                    {item.icon}
                    <span>{item.label}</span>
                  </a>
                </SidebarMenuButton>
                {item.badge && (
                  <SidebarMenuBadge className='bg-primary/10 top-1/2! right-2 -translate-y-1/2! rounded-full'>
                    {item.badge}
                  </SidebarMenuBadge>
                )}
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
    <div className='flex min-h-dvh w-full'>
      <SidebarProvider>
        <Sidebar collapsible='icon'>
          <SidebarHeader>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton size='lg' className='gap-2.5 bg-transparent! [&>svg]:size-8' asChild>
                  <a href='#'>
                    <LogoSvg className='[&_rect]:fill-sidebar [&_rect:first-child]:fill-primary' />
                    <div className='flex flex-col items-start'>
                      <span className='text-lg font-semibold'>shadcn/studio</span>
                      <span className='text-xs font-light'>Dashboard Template</span>
                    </div>
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroupedMenuItems data={menuItems} />
            <SidebarGroupedMenuItems data={pagesItems} groupLabel='Pages' />
            <SidebarGroupedMenuItems data={chartMapsItems} groupLabel='Charts & Maps' />
            <SidebarGroupedMenuItems data={applicationsItems} groupLabel='Applications' />
          </SidebarContent>
        </Sidebar>
        <div className='flex flex-1 flex-col'>
          <header className='before:bg-background/60 sticky top-0 z-50 before:absolute before:inset-0 before:mask-[linear-gradient(var(--card),var(--card)_18%,transparent_100%)] before:backdrop-blur-md'>
            <div className='bg-card relative z-51 mx-auto mt-3 flex w-[calc(100%-2rem)] max-w-308 items-center justify-between rounded-xl border px-6 py-2 shadow-sm sm:w-[calc(100%-3rem)]'>
              <div className='flex items-center gap-1.5 sm:gap-4'>
                <SidebarTrigger className='[&_svg]:size-5!' />
                <Separator orientation='vertical' className='hidden h-4! data-vertical:self-center sm:block' />
                <SearchDialog
                  className='w-full max-w-72'
                  trigger={
                    <>
                      <Button
                        variant='ghost'
                        className='text-muted-foreground! w-full justify-start bg-transparent! px-0! font-normal active:not-aria-[haspopup]:translate-y-0 max-sm:hidden'
                      >
                        <IconPlaceholder
                          lucide='SearchIcon'
                          tabler='IconSearch'
                          hugeicons='SearchIcon'
                          phosphor='MagnifyingGlassIcon'
                          remixicon='RiSearchLine'
                          className='size-4'
                        />
                        <span>Type to search...</span>
                      </Button>

                      <Button variant='ghost' size='icon-lg' className='sm:hidden'>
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
                    <Button variant='ghost' size='icon-lg'>
                      <IconPlaceholder
                        lucide='LanguagesIcon'
                        tabler='IconLanguage'
                        hugeicons='LanguageCircleIcon'
                        phosphor='TranslateIcon'
                        remixicon='RiTranslate2'
                      />
                    </Button>
                  }
                />
                <ActivityDialog
                  trigger={
                    <Button variant='ghost' size='icon-lg'>
                      <IconPlaceholder
                        lucide='ActivityIcon'
                        tabler='IconActivity'
                        hugeicons='WaveTriangleIcon'
                        phosphor='Pulse'
                        remixicon='RiPulseLine'
                      />
                    </Button>
                  }
                />
                <NotificationDropdown
                  trigger={
                    <Button variant='ghost' size='icon-lg' className='relative'>
                      <IconPlaceholder
                        lucide='BellIcon'
                        tabler='IconBell'
                        hugeicons='Notification01Icon'
                        phosphor='BellIcon'
                        remixicon='RiNotificationLine'
                      />
                      <span className='bg-destructive absolute top-[14%] right-[23%] size-2 rounded-full' />
                    </Button>
                  }
                />
                <ProfileDropdown
                  trigger={
                    <Button variant='ghost' size='icon-lg'>
                      <Avatar className='size-[inherit] rounded-[inherit] after:rounded-[inherit]'>
                        <AvatarImage
                          src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-1.png'
                          className='rounded-[inherit]'
                        />
                        <AvatarFallback className='rounded-[inherit]'>JD</AvatarFallback>
                      </Avatar>
                    </Button>
                  }
                />
              </div>
            </div>
          </header>
          <main className='mx-auto size-full max-w-7xl flex-1 px-4 py-6 sm:px-6'>
            <Card className='h-250'>
              <CardContent className='h-full'>
                <div className='h-full rounded-md border bg-[repeating-linear-gradient(45deg,var(--muted),var(--muted)_1px,var(--card)_2px,var(--card)_15px)]' />
              </CardContent>
            </Card>
          </main>
          <footer>
            <div className='text-muted-foreground mx-auto flex size-full max-w-7xl items-center justify-between gap-3 px-4 py-3 max-sm:flex-col sm:gap-6 sm:px-6'>
              <p className='text-sm text-balance max-sm:text-center'>
                {`©${new Date().getFullYear()}`}{' '}
                <a href='#' className='text-primary'>
                  shadcn/studio
                </a>
                , Made for better web design
              </p>
              <div className='flex items-center gap-5'>
                <a href='#'>
                  <FacebookIcon className='size-4' />
                </a>
                <a href='#'>
                  <InstagramIcon className='size-4' />
                </a>
                <a href='#'>
                  <LinkedinIcon className='size-4' />
                </a>
                <a href='#'>
                  <TwitterIcon className='size-4' />
                </a>
              </div>
            </div>
          </footer>
        </div>
      </SidebarProvider>
    </div>
  )
}

export default ApplicationShell
