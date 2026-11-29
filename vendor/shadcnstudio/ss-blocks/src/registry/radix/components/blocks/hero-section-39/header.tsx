'use client'

import { useEffect, useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { PrimaryFlowButton, SecondaryFlowButton } from '@/components/ui/flow-button'

import {
  HeroNavigation01,
  HeroNavigation01SmallScreen,
  type Navigation
} from '@/components/shadcn-studio/blocks/hero-navigation-01'

import { cn } from '@/lib/utils'

import FlowLogo from '@/assets/svg/flow-logo'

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
        'fixed top-0 z-50 h-16 w-full max-w-[1278px] transition-all duration-300',
        {
          'bg-card/75 backdrop-blur-sm': isScrolled
        },
        className
      )}
    >
      <div className='flex h-full items-center justify-between gap-4 px-4 sm:px-6 lg:px-8'>
        {/* Logo */}
        <a href='#'>
          <div className='flex items-center gap-3'>
            <FlowLogo className='size-8' />
            <span className='text-xl font-semibold'>Flow</span>
          </div>
        </a>

        {/* Navigation */}
        <HeroNavigation01
          navigationData={navigationData}
          navigationClassName='[&_[data-slot=navigation-menu-list]]:gap-1'
        />

        {/* Actions */}
        <div className='flex gap-4 sm:gap-6'>
          <SecondaryFlowButton className='max-sm:hidden' asChild>
            <a href='#'>Login</a>
          </SecondaryFlowButton>

          <PrimaryFlowButton className='max-sm:hidden' asChild>
            <a href='#'>Try demo</a>
          </PrimaryFlowButton>

          <SecondaryFlowButton className='sm:hidden [&>a]:size-10 [&>a]:px-0' asChild>
            <a href='#'>
              <IconPlaceholder
                lucide='LogInIcon'
                tabler='IconLogin'
                hugeicons='LoginIcon'
                phosphor='SignInIcon'
                remixicon='RiLoginBoxLine'
              />
              <span className='sr-only'>Login</span>
            </a>
          </SecondaryFlowButton>

          <PrimaryFlowButton className='sm:hidden [&>a]:size-10 [&>a]:px-0' asChild>
            <a href='#'>
              <IconPlaceholder
                lucide='ExternalLinkIcon'
                tabler='IconExternalLink'
                hugeicons='LinkSquare02Icon'
                phosphor='ArrowSquareOutIcon'
                remixicon='RiExternalLinkLine'
              />
              <span className='sr-only'>Try Demo</span>
            </a>
          </PrimaryFlowButton>

          <HeroNavigation01SmallScreen
            navigationData={navigationData}
            triggerClassName='size-10'
            logo={
              <div className='flex items-center gap-3'>
                <FlowLogo className='size-8' />
                <span className='text-xl font-semibold'>Flow</span>
              </div>
            }
          />
        </div>
      </div>
    </header>
  )
}

export default Header
