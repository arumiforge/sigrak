'use client'

import type { ReactNode } from 'react'
import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetTrigger } from '@/components/ui/sheet'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle
} from '@/components/ui/navigation-menu'
import NotificationDropdown from '@/components/shadcn-studio/blocks/dropdown-notification'
import ProfileDropdown from '@/components/shadcn-studio/blocks/dropdown-profile'
import { cn } from '@/lib/utils'

import LogoSvg from '@/assets/svg/logo'

type NavLink = {
  label: string
  href?: string
  icon?: ReactNode
}

type MenuGroup = {
  title: string
  links: NavLink[]
}

type FeaturedCourse = {
  title: string
  description: string
  image: string
  href?: string
}

type Profile = {
  firstName: string
  lastName: string
  avatar: string
}

type Labels = {
  home: string
  courses: string
  pages: string
  successStories: string
  pricing: string
  about: string
  profile: string
  module: string
  browseCourses: string
  viewCourse: string
  brand: string
  homeLabel: string
  navigation: string
  searchLabel: string
  notificationsLabel: string
  profileLabel: string
  openMenu: string
  closeMenu: string
  menuDescription: string
  wishlistLabel: string
}

type Routes = {
  home: string
  courses: string
  successStories: string
  pricing: string
  about: string
  profile: string
}

type Icons = {
  chevronDown: ReactNode
  chevronDownSmall: ReactNode
  arrowRight: ReactNode
  arrowRightSmall: ReactNode
  search: ReactNode
  heart: ReactNode
  bell: ReactNode
  close: ReactNode
  menu: ReactNode
}

type ActiveNavKey = 'home' | 'successStories' | 'pricing' | 'about'

type NavbarProps = {
  logo?: ReactNode
  featuredCourse?: FeaturedCourse
  courseMenuGroups?: MenuGroup[]
  megaMenuColumns?: MenuGroup[]
  profile?: Profile
  wishlistCount?: number
  activeKey?: ActiveNavKey
  labels?: Labels
  routes?: Routes
  icons?: Icons
}

const defaultFeaturedCourse: FeaturedCourse = {
  title: 'Product Strategy & Business Scaling',
  description: 'Learn how to shape product direction and scale a business from early traction to sustainable growth.',
  image:
    'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/skillsphere/images/course-section/course-2.png'
}

const defaultCourseMenuGroups: MenuGroup[] = [
  {
    title: 'Foundations of Product Strategy',
    links: [
      {
        label: 'Why Product Strategy Isn’t Just a Roadmap',
        icon: (
          <IconPlaceholder
            lucide='CirclePlayIcon'
            tabler='IconPlayerPlay'
            hugeicons='PlayCircleIcon'
            phosphor='PlayCircleIcon'
            remixicon='RiPlayCircleLine'
            className='mt-1 size-4 shrink-0'
          />
        )
      },
      {
        label: 'The Four Pillars of Product Strategy',
        icon: (
          <IconPlaceholder
            lucide='BookOpenIcon'
            tabler='IconBook'
            hugeicons='BookOpen01Icon'
            phosphor='BookOpenIcon'
            remixicon='RiBookOpenLine'
            className='mt-1 size-4 shrink-0'
          />
        )
      },
      {
        label: 'Setting Up Your Strategy Workspace',
        icon: (
          <IconPlaceholder
            lucide='BookOpenIcon'
            tabler='IconBook'
            hugeicons='BookOpen01Icon'
            phosphor='BookOpenIcon'
            remixicon='RiBookOpenLine'
            className='mt-1 size-4 shrink-0'
          />
        )
      },
      {
        label: 'L2 Foundations of Product Strategy',
        icon: (
          <IconPlaceholder
            lucide='ClipboardCheckIcon'
            tabler='IconClipboardCheck'
            hugeicons='Task01Icon'
            phosphor='ClipboardTextIcon'
            remixicon='RiClipboardLine'
            className='mt-1 size-4 shrink-0'
          />
        )
      }
    ]
  }
]

const defaultMegaMenuColumns: MenuGroup[] = [
  {
    title: 'Company',
    links: [
      { label: 'Mentor List' },
      { label: 'Career' },
      { label: 'Blog List' },
      { label: 'Affiliation Program' },
      { label: 'Support' },
      { label: 'Privacy Policy' }
    ]
  },
  {
    title: 'Authentication',
    links: [
      { label: 'Login' },
      { label: 'Register' },
      { label: 'Forgot Password' },
      { label: 'Reset Password' },
      { label: 'Two Factor Authentication' },
      { label: 'Verify Email' }
    ]
  },
  {
    title: 'Profile Pages',
    links: [
      { label: 'My Profile' },
      { label: 'Wishlist' },
      { label: 'Purchased Courses' },
      { label: 'My Certificates' },
      { label: 'Create Course' }
    ]
  },
  {
    title: 'Account & Billing',
    links: [
      { label: 'Course Dashboard' },
      { label: 'Payment Methods' },
      { label: 'Subscription' },
      { label: 'Credits' },
      { label: 'Refer a Friend' }
    ]
  }
]

const defaultProfile: Profile = {
  firstName: 'Charlotte',
  lastName: 'Rose',
  avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-1.png'
}

const defaultLabels: Labels = {
  home: 'Home',
  courses: 'Courses',
  pages: 'Pages',
  successStories: 'Success Stories',
  pricing: 'Pricing',
  about: 'About Us',
  profile: 'Profile',
  module: 'Module 01',
  browseCourses: 'Browse all courses',
  viewCourse: 'View Course',
  brand: 'shadcn/studio',
  homeLabel: 'shadcn/studio home',
  navigation: 'Main navigation',
  searchLabel: 'Search',
  notificationsLabel: 'Open notifications',
  profileLabel: 'Open profile',
  openMenu: 'Open menu',
  closeMenu: 'Close menu',
  menuDescription: 'Main navigation menu',
  wishlistLabel: 'Open wishlist with {count} courses'
}

const defaultRoutes: Routes = {
  home: '#',
  courses: '#',
  successStories: '#',
  pricing: '#',
  about: '#',
  profile: '#'
}

const defaultIcons: Icons = {
  chevronDown: (
    <IconPlaceholder
      lucide='ChevronDownIcon'
      tabler='IconChevronDown'
      hugeicons='ArrowDown01Icon'
      phosphor='CaretDownIcon'
      remixicon='RiArrowDownSLine'
      className='size-4'
    />
  ),
  chevronDownSmall: (
    <IconPlaceholder
      lucide='ChevronDownIcon'
      tabler='IconChevronDown'
      hugeicons='ArrowDown01Icon'
      phosphor='CaretDownIcon'
      remixicon='RiArrowDownSLine'
      className='size-3.5'
    />
  ),
  arrowRight: (
    <IconPlaceholder
      lucide='ArrowRightIcon'
      tabler='IconArrowRight'
      hugeicons='ArrowRight02Icon'
      phosphor='ArrowRightIcon'
      remixicon='RiArrowRightLine'
      className='size-4 transition-all duration-300 group-hover:translate-x-1'
    />
  ),
  arrowRightSmall: (
    <IconPlaceholder
      lucide='ArrowRightIcon'
      tabler='IconArrowRight'
      hugeicons='ArrowRight02Icon'
      phosphor='ArrowRightIcon'
      remixicon='RiArrowRightLine'
      className='size-3.5 transition-all duration-300 group-hover:translate-x-1'
    />
  ),
  search: (
    <IconPlaceholder
      lucide='SearchIcon'
      tabler='IconSearch'
      hugeicons='SearchIcon'
      phosphor='MagnifyingGlassIcon'
      remixicon='RiSearchLine'
      className='size-4.5'
    />
  ),
  heart: (
    <IconPlaceholder
      lucide='HeartIcon'
      tabler='IconHeart'
      hugeicons='FavouriteIcon'
      phosphor='HeartIcon'
      remixicon='RiHeartLine'
      className='size-4.5'
    />
  ),
  bell: (
    <IconPlaceholder
      lucide='BellIcon'
      tabler='IconBell'
      hugeicons='Notification01Icon'
      phosphor='BellIcon'
      remixicon='RiNotificationLine'
      className='size-4.5'
    />
  ),
  close: (
    <IconPlaceholder
      lucide='XIcon'
      tabler='IconX'
      hugeicons='Cancel01Icon'
      phosphor='XIcon'
      remixicon='RiCloseLine'
      className='size-4.5'
    />
  ),
  menu: (
    <IconPlaceholder
      lucide='MenuIcon'
      tabler='IconMenu2'
      hugeicons='Menu01Icon'
      phosphor='ListIcon'
      remixicon='RiMenuLine'
      className='size-4.5'
    />
  )
}

const HeaderNavigation = ({
  courseMenuGroups,
  megaMenuColumns,
  featuredCourse,
  activeKey,
  labels,
  routes,
  icons
}: {
  courseMenuGroups: MenuGroup[]
  megaMenuColumns: MenuGroup[]
  featuredCourse: FeaturedCourse
  activeKey: ActiveNavKey
  labels: Labels
  routes: Routes
  icons: Icons
}) => {
  const navLinkClassName = (key: ActiveNavKey) =>
    cn(
      navigationMenuTriggerStyle(),
      'hover:text-primary p-2 hover:bg-transparent focus:bg-transparent',
      key === activeKey ? 'text-primary' : 'text-muted-foreground'
    )

  return (
    <div className='hidden flex-1 items-center justify-center lg:flex'>
      <NavigationMenu
        aria-label={labels.navigation}
        className='[&>.cn-navigation-menu-viewport-wrapper]:left-1/2 [&>.cn-navigation-menu-viewport-wrapper]:-translate-x-1/2'
      >
        <NavigationMenuList className='gap-1'>
          <NavigationMenuItem>
            <NavigationMenuLink className={navLinkClassName('home')} asChild>
              <a href={routes.home} aria-current={activeKey === 'home' ? 'page' : undefined}>
                {labels.home}
              </a>
            </NavigationMenuLink>
          </NavigationMenuItem>

          <NavigationMenuItem>
            <NavigationMenuTrigger className='text-muted-foreground hover:text-primary text-sm font-medium hover:bg-transparent! focus:bg-transparent!'>
              {labels.courses}
            </NavigationMenuTrigger>

            <NavigationMenuContent className='p-4 md:w-160'>
              <div className='flex flex-row-reverse gap-6'>
                <div className='flex w-90 flex-col gap-4'>
                  <div className='flex flex-col gap-1'>
                    {courseMenuGroups.map(group => (
                      <div key={group.title} className='flex flex-col gap-1'>
                        <p className='text-muted-foreground ml-2 text-xs'>{labels.module}</p>
                        <p className='text-foreground px-2 pb-1 text-base font-semibold'>{group.title}</p>

                        {group.links.map(link => (
                          <NavigationMenuLink
                            key={link.label}
                            className='text-foreground hover:text-primary hover:bg-accent flex items-start gap-2.5 rounded-md px-2 py-2 text-sm focus:bg-transparent'
                            asChild
                          >
                            <a href={link.href ?? '#'}>
                              {link.icon}
                              <span>{link.label}</span>
                            </a>
                          </NavigationMenuLink>
                        ))}
                      </div>
                    ))}
                  </div>

                  <NavigationMenuLink
                    className='text-primary-foreground bg-primary group hover:bg-primary focus:bg-primary flex items-center justify-between rounded-md border px-3 py-2.5 text-sm font-medium'
                    asChild
                  >
                    <a href={routes.courses}>
                      <span>{labels.browseCourses}</span>
                      {icons.arrowRight}
                    </a>
                  </NavigationMenuLink>
                </div>

                <div className='w-56'>
                  <NavigationMenuLink
                    className='group block h-full overflow-hidden rounded-lg border p-0 hover:bg-transparent focus:bg-transparent'
                    asChild
                  >
                    <a href={featuredCourse.href ?? '#'}>
                      <img
                        src={featuredCourse.image}
                        loading='lazy'
                        width={224}
                        height={112}
                        alt={featuredCourse.title}
                        className='h-28 w-full object-cover transition-transform duration-300 group-hover:scale-105'
                      />
                      <div className='flex flex-col gap-2 p-3'>
                        <p className='text-foreground text-sm font-semibold'>{featuredCourse.title}</p>
                        <p className='text-muted-foreground line-clamp-2 text-xs'>{featuredCourse.description}</p>
                        <Button variant='outline' className='group justify-between bg-transparent'>
                          {labels.viewCourse}
                          {icons.arrowRightSmall}
                        </Button>
                      </div>
                    </a>
                  </NavigationMenuLink>
                </div>
              </div>
            </NavigationMenuContent>
          </NavigationMenuItem>

          <NavigationMenuItem>
            <NavigationMenuTrigger className='text-muted-foreground hover:text-primary text-sm font-medium hover:bg-transparent! focus:bg-transparent!'>
              {labels.pages}
            </NavigationMenuTrigger>

            <NavigationMenuContent className='p-4 md:w-180'>
              <div className='grid grid-cols-4 gap-4'>
                {megaMenuColumns.map(column => (
                  <div key={column.title} className='flex min-w-0 flex-col gap-1'>
                    <p className='text-foreground px-2 pb-1 text-sm font-semibold'>{column.title}</p>

                    {column.links.map(link => (
                      <NavigationMenuLink
                        key={link.label}
                        className='text-muted-foreground hover:text-primary hover:bg-primary/10 focus:bg-primary/10 block px-2 py-1.5 text-sm'
                        asChild
                      >
                        <a href={link.href ?? '#'}>{link.label}</a>
                      </NavigationMenuLink>
                    ))}
                  </div>
                ))}
              </div>
            </NavigationMenuContent>
          </NavigationMenuItem>

          <NavigationMenuItem>
            <NavigationMenuLink className={navLinkClassName('successStories')} asChild>
              <a href={routes.successStories} aria-current={activeKey === 'successStories' ? 'page' : undefined}>
                {labels.successStories}
              </a>
            </NavigationMenuLink>
          </NavigationMenuItem>

          <NavigationMenuItem>
            <NavigationMenuLink className={navLinkClassName('pricing')} asChild>
              <a href={routes.pricing} aria-current={activeKey === 'pricing' ? 'page' : undefined}>
                {labels.pricing}
              </a>
            </NavigationMenuLink>
          </NavigationMenuItem>

          <NavigationMenuItem>
            <NavigationMenuLink className={navLinkClassName('about')} asChild>
              <a href={routes.about} aria-current={activeKey === 'about' ? 'page' : undefined}>
                {labels.about}
              </a>
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    </div>
  )
}

const HeaderNavigationMobile = ({
  courseMenuGroups,
  megaMenuColumns,
  labels,
  routes,
  icons,
  closeMenu
}: {
  courseMenuGroups: MenuGroup[]
  megaMenuColumns: MenuGroup[]
  labels: Labels
  routes: Routes
  icons: Icons
  closeMenu: () => void
}) => {
  return (
    <nav className='flex flex-col p-4'>
      <a
        href={routes.home}
        onClick={closeMenu}
        className='text-muted-foreground hover:text-primary rounded-md px-4 py-3 font-medium hover:bg-transparent'
      >
        {labels.home}
      </a>

      <details className='group'>
        <summary className='text-muted-foreground hover:text-primary cursor-pointer list-none rounded-md px-4 py-3 font-medium hover:bg-transparent'>
          <div className='flex items-center justify-between'>
            <span>{labels.courses}</span>
            <span className='transition-transform duration-200 group-open:rotate-180'>{icons.chevronDown}</span>
          </div>
        </summary>

        <div className='ml-2 flex flex-col gap-1'>
          {courseMenuGroups.map(group => (
            <details key={group.title} className='group/sub'>
              <summary className='text-muted-foreground hover:text-primary cursor-pointer list-none rounded-md px-4 py-2.5 text-sm font-medium hover:bg-transparent'>
                <div className='flex items-center justify-between'>
                  <span>{group.title}</span>
                  <span className='transition-transform duration-200 group-open/sub:rotate-180'>
                    {icons.chevronDownSmall}
                  </span>
                </div>
              </summary>

              <div className='flex flex-col gap-1'>
                {group.links.map(link => (
                  <a
                    key={link.label}
                    href={link.href ?? '#'}
                    onClick={closeMenu}
                    className='text-muted-foreground hover:text-primary ml-2 flex items-start gap-2.5 rounded-md px-4 py-2.5 text-sm transition-colors hover:bg-transparent'
                  >
                    {link.icon}
                    <span>{link.label}</span>
                  </a>
                ))}
              </div>
            </details>
          ))}

          <Button asChild variant='outline' className='text-foreground mx-2 mt-1 justify-between'>
            <a href={routes.courses} onClick={closeMenu}>
              <span>{labels.browseCourses}</span>
              {icons.arrowRight}
            </a>
          </Button>
        </div>
      </details>

      <details className='group'>
        <summary className='text-muted-foreground hover:text-primary cursor-pointer list-none rounded-md px-4 py-3 font-medium hover:bg-transparent'>
          <div className='flex items-center justify-between'>
            <span>{labels.pages}</span>
            <span className='transition-transform duration-200 group-open:rotate-180'>{icons.chevronDown}</span>
          </div>
        </summary>

        <div className='ml-2 flex flex-col gap-1'>
          {megaMenuColumns.map(column => (
            <details key={column.title} className='group/sub'>
              <summary className='text-muted-foreground hover:text-primary cursor-pointer list-none rounded-md px-4 py-2.5 text-sm font-medium hover:bg-transparent'>
                <div className='flex items-center justify-between'>
                  <span>{column.title}</span>
                  <span className='transition-transform duration-200 group-open/sub:rotate-180'>
                    {icons.chevronDownSmall}
                  </span>
                </div>
              </summary>

              <div className='flex flex-col gap-1'>
                {column.links.map(link => (
                  <a
                    key={link.label}
                    href={link.href ?? '#'}
                    onClick={closeMenu}
                    className='text-muted-foreground hover:text-primary ml-2 rounded-md px-4 py-2.5 text-sm transition-colors hover:bg-transparent'
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            </details>
          ))}
        </div>
      </details>

      <a
        href={routes.successStories}
        onClick={closeMenu}
        className='text-muted-foreground hover:text-primary rounded-md px-4 py-3 font-medium hover:bg-transparent'
      >
        {labels.successStories}
      </a>

      <a
        href={routes.pricing}
        onClick={closeMenu}
        className='text-muted-foreground hover:text-primary rounded-md px-4 py-3 font-medium hover:bg-transparent'
      >
        {labels.pricing}
      </a>

      <a
        href={routes.about}
        onClick={closeMenu}
        className='text-muted-foreground hover:text-primary rounded-md px-4 py-3 font-medium hover:bg-transparent'
      >
        {labels.about}
      </a>

      <a
        href={routes.profile}
        onClick={closeMenu}
        className='text-muted-foreground hover:text-primary flex items-center gap-2.5 rounded-md px-4 py-3 font-medium hover:bg-transparent'
      >
        <span>{labels.profile}</span>
      </a>
    </nav>
  )
}

const Navbar = ({
  logo = <LogoSvg className='size-8.5' />,
  featuredCourse = defaultFeaturedCourse,
  courseMenuGroups = defaultCourseMenuGroups,
  megaMenuColumns = defaultMegaMenuColumns,
  profile = defaultProfile,
  wishlistCount = 0,
  activeKey = 'home',
  labels = defaultLabels,
  routes = defaultRoutes,
  icons = defaultIcons
}: NavbarProps) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const closeMenu = () => {
    setIsMenuOpen(false)
  }

  const initials = `${profile.firstName.charAt(0)}${profile.lastName.charAt(0)}`

  return (
    <header className='bg-background/95 supports-backdrop-filter:bg-background/80 sticky top-0 z-50 border-b backdrop-blur'>
      <div className='relative mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8'>
        <a href='#' onClick={closeMenu} aria-label={labels.homeLabel} className='flex items-center gap-3'>
          {logo}
          <span className='hidden text-lg font-semibold sm:block'>{labels.brand}</span>
        </a>

        <HeaderNavigation
          courseMenuGroups={courseMenuGroups}
          megaMenuColumns={megaMenuColumns}
          featuredCourse={featuredCourse}
          activeKey={activeKey}
          labels={labels}
          routes={routes}
          icons={icons}
        />

        <div className='ml-auto flex items-center gap-4 lg:ml-0'>
          <div className='text-muted-foreground flex items-center gap-1'>
            <Button
              asChild
              size='icon-lg'
              variant='ghost'
              className='hover:text-primary transition-colors'
              aria-label={labels.searchLabel}
            >
              <a href='#'>{icons.search}</a>
            </Button>
            <Button
              asChild
              size='icon-lg'
              variant='ghost'
              className='hover:text-primary relative transition-colors'
              aria-label={labels.wishlistLabel.replace('{count}', String(wishlistCount))}
            >
              <a href='#'>{icons.heart}</a>
            </Button>
            <NotificationDropdown
              trigger={
                <Button
                  variant='ghost'
                  className='hover:text-primary relative transition-colors'
                  aria-label={labels.notificationsLabel}
                >
                  {icons.bell}
                  <span className='bg-destructive absolute top-1.5 right-1.5 size-2 rounded-full' />
                </Button>
              }
            />
          </div>

          <ProfileDropdown
            trigger={
              <button type='button' aria-label={labels.profileLabel} className='hidden lg:block'>
                <Avatar className='size-9.5 cursor-pointer overflow-hidden rounded-lg after:rounded-lg'>
                  <AvatarImage
                    src={profile.avatar}
                    alt={`${profile.firstName} ${profile.lastName}`}
                    fetchPriority='high'
                    className='rounded-lg object-cover'
                  />

                  <AvatarFallback className='rounded-lg'>{initials}</AvatarFallback>
                </Avatar>
              </button>
            }
          />
        </div>

        <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
          <div className='flex items-center lg:hidden'>
            <SheetTrigger
              className='hover:bg-muted flex size-8 items-center justify-center rounded-md'
              aria-label={isMenuOpen ? labels.closeMenu : labels.openMenu}
            >
              {isMenuOpen ? icons.close : icons.menu}
            </SheetTrigger>
          </div>

          <SheetContent side='left' className='w-[85%] max-w-sm gap-0 overflow-y-auto p-0'>
            <SheetHeader className='border-b p-5'>
              <SheetTitle className='text-left'>
                <a href='#' onClick={closeMenu} aria-label={labels.homeLabel} className='flex items-center gap-3'>
                  {logo}
                  <span className='hidden text-lg font-semibold sm:block'>{labels.brand}</span>
                </a>
              </SheetTitle>

              <SheetDescription className='sr-only'>{labels.menuDescription}</SheetDescription>
            </SheetHeader>

            <HeaderNavigationMobile
              courseMenuGroups={courseMenuGroups}
              megaMenuColumns={megaMenuColumns}
              labels={labels}
              routes={routes}
              icons={icons}
              closeMenu={closeMenu}
            />
          </SheetContent>
        </Sheet>
      </div>
    </header>
  )
}

export default Navbar
