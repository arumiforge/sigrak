import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Input } from '@/components/ui/input'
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
    title: 'Dashboard',
    href: '#',
    icon: (
      <IconPlaceholder
        lucide='ChartColumnStackedIcon'
        tabler='IconChartBar'
        hugeicons='ChartColumnStackedIcon'
        phosphor='ChartBar'
        remixicon='RiStackedChartLine'
        className='text-foreground size-4 shrink-0'
      />
    )
  },
  {
    title: 'Game Library',
    icon: (
      <IconPlaceholder
        lucide='Gamepad2Icon'
        tabler='IconDeviceGamepad2'
        hugeicons='GameController03Icon'
        phosphor='GameControllerIcon'
        remixicon='RiGamepadLine'
        className='text-foreground size-4 shrink-0'
      />
    ),
    items: [
      { title: 'All Games', href: '#' },
      { title: 'My Games', href: '#' },
      { title: 'Wishlist', href: '#' },
      { title: 'Trending Games', href: '#' },
      { title: 'Top Rated', href: '#' },
      { title: 'New Releases', href: '#' }
    ]
  },
  {
    title: 'Leaderboard',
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
      { title: 'Global Rankings', href: '#' },
      { title: "Friends' Rankings", href: '#' },
      { title: 'Monthly Leaderboard', href: '#' },
      { title: 'Recent Winners', href: '#' }
    ]
  },
  {
    title: 'Achievements',
    href: '#',
    icon: (
      <IconPlaceholder
        lucide='CrownIcon'
        tabler='IconCrown'
        hugeicons='CrownIcon'
        phosphor='CrownIcon'
        remixicon='RiVipCrownLine'
        className='text-foreground size-4 shrink-0'
      />
    )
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
    title: 'Support',
    href: '#',
    icon: (
      <IconPlaceholder
        lucide='HelpCircleIcon'
        tabler='IconHelp'
        hugeicons='HelpCircleIcon'
        phosphor='QuestionIcon'
        remixicon='RiQuestionLine'
        className='text-foreground size-4 shrink-0'
      />
    )
  }
]

const ApplicationShell = () => {
  return (
    <div className='flex min-h-dvh flex-col'>
      <header className='bg-card sticky top-0 z-50 border-b'>
        <div className='border-b bg-indigo-600 text-white'>
          <div className='mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3 sm:px-6'>
            <div className='flex items-center gap-4'>
              <MenuSheet
                logoName='Game Platform'
                navigationData={navigationData}
                trigger={
                  <Button
                    variant='outline'
                    size='icon-lg'
                    className='inline-flex border-white! bg-indigo-600 hover:bg-white/20! lg:hidden'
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
                  <LogoSvg className='size-8.5 [&_line]:stroke-indigo-600 dark:[&_line]:stroke-indigo-600 [&_path]:stroke-indigo-600 dark:[&_path]:stroke-indigo-600 [&_rect]:fill-white' />
                  <span className='ml-2.5 hidden text-xl font-semibold sm:block'>Game Platform</span>
                </div>
              </a>
            </div>
            <div className='flex items-center gap-1.5'>
              <LanguageDropdown
                trigger={
                  <Button variant='ghost' size='icon-lg' className='hover:bg-white/20! hover:text-white'>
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
                  <Button variant='ghost' size='icon-lg' className='hover:bg-white/20! hover:text-white'>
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
                  <Button variant='ghost' size='icon-lg' className='relative hover:bg-white/20! hover:text-white'>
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
          <div className='flex items-center gap-2 max-sm:w-full'>
            <Input placeholder='Find Games...' className='size-lg' />
            <Button size='icon'>
              <IconPlaceholder
                lucide='SearchIcon'
                tabler='IconSearch'
                hugeicons='SearchIcon'
                phosphor='MagnifyingGlassIcon'
                remixicon='RiSearchLine'
              />
              <span className='sr-only'>Find Games</span>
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
