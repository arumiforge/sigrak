'use client'

import { useEffect, useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'

import MenuDropdown from '@/components/shadcn-studio/blocks/menu-dropdown'
import MenuNavigation from '@/components/shadcn-studio/blocks/menu-navigation'
import type { NavigationSection } from '@/components/shadcn-studio/blocks/menu-navigation'

import { cn } from '@/lib/utils'

import Logo from '@/components/shadcn-studio/logo'

type HeaderProps = {
  navigationData: NavigationSection[]
  className?: string
}

const Header = ({ navigationData, className }: HeaderProps) => {
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0)
    }

    window.addEventListener('scroll', handleScroll)
    handleScroll()

    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  return (
    <header
      className={cn(
        'fixed top-0 z-50 h-16 w-full bg-black transition-all duration-300',
        {
          'shadow-md backdrop-blur': isScrolled
        },
        className
      )}
    >
      <div className='mx-auto flex h-full max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8'>
        {/* Logo */}
        <a href='#'>
          <Logo className='gap-3 text-white [&_line]:stroke-black [&_path]:stroke-black [&_rect]:fill-white' />
        </a>

        {/* Navigation */}
        <MenuNavigation
          navigationData={navigationData}
          className='max-lg:hidden [&_[data-slot=navigation-menu-link]]:text-white/80! [&_[data-slot=navigation-menu-link]]:hover:bg-transparent! [&_[data-slot=navigation-menu-link]]:hover:text-white! [&_[data-slot=navigation-menu-link]]:focus:bg-transparent!'
        />

        {/* Actions */}
        <div className='flex gap-4'>
          <Button
            size='lg'
            className='bg-white text-black hover:bg-white/90 max-sm:hidden [a]:hover:bg-white/90'
            render={<a href='#' />}
            nativeButton={false}
          >
            Contact
          </Button>

          {/* Navigation for small screens */}
          <div className='flex gap-3'>
            <Button
              size='icon-lg'
              className='bg-white text-black hover:bg-white/90 sm:hidden [a]:hover:bg-white/90'
              render={<a href='#' />}
              nativeButton={false}
            >
              <IconPlaceholder
                lucide='ContactIcon'
                tabler='IconAddressBook'
                hugeicons='ContactIcon'
                phosphor='AddressBookIcon'
                remixicon='RiContactsBook3Line'
              />
              <span className='sr-only'>Contact</span>
            </Button>

            <MenuDropdown
              align='end'
              navigationData={navigationData}
              trigger={
                <Button size='icon-lg' className='bg-white text-black hover:bg-white/90 lg:hidden'>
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
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
