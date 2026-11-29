'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'

// Next imports
import { usePathname } from 'next/navigation'

// Component Imports
import { Button } from '@/components/ui/button'
import { HeaderNavigation, HeaderNavigationSmallScreen, type Navigation } from './header-navigation'

// Util Imports
import { cn } from '@/lib/utils'

// Svg Imports
import PureSkinLogo from '@/assets/svg/pureskin-logo'

type HeaderProps = {
  navigationData: Navigation[]
  className?: string
}

const heroGlassClassName = cn(
  'bg-[radial-gradient(50%_278%,oklch(0.6259_0.0462_47.96)_0%,color-mix(in_oklab,oklch(0.9312_0.0136_53.34)_50%,transparent)_100%)]',
  'shadow-[inset_0_0.6px_0.6px_-1.25px_color-mix(in_oklab,oklch(0.2272_0.0391_33.2)_24%,transparent),inset_0_2.29px_2.29px_-2.5px_color-mix(in_oklab,oklch(0.2272_0.0391_33.2)_22%,transparent),inset_0_10px_10px_-3.75px_color-mix(in_oklab,oklch(0.2272_0.0391_33.2)_9%,transparent)]',
  'backdrop-blur-[5px]',
  'border-[oklch(0.8478_0.0299_50.56)]'
)

const Header = ({ navigationData }: HeaderProps) => {
  const pathname = usePathname()
  const isHome = pathname === '/'

  const [isScrolled, setIsScrolled] = useState(false)
  const [isHidden, setIsHidden] = useState(false)
  const lastScrollY = useRef(0)

  useEffect(() => {
    const hideDelay = 120

    const getShrinkThreshold = () => (isHome ? (document.getElementById('about')?.offsetTop ?? window.innerHeight) : 8)

    let shrinkThreshold = getShrinkThreshold()
    let hideThreshold = shrinkThreshold + hideDelay

    const handleScroll = () => {
      const currentScrollY = window.scrollY
      const reachedAbout = currentScrollY >= shrinkThreshold
      const pastHideThreshold = currentScrollY >= hideThreshold

      setIsScrolled(reachedAbout)

      if (!pastHideThreshold) {
        setIsHidden(false)
      } else if (currentScrollY > lastScrollY.current) {
        setIsHidden(true)
      } else if (currentScrollY < lastScrollY.current) {
        setIsHidden(false)
      }

      lastScrollY.current = currentScrollY
    }

    const handleResize = () => {
      shrinkThreshold = getShrinkThreshold()
      hideThreshold = shrinkThreshold + hideDelay
    }

    window.addEventListener('scroll', handleScroll)
    window.addEventListener('resize', handleResize)
    handleScroll()

    return () => {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', handleResize)
    }
  }, [isHome])

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-7.5 z-50 mx-auto flex max-w-7xl justify-center px-4 transition-transform delay-150 duration-500 ease-in-out sm:px-6 lg:px-8',
        isHidden && '-translate-y-32'
      )}
    >
      <div
        className={cn(
          'w-full rounded-full border px-2.5 transition-all duration-700',
          isScrolled ? 'max-w-2xl' : 'max-w-full',
          heroGlassClassName
        )}
      >
        {/* Logo */}
        <div className='text-primary-foreground flex items-center justify-between gap-8 py-2.5 transition-colors duration-700'>
          <a href='#'>
            <PureSkinLogo />
          </a>
          <HeaderNavigation
            navigationData={navigationData}
            navigationClassName='grow'
            showActiveState={false}
            isHeroGlass
          />
          {/* Actions */}
          <Button
            nativeButton={false}
            render={<a href='#'>Book Appointment</a>}
            size='lg'
            className='relative overflow-hidden rounded-full border-none bg-[#D17034]! text-white before:absolute before:inset-0 before:rounded-[inherit] before:bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.5)_50%,transparent_75%,transparent_100%)] before:bg-size-[250%_250%,100%_100%] before:bg-position-[200%_0,0_0] before:bg-no-repeat before:transition-[background-position_0s_ease] before:duration-1000 hover:before:bg-position-[-100%_0,0_0] max-md:hidden'
          ></Button>

          <HeaderNavigationSmallScreen navigationData={navigationData} isHeroGlass />
        </div>
      </div>
    </header>
  )
}

export default Header
