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

import LogoSvg from '@/assets/svg/logo'
import GithubIcon from '@/assets/svg/github-icon'
import SlackIcon from '@/assets/svg/slack-icon'

type NavigationItem = {
  title: string
  href: string
}[]

const Navbar = ({ navigationData }: { navigationData: NavigationItem }) => {
  return (
    <header className='bg-background sticky top-0 z-50'>
      <div className='mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3 sm:px-6'>
        <a href='#'>
          <div className='flex items-center'>
            <LogoSvg className='size-8' />
            <span className='ml-3 text-xl font-semibold max-sm:hidden'>shadcn/studio</span>
          </div>
        </a>

        <div className='bg-muted flex items-center gap-6 rounded-md px-5 py-2.5 max-lg:hidden'>
          <div className='text-muted-foreground flex items-center gap-6 font-medium'>
            {navigationData.map((item, index) => (
              <a key={index} href={item.href} className='hover:text-foreground text-nowrap'>
                {item.title}
              </a>
            ))}
          </div>

          <InputGroup className='bg-background max-w-55 max-xl:hidden'>
            <InputGroupAddon>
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
            <InputGroupInput type='text' placeholder='Type here' />
          </InputGroup>

          <div className='flex gap-4 max-xl:hidden'>
            <Button
              variant='outline'
              size='icon'
              className='bg-transparent shadow-none'
              render={<a href='#' />}
              nativeButton={false}
            >
              <GithubIcon />
            </Button>
            <Button
              variant='outline'
              size='icon'
              className='bg-transparent shadow-none'
              render={<a href='#' />}
              nativeButton={false}
            >
              <SlackIcon />
            </Button>
            <Button
              variant='outline'
              size='icon'
              className='bg-transparent shadow-none'
              render={<a href='#' />}
              nativeButton={false}
            >
              <IconPlaceholder
                lucide='MailIcon'
                tabler='IconMail'
                hugeicons='MailIcon'
                phosphor='EnvelopeIcon'
                remixicon='RiMailLine'
              />
            </Button>
          </div>
        </div>

        <div className='flex items-center gap-3 md:gap-4'>
          <Button variant='outline' size='icon' className='xl:hidden'>
            <IconPlaceholder
              lucide='SearchIcon'
              tabler='IconSearch'
              hugeicons='SearchIcon'
              phosphor='MagnifyingGlassIcon'
              remixicon='RiSearchLine'
            />
          </Button>

          <Button
            variant='outline'
            size='icon'
            className='max-sm:hidden xl:hidden'
            render={<a href='#' />}
            nativeButton={false}
          >
            <GithubIcon />
          </Button>

          <Button
            variant='outline'
            size='icon'
            className='max-sm:hidden xl:hidden'
            render={<a href='#' />}
            nativeButton={false}
          >
            <SlackIcon />
          </Button>

          <Button
            variant='outline'
            size='icon'
            className='max-sm:hidden xl:hidden'
            render={<a href='#' />}
            nativeButton={false}
          >
            <IconPlaceholder
              lucide='MailIcon'
              tabler='IconMail'
              hugeicons='MailIcon'
              phosphor='EnvelopeIcon'
              remixicon='RiMailLine'
            />
          </Button>

          <Button className='group'>
            Get Started
            <IconPlaceholder
              lucide='ArrowRightIcon'
              tabler='IconArrowRight'
              hugeicons='ArrowRight02Icon'
              phosphor='ArrowRightIcon'
              remixicon='RiArrowRightLine'
              className='transition-transform duration-200 group-hover:translate-x-0.5'
            />
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger className='lg:hidden' render={<Button variant='outline' size='icon' />}>
              <IconPlaceholder
                lucide='MenuIcon'
                tabler='IconMenu2'
                hugeicons='Menu01Icon'
                phosphor='ListIcon'
                remixicon='RiMenuLine'
              />
              <span className='sr-only'>Menu</span>
            </DropdownMenuTrigger>
            <DropdownMenuContent className='w-56' align='end'>
              <DropdownMenuGroup>
                {navigationData.map((item, index) => (
                  <DropdownMenuItem key={index}>
                    <a href={item.href}>{item.title}</a>
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator className='sm:hidden' />
                <DropdownMenuItem className='sm:hidden'>
                  <a href='#'>Github</a>
                </DropdownMenuItem>
                <DropdownMenuItem className='sm:hidden'>
                  <a href='#'>Slack</a>
                </DropdownMenuItem>
                <DropdownMenuItem className='sm:hidden'>
                  <a href='#'>Email</a>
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
