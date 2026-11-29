'use client'

import { useEffect, useState } from 'react'

import { Button } from '@/components/ui/button'

import {
  HeroNavigation01,
  HeroNavigation01SmallScreen,
  type Navigation
} from '@/components/shadcn-studio/blocks/hero-navigation-01'

import { cn } from '@/lib/utils'

import Logo from '@/components/shadcn-studio/logo'

type HeaderProps = {
  navigationData: Navigation[]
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
        'sticky top-0 z-50 h-16 w-full border-b transition-all duration-300',
        {
          'bg-card/75 backdrop-blur': isScrolled
        },
        className
      )}
    >
      <div className='mx-auto flex h-full max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8'>
        {/* Logo */}
        <a href='#'>
          <Logo className='gap-3' />
        </a>

        {/* Navigation */}
        <HeroNavigation01 navigationData={navigationData} navigationClassName='lg:block' />

        {/* Login Button */}
        <Button size='lg' className='max-lg:hidden' render={<a href='#' />} nativeButton={false}>
          Login
        </Button>

        {/* Navigation for small screens */}
        <div className='flex gap-4 lg:hidden'>
          <Button size='lg' render={<a href='#' />} nativeButton={false}>
            Login
          </Button>

          <HeroNavigation01SmallScreen
            navigationData={navigationData}
            screenSize={1023}
            triggerClassName='lg:hidden input-size-lg'
          />
        </div>
      </div>
    </header>
  )
}

export default Header
