'use client'

import { useEffect, useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'

import {
  HeroNavigation01,
  HeroNavigation01SmallScreen,
  type Navigation
} from '@/components/shadcn-studio/blocks/hero-navigation-01'

import { cn } from '@/lib/utils'

import CraftLogo from '@/assets/svg/craft-logo'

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
      <div className='mx-auto flex h-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8'>
        {/* Logo */}
        <a href='#' className='flex items-center gap-3'>
          <CraftLogo />
          <span className='text-primary text-[20px] font-semibold uppercase'>Craft</span>
        </a>

        <div className='flex gap-3'>
          {/* Navigation */}
          <HeroNavigation01
            navigationData={navigationData}
            navigationClassName='grow [&_[data-slot=navigation-menu-list]]:gap-1'
          />
          {/* Actions */}
          <Button
            size='lg'
            variant='outline'
            className='h-9 rounded-full px-4! max-sm:hidden'
            render={<a href='#' />}
            nativeButton={false}
          >
            Let’s talk{' '}
            <IconPlaceholder
              lucide='MessageSquareMoreIcon'
              tabler='IconMessageDots'
              hugeicons='ChatIcon'
              phosphor='ChatDotsIcon'
              remixicon='RiMessage2Line'
            />
          </Button>

          <Button
            variant='outline'
            size='icon-lg'
            className='size-9 rounded-full px-4! sm:hidden'
            render={<a href='#' />}
            nativeButton={false}
          >
            <span className='sr-only'>Let’s talk</span>
            <IconPlaceholder
              lucide='MessageSquareMoreIcon'
              tabler='IconMessageDots'
              hugeicons='ChatIcon'
              phosphor='ChatDotsIcon'
              remixicon='RiMessage2Line'
            />
          </Button>

          <HeroNavigation01SmallScreen
            navigationData={navigationData}
            triggerClassName='input-size-lg rounded-full'
            logo={
              <span className='flex items-center gap-3'>
                <CraftLogo />
                <span className='text-primary text-[20px] font-semibold uppercase'>Craft</span>
              </span>
            }
          />
        </div>
      </div>
    </header>
  )
}

export default Header
