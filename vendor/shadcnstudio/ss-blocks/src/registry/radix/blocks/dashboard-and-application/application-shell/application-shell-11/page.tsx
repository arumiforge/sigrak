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
  SidebarFooter,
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
        lucide='LayoutDashboardIcon'
        tabler='IconLayoutDashboard'
        hugeicons='DashboardSquare02Icon'
        phosphor='SquaresFourIcon'
        remixicon='RiDashboardLine'
      />
    ),
    label: 'Dashboard',
    href: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='PackagePlusIcon'
        tabler='IconPackage'
        hugeicons='PackageAddIcon'
        phosphor='Package'
        remixicon='RiBox3Line'
      />
    ),
    label: 'New Order',
    href: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='PackageIcon'
        tabler='IconPackage'
        hugeicons='PackageIcon'
        phosphor='PackageIcon'
        remixicon='RiBox1Line'
      />
    ),
    label: 'Inventory',
    href: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='SquarePercentIcon'
        tabler='IconSquarePercentage'
        hugeicons='PercentSquareIcon'
        phosphor='SealPercentIcon'
        remixicon='RiDiscountPercentLine'
      />
    ),
    label: 'Discount',
    href: '#',
    badge: '2'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='LayoutPanelLeftIcon'
        tabler='IconLayout'
        hugeicons='LayoutPanelLeft'
        phosphor='LayoutIcon'
        remixicon='RiLayoutLeftLine'
      />
    ),
    label: 'Ordering Table',
    href: '#'
  },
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
    label: 'Customers',
    items: [
      { label: 'Customer List', href: '#' },
      { label: 'Customer Groups', href: '#' }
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
    label: 'Order List',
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
    label: 'Staff Management',
    href: '#'
  }
]

const usefulPagesItems: MenuItem[] = [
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
    label: 'Help Center',
    href: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='ListChecksIcon'
        tabler='IconListCheck'
        hugeicons='ListChecks'
        phosphor='ListChecksIcon'
        remixicon='RiListCheck'
      />
    ),
    label: 'Products',
    items: [
      { label: 'All Products', href: '#' },
      { label: 'Categories', href: '#', badge: '6' },
      { label: 'Add Product', href: '#' }
    ]
  },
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
    label: 'Customer Management',
    href: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='ReceiptTextIcon'
        tabler='IconReceipt'
        hugeicons='ReceiptTextIcon'
        phosphor='ReceiptIcon'
        remixicon='RiReceiptLine'
      />
    ),
    label: 'Billing & Payment',
    href: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='StarIcon'
        tabler='IconStar'
        hugeicons='StarIcon'
        phosphor='StarIcon'
        remixicon='RiStarLine'
      />
    ),
    label: 'Feedback & Reviews',
    href: '#'
  }
]

const SidebarGroupedMenuItems = ({ data, groupLabel }: { data: MenuItem[]; groupLabel?: string }) => {
  return (
    <SidebarGroup className='pr-4 pl-0'>
      {groupLabel && <SidebarGroupLabel className='px-4'>{groupLabel}</SidebarGroupLabel>}
      <SidebarGroupContent>
        <SidebarMenu>
          {data.map(item =>
            item.items ? (
              <Collapsible className='group/collapsible' key={item.label}>
                <SidebarMenuItem>
                  <CollapsibleTrigger asChild>
                    <SidebarMenuButton
                      tooltip={item.label}
                      className='rounded-l-0 rounded-r-full pr-2 pl-4 group-data-[collapsible=icon]:w-10! group-data-[collapsible=icon]:pl-4!'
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
                    <SidebarMenuSub className='ml-5.5'>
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
                <SidebarMenuButton
                  tooltip={item.label}
                  className='rounded-l-0 rounded-r-full pr-2 pl-4 group-data-[collapsible=icon]:w-10! group-data-[collapsible=icon]:pl-4!'
                  asChild
                >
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
                    <span className='text-xl font-semibold'>Food Point</span>
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroupedMenuItems data={menuItems} />
            <SidebarGroupedMenuItems data={usefulPagesItems} groupLabel='Useful Pages' />
          </SidebarContent>
          <SidebarFooter className='[[data-state=collapsed]_&]:hidden'>
            <div className='relative flex flex-col gap-4 overflow-hidden rounded-md border p-4'>
              <svg
                width='157'
                height='136'
                viewBox='0 0 157 136'
                fill='none'
                xmlns='http://www.w3.org/2000/svg'
                className='absolute top-0 left-0 blur-xl'
              >
                <g opacity='0.5' filter='url(#filter0_f_16461_129124)'>
                  <circle cx='56.5' cy='41' r='60' fill='var(--primary)' fillOpacity='0.4' />
                </g>
                <defs>
                  <filter
                    id='filter0_f_16461_129124'
                    x='-43.5'
                    y='-59'
                    width='200'
                    height='200'
                    filterUnits='userSpaceOnUse'
                    colorInterpolationFilters='sRGB'
                  >
                    <feFlood floodOpacity='0' result='BackgroundImageFix' />
                    <feBlend mode='normal' in='SourceGraphic' in2='BackgroundImageFix' result='shape' />
                    <feGaussianBlur stdDeviation='20' result='effect1_foregroundBlur_16461_129124' />
                  </filter>
                </defs>
              </svg>
              <div className='z-1 flex justify-between gap-4'>
                <Avatar className='rounded-sm shadow-lg after:rounded-sm'>
                  <AvatarFallback className='bg-sidebar text-foreground rounded-[inherit]'>
                    <IconPlaceholder
                      lucide='PizzaIcon'
                      tabler='IconPizza'
                      hugeicons='Pizza01Icon'
                      phosphor='PizzaIcon'
                      remixicon='RiCake2Line'
                      className='size-4'
                    />
                  </AvatarFallback>
                </Avatar>
                <IconPlaceholder
                  lucide='MoreVerticalIcon'
                  tabler='IconDotsVertical'
                  hugeicons='MoreVerticalCircle01Icon'
                  phosphor='DotsThreeVerticalIcon'
                  remixicon='RiMore2Line'
                />
              </div>
              <div className='z-1 flex items-center justify-between gap-4'>
                <div className='whitespace-nowrap'>
                  <p className='mb-2 text-sm'>Today&apos;s order</p>
                  <p className='text-xl font-semibold'>234</p>
                </div>
                <div className='*:data-[slot=avatar]:ring-background flex -space-x-4 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:grayscale'>
                  <Avatar>
                    <AvatarImage src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-1.png' alt='John Doe' />
                    <AvatarFallback>JD</AvatarFallback>
                  </Avatar>
                  <Avatar>
                    <AvatarImage src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-2.png' alt='Fanny Hansen' />
                    <AvatarFallback>FH</AvatarFallback>
                  </Avatar>
                  <Avatar>
                    <AvatarImage src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-3.png' alt='Todd Payne' />
                    <AvatarFallback>TP</AvatarFallback>
                  </Avatar>
                  <Avatar>
                    <AvatarImage
                      src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-4.png'
                      alt='Cecilia Manning'
                    />
                    <AvatarFallback>CM</AvatarFallback>
                  </Avatar>
                </div>
              </div>
            </div>
          </SidebarFooter>
        </Sidebar>
        <div className='flex flex-1 flex-col'>
          <header className='bg-card sticky top-0 z-50 border-b'>
            <div className='mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-2 sm:px-6'>
              <div className='flex items-center gap-4'>
                <SidebarTrigger className='[&_svg]:size-5!' />
                <Separator
                  orientation='vertical'
                  className='hidden h-4! data-vertical:self-center sm:block md:max-lg:hidden'
                />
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
                    <Button
                      variant='ghost'
                      className='h-full gap-2 border-0 p-0! hover:bg-transparent focus:bg-transparent focus-visible:ring-0 aria-expanded:bg-transparent'
                    >
                      <Avatar size='lg' className='rounded-lg after:rounded-[inherit]'>
                        <AvatarImage
                          src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-1.png'
                          className='rounded-[inherit]'
                        />
                        <AvatarFallback className='rounded-[inherit]'>JD</AvatarFallback>
                      </Avatar>
                      <div className='hidden flex-col items-start gap-0.5 sm:flex'>
                        <span className='text-sm font-medium'>John Doe</span>
                        <span className='text-muted-foreground text-xs'>Admin</span>
                      </div>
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
            <div className='text-muted-foreground mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 max-sm:flex-col sm:gap-6 sm:px-6'>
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
