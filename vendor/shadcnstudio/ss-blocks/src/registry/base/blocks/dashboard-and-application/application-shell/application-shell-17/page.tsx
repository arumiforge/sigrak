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
import { cn } from '@/lib/utils'

import LanguageDropdown from '@/components/shadcn-studio/blocks/dropdown-language'
import ActivityDialog from '@/components/shadcn-studio/blocks/dialog-activity'
import NotificationDropdown from '@/components/shadcn-studio/blocks/dropdown-notification'
import ProfileDropdown from '@/components/shadcn-studio/blocks/dropdown-profile'
import MenuSheet from '@/components/shadcn-studio/blocks/menu-sheet'
import type { NavigationSection } from '@/components/shadcn-studio/blocks/menu-sheet'

import LogoSvg from '@/assets/svg/logo'
import FacebookIcon from '@/assets/svg/facebook-icon'
import InstagramIcon from '@/assets/svg/instagram-icon'
import LinkedinIcon from '@/assets/svg/linkedin-icon'
import TwitterIcon from '@/assets/svg/twitter-icon'

const navigationData: NavigationSection[] = [
  {
    title: 'Overview',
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
    title: 'Accounts',
    icon: (
      <IconPlaceholder
        lucide='UserIcon'
        tabler='IconUser'
        hugeicons='User02Icon'
        phosphor='UserIcon'
        remixicon='RiUserLine'
        className='text-foreground size-4 shrink-0'
      />
    ),
    items: [
      { title: 'Savings Account', href: '#' },
      { title: 'Current Account', href: '#' }
    ]
  },
  {
    title: 'Transactions',
    icon: (
      <IconPlaceholder
        lucide='ArrowRightLeftIcon'
        tabler='IconArrowsRightLeft'
        hugeicons='ArrowLeftRightIcon'
        phosphor='ArrowsLeftRightIcon'
        remixicon='RiArrowLeftRightLine'
        className='text-foreground size-4 shrink-0'
      />
    ),
    items: [
      { title: 'All Transactions', href: '#' },
      { title: 'Recent Transactions', href: '#' },
      { title: 'Pending Transactions', href: '#' },
      { title: 'Failed Transactions', href: '#' }
    ]
  },
  {
    title: 'Cards',
    icon: (
      <IconPlaceholder
        lucide='CreditCardIcon'
        tabler='IconCreditCard'
        hugeicons='CreditCardIcon'
        phosphor='CreditCardIcon'
        remixicon='RiBankCardLine'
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
    items: [
      { title: 'Profile', href: '#' },
      { title: 'Security', href: '#' },
      { title: 'Billing', href: '#' }
    ]
  }
]

const ApplicationShell = () => {
  return (
    <div className='flex min-h-dvh flex-col'>
      <header className='bg-card sticky top-0 z-50 border-b'>
        <div className='mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-3 sm:px-6'>
          <div className='flex items-center gap-4'>
            <MenuSheet
              logoName='Banking'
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
                <span className='ml-2.5 hidden text-xl font-semibold sm:block'>Banking</span>
              </div>
            </a>
          </div>
          <NavigationMenu className='hidden max-w-full lg:block'>
            <NavigationMenuList className='flex-wrap justify-start gap-1.5'>
              {navigationData.map(navItem => {
                if (navItem.href) {
                  // Root link item
                  return (
                    <NavigationMenuItem key={navItem.title}>
                      <NavigationMenuLink
                        render={
                          <a
                            href={navItem.href}
                            className={cn(navigationMenuTriggerStyle(), 'flex flex-row items-center gap-1.5')}
                          />
                        }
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
                    <NavigationMenuContent className='data-[motion=from-start]:slide-in-from-left-30! data-[motion=to-start]:slide-out-to-left-30! data-[motion=from-end]:slide-in-from-right-30! data-[motion=to-end]:slide-out-to-right-30! w-auto'>
                      <ul className='grid w-42 gap-4'>
                        <li>
                          {navItem.items?.map(item => (
                            <NavigationMenuLink
                              key={item.title}
                              href={item.href}
                              className='flex flex-row items-center gap-1.5'
                            >
                              {item.icon}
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
        <div className='text-muted-foreground mx-auto flex size-full max-w-7xl items-center justify-between gap-3 px-4 py-3 max-sm:flex-col sm:gap-6 sm:px-6'>
          <p className='text-center text-sm text-balance'>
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
  )
}

export default ApplicationShell
