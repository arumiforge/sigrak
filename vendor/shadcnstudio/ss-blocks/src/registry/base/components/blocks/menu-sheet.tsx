'use client'

import { useEffect, useState } from 'react'
import type { ReactNode, ReactElement } from 'react'

import { useMedia } from 'react-use'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetTrigger } from '@/components/ui/sheet'

import LogoSvg from '@/assets/svg/logo'

export type NavigationItem = {
  title: string
  href: string
  icon?: ReactNode
}

export type NavigationSection = {
  title: string
  icon?: ReactNode
} & (
  | {
      items: NavigationItem[]
      href?: never
    }
  | {
      items?: never
      splitItems?: never
      href: string
    }
)

type Props = {
  trigger: ReactElement
  logoName: string
  navigationData: NavigationSection[]
}

const MenuSheet = ({ trigger, logoName, navigationData }: Props) => {
  const [open, setOpen] = useState(false)
  const isMobile = useMedia('(max-width: 767px)', false)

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
      <SheetTrigger render={trigger} />
      <SheetContent side='left' className='w-75 gap-0 p-0'>
        <SheetHeader className='p-4'>
          <SheetTitle hidden />
          <SheetDescription hidden />
          <a href='#' onClick={handleLinkClick} className='self-start'>
            <div className='flex items-center'>
              <LogoSvg className='size-8.5' />
              <span className='ml-2.5 text-xl font-semibold'>{logoName}</span>
            </div>
          </a>
        </SheetHeader>
        <div className='overflow-y-auto py-2'>
          {navigationData.map(navItem => {
            if (navItem.href) {
              return (
                <a
                  key={navItem.title}
                  href={navItem.href}
                  className='hover:bg-accent flex items-center gap-2 px-4 py-2 text-sm'
                  onClick={handleLinkClick}
                >
                  {navItem.icon && navItem.icon}
                  {navItem.title}
                </a>
              )
            }

            return (
              <Collapsible key={navItem.title} className='w-full'>
                <CollapsibleTrigger className='hover:bg-accent group flex w-full items-center justify-between px-4 py-2 text-sm'>
                  <div className='flex items-center gap-2'>
                    {navItem.icon}
                    {navItem.title}
                  </div>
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
                      className='hover:bg-accent flex items-center gap-2 px-4 py-2 text-sm'
                      onClick={handleLinkClick}
                    >
                      <IconPlaceholder
                        lucide='CircleSmallIcon'
                        tabler='IconCircle'
                        hugeicons='CircleSmallIcon'
                        phosphor='CircleIcon'
                        remixicon='RiCircleLine'
                        className='ml-2 size-4'
                      />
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

export default MenuSheet
