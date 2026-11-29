import { Fragment } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle
} from '@/components/ui/navigation-menu'
import { Separator } from '@/components/ui/separator'

import { cn } from '@/lib/utils'

import NotificationDropdown from '@/components/shadcn-studio/blocks/dropdown-notification'
import ProfileDropdown from '@/components/shadcn-studio/blocks/dropdown-profile'
import MenuSheet from '@/components/shadcn-studio/blocks/menu-sheet'
import type { NavigationSection } from '@/components/shadcn-studio/blocks/menu-sheet'

import LogoSvg from '@/assets/svg/logo'

const languages = ['English (US)', 'Spanish', 'French', 'German', 'Portuguese']

const recentlyViewedTemplates = [
  {
    slug: 'jordan',
    title: 'Petra, Jordan',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-58.png?width=112&format=auto',
    price: 49,
    originalPrice: 69
  },
  {
    slug: 'egypt',
    title: 'Pyramids of Giza, Egypt',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-59.png?width=112&format=auto',
    price: 59,
    originalPrice: 79
  },
  {
    slug: 'mexico',
    title: 'Chichen Itza, Mexico',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-60.png?width=112&format=auto',
    price: 39,
    originalPrice: 59
  }
]

const Header = ({ navigationData }: { navigationData: NavigationSection[] }) => {
  return (
    <header className='bg-background sticky top-0 z-50 border-b'>
      <div className='border-b'>
        <div className='mx-auto flex max-w-7xl items-center justify-between gap-2.5 px-4 py-3 sm:px-6'>
          <div className='flex items-center gap-4'>
            <MenuSheet
              logoName='shadcn/studio'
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
            <a href='#' className='flex items-center gap-2 font-semibold'>
              <LogoSvg className='size-8.5' />
              <span className='hidden text-lg sm:block'>shadcn/studio</span>
            </a>
          </div>

          <InputGroup className='max-w-72 max-lg:hidden'>
            <InputGroupAddon>
              <IconPlaceholder
                lucide='SearchIcon'
                tabler='IconSearch'
                hugeicons='SearchIcon'
                phosphor='MagnifyingGlassIcon'
                remixicon='RiSearchLine'
                className='size-4'
              />
              <span className='sr-only'>Search</span>
            </InputGroupAddon>
            <InputGroupInput type='text' placeholder='Search...' />
          </InputGroup>

          <div className='flex items-center gap-1.5'>
            <Button variant='ghost' size='icon-lg' className='lg:hidden'>
              <IconPlaceholder
                lucide='SearchIcon'
                tabler='IconSearch'
                hugeicons='SearchIcon'
                phosphor='MagnifyingGlassIcon'
                remixicon='RiSearchLine'
              />
              <span className='sr-only'>Search</span>
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant='ghost' />}>
                <IconPlaceholder
                  lucide='GlobeIcon'
                  tabler='IconWorld'
                  hugeicons='GlobalIcon'
                  phosphor='GlobeIcon'
                  remixicon='RiGlobalLine'
                />
                <p className='hidden md:block'>EN | US</p>
                <span className='sr-only'>Language</span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end'>
                <DropdownMenuGroup>
                  {languages.map(language => (
                    <DropdownMenuItem key={language}>{language}</DropdownMenuItem>
                  ))}
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>

            <div className='hidden md:block'>
              <HoverCard>
                <HoverCardTrigger
                  delay={100}
                  closeDelay={100}
                  render={
                    <Button variant='ghost'>
                      <IconPlaceholder
                        lucide='SmartphoneIcon'
                        tabler='IconDeviceMobile'
                        hugeicons='SmartPhone01Icon'
                        phosphor='DeviceMobileCameraIcon'
                        remixicon='RiSmartphoneLine'
                      />
                      App
                    </Button>
                  }
                />
                <HoverCardContent className='w-83'>
                  <div className='flex items-center gap-4'>
                    <div className='flex flex-col items-center gap-2'>
                      <div className='bg-muted text-muted-foreground flex size-28 items-center justify-center rounded-md border p-1'>
                        <img
                          src='https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/dashboard-dialog/image-7.png'
                          alt='QR Code'
                          loading='lazy'
                          className='size-24'
                        />
                      </div>
                      <p className='text-muted-foreground text-center text-xs'>Scan to get the app</p>
                    </div>
                    <Separator orientation='vertical' className='h-auto' />
                    <div className='flex flex-1 flex-col justify-center gap-2'>
                      <a href='#' className='bg-card-foreground flex items-center gap-2.5 rounded-sm px-3 py-2'>
                        <img
                          src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/apple-icon.png?width=68&format=auto'
                          alt='App Store'
                          loading='lazy'
                          className='size-8.5 invert dark:invert-0'
                        />
                        <div className='flex flex-col items-start'>
                          <p className='text-card text-xs leading-4'>Download on</p>
                          <p className='text-card text-sm leading-5 font-medium opacity-90'>App Store</p>
                        </div>
                      </a>
                      <a href='#' className='bg-card-foreground flex items-center gap-2.5 rounded-sm px-3 py-2'>
                        <img
                          src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/google-play-icon.png?width=68&format=auto'
                          alt='Google Play'
                          loading='lazy'
                          className='size-8.5'
                        />
                        <div className='flex flex-col items-start'>
                          <p className='text-card text-xs leading-4'>GET IT ON</p>
                          <p className='text-card text-sm leading-5 font-medium opacity-90'>Google Play</p>
                        </div>
                      </a>
                    </div>
                  </div>
                </HoverCardContent>
              </HoverCard>
            </div>

            <div className='hidden md:block'>
              <HoverCard>
                <HoverCardTrigger
                  delay={100}
                  closeDelay={100}
                  render={
                    <Button variant='ghost'>
                      <IconPlaceholder
                        lucide='BinocularsIcon'
                        tabler='IconBinoculars'
                        hugeicons='BinocularsIcon'
                        phosphor='BinocularsIcon'
                        remixicon='RiSearchEyeLine'
                      />
                      Recently Viewed
                    </Button>
                  }
                />
                <HoverCardContent className='w-80 p-2'>
                  <div className='space-y-2'>
                    {recentlyViewedTemplates.map((template, index) => (
                      <Fragment key={template.slug}>
                        <a href='#' className='hover:bg-muted flex items-center gap-3 rounded-md p-2'>
                          <img
                            src={template.image}
                            alt={template.title}
                            loading='lazy'
                            className='size-14 shrink-0 rounded-md object-cover'
                          />
                          <div className='min-w-0 flex-1'>
                            <p className='line-clamp-2 text-base font-medium'>{template.title}</p>
                            <span className='text-muted-foreground text-xs line-through'>
                              ${template.originalPrice}
                            </span>
                            <div className='flex items-center gap-1'>
                              <span className='text-base'>${template.price}</span>
                            </div>
                          </div>
                        </a>
                        {index !== recentlyViewedTemplates.length - 1 && <Separator />}
                      </Fragment>
                    ))}
                  </div>
                </HoverCardContent>
              </HoverCard>
            </div>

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
                  <span className='bg-destructive absolute top-2 right-2.5 size-2 rounded-full' />
                  <span className='sr-only'>Notifications</span>
                </Button>
              }
            />

            <ProfileDropdown
              trigger={
                <Button variant='ghost' size='icon-lg' className='h-full p-0'>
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
        <NavigationMenu className='max-lg:hidden'>
          <NavigationMenuList className='gap-1'>
            {navigationData.map(navItem => {
              if (navItem.href) {
                return (
                  <NavigationMenuItem key={navItem.title}>
                    <NavigationMenuLink href={navItem.href} className={cn(navigationMenuTriggerStyle(), 'text-sm')}>
                      {navItem.title}
                    </NavigationMenuLink>
                  </NavigationMenuItem>
                )
              }

              return (
                <NavigationMenuItem key={navItem.title}>
                  <NavigationMenuTrigger className='text-sm'>{navItem.title}</NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <ul className='grid w-56 gap-1'>
                      {navItem.items?.map(item => (
                        <li key={item.title}>
                          <NavigationMenuLink href={item.href}>{item.title}</NavigationMenuLink>
                        </li>
                      ))}
                    </ul>
                  </NavigationMenuContent>
                </NavigationMenuItem>
              )
            })}
          </NavigationMenuList>
        </NavigationMenu>

        <Button className='group' render={<a href='#' />} nativeButton={false}>
          Get Started
          <IconPlaceholder
            lucide='ArrowRightIcon'
            tabler='IconArrowRight'
            hugeicons='ArrowRight02Icon'
            phosphor='ArrowRightIcon'
            remixicon='RiArrowRightLine'
            className='transition-transform duration-200 group-hover:translate-x-0.5'
          />
        </Button>
      </div>
    </header>
  )
}

export default Header
