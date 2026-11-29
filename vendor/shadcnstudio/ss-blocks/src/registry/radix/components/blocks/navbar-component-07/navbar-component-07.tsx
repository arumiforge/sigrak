import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'

import LanguageDropdown from '@/components/shadcn-studio/blocks/dropdown-language'
import NotificationDropdown from '@/components/shadcn-studio/blocks/dropdown-notification'
import ProfileDropdown from '@/components/shadcn-studio/blocks/dropdown-profile'

const Navbar = () => {
  return (
    <header className='bg-background sticky top-0 z-50'>
      <div className='mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3 sm:px-6'>
        <div className='flex items-center gap-6'>
          <div className='flex-col items-start sm:flex'>
            <p className='text-lg font-semibold'>Hello, John</p>
            <p className='text-muted-foreground text-sm text-nowrap max-sm:hidden'>Welcome back to dashboard</p>
          </div>

          <InputGroup className='max-w-55 max-md:hidden'>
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

        <div className='flex items-center gap-1.5 lg:gap-4'>
          <Button variant='outline' size='icon' className='md:hidden'>
            <IconPlaceholder
              lucide='SearchIcon'
              tabler='IconSearch'
              hugeicons='SearchIcon'
              phosphor='MagnifyingGlassIcon'
              remixicon='RiSearchLine'
            />
            <span className='sr-only'>Search</span>
          </Button>

          <Button variant='outline' size='icon' className='max-sm:hidden'>
            <IconPlaceholder
              lucide='CalendarDaysIcon'
              tabler='IconCalendarWeek'
              hugeicons='Calendar03Icon'
              phosphor='CalendarDotsIcon'
              remixicon='RiCalendar2Line'
            />
            <span className='sr-only'>Calendar</span>
          </Button>

          <NotificationDropdown
            trigger={
              <Button variant='outline' size='icon' className='relative'>
                <IconPlaceholder
                  lucide='BellIcon'
                  tabler='IconBell'
                  hugeicons='Notification01Icon'
                  phosphor='BellIcon'
                  remixicon='RiNotificationLine'
                />
                <span className='bg-destructive absolute -top-0.5 -right-0.5 size-2 rounded-full' />
              </Button>
            }
          />

          <Button variant='outline' size='icon' className='relative'>
            <IconPlaceholder
              lucide='MailIcon'
              tabler='IconMail'
              hugeicons='MailIcon'
              phosphor='EnvelopeIcon'
              remixicon='RiMailLine'
            />
            <span className='sr-only'>Messages</span>
            <Badge className='bg-primary text-primary-foreground absolute -top-2.5 -right-2.5 h-5 min-w-5 px-1 tabular-nums'>
              2
            </Badge>
          </Button>

          <LanguageDropdown
            align='center'
            trigger={
              <div>
                <Button variant='ghost' className='max-sm:hidden'>
                  English
                  <IconPlaceholder
                    lucide='ChevronDownIcon'
                    tabler='IconChevronDown'
                    hugeicons='ArrowDown01Icon'
                    phosphor='CaretDownIcon'
                    remixicon='RiArrowDownSLine'
                  />
                </Button>
                <Button variant='outline' size='icon' className='sm:hidden'>
                  <IconPlaceholder
                    lucide='LanguagesIcon'
                    tabler='IconLanguage'
                    hugeicons='LanguageCircleIcon'
                    phosphor='TranslateIcon'
                    remixicon='RiTranslate2'
                  />
                </Button>
              </div>
            }
          />

          <ProfileDropdown
            trigger={
              <Button variant='ghost' size='icon' className='h-full rounded-full'>
                <Avatar className='size-[inherit] after:border-0'>
                  <AvatarImage src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-1.png' />
                  <AvatarFallback>JD</AvatarFallback>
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
