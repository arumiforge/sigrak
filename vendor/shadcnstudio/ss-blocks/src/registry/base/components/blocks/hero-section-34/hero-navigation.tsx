'use client'

import { useEffect, useState, type ReactNode } from 'react'

import { useMedia } from 'react-use'

import { NavigationMenu as NavigationMenuPrimitive } from '@base-ui/react/navigation-menu'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { GlassButton } from '@/components/ui/glass-button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import {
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

// Navigation-Menu Overide

export function NavigationMenu({
  align = 'start',
  className,
  children,
  ...props
}: NavigationMenuPrimitive.Root.Props & Pick<NavigationMenuPrimitive.Positioner.Props, 'align'>) {
  return (
    <NavigationMenuPrimitive.Root
      data-slot='navigation-menu'
      className={cn('group/navigation-menu relative flex max-w-max flex-1 items-center justify-center', className)}
      {...props}
    >
      {children}
      <NavigationMenuPositioner align={align} />
    </NavigationMenuPrimitive.Root>
  )
}

export function NavigationMenuPositioner({
  className,
  side = 'bottom',
  sideOffset = 8,
  align = 'start',
  alignOffset = 0,
  ...props
}: NavigationMenuPrimitive.Positioner.Props) {
  return (
    <NavigationMenuPrimitive.Portal>
      <NavigationMenuPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        className={cn(
          'isolate z-50 mt-4 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width) transition-[top,left,right,bottom] duration-[0.35s] ease-[cubic-bezier(0.22,1,0.36,1)] data-instant:transition-none data-[side=bottom]:before:-top-2.5 data-[side=bottom]:before:right-0 data-[side=bottom]:before:left-0',
          className
        )}
        {...props}
      >
        <NavigationMenuPrimitive.Popup className='data-[ending-style]:easing-[ease] xs:w-(--popup-width) relative h-(--popup-height) w-(--popup-width) origin-(--transform-origin) rounded-lg border border-white/60 bg-white/10 shadow-[inset_-0.4px_-0.4px_0.5px_0_#fff,inset_0.4px_0.4px_0.5px_0_#fff] backdrop-blur-lg! transition-[opacity,transform,width,height,scale,translate] duration-[0.35s] ease-[cubic-bezier(0.22,1,0.36,1)] outline-none data-ending-style:scale-90 data-ending-style:opacity-0 data-ending-style:duration-150 data-starting-style:scale-90 data-starting-style:opacity-0'>
          <NavigationMenuPrimitive.Viewport className='relative size-full overflow-hidden' />
        </NavigationMenuPrimitive.Popup>
      </NavigationMenuPrimitive.Positioner>
    </NavigationMenuPrimitive.Portal>
  )
}

// End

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
    <NavigationMenu className={cn(navigationClassName)} align='center'>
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
              <NavigationMenuContent className={cn('rounded-lg')}>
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
      <SheetTrigger
        render={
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
        }
      />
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
                    className='size-4 shrink-0 transition-transform duration-300 group-data-panel-open:rotate-90'
                  />
                </CollapsibleTrigger>
                <CollapsibleContent className='h-(--collapsible-panel-height) overflow-hidden transition-all duration-300 data-ending-style:h-0 data-starting-style:h-0'>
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
