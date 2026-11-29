import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  navigationMenuTriggerStyle
} from '@/components/ui/navigation-menu'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

import Logo from '@/components/shadcn-studio/logo'
import NotificationDropdown from '@/components/shadcn-studio/blocks/dropdown-notification'
import ProfileDropdown from '@/components/shadcn-studio/blocks/dropdown-profile'

type NavigationItem = {
  title: string
  href: string
  isActive?: boolean
}[]

const Navbar = ({ navigationData }: { navigationData: NavigationItem }) => {
  return (
    <header className='bg-background sticky top-0 z-50'>
      <div className='mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8'>
        <div className='flex items-center gap-4 lg:gap-10'>
          <a href='#'>
            <Logo className='gap-3' />
          </a>
          <NavigationMenu viewport={false} className='hidden md:block'>
            <NavigationMenuList className='gap-4'>
              {navigationData.map((item, index) => (
                <NavigationMenuItem key={index} className='has-data-active:text-foreground text-muted-foreground'>
                  <NavigationMenuLink href={item.href} className={navigationMenuTriggerStyle()} active={item.isActive}>
                    {item.title}
                  </NavigationMenuLink>
                </NavigationMenuItem>
              ))}
            </NavigationMenuList>
          </NavigationMenu>
        </div>

        <div className='flex items-center gap-3 md:gap-4'>
          <NotificationDropdown
            trigger={
              <Button variant='outline' size='icon' className='relative'>
                <IconPlaceholder
                  lucide='BellIcon'
                  tabler='IconBell'
                  hugeicons='Notification01Icon'
                  phosphor='BellIcon'
                  remixicon='RiNotificationLine'
                />
                <span className='bg-destructive absolute -top-0.5 -right-0.5 size-2 rounded-full' />
              </Button>
            }
          />

          <ProfileDropdown
            trigger={
              <Button
                variant='ghost'
                className='h-full gap-3 border-0 p-0! hover:bg-transparent focus:bg-transparent focus-visible:ring-0 aria-expanded:bg-transparent'
              >
                <Avatar className='size-9 rounded-lg after:rounded-[inherit]'>
                  <AvatarImage
                    src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-1.png'
                    className='rounded-[inherit]'
                  />
                  <AvatarFallback className='rounded-[inherit]'>JD</AvatarFallback>
                </Avatar>
                <div className='hidden flex-col items-start gap-0.5 lg:flex'>
                  <span className='text-base font-semibold'>John Doe</span>
                  <span className='text-muted-foreground text-xs font-normal'>UI/UX Designer</span>
                </div>
              </Button>
            }
          />

          <DropdownMenu>
            <DropdownMenuTrigger className='md:hidden' asChild>
              <Button variant='secondary' size='icon'>
                <IconPlaceholder
                  lucide='MenuIcon'
                  tabler='IconMenu2'
                  hugeicons='Menu01Icon'
                  phosphor='ListIcon'
                  remixicon='RiMenuLine'
                />
                <span className='sr-only'>Menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className='w-56' align='end'>
              <DropdownMenuGroup>
                {navigationData.map((item, index) => (
                  <DropdownMenuItem key={index}>
                    <a href={item.href}>{item.title}</a>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}

export default Navbar
