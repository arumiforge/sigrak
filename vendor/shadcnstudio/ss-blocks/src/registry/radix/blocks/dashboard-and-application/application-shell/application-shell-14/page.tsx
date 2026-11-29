import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from '@/components/ui/breadcrumb'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle
} from '@/components/ui/navigation-menu'
import { cn } from '@/lib/utils'

import LogoSvg from '@/assets/svg/logo'
import SearchDialog from '@/components/shadcn-studio/blocks/dialog-search'
import LanguageDropdown from '@/components/shadcn-studio/blocks/dropdown-language'
import ActivityDialog from '@/components/shadcn-studio/blocks/dialog-activity'
import NotificationDropdown from '@/components/shadcn-studio/blocks/dropdown-notification'
import ProfileDropdown from '@/components/shadcn-studio/blocks/dropdown-profile'
import MenuSheet from '@/components/shadcn-studio/blocks/menu-sheet'
import type { NavigationSection } from '@/components/shadcn-studio/blocks/menu-sheet'

const navigationData: NavigationSection[] = [
  {
    title: 'Job List',
    icon: (
      <IconPlaceholder
        lucide='ListOrderedIcon'
        tabler='IconListNumbers'
        hugeicons='ListOrdered'
        phosphor='ListNumbersIcon'
        remixicon='RiListOrdered2'
        className='text-foreground size-4 shrink-0'
      />
    ),
    items: [
      { title: 'All Jobs', href: '#' },
      { title: 'Active Jobs', href: '#' },
      { title: 'Inactive Jobs', href: '#' },
      { title: 'Pending Jobs', href: '#' },
      { title: 'Completed Jobs', href: '#' },
      { title: 'Cancelled Jobs', href: '#' },
      { title: 'Archived Jobs', href: '#' }
    ]
  },
  {
    title: 'Create Job',
    icon: (
      <IconPlaceholder
        lucide='FilePlus2Icon'
        tabler='IconFilePlus'
        hugeicons='FilePlusIcon'
        phosphor='FilePlusIcon'
        remixicon='RiFileAddLine'
        className='text-foreground size-4 shrink-0'
      />
    ),
    items: [
      { title: 'New Job', href: '#' },
      { title: 'Job Template', href: '#' },
      { title: 'Schedule Job', href: '#' }
    ]
  },
  {
    title: 'Clients',
    icon: (
      <IconPlaceholder
        lucide='UsersIcon'
        tabler='IconUsers'
        hugeicons='UserMultiple03Icon'
        phosphor='UsersIcon'
        remixicon='RiGroupLine'
        className='text-foreground size-4 shrink-0'
      />
    ),
    items: [
      { title: 'All Clients', href: '#' },
      { title: 'Add New Client', href: '#' },
      { title: 'Client Groups', href: '#' },
      { title: 'Client Feedbacks', href: '#' }
    ]
  },
  {
    title: 'Settings',
    href: '#',
    icon: (
      <IconPlaceholder
        lucide='SettingsIcon'
        tabler='IconSettings'
        hugeicons='SettingsIcon'
        phosphor='GearIcon'
        remixicon='RiSettings3Line'
        className='text-foreground size-4 shrink-0'
      />
    )
  },
  {
    title: 'Billing & Invoice',
    href: '#',
    icon: (
      <IconPlaceholder
        lucide='DollarSignIcon'
        tabler='IconCurrencyDollar'
        hugeicons='Dollar02Icon'
        phosphor='CurrencyDollarIcon'
        remixicon='RiMoneyDollarCircleLine'
        className='text-foreground size-4 shrink-0'
      />
    )
  }
]

const ApplicationShell = () => {
  return (
    <div className='flex min-h-dvh flex-col'>
      <header className='bg-card sticky top-0 z-50 border-b'>
        <div className='border-b bg-black text-white'>
          <div className='mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3 sm:px-6'>
            <div className='flex items-center gap-4'>
              <MenuSheet
                logoName='Job Management'
                navigationData={navigationData}
                trigger={
                  <Button
                    variant='outline'
                    size='icon-lg'
                    className='inline-flex border-white! bg-black hover:bg-white/20! aria-expanded:bg-white/20 lg:hidden'
                  >
                    <IconPlaceholder
                      lucide='MenuIcon'
                      tabler='IconMenu2'
                      hugeicons='Menu01Icon'
                      phosphor='ListIcon'
                      remixicon='RiMenuLine'
                      className='text-white'
                    />
                    <span className='sr-only'>Menu</span>
                  </Button>
                }
              />
              <a href='#'>
                <div className='flex items-center'>
                  <LogoSvg className='size-8.5 [&_line]:stroke-black [&_path]:stroke-black [&_rect]:fill-white' />
                  <span className='ml-2.5 hidden text-xl font-semibold sm:block'>Job Management</span>
                </div>
              </a>
            </div>
            <SearchDialog
              className='hidden w-full max-w-72 lg:block'
              trigger={
                <Button className='bg-secondary/20 text-muted hover:bg-secondary/20 aria-expanded:bg-secondary aria-expanded:text-muted w-full justify-start font-normal active:not-aria-[haspopup]:translate-y-0'>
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
              }
            />
            <div className='flex items-center gap-1.5'>
              <SearchDialog
                className='block lg:hidden'
                trigger={
                  <Button variant='ghost' size='icon-lg'>
                    <IconPlaceholder
                      lucide='SearchIcon'
                      tabler='IconSearch'
                      hugeicons='SearchIcon'
                      phosphor='MagnifyingGlassIcon'
                      remixicon='RiSearchLine'
                    />
                    <span className='sr-only'>Search</span>
                  </Button>
                }
              />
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
                  <Button size='icon-lg' variant='ghost' className='h-full p-0'>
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
        </div>
        <div className='mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-1.5 sm:px-6'>
          <NavigationMenu viewport={false} className='hidden lg:block'>
            <NavigationMenuList className='flex-wrap justify-start gap-1.5'>
              {navigationData.map(navItem => {
                if (navItem.href) {
                  // Root link item
                  return (
                    <NavigationMenuItem key={navItem.title}>
                      <NavigationMenuLink
                        href={navItem.href}
                        className={cn(navigationMenuTriggerStyle(), 'flex flex-row items-center gap-1.5')}
                      >
                        {navItem.icon}
                        {navItem.title}
                      </NavigationMenuLink>
                    </NavigationMenuItem>
                  )
                }

                // Section with dropdown
                return (
                  <NavigationMenuItem key={navItem.title}>
                    <NavigationMenuTrigger className='gap-1.5'>
                      {navItem.icon}
                      {navItem.title}
                    </NavigationMenuTrigger>
                    <NavigationMenuContent className='data-[motion=from-start]:slide-in-from-left-30! data-[motion=to-start]:slide-out-to-left-30! data-[motion=from-end]:slide-in-from-right-30! data-[motion=to-end]:slide-out-to-right-30! absolute w-auto'>
                      <ul className='grid w-38 gap-4'>
                        <li>
                          {navItem.items?.map(item => (
                            <NavigationMenuLink key={item.title} href={item.href}>
                              {item.title}
                            </NavigationMenuLink>
                          ))}
                        </li>
                      </ul>
                    </NavigationMenuContent>
                  </NavigationMenuItem>
                )
              })}
            </NavigationMenuList>
          </NavigationMenu>
          <Button size='lg'>Apply Now</Button>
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
        <div className='mx-auto flex size-full max-w-7xl items-center justify-between gap-3 p-4 max-md:flex-col sm:px-6'>
          <p className='text-muted-foreground text-center text-sm text-balance'>
            {`©${new Date().getFullYear()}`}{' '}
            <a href='#' className='text-primary'>
              shadcn/studio
            </a>
            , Made for better web design
          </p>
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href='#'>Home</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink href='#'>Pages</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>Portfolio</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
      </footer>
    </div>
  )
}

export default ApplicationShell
