'use client'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'

import LogoSvg from '@/assets/svg/logo'
import NotificationDropdown from '@/components/shadcn-studio/blocks/dropdown-notification'
import ProfileDropdown from '@/components/shadcn-studio/blocks/dropdown-profile'

const Navbar = () => {
  return (
    <header className='bg-background sticky top-0 z-50'>
      <div className='mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3 sm:px-6 lg:px-8'>
        <div className='flex items-center gap-4'>
          <a href='#'>
            <div className='flex items-center'>
              <LogoSvg className='size-8' />
              <span className='ml-3 text-xl font-semibold max-sm:hidden'>shadcn/studio</span>
            </div>
          </a>
          <InputGroup className='bg-muted max-w-55 rounded-full border-0 shadow-none has-[[data-slot=input-group-control]:focus-visible]:ring-0 max-md:hidden'>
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
        </div>

        <div className='flex items-center gap-2.5'>
          <Button variant='ghost' size='icon-lg' className='md:hidden'>
            <IconPlaceholder
              lucide='SearchIcon'
              tabler='IconSearch'
              hugeicons='SearchIcon'
              phosphor='MagnifyingGlassIcon'
              remixicon='RiSearchLine'
              className='size-4.5'
            />
            <span className='sr-only'>Search</span>
          </Button>

          <NotificationDropdown
            trigger={
              <Button variant='ghost' size='icon-lg' className='relative'>
                <IconPlaceholder
                  lucide='BellIcon'
                  tabler='IconBell'
                  hugeicons='Notification01Icon'
                  phosphor='BellIcon'
                  remixicon='RiNotificationLine'
                  className='size-4.5'
                />
                <span className='bg-destructive absolute top-1.5 right-2 size-2 rounded-full' />
              </Button>
            }
          />

          <Button variant='ghost' size='icon-lg' className='relative'>
            <IconPlaceholder
              lucide='MailIcon'
              tabler='IconMail'
              hugeicons='MailIcon'
              phosphor='EnvelopeIcon'
              remixicon='RiMailLine'
              className='size-4.5'
            />
            <span className='bg-destructive absolute top-1.5 right-1.5 size-2 rounded-full' />
          </Button>

          <Button variant='ghost' size='icon-lg'>
            <IconPlaceholder
              lucide='CalendarDaysIcon'
              tabler='IconCalendarWeek'
              hugeicons='Calendar03Icon'
              phosphor='CalendarDotsIcon'
              remixicon='RiCalendar2Line'
              className='size-4.5'
            />
            <span className='sr-only'>Calendar</span>
          </Button>

          <ProfileDropdown
            trigger={
              <Button variant='ghost' size='icon-lg'>
                <Avatar className='size-[inherit] rounded-[inherit] after:rounded-[inherit]'>
                  <AvatarImage
                    src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-1.png'
                    className='rounded-[inherit]'
                  />
                  <AvatarFallback className='rounded-[inherit]'>JD</AvatarFallback>
                </Avatar>
              </Button>
            }
          />
        </div>
      </div>
    </header>
  )
}

export default Navbar
