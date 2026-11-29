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
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Separator } from '@/components/ui/separator'

import Logo from '@/components/shadcn-studio/logo'

import GithubIcon from '@/assets/svg/github-icon'
import InstagramIcon from '@/assets/svg/instagram-icon'
import TwitterIcon from '@/assets/svg/twitter-icon'

type NavigationItem = {
  title: string
  href: string
}[]

const Navbar = ({ navigationData }: { navigationData: NavigationItem }) => {
  return (
    <header className='bg-background sticky top-0 z-50'>
      <div className='mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-7 sm:px-6'>
        <div className='text-muted-foreground flex items-center gap-4 max-md:hidden'>
          <a href='#' className='hover:text-primary'>
            <GithubIcon className='size-5' />
          </a>
          <a href='#' className='hover:text-primary'>
            <TwitterIcon className='size-5' />
          </a>
          <a href='#' className='hover:text-primary'>
            <InstagramIcon className='size-5' />
          </a>
        </div>

        <a href='#'>
          <Logo className='gap-3' />
        </a>

        <InputGroup className='max-w-55 rounded-full max-md:hidden'>
          <InputGroupInput type='text' placeholder='Search here...' />
          <InputGroupAddon align='inline-end'>
            <IconPlaceholder
              lucide='SearchIcon'
              tabler='IconSearch'
              hugeicons='SearchIcon'
              phosphor='MagnifyingGlassIcon'
              remixicon='RiSearchLine'
              className='size-4'
            />
            <span className='sr-only'>Search</span>
          </InputGroupAddon>
        </InputGroup>

        <div className='flex items-center gap-3 md:hidden'>
          <Button variant='ghost' size='icon'>
            <IconPlaceholder
              lucide='SearchIcon'
              tabler='IconSearch'
              hugeicons='SearchIcon'
              phosphor='MagnifyingGlassIcon'
              remixicon='RiSearchLine'
            />
            <span className='sr-only'>Search</span>
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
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
                <DropdownMenuItem>
                  <a href='#'>Github</a>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <a href='#'>Twitter</a>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <a href='#'>Instagram</a>
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <Separator className='max-md:hidden' />

      <div className='text-muted-foreground mx-auto flex max-w-7xl items-center justify-center gap-10 px-4 py-3 font-medium max-md:hidden sm:px-6'>
        {navigationData.map((item, index) => (
          <a key={index} href={item.href} className='hover:text-primary'>
            {item.title}
          </a>
        ))}
      </div>
    </header>
  )
}

export default Navbar
