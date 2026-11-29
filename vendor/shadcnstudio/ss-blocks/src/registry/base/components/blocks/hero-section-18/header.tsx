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
  return (
    <header className={cn('fixed top-0 left-1/2 z-50 flex -translate-x-1/2 justify-center', className)}>
      <div className='relative mx-auto mt-8 inline-flex h-full max-w-3xl items-center justify-between gap-4 rounded-full bg-white/40 px-4 py-3.5 text-center align-middle antialiased shadow-[inset_1px_0.5px_0px_rgba(240,240,240,0.75),inset_-1px_-0.5px_0px_rgba(240,240,240,0.75),0_8px_24px_-8px_rgba(0,0,0,0.15)] backdrop-blur-sm transition-all duration-300 select-none before:pointer-events-none before:absolute before:inset-0 before:rounded-full before:bg-linear-to-br before:from-white/60 before:via-transparent before:to-transparent before:opacity-70 after:pointer-events-none after:absolute after:inset-0 after:rounded-full after:bg-linear-to-tl after:from-white/30 after:via-transparent after:to-transparent after:opacity-50'>
        {/* Logo */}
        <a href='#'>
          <Logo className='gap-3 text-neutral-950 [&>svg]:size-8 [&>svg]:dark:invert' />
        </a>

        {/* Navigation */}
        <MenuNavigation
          navigationData={navigationData}
          className='dark:[&_[data-slot=navigation-menu-link]]:text-primary-foreground/70! max-md:hidden [&_[data-slot=navigation-menu-link]]:hover:bg-transparent! [&_[data-slot=navigation-menu-link]]:hover:text-neutral-900! [&_[data-slot=navigation-menu-link]]:focus:bg-transparent! [&_[data-slot=navigation-menu-link]]:data-open:bg-transparent! [&_[data-slot=navigation-menu-link]]:data-open:hover:bg-transparent! [&_[data-slot=navigation-menu-link]]:data-open:focus:bg-transparent! [&_[data-slot=navigation-menu-link]]:data-[active=true]:bg-transparent! [&_[data-slot=navigation-menu-link]]:data-[active=true]:hover:bg-transparent! [&_[data-slot=navigation-menu-link]]:data-[active=true]:focus:bg-transparent! [&_[data-slot=navigation-menu-link]]:dark:hover:bg-transparent! [&_[data-slot=navigation-menu-list]]:flex-nowrap'
        />

        {/* Login Button */}
        <Button
          size='lg'
          className='rounded-full bg-neutral-900 text-neutral-50 hover:bg-neutral-900/90 max-md:hidden'
          render={<a href='#' />}
          nativeButton={false}
        >
          Login
        </Button>

        {/* Navigation for small screens */}
        <div className='flex gap-2 md:hidden'>
          <Button
            size='lg'
            className='rounded-full bg-neutral-900 text-neutral-50 hover:bg-neutral-900/90'
            render={<a href='#' />}
            nativeButton={false}
          >
            Login
          </Button>

          <MenuDropdown
            align='end'
            navigationData={navigationData}
            trigger={
              <Button className='rounded-full bg-neutral-900 text-neutral-50 hover:bg-neutral-900/90' size='icon-lg'>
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
    </header>
  )
}

export default Header
