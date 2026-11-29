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
    <header className={cn('fixed top-0 z-50 h-16 w-full bg-neutral-950 transition-all duration-300', className)}>
      <div className='mx-auto flex h-full max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8'>
        {/* Logo */}
        <a href='#'>
          <Logo className='gap-3 text-white [&_line]:stroke-black [&_path]:stroke-black [&_rect]:fill-white' />
        </a>

        {/* Navigation */}
        <MenuNavigation
          navigationData={navigationData}
          className='**:data-[slot=navigation-menu-link]:bg-transparent! **:data-[slot=navigation-menu-link]:text-neutral-300! **:data-[slot=navigation-menu-link]:hover:text-neutral-100! max-md:hidden'
        />

        {/* Login Button */}
        <Button
          size='lg'
          className='bg-neutral-100 text-neutral-950 hover:bg-neutral-200 max-md:hidden [a]:hover:bg-neutral-200'
          render={<a href='#' />}
          nativeButton={false}
        >
          Login
        </Button>

        {/* Navigation for small screens */}
        <div className='flex gap-4 md:hidden'>
          <Button
            size='lg'
            className='bg-neutral-100 text-neutral-950 hover:bg-neutral-200 [a]:hover:bg-neutral-200'
            render={<a href='#' />}
            nativeButton={false}
          >
            Login
          </Button>

          <MenuDropdown
            align='end'
            navigationData={navigationData}
            trigger={
              <Button
                className='bg-neutral-100 text-neutral-950 hover:bg-neutral-200 [a]:hover:bg-neutral-200'
                size='icon-lg'
              >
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
