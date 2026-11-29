'use client'

import { useEffect, useState, type ReactNode } from 'react'

import { useMedia } from 'react-use'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { GlassButton } from '@/components/ui/glass-button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle
} from '@/components/ui/navigation-menu'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetTrigger } from '@/components/ui/sheet'
import Neural from '@/assets/svg/neural'

import { cn } from '@/lib/utils'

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

const ListItem = (props: {
  title: NavigationItem['title']
  href: NavigationItem['href']
  icon?: NavigationItem['icon']
  badge?: NavigationItem['badge']
  description?: NavigationItem['description']
  splitItems?: boolean
}) => {
  const { title, href, icon, badge, description, splitItems } = props

  return (
    <li className={cn({ 'h-19.5': description && splitItems })}>
      <NavigationMenuLink
        href={href}
        className={cn(
          'bg-transparent! ease-in hover:text-white focus:text-white focus-visible:ring-0 focus-visible:outline-0 data-[active=true]:text-white',

          //Hover
          'hover:shadow-[inset_-0.4px_-0.4px_0.5px_0_#fff,inset_0.4px_0.4px_0.5px_0_#fff]',
          'hover:bg-linear-to-r hover:from-white/15 hover:to-white/25 hover:backdrop-blur-md',

          // Active
          'data-[active=true]:shadow-[inset_-0.4px_-0.4px_0.5px_0_#fff,inset_0.4px_0.4px_0.5px_0_#fff]',
          'data-[active=true]:bg-linear-to-r data-[active=true]:from-white/15 data-[active=true]:to-white/25 data-[active=true]:backdrop-blur-md',

          { 'flex flex-row items-start gap-2': icon }
        )}
      >
        {icon && (
          <span className='flex aspect-square size-7.5 shrink-0 items-center justify-center rounded-sm border bg-white [&>svg]:size-4.5 [&>svg]:text-black!'>
            {icon}
          </span>
        )}
        {description ? (
          <div className='grow space-y-1'>
            <div className={cn({ 'flex items-center gap-1.5': badge })}>
              <h6 className='font-medium text-white'>{title}</h6>
              {badge}
            </div>
            <p className='line-clamp-2 text-white/70'>{description}</p>
          </div>
        ) : (
          <div className={cn('grow', { 'flex items-center gap-1.5': badge })}>
            <h6 className='font-medium text-white'>{title}</h6>
            {badge}
          </div>
        )}
      </NavigationMenuLink>
    </li>
  )
}

const HeroNavigation = ({
  navigationData,
  navigationClassName
}: {
  navigationData: Navigation[]
  navigationClassName?: string
}) => {
  return (
    <NavigationMenu viewport={false} className={cn(navigationClassName)}>
      <NavigationMenuList className='flex-wrap gap-6'>
        {navigationData.map(navItem => {
          if (navItem.href) {
            // Root link item
            return (
              <NavigationMenuItem key={navItem.title}>
                <NavigationMenuLink
                  href={navItem.href}
                  className={cn(
                    navigationMenuTriggerStyle(),
                    'rounded-none p-0 text-base font-medium text-white/70 transition',

                    // Overrides
                    'bg-transparent! hover:text-white focus:font-medium focus:text-white focus-visible:ring-0 focus-visible:outline-0 data-[active=true]:text-white'
                  )}
                >
                  {navItem.title}
                </NavigationMenuLink>
              </NavigationMenuItem>
            )
          }

          // Section with dropdown
          return (
            <NavigationMenuItem key={navItem.title}>
              <NavigationMenuTrigger
                className={cn(
                  'rounded-none p-0 text-base text-white/70 [&_svg]:ml-2 [&_svg]:size-4',
                  'focus:font-medium',

                  // Override
                  'h-auto bg-transparent! transition-[color,box-shadow,font-weight] outline-none hover:text-white focus:text-white focus-visible:ring-0 disabled:pointer-events-none disabled:opacity-50 data-open:text-white data-[active=true]:text-white'
                )}
              >
                {navItem.title}
              </NavigationMenuTrigger>
              <NavigationMenuContent
                className={cn(
                  'left-1/2 -translate-x-1/2 border border-white/60 bg-white/10! shadow-lg! backdrop-blur-lg! group-data-[viewport=false]/navigation-menu:mt-6! group-data-[viewport=false]/navigation-menu:shadow-[inset_-0.4px_-0.4px_0.5px_0_#fff,inset_0.4px_0.4px_0.5px_0_#fff]'
                )}
              >
                {navItem.splitItems ? (
                  <div className={cn('grid grid-cols-1 gap-2', navItem.contentClassName)}>
                    {navItem.items.map(section => (
                      <div key={section.title} className='grid grid-cols-1 gap-2'>
                        <div className='px-2 text-sm text-white/70'>{section.title}</div>
                        <ul
                          className={cn('grid grid-cols-1 gap-0.5', {
                            'gap-3': section.items.find(item => item.description)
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
                      { 'gap-2': navItem.items?.find(item => item.description) },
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

const HeroNavigationSmallScreen = ({
  navigationData,
  triggerClassName,
  screenSize = 1023
}: {
  navigationData: Navigation[]
  triggerClassName?: string
  screenSize?: number
}) => {
  const [open, setOpen] = useState(false)
  const isMobile = useMedia(`(max-width: ${screenSize}px)`, false)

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
      <SheetTrigger asChild>
        <GlassButton className={cn('inline-flex size-10 px-0', triggerClassName)}>
          <IconPlaceholder
            lucide='MenuIcon'
            tabler='IconMenu2'
            hugeicons='Menu01Icon'
            phosphor='ListIcon'
            remixicon='RiMenuLine'
          />
          <span className='sr-only'>Menu</span>
        </GlassButton>
      </SheetTrigger>
      <SheetContent
        side='left'
        className={cn(
          'w-75 gap-0 bg-transparent p-0 [&_.lucide-x]:text-white',
          'shadow-[inset_-0.4px_-0.4px_0.5px_0_#fff,inset_0.4px_0.4px_0.5px_0_#fff]',
          'bg-linear-to-r from-white/25 to-white/35 backdrop-blur-md'
        )}
      >
        <SheetHeader className='p-4'>
          <SheetTitle hidden />
          <SheetDescription hidden />
          <a href='#' onClick={handleLinkClick} className='flex items-center gap-3 self-start'>
            <Neural />
            <span className='text-xl font-semibold text-white'>Neural</span>
          </a>
        </SheetHeader>
        <div className='space-y-0.5 overflow-y-auto p-2'>
          {navigationData.map((navItem, index) => {
            if (navItem.href) {
              return (
                <a
                  key={navItem.title}
                  href={navItem.href}
                  className={cn(
                    'flex items-center gap-2 rounded-sm px-3 py-2 text-sm font-medium text-white/70 transition hover:text-white',

                    'hover:shadow-[inset_-0.4px_-0.4px_0.5px_0_#fff,inset_0.4px_0.4px_0.5px_0_#fff]',
                    'hover:bg-linear-to-r hover:from-white/15 hover:to-white/25 hover:backdrop-blur-md',
                    'data-[active=true]:bg-linear-to-r data-[active=true]:from-white/15 data-[active=true]:to-white/25 data-[active=true]:text-white data-[active=true]:shadow-[inset_-0.4px_-0.4px_0.5px_0_#fff,inset_0.4px_0.4px_0.5px_0_#fff]'
                  )}
                  onClick={handleLinkClick}
                >
                  {navItem.title}
                </a>
              )
            }

            return (
              <Collapsible key={index} className='w-full'>
                <CollapsibleTrigger
                  className={cn(
                    'group flex w-full items-center justify-between rounded-sm px-3 py-2 text-sm font-medium text-white/70 transition hover:text-white',

                    'hover:shadow-[inset_-0.4px_-0.4px_0.5px_0_#fff,inset_0.4px_0.4px_0.5px_0_#fff]',
                    'hover:bg-linear-to-r hover:from-white/15 hover:to-white/25 hover:backdrop-blur-md',
                    'data-[active=true]:bg-linear-to-r data-[active=true]:from-white/15 data-[active=true]:to-white/25 data-[active=true]:text-white data-[active=true]:shadow-[inset_-0.4px_-0.4px_0.5px_0_#fff,inset_0.4px_0.4px_0.5px_0_#fff]'
                  )}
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
                <CollapsibleContent className='data-closed:animate-collapsible-up data-open:animate-collapsible-down overflow-hidden transition-all duration-300'>
                  {navItem.splitItems
                    ? navItem.items.map((item, i) => (
                        <div key={i} className='mt-1.5'>
                          <div className='mb-1 pl-4.5 text-xs font-medium text-white/70'>{item.title}</div>
                          {item.items.map((subItem, j) => (
                            <a
                              key={j}
                              href={subItem.href}
                              className='ml-4.5 flex items-center gap-2 rounded-sm px-3 py-2 text-sm text-white/70 hover:bg-linear-to-r hover:from-white/15 hover:to-white/25 hover:text-white hover:shadow-[inset_-0.4px_-0.4px_0.5px_0_#fff,inset_0.4px_0.4px_0.5px_0_#fff] hover:backdrop-blur-md data-[active=true]:bg-linear-to-r data-[active=true]:from-white/15 data-[active=true]:to-white/25 data-[active=true]:text-white data-[active=true]:shadow-[inset_-0.4px_-0.4px_0.5px_0_#fff,inset_0.4px_0.4px_0.5px_0_#fff]'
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
                                  className='size-4 text-white'
                                />
                              )}
                              {subItem.title}
                            </a>
                          ))}
                        </div>
                      ))
                    : navItem.items?.map(item => (
                        <a
                          key={item.title}
                          href={item.href}
                          className='mt-0.5 ml-3 flex items-center gap-2 rounded-sm px-3 py-2 text-sm text-white/70 hover:bg-linear-to-r hover:from-white/15 hover:to-white/25 hover:text-white hover:shadow-[inset_-0.4px_-0.4px_0.5px_0_#fff,inset_0.4px_0.4px_0.5px_0_#fff] hover:backdrop-blur-md data-[active=true]:bg-linear-to-r data-[active=true]:from-white/15 data-[active=true]:to-white/25 data-[active=true]:text-white data-[active=true]:shadow-[inset_-0.4px_-0.4px_0.5px_0_#fff,inset_0.4px_0.4px_0.5px_0_#fff]'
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
                              className='size-4 text-white'
                            />
                          )}
                          {item.title}
                        </a>
                      ))}
                </CollapsibleContent>
              </Collapsible>
            )
          })}
        </div>
      </SheetContent>
    </Sheet>
  )
}

export { HeroNavigation, HeroNavigationSmallScreen, type Navigation, type NavigationItem, type NavigationSection }
