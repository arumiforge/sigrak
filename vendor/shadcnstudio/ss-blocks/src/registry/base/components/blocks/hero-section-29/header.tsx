'use client'

import { useEffect, useState } from 'react'

import { Button } from '@/components/ui/button'
import type { Navigation } from '@/components/shadcn-studio/blocks/hero-navigation-02'

import { HeroNavigation02, HeroNavigation02SmallScreen } from '@/components/shadcn-studio/blocks/hero-navigation-02'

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
        'fixed top-0 z-50 h-16 w-full bg-white/50 transition-all duration-300 dark:bg-black/50',
        {
          'before:bg-card/75 before:absolute before:inset-0 before:-z-1 before:size-full before:backdrop-blur':
            isScrolled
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
        <HeroNavigation02 navigationData={navigationData} className='max-lg:hidden' />

        {/* Login Button */}

        <Button size='lg' className='rounded-full max-lg:hidden' render={<a href='#' />} nativeButton={false}>
          Login
        </Button>

        {/* Navigation for small screens */}
        <div className='flex gap-4 lg:hidden'>
          <Button size='lg' className='rounded-full' render={<a href='#' />} nativeButton={false}>
            Login
          </Button>

          <HeroNavigation02SmallScreen
            navigationData={navigationData}
            logoName={'shadcn/studio'}
            triggerClassName='input-size-lg bg-white/80 text-black hover:bg-white rounded-full'
          />
        </div>
      </div>
    </header>
  )
}

export default Header
