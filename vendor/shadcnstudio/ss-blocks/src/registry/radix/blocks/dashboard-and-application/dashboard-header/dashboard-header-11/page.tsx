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

import MegaMenu from '@/components/shadcn-studio/blocks/dashboard-header-11/menu-mega-menu'
import LogoSvg from '@/assets/svg/logo'
import LanguageDropdown from '@/components/shadcn-studio/blocks/dropdown-language'
import ActivityDialog from '@/components/shadcn-studio/blocks/dialog-activity'
import NotificationDropdown from '@/components/shadcn-studio/blocks/dropdown-notification'
import ProfileDropdown from '@/components/shadcn-studio/blocks/dropdown-profile'
import type {
  NavigationItem,
  NavigationSection
} from '@/components/shadcn-studio/blocks/dashboard-header-11/menu-mega-menu'

const navigationData: NavigationSection[] = [
  {
    title: 'Components',
    contentClassName: 'w-150!',
    splitItems: true,
    items: [
      {
        title: 'Alert Dialog',
        href: '#',
        description: 'A modal dialog that interrupts the user with important content and expects a response.'
      },
      {
        title: 'Hover Card',
        href: '#',
        description: 'For sighted users to preview content available behind a link.'
      },
      {
        title: 'Progress',
        href: '#',
        description:
          'Displays an indicator showing the completion progress of a task, typically displayed as a progress bar.'
      },
      {
        title: 'Scroll-area',
        href: '#',
        description: 'Visually or semantically separates content.'
      },
      {
        title: 'Tabs',
        href: '#',
        description: 'A set of layered sections of content—known as tab panels—that are displayed one at a time.'
      },
      {
        title: 'Tooltip',
        href: '#',
        description:
          'A popup that displays information related to an element when the element receives keyboard focus or the mouse hovers over it.'
      }
    ]
  },
  {
    title: 'Docs',
    href: '#'
  },
  {
    title: 'Resources',
    contentClassName: 'w-38!',
    items: [
      { title: 'Tutorials', href: '#' },
      { title: 'References', href: '#' }
    ]
  },
  {
    title: 'Manage Account',
    contentClassName: 'w-60!',
    items: [
      { title: 'Account', href: '#', description: 'Manage your account settings.' },
      { title: 'Preferences', href: '#', description: 'Customize your preferences.' },
      { title: 'Billing', href: '#', description: 'Manage your billing information.' },
      { title: 'Help Center', href: '#', description: 'Get help with your account.' }
    ]
  }
]

const ListItem = (props: {
  title: NavigationItem['title']
  href: NavigationItem['href']
  description?: NavigationItem['description']
}) => {
  const { title, href, description } = props

  return (
    <li>
      <NavigationMenuLink href={href} className='flex-col items-start'>
        {description ? (
          <>
            <div className='text-sm leading-none font-medium'>{title}</div>
            <p className='text-muted-foreground line-clamp-2 text-sm leading-snug'>{description}</p>
          </>
        ) : (
          <>{title}</>
        )}
      </NavigationMenuLink>
    </li>
  )
}

const Header = () => {
  return (
    <div className='flex min-h-dvh flex-col'>
      <header className='bg-card sticky top-0 z-50 border-b'>
        <div className='mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-2 sm:px-6'>
          <div className='flex items-center gap-4'>
            <MegaMenu navigationData={navigationData} />
            <a href='#'>
              <div className='flex items-center'>
                <LogoSvg className='size-8.5' />
                <span className='ml-2.5 hidden text-xl font-semibold sm:block'>shadcn/studio</span>
              </div>
            </a>
          </div>
          <NavigationMenu viewport={false} className='hidden lg:block'>
            <NavigationMenuList className='flex-wrap gap-1.5'>
              {navigationData.map(navItem => {
                if (navItem.href) {
                  // Root link item
                  return (
                    <NavigationMenuItem key={navItem.title}>
                      <NavigationMenuLink href={navItem.href} className={navigationMenuTriggerStyle()}>
                        {navItem.title}
                      </NavigationMenuLink>
                    </NavigationMenuItem>
                  )
                }

                // Section with dropdown
                return (
                  <NavigationMenuItem key={navItem.title}>
                    <NavigationMenuTrigger>{navItem.title}</NavigationMenuTrigger>
                    <NavigationMenuContent className='absolute w-auto'>
                      <ul
                        className={cn(
                          {
                            'grid gap-2 [&>li>a]:h-full': navItem.items?.find(item => item.description),
                            'grid-cols-2': navItem.items?.find(item => item.description && navItem.splitItems)
                          },
                          navItem.contentClassName
                        )}
                      >
                        {navItem.items?.map(item => (
                          <ListItem
                            key={item.title}
                            title={item.title}
                            description={item.description}
                            href={item.href}
                          />
                        ))}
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
      </header>
      <main className='mx-auto size-full max-w-7xl flex-1 px-4 py-6 sm:px-6'>
        <Card className='h-250'>
          <CardContent className='h-full'>
            <div className='border-card-foreground/10 h-full rounded-md border bg-[repeating-linear-gradient(45deg,color-mix(in_oklab,var(--card-foreground)10%,transparent),color-mix(in_oklab,var(--card-foreground)10%,transparent)_1px,var(--card)_2px,var(--card)_15px)]' />
          </CardContent>
        </Card>
      </main>
      <footer className='bg-card h-10 border-t'>
        <div className='mx-auto size-full max-w-7xl px-4 sm:px-6'>
          <div className='border-card-foreground/10 h-full bg-[repeating-linear-gradient(45deg,color-mix(in_oklab,var(--card-foreground)10%,transparent),color-mix(in_oklab,var(--card-foreground)10%,transparent)_1px,var(--card)_2px,var(--card)_15px)]' />
        </div>
      </footer>
    </div>
  )
}

export default Header
