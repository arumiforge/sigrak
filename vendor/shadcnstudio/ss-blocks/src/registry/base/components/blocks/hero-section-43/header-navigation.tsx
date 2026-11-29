'use client'

// React Imports
import { useEffect, useState, type ReactNode } from 'react'

// Next Imports
import { usePathname } from 'next/navigation'

// Third-party Imports
import { useMedia } from 'react-use'

// Component Imports
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
  NavigationMenuLink
} from '@/components/ui/navigation-menu'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetTrigger } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

// Util Imports
import { cn } from '@/lib/utils'

// svg Imports
import PureSkinLogo from '@/assets/svg/pureskin-logo'

type NavigationSection = {
  type: 'section'
  title: string
  items: NavigationItem[]
}

type NavigationItem = {
  title: string
  href: string
  icon?: ReactNode
  badge?: ReactNode
  description?: string
}

type Navigation = {
  title: string
  contentClassName?: string
} & (
  | {
      items: NavigationSection[]
      splitItems: true
      href?: never
    }
  | {
      items: NavigationItem[]
      splitItems?: never | false
      href?: never
    }
  | {
      items?: never
      splitItems?: never
      href: string
    }
)

// ---- Active-state helpers (route/pathname based) ----

// Route portion of an href, ignoring any hash (e.g. '/#home' -> '/', '/projects/' -> '/projects')
const getRoutePath = (href: string) => {
  const path = href.split('#')[0]

  if (!path || path === '/') return '/'

  return path.replace(/\/+$/, '') || '/'
}

// A link is active when the current path equals its route, or is nested under it.
// The root '/' matches only exactly — otherwise it would match every path.
const isPathActive = (href: string, pathname: string | null) => {
  if (!pathname) return false

  const route = getRoutePath(href)

  if (route === '/') return pathname === '/'

  return pathname === route || pathname.startsWith(`${route}/`)
}

// Flatten a dropdown section's leaf hrefs (handles split and plain item lists)
const getLeafHrefs = (navItem: Navigation): string[] => {
  if (!navItem.items) return []

  return navItem.splitItems
    ? navItem.items.flatMap(section => section.items.map(item => item.href))
    : navItem.items.map(item => item.href)
}

// Longest shared path prefix of a set of hrefs (e.g. all '/services/*' -> '/services')
const getSharedBase = (hrefs: string[]) => {
  if (hrefs.length === 0) return ''

  const segments = hrefs.map(href => getRoutePath(href).split('/').filter(Boolean))
  const [first] = segments

  let base = ''

  for (let i = 0; i < first.length; i++) {
    const segment = first[i]

    if (segments.every(parts => parts[i] === segment)) {
      base += `/${segment}`
    } else {
      break
    }
  }

  return base
}

// A dropdown section is active when the current path sits under its shared base
// (e.g. any '/services' or '/services/*' page), or matches one of its child routes.
const isSectionActive = (navItem: Navigation, pathname: string | null) => {
  const hrefs = getLeafHrefs(navItem)
  const base = getSharedBase(hrefs)
  const withinBase = base ? pathname === base || Boolean(pathname?.startsWith(`${base}/`)) : false

  return withinBase || hrefs.some(href => isPathActive(href, pathname))
}

const ListItem = (props: {
  title: NavigationItem['title']
  href: NavigationItem['href']
  icon?: NavigationItem['icon']
  badge?: NavigationItem['badge']
  description?: NavigationItem['description']
  splitItems?: boolean
  pathname?: string | null
  hoverTranslate?: boolean
}) => {
  const { title, href, icon, badge, description, splitItems, pathname, hoverTranslate } = props

  const isActive = isPathActive(href, pathname ?? null)

  return (
    <li
      className={cn({
        'h-19.5': description && splitItems,
        'transition-transform duration-300 hover:translate-x-1.5': hoverTranslate
      })}
    >
      <NavigationMenuLink
        href={href}
        data-active={isActive}
        className={cn(
          'data-[active=true]:hover:bg-muted/80 data-[active=true]:focus:bg-muted/80 data-[active=true]:text-primary p-1.5 text-base hover:bg-transparent focus:bg-transparent data-[active=true]:bg-red-500!',
          {
            'flex flex-row items-start gap-2': icon
          }
        )}
        render={
          <a href={href}>
            {icon && (
              <span className='bg-popover [&>svg]:text-popover-foreground! flex aspect-square size-7 shrink-0 items-center justify-center rounded-sm border [&>svg]:size-4'>
                {icon}
              </span>
            )}
            {description ? (
              <div className='space-y-0.5'>
                <div className={cn('font-medium', { 'flex items-center gap-1.5': badge })}>
                  {title}
                  {badge}
                </div>
                <p className='text-muted-foreground line-clamp-2'>{description}</p>
              </div>
            ) : (
              <div className={cn('font-medium', { 'flex items-center gap-1.5': badge })}>
                {title}
                {badge}
              </div>
            )}
          </a>
        }
      />
    </li>
  )
}

const HeaderNavigation = ({
  navigationData,
  navigationClassName,
  showActiveState = true
}: {
  navigationData: Navigation[]
  navigationClassName?: string
  showActiveState?: boolean
  isHeroGlass?: boolean
}) => {
  const pathname = usePathname()

  return (
    <NavigationMenu className={cn('hidden md:block', navigationClassName)}>
      <NavigationMenuList className='h-fit gap-5'>
        {navigationData.map(navItem => {
          if (navItem.href) {
            // Root link item
            const isActive = isPathActive(navItem.href, pathname)

            return (
              <NavigationMenuItem key={navItem.title}>
                <NavigationMenuLink
                  href={navItem.href}
                  data-active={isActive}
                  className={cn(
                    navigationMenuTriggerStyle(),
                    'h-auto bg-transparent! p-0! text-base text-white transition-transform duration-300 hover:-translate-y-0.5',
                    showActiveState && 'data-[active=true]:text-primary'
                  )}
                  render={<a href={navItem.href}>{navItem.title}</a>}
                />
              </NavigationMenuItem>
            )
          }

          // Section with dropdown — active when the current route is one of its children
          const hasActiveChild = isSectionActive(navItem, pathname)

          return (
            <NavigationMenuItem key={navItem.title}>
              <NavigationMenuTrigger
                data-active={hasActiveChild}
                className={cn(
                  'h-6 bg-transparent! p-0! text-base text-white transition-transform duration-300 hover:-translate-y-0.5 [&_svg]:size-4',
                  showActiveState && 'data-[active=true]:text-primary'
                )}
              >
                {navItem.title}
              </NavigationMenuTrigger>
              <NavigationMenuContent className='*:text-primary-foreground dark:*:text-foreground w-auto overflow-hidden rounded-sm bg-[oklch(0.6259_0.0462_47.96)]/80 backdrop-blur-lg'>
                {navItem.splitItems ? (
                  <div className={cn('grid grid-cols-1 gap-2', navItem.contentClassName)}>
                    {navItem.items.map(section => (
                      <div key={section.title} className='grid grid-cols-1 gap-2'>
                        <div className='text-muted-foreground px-2 text-sm'>{section.title}</div>
                        <ul
                          className={cn('grid grid-cols-1 gap-0.5', {
                            'gap-1': section.items.find(item => item.description)
                          })}
                        >
                          {section.items.map((item, index) => (
                            <ListItem
                              key={index}
                              icon={item.icon}
                              title={item.title}
                              description={item.description}
                              href={item.href}
                              badge={item.badge}
                              splitItems={navItem.splitItems}
                              pathname={pathname}
                            />
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                ) : (
                  <ul
                    className={cn(
                      'grid grid-cols-1 gap-0.5',
                      { 'gap-1': navItem.items?.find(item => item.description) },
                      navItem.contentClassName
                    )}
                  >
                    {navItem.items?.map((item, index) => (
                      <ListItem
                        key={index}
                        icon={item.icon}
                        title={item.title}
                        description={item.description}
                        href={item.href}
                        badge={item.badge}
                        pathname={pathname}
                        hoverTranslate
                      />
                    ))}
                  </ul>
                )}
              </NavigationMenuContent>
            </NavigationMenuItem>
          )
        })}
      </NavigationMenuList>
    </NavigationMenu>
  )
}

const HeaderNavigationSmallScreen = ({
  navigationData,
  triggerClassName,
  screenSize = 767,
  isHeroGlass = false
}: {
  navigationData: Navigation[]
  triggerClassName?: string
  screenSize?: number
  isHeroGlass?: boolean
}) => {
  const [open, setOpen] = useState(false)
  const isMobile = useMedia(`(max-width: ${screenSize}px)`, false)

  const pathname = usePathname()

  const handleLinkClick = () => {
    setOpen(false)
  }

  useEffect(() => {
    if (!isMobile) {
      setOpen(false)
    }
  }, [isMobile])

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            size='icon-lg'
            variant='link'
            className={cn(
              'md:hidden',
              isHeroGlass ? 'text-primary-foreground hover:text-primary-foreground' : 'text-primary hover:text-primary',
              triggerClassName
            )}
          >
            <IconPlaceholder
              lucide='MenuIcon'
              tabler='IconMenu2'
              hugeicons='Menu01Icon'
              phosphor='ListIcon'
              remixicon='RiMenuLine'
              className='size-5'
            />
            <span className='sr-only'>Menu</span>
          </Button>
        }
      />
      <SheetContent side='left' className='w-75 gap-0 bg-[#F9EBE3] p-0'>
        <SheetHeader className='p-4'>
          <SheetTitle hidden />
          <SheetDescription hidden />
          <a href='/#home' onClick={handleLinkClick} className='self-start'>
            <PureSkinLogo />
          </a>
        </SheetHeader>
        <div className='space-y-0.5 overflow-y-auto p-2 text-black'>
          {navigationData.map((navItem, index) => {
            if (navItem.href) {
              const isActive = isPathActive(navItem.href, pathname)

              return (
                <a
                  key={navItem.title}
                  href={navItem.href}
                  data-active={isActive}
                  className='hover:text-primary data-[active=true]:text-primary flex items-center gap-2 rounded-sm px-3 py-2 text-sm data-[active=true]:font-medium'
                  onClick={handleLinkClick}
                >
                  {navItem.title}
                </a>
              )
            }

            // Section with dropdown — active when the current route is one of its children
            const hasActiveChild = isSectionActive(navItem, pathname)

            return (
              <Collapsible key={index} className='w-full'>
                <CollapsibleTrigger
                  data-active={hasActiveChild}
                  className='hover:bg-text-primary group data-[active=true]:text-primary flex w-full items-center justify-between rounded-sm px-3 py-2 text-sm text-black data-[active=true]:font-medium'
                >
                  <div className='flex items-center gap-2'>{navItem.title}</div>
                  <IconPlaceholder
                    lucide='ChevronRightIcon'
                    tabler='IconChevronRight'
                    hugeicons='ArrowRight01Icon'
                    phosphor='CaretRightIcon'
                    remixicon='RiArrowRightSLine'
                    className='size-4 shrink-0 transition-transform duration-300 group-data-open:rotate-90'
                  />
                </CollapsibleTrigger>
                <CollapsibleContent className='data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down overflow-hidden transition-all duration-300'>
                  {navItem.splitItems
                    ? navItem.items.map((item, i) => (
                        <div key={i} className='mt-1.5'>
                          <div className='text-muted-foreground mb-1 pl-4.5 text-xs font-medium'>{item.title}</div>
                          {item.items.map((subItem, j) => {
                            const isActive = isPathActive(subItem.href, pathname)

                            return (
                              <a
                                key={j}
                                href={subItem.href}
                                data-active={isActive}
                                className='hover:bg-accent data-[active=true]:text-primary ml-4.5 flex items-center gap-2 rounded-sm px-3 py-2 text-sm data-[active=true]:font-medium'
                                onClick={handleLinkClick}
                              >
                                {subItem.icon ? (
                                  subItem.icon
                                ) : (
                                  <IconPlaceholder
                                    lucide='CircleSmallIcon'
                                    tabler='IconCircle'
                                    hugeicons='CircleSmallIcon'
                                    phosphor='CircleIcon'
                                    remixicon='RiCircleLine'
                                    className='size-3'
                                  />
                                )}
                                {subItem.title}
                              </a>
                            )
                          })}
                        </div>
                      ))
                    : navItem.items?.map(item => {
                        const isActive = isPathActive(item.href, pathname)

                        return (
                          <a
                            key={item.title}
                            href={item.href}
                            data-active={isActive}
                            className='hover:bg-accent data-[active=true]:text-primary ml-3 flex items-center gap-2 rounded-sm px-3 py-2 text-sm data-[active=true]:font-medium'
                            onClick={handleLinkClick}
                          >
                            {item.icon ? (
                              item.icon
                            ) : (
                              <IconPlaceholder
                                lucide='CircleSmallIcon'
                                tabler='IconCircle'
                                hugeicons='CircleSmallIcon'
                                phosphor='CircleIcon'
                                remixicon='RiCircleLine'
                                className='size-3'
                              />
                            )}
                            {item.title}
                          </a>
                        )
                      })}
                </CollapsibleContent>
              </Collapsible>
            )
          })}
          <Button
            nativeButton={false}
            render={<a href='#'>Book Appointment</a>}
            size='lg'
            className='relative overflow-hidden rounded-full border-none bg-[#D17034]! text-white before:absolute before:inset-0 before:rounded-[inherit] before:bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.5)_50%,transparent_75%,transparent_100%)] before:bg-size-[250%_250%,100%_100%] before:bg-position-[200%_0,0_0] before:bg-no-repeat before:transition-[background-position_0s_ease] before:duration-1000 hover:before:bg-position-[-100%_0,0_0]'
          />
        </div>
      </SheetContent>
    </Sheet>
  )
}

export { HeaderNavigation, HeaderNavigationSmallScreen, type Navigation, type NavigationItem, type NavigationSection }
