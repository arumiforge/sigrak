import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle
} from '@/components/ui/navigation-menu'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from '@/components/ui/breadcrumb'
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
    title: 'Dashboard',
    icon: (
      <IconPlaceholder
        lucide='ChartPieIcon'
        tabler='IconChartPie2'
        hugeicons='PieChartIcon'
        phosphor='ChartPieIcon'
        remixicon='RiPieChartLine'
        className='text-foreground size-4 shrink-0'
      />
    ),
    href: '#'
  },
  {
    title: 'Booking',
    icon: (
      <IconPlaceholder
        lucide='CalendarCheckIcon'
        tabler='IconCalendarCheck'
        hugeicons='Appointment02Icon'
        phosphor='CalendarCheckIcon'
        remixicon='RiCalendarCheckLine'
        className='text-foreground size-4 shrink-0'
      />
    ),
    href: '#'
  },
  {
    title: 'Buy Cars',
    icon: (
      <IconPlaceholder
        lucide='CarIcon'
        tabler='IconCar'
        hugeicons='Car03Icon'
        phosphor='CarProfileIcon'
        remixicon='RiCarLine'
        className='text-foreground size-4 shrink-0'
      />
    ),
    href: '#'
  },
  {
    title: 'Sell Cars',
    icon: (
      <IconPlaceholder
        lucide='CarIcon'
        tabler='IconCar'
        hugeicons='Car03Icon'
        phosphor='CarProfileIcon'
        remixicon='RiCarLine'
        className='text-foreground size-4 shrink-0'
      />
    ),
    href: '#'
  },
  {
    title: 'Services',
    icon: (
      <IconPlaceholder
        lucide='WrenchIcon'
        tabler='IconTool'
        hugeicons='Wrench01Icon'
        phosphor='WrenchIcon'
        remixicon='RiWrenchLine'
        className='text-foreground size-4 shrink-0'
      />
    ),
    href: '#'
  },
  {
    title: 'Settings',
    icon: (
      <IconPlaceholder
        lucide='SettingsIcon'
        tabler='IconSettings'
        hugeicons='SettingsIcon'
        phosphor='GearIcon'
        remixicon='RiSettings3Line'
        className='text-foreground size-4 shrink-0'
      />
    ),
    href: '#'
  }
]

const ApplicationShell = () => {
  return (
    <div className='flex min-h-dvh flex-col'>
      <header className='bg-card sticky top-0 z-50 border-b'>
        <div className='border-b'>
          <div className='mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3 sm:px-6'>
            <div className='flex items-center gap-4'>
              <MenuSheet
                logoName='Automobile'
                navigationData={navigationData}
                trigger={
                  <Button variant='outline' size='icon-lg' className='inline-flex lg:hidden'>
                    <IconPlaceholder
                      lucide='MenuIcon'
                      tabler='IconMenu2'
                      hugeicons='Menu01Icon'
                      phosphor='ListIcon'
                      remixicon='RiMenuLine'
                    />
                    <span className='sr-only'>Menu</span>
                  </Button>
                }
              />
              <a href='#'>
                <div className='flex items-center'>
                  <LogoSvg className='size-8.5' />
                  <span className='ml-2.5 hidden text-xl font-semibold sm:block'>Automobile</span>
                </div>
              </a>
            </div>
            <SearchDialog
              className='hidden w-full max-w-72 lg:block'
              trigger={
                <Button
                  variant='outline'
                  className='text-muted-foreground! w-full justify-start font-normal active:not-aria-[haspopup]:translate-y-0'
                >
                  <IconPlaceholder
                    lucide='SearchIcon'
                    tabler='IconSearch'
                    hugeicons='SearchIcon'
                    phosphor='MagnifyingGlassIcon'
                    remixicon='RiSearchLine'
                    className='size-4'
                  />
                  <span>Search Services...</span>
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
        </div>
        <div className='hidden border-b lg:block'>
          <div className='mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-2 sm:px-6'>
            <NavigationMenu viewport={false}>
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
          </div>
        </div>
        <div className='mx-auto flex max-w-7xl justify-between gap-x-6 gap-y-2 px-4 py-1.5 max-sm:flex-col sm:items-center sm:px-6'>
          <Breadcrumb className='overflow-x-auto'>
            <BreadcrumbList className='flex-nowrap p-1 *:whitespace-nowrap'>
              <BreadcrumbItem>
                <BreadcrumbLink href='#'>Home</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink href='#'>Cars</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>Book Car</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <div className='flex items-center gap-4'>
            <Button variant='secondary'>
              Buy Cars
              <IconPlaceholder
                lucide='CarIcon'
                tabler='IconCar'
                hugeicons='Car03Icon'
                phosphor='CarProfileIcon'
                remixicon='RiCarLine'
              />
            </Button>
            <Button>
              Book Appointment
              <IconPlaceholder
                lucide='CalendarClockIcon'
                tabler='IconCalendarClock'
                hugeicons='Calendar01Icon'
                phosphor='CalendarIcon'
                remixicon='RiCalendarScheduleLine'
              />
            </Button>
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
        <div className='mx-auto flex size-full max-w-7xl items-center justify-between gap-3 px-4 py-3 max-md:flex-col sm:px-6 md:gap-6'>
          <p className='text-muted-foreground text-sm text-balance max-md:text-center'>
            {`©${new Date().getFullYear()}`}{' '}
            <a href='#' className='text-primary'>
              shadcn/studio
            </a>
            , Made for better web design
          </p>
          <div className='text-muted-foreground *:hover:text-primary flex flex-wrap items-center gap-3 text-sm whitespace-nowrap min-[450px]:gap-4'>
            <a href='#'>Car Services</a>
            <a href='#'>Bookings</a>
            <a href='#'>Support</a>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default ApplicationShell
