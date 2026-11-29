import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

import Logo from '@/components/shadcn-studio/logo'

type NavigationItem = {
  title: string
  href: string
}[]

const Navbar = ({ navigationData }: { navigationData: NavigationItem }) => {
  return (
    <header className='bg-background sticky top-0 z-50'>
      <div className='mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-7 sm:px-6'>
        <a href='#'>
          <Logo className='gap-3' />
        </a>

        <div className='text-muted-foreground flex items-center gap-6 font-medium max-md:hidden'>
          {navigationData.map((item, index) => (
            <a key={index} href={item.href} className='hover:text-primary'>
              {item.title}
            </a>
          ))}
        </div>

        <div className='flex items-center gap-4'>
          <Button className='max-md:hidden' size='lg' asChild>
            <a href='#'>Login</a>
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger className='md:hidden' asChild>
              <Button variant='secondary' size='icon'>
                <IconPlaceholder
                  lucide='MenuIcon'
                  tabler='IconMenu2'
                  hugeicons='Menu01Icon'
                  phosphor='ListIcon'
                  remixicon='RiMenuLine'
                />
                <span className='sr-only'>Menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className='w-56' align='end'>
              <DropdownMenuGroup>
                {navigationData.map((item, index) => (
                  <DropdownMenuItem key={index}>
                    <a href={item.href}>{item.title}</a>
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem className='not-data-[variant=destructive]:focus:**:text-primary-foreground bg-transparent!'>
                  <Button className='grow' asChild>
                    <a href='#'>Login</a>
                  </Button>
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}

export default Navbar
