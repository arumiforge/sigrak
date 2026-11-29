'use client'

import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'

import { NavigationMenu as NavigationMenuPrimitive } from '@base-ui/react/navigation-menu'
import { useMedia } from 'react-use'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import {
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList
} from '@/components/ui/navigation-menu'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetTrigger } from '@/components/ui/sheet'
import { MatterButton } from '@/components/ui/matter-button'

import { cn } from '@/lib/utils'

import MatterLogo from '@/assets/svg/matter-logo'

type NavigationItem = {
  title: string
  href: string
  icon?: ReactNode
  description?: string
}

type ImageSection = {
  img: string
  href: string
  title: string
  description?: string
}

type Navigation = {
  title: string
  contentClassName?: string
} & (
  | {
      href: string
      items?: never
      subtitle?: never
      imgSubtitle?: never
      imageSection?: never
    }
  | {
      href?: never
      subtitle?: never
      imgSubtitle?: never
      items?: NavigationItem[]
      imageSection?: never
    }
  | {
      href?: never
      subtitle: string
      imgSubtitle: string
      items?: NavigationItem[]
      imageSection: ImageSection
    }
)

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
          'isolate z-50 mt-2 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width) transition-[top,left,right,bottom] duration-[0.35s] ease-[cubic-bezier(0.22,1,0.36,1)] data-instant:transition-none data-[side=bottom]:before:-top-2.5 data-[side=bottom]:before:right-0 data-[side=bottom]:before:left-0',
          className
        )}
        {...props}
      >
        <NavigationMenuPrimitive.Popup className='data-[ending-style]:easing-[ease] xs:w-(--popup-width) bg-background/40 border-border relative h-(--popup-height) w-(--popup-width) origin-(--transform-origin) rounded-lg border shadow-lg! backdrop-blur-lg transition-[opacity,transform,width,height,scale,translate] duration-[0.35s] ease-[cubic-bezier(0.22,1,0.36,1)] outline-none data-ending-style:scale-90 data-ending-style:opacity-0 data-ending-style:duration-150 data-starting-style:scale-90 data-starting-style:opacity-0'>
          <NavigationMenuPrimitive.Viewport className='relative size-full overflow-hidden' />
        </NavigationMenuPrimitive.Popup>
      </NavigationMenuPrimitive.Positioner>
    </NavigationMenuPrimitive.Portal>
  )
}

// End

// Helper component to render navigation items with icons/descriptions
const RichNavigationItem = ({ item }: { item: NavigationItem }) => (
  <NavigationMenuLink href={item.href} className='flex gap-2 p-2'>
    <div className='flex items-start gap-2'>
      {item.icon && (
        <div className='bg-background [&_svg]:text-foreground! flex size-7 items-center justify-center rounded-sm border'>
          {item.icon}
        </div>
      )}
      <div className='flex-1 space-y-1'>
        <div className='text-popover-foreground text-sm font-medium'>{item.title}</div>
        {item.description && <p className='text-muted-foreground line-clamp-2 text-sm'>{item.description}</p>}
      </div>
    </div>
  </NavigationMenuLink>
)

// Helper component to render simple navigation items
const SimpleNavigationItem = ({ item }: { item: NavigationItem }) => (
  <NavigationMenuLink href={item.href} className='block rounded-md p-2'>
    {item.title}
  </NavigationMenuLink>
)

// Helper component to render the image section
const ImageSectionContent = ({ imageSection }: { imageSection: ImageSection }) => (
  <a href={imageSection.href} className='relative block h-full overflow-hidden rounded-md'>
    <img src={imageSection.img} alt={imageSection.title} className='h-full w-full rounded-md object-cover' />
    <span className='absolute inset-0 h-full bg-linear-to-t from-black/60 to-transparent' />
    <div className='absolute bottom-0 p-2 text-white'>
      <h3 className='font-medium'>{imageSection.title}</h3>
      {imageSection.description && <p className='text-sm text-white/80'>{imageSection.description}</p>}
    </div>
  </a>
)

const HeroNavigation = ({ navigationData, className }: { navigationData: Navigation[]; className?: string }) => {
  const hasRichContent = (items?: NavigationItem[]) => items?.some(item => item.description || item.icon)

  return (
    <div className={cn('flex items-center', className)}>
      <NavigationMenu align='center'>
        <NavigationMenuList className='border-background outline-border relative flex-wrap gap-6 rounded-full border-2 px-7 py-3 outline-1 before:absolute before:inset-0 before:-z-1 before:size-full before:rounded-full before:bg-neutral-950/5 before:backdrop-blur-sm'>
          {navigationData.map(navItem => {
            // Simple link (no dropdown)
            if (navItem.href) {
              return (
                <NavigationMenuItem key={navItem.title}>
                  <NavigationMenuLink
                    href={navItem.href}
                    className='group text-muted-foreground hover:text-foreground focus-visible:text-foreground data-[active=true]:text-foreground focus:text-foreground inline-flex w-max items-center justify-center rounded-md bg-transparent p-0 text-base font-medium transition-[color,box-shadow] outline-none hover:bg-transparent focus:bg-transparent focus-visible:ring-0 disabled:pointer-events-none disabled:opacity-50 data-[active=true]:bg-transparent data-[active=true]:hover:bg-transparent data-[active=true]:focus:bg-transparent'
                  >
                    {navItem.title}
                  </NavigationMenuLink>
                </NavigationMenuItem>
              )
            }

            // Dropdown with items
            const ItemComponent = hasRichContent(navItem.items) ? RichNavigationItem : SimpleNavigationItem
            const spacing = hasRichContent(navItem.items) ? 'space-y-2' : 'space-y-0.5'

            return (
              <NavigationMenuItem key={navItem.title}>
                <NavigationMenuPrimitive.Trigger
                  data-slot='navigation-menu-trigger'
                  className='group focus-visible:text-foreground text-muted-foreground data-open:text-foreground hover:text-foreground inline-flex w-max items-center justify-center rounded-md text-base font-medium transition-[color,box-shadow] outline-none disabled:pointer-events-none disabled:opacity-50'
                >
                  {navItem.title}
                  <IconPlaceholder
                    lucide='ChevronDownIcon'
                    tabler='IconChevronDown'
                    hugeicons='ArrowDown01Icon'
                    phosphor='CaretDownIcon'
                    remixicon='RiArrowDownSLine'
                    className='relative top-[1px] ml-1 size-4 transition duration-300 in-data-open:rotate-180'
                    aria-hidden='true'
                  />
                </NavigationMenuPrimitive.Trigger>
                <NavigationMenuContent className={cn(navItem.contentClassName)}>
                  {navItem.imageSection ? (
                    <div className='grid grid-cols-2 gap-2'>
                      <ul className='bg-background space-y-2 rounded-md border p-2'>
                        <li className='text-muted-foreground px-2 text-sm'>{navItem.subtitle}</li>
                        {navItem.items?.map(item => (
                          <li key={item.title}>
                            <RichNavigationItem item={item} />
                          </li>
                        ))}
                      </ul>
                      <div className='relative flex h-full flex-col overflow-hidden'>
                        <h3 className='text-muted-foreground mb-2 px-2 text-sm'>{navItem.imgSubtitle}</h3>
                        <div className='flex-1'>
                          <ImageSectionContent imageSection={navItem.imageSection} />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <ul className={cn('bg-background rounded-md border p-2', spacing)}>
                      {navItem.items?.map(item => (
                        <li key={item.title}>
                          <ItemComponent item={item} />
                        </li>
                      ))}
                    </ul>
                  )}
                </NavigationMenuContent>
              </NavigationMenuItem>
            )
          })}
        </NavigationMenuList>
      </NavigationMenu>
    </div>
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
          <MatterButton
            className={cn('inline-flex size-12 lg:hidden [&>button]:size-10 [&>button]:px-0', triggerClassName)}
          >
            <IconPlaceholder
              lucide='MenuIcon'
              tabler='IconMenu2'
              hugeicons='Menu01Icon'
              phosphor='ListIcon'
              remixicon='RiMenuLine'
            />
            <span className='sr-only'>Menu</span>
          </MatterButton>
        }
      />
      <SheetContent side='left' className='w-75 gap-0 p-0'>
        <SheetHeader className='p-4'>
          <SheetTitle hidden />
          <SheetDescription hidden />
          <a href='#' onClick={handleLinkClick} className='self-start'>
            <div className='flex items-center gap-3'>
              <MatterLogo className='size-8' />
              <span className='text-foreground font-[Orbitron] text-[1.75rem] leading-6.5 font-bold'>Matter</span>
            </div>
          </a>
        </SheetHeader>
        <div className='space-y-0.5 overflow-y-auto p-2'>
          {navigationData.map((navItem, index) => {
            if (navItem.href) {
              return (
                <a
                  key={navItem.title}
                  href={navItem.href}
                  className='hover:bg-accent flex items-center gap-2 rounded-sm px-3 py-2 text-sm'
                  onClick={handleLinkClick}
                >
                  {navItem.title}
                </a>
              )
            }

            return (
              <Collapsible key={index} className='w-full'>
                <CollapsibleTrigger className='hover:bg-accent group flex w-full items-center justify-between rounded-sm px-3 py-2 text-sm'>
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
                  {navItem.items?.map(item => (
                    <a
                      key={item.title}
                      href={item.href}
                      className='hover:bg-accent ml-3 flex items-center gap-2 rounded-sm px-3 py-2 text-sm'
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
                          className='size-4'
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

export { HeroNavigation, HeroNavigationSmallScreen, type Navigation, type NavigationItem, type ImageSection }
