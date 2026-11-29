'use client'

// React Imports
import { useEffect, useState } from 'react'

// Component Imports

import { HeaderNavigation, HeaderNavigationSmallScreen, type Navigation } from './header-navigation'

// Util Imports
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import BrandlyLogoText from '@/assets/svg/brandly-logo'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

type HeaderProps = {
  navigationData: Navigation[]
  className?: string
}

const Header = ({ navigationData }: HeaderProps) => {
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 56)
    }

    window.addEventListener('scroll', handleScroll)
    handleScroll()

    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  return (
    <header className='fixed inset-x-0 top-6 z-50 flex justify-center px-4 sm:px-6 lg:px-8'>
      <div
        className={cn(
          'bg-primary mx-auto w-full max-w-7xl rounded-full px-4 transition-all duration-700',
          isScrolled && 'max-w-4xl'
        )}
      >
        {/* Logo */}
        <div className='text-primary-foreground flex items-center justify-between gap-8 py-3.5'>
          <a href='#'>
            <BrandlyLogoText fillColor='var(--primary)' outerColor='var(--primary-foreground)' />
          </a>
          <HeaderNavigation navigationData={navigationData} navigationClassName='grow' />
          {/* Actions */}
          <div className='flex items-center justify-center gap-3'>
            <Button
              className='text-primary bg-primary-foreground hover:bg-primary-foreground/80 rounded-full max-md:hidden'
              render={<a href='#' />}
              nativeButton={false}
            >
              Let&apos;s Talk
            </Button>

            <Button
              className='text-primary bg-primary-foreground hover:bg-primary-foreground/80 rounded-full md:hidden'
              render={<a href='#' />}
              nativeButton={false}
              size='icon'
              aria-label='Contact us'
            >
              <IconPlaceholder
                lucide='ArrowUpRightIcon'
                tabler='IconArrowUpRight'
                hugeicons='ArrowUpRight01Icon'
                phosphor='ArrowUpRightIcon'
                remixicon='RiArrowRightUpLine'
              />
            </Button>
            <HeaderNavigationSmallScreen navigationData={navigationData} />
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
