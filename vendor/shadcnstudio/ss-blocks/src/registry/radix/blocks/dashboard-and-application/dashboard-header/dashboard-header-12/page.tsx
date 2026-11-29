import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle
} from '@/components/ui/navigation-menu'
import { cn } from '@/lib/utils'

import LogoSvg from '@/assets/svg/logo'
import LanguageDropdown from '@/components/shadcn-studio/blocks/dropdown-language'
import ActivityDialog from '@/components/shadcn-studio/blocks/dialog-activity'
import NotificationDropdown from '@/components/shadcn-studio/blocks/dropdown-notification'
import ProfileDropdown from '@/components/shadcn-studio/blocks/dropdown-profile'
import MenuSheet from '@/components/shadcn-studio/blocks/menu-sheet'
import type { NavigationSection } from '@/components/shadcn-studio/blocks/menu-sheet'

const navigationData: NavigationSection[] = [
  {
    title: 'Dashboard',
    icon: (
      <IconPlaceholder
        lucide='ChartNoAxesColumnIcon'
        tabler='IconChartBar'
        hugeicons='Chart01Icon'
        phosphor='ChartBar'
        remixicon='RiBarChartLine'
        className='text-foreground size-4 shrink-0'
      />
    ),
    items: [
      {
        title: 'Analytics',
        href: '#',
        icon: (
          <IconPlaceholder
            lucide='ChartPieIcon'
            tabler='IconChartPie2'
            hugeicons='PieChartIcon'
            phosphor='ChartPieIcon'
            remixicon='RiPieChartLine'
            className='text-foreground size-4 shrink-0'
          />
        )
      },
      {
        title: 'CRM',
        href: '#',
        icon: (
          <IconPlaceholder
            lucide='VectorSquareIcon'
            tabler='IconVector'
            hugeicons='VectorSquareIcon'
            phosphor='BoundingBoxIcon'
            remixicon='RiShape2Line'
            className='text-foreground size-4 shrink-0'
          />
        )
      },
      {
        title: 'eCommerce',
        href: '#',
        icon: (
          <IconPlaceholder
            lucide='ShoppingCartIcon'
            tabler='IconShoppingCart'
            hugeicons='ShoppingCart01Icon'
            phosphor='ShoppingCartSimpleIcon'
            remixicon='RiShoppingCartLine'
            className='text-foreground size-4 shrink-0'
          />
        )
      }
    ]
  },
  {
    title: 'Apps',
    icon: (
      <IconPlaceholder
        lucide='LayoutGridIcon'
        tabler='IconLayoutGrid'
        hugeicons='GridViewIcon'
        phosphor='SquaresFourIcon'
        remixicon='RiFunctionLine'
        className='text-foreground size-4 shrink-0'
      />
    ),
    items: [
      {
        title: 'Email',
        href: '#',
        icon: (
          <IconPlaceholder
            lucide='MailIcon'
            tabler='IconMail'
            hugeicons='MailIcon'
            phosphor='EnvelopeIcon'
            remixicon='RiMailLine'
            className='text-foreground size-4 shrink-0'
          />
        )
      },
      {
        title: 'Chat',
        href: '#',
        icon: (
          <IconPlaceholder
            lucide='MessageSquareIcon'
            tabler='IconMessage'
            hugeicons='Comment02Icon'
            phosphor='Chat'
            remixicon='RiChat4Line'
            className='text-foreground size-4 shrink-0'
          />
        )
      },
      {
        title: 'Calendar',
        href: '#',
        icon: (
          <IconPlaceholder
            lucide='CalendarIcon'
            tabler='IconCalendar'
            hugeicons='Calendar04Icon'
            phosphor='CalendarBlankIcon'
            remixicon='RiCalendarLine'
            className='text-foreground size-4 shrink-0'
          />
        )
      },
      {
        title: 'Kanban',
        href: '#',
        icon: (
          <IconPlaceholder
            lucide='AlignStartHorizontalIcon'
            tabler='IconLayoutAlignTop'
            hugeicons='AlignTopIcon'
            phosphor='AlignTopIcon'
            remixicon='RiAlignItemTopLine'
            className='text-foreground size-4 shrink-0'
          />
        )
      },
      {
        title: 'Logistics',
        href: '#',
        icon: (
          <IconPlaceholder
            lucide='TruckIcon'
            tabler='IconTruck'
            hugeicons='TruckIcon'
            phosphor='TruckIcon'
            remixicon='RiTruckLine'
            className='text-foreground size-4 shrink-0'
          />
        )
      },
      {
        title: 'Academy',
        href: '#',
        icon: (
          <IconPlaceholder
            lucide='BookOpenIcon'
            tabler='IconBook'
            hugeicons='BookOpen01Icon'
            phosphor='BookOpenIcon'
            remixicon='RiBookOpenLine'
            className='text-foreground size-4 shrink-0'
          />
        )
      }
    ]
  },
  {
    title: 'Tables',
    icon: (
      <IconPlaceholder
        lucide='Table2Icon'
        tabler='IconTable'
        hugeicons='Layout03Icon'
        phosphor='TableIcon'
        remixicon='RiTableLine'
        className='text-foreground size-4 shrink-0'
      />
    ),
    items: [
      {
        title: 'Tables',
        href: '#',
        icon: (
          <IconPlaceholder
            lucide='Grid2X2Icon'
            tabler='IconBorderAll'
            hugeicons='LayoutGridIcon'
            phosphor='GridFourIcon'
            remixicon='RiLayoutGridLine'
            className='text-foreground size-4 shrink-0'
          />
        )
      },
      {
        title: 'DataTables',
        href: '#',
        icon: (
          <IconPlaceholder
            lucide='SheetIcon'
            tabler='IconTable'
            hugeicons='TableIcon'
            phosphor='TableIcon'
            remixicon='RiTableLine'
            className='text-foreground size-4 shrink-0'
          />
        )
      }
    ]
  },
  {
    title: 'Pages',
    icon: (
      <IconPlaceholder
        lucide='FileTextIcon'
        tabler='IconFileText'
        hugeicons='File02Icon'
        phosphor='FileTextIcon'
        remixicon='RiFileTextLine'
        className='text-foreground size-4 shrink-0'
      />
    ),
    items: [
      {
        title: 'User Profile',
        href: '#',
        icon: (
          <IconPlaceholder
            lucide='UserIcon'
            tabler='IconUser'
            hugeicons='User02Icon'
            phosphor='UserIcon'
            remixicon='RiUserLine'
            className='text-foreground size-4 shrink-0'
          />
        )
      },
      {
        title: 'Account Settings',
        href: '#',
        icon: (
          <IconPlaceholder
            lucide='SettingsIcon'
            tabler='IconSettings'
            hugeicons='SettingsIcon'
            phosphor='GearIcon'
            remixicon='RiSettings3Line'
            className='text-foreground size-4 shrink-0'
          />
        )
      },
      {
        title: 'FAQ',
        href: '#',
        icon: (
          <IconPlaceholder
            lucide='HelpCircleIcon'
            tabler='IconHelp'
            hugeicons='HelpCircleIcon'
            phosphor='QuestionIcon'
            remixicon='RiQuestionLine'
            className='text-foreground size-4 shrink-0'
          />
        )
      },
      {
        title: 'Pricing',
        href: '#',
        icon: (
          <IconPlaceholder
            lucide='DollarSignIcon'
            tabler='IconCurrencyDollar'
            hugeicons='Dollar02Icon'
            phosphor='CurrencyDollarIcon'
            remixicon='RiMoneyDollarCircleLine'
            className='text-foreground size-4 shrink-0'
          />
        )
      },
      {
        title: 'Authentication',
        href: '#',
        icon: (
          <IconPlaceholder
            lucide='LockKeyholeIcon'
            tabler='IconLock'
            hugeicons='SquareLock02Icon'
            phosphor='LockKeyIcon'
            remixicon='RiLockLine'
            className='text-foreground size-4 shrink-0'
          />
        )
      },
      {
        title: 'Wizard Examples',
        href: '#',
        icon: (
          <IconPlaceholder
            lucide='Wand2Icon'
            tabler='IconWand'
            hugeicons='MagicWandIcon'
            phosphor='MagicWandIcon'
            remixicon='RiMagicLine'
            className='text-foreground size-4 shrink-0'
          />
        )
      },
      {
        title: 'Modal Examples',
        href: '#',
        icon: (
          <IconPlaceholder
            lucide='SquareIcon'
            tabler='IconSquare'
            hugeicons='SquareIcon'
            phosphor='SquareIcon'
            remixicon='RiSquareLine'
            className='text-foreground size-4 shrink-0'
          />
        )
      }
    ]
  },
  {
    title: 'Docs',
    href: '#',
    icon: (
      <IconPlaceholder
        lucide='BookAIcon'
        tabler='IconBook2'
        hugeicons='BookAIcon'
        phosphor='Book'
        remixicon='RiBook2Line'
        className='text-foreground size-4 shrink-0'
      />
    )
  }
]

const Header = () => {
  return (
    <div className='flex min-h-dvh flex-col'>
      <header className='bg-card sticky top-0 z-50 border-b'>
        <div className='border-b'>
          <div className='mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3 sm:px-6'>
            <div className='flex items-center gap-4'>
              <MenuSheet
                logoName='shadcn/studio'
                navigationData={navigationData}
                trigger={
                  <Button variant='outline' size='icon-lg' className='inline-flex lg:hidden'>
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
              <a href='#'>
                <div className='flex items-center'>
                  <LogoSvg className='size-8.5' />
                  <span className='ml-2.5 hidden text-xl font-semibold sm:block'>shadcn/studio</span>
                </div>
              </a>
            </div>
            <div className='flex items-center gap-1.5'>
              <LanguageDropdown
                trigger={
                  <Button variant='ghost' size='icon-lg'>
                    <IconPlaceholder
                      lucide='LanguagesIcon'
                      tabler='IconLanguage'
                      hugeicons='LanguageCircleIcon'
                      phosphor='TranslateIcon'
                      remixicon='RiTranslate2'
                    />
                  </Button>
                }
              />
              <ActivityDialog
                trigger={
                  <Button variant='ghost' size='icon-lg'>
                    <IconPlaceholder
                      lucide='ActivityIcon'
                      tabler='IconActivity'
                      hugeicons='WaveTriangleIcon'
                      phosphor='Pulse'
                      remixicon='RiPulseLine'
                    />
                  </Button>
                }
              />
              <NotificationDropdown
                trigger={
                  <Button variant='ghost' size='icon-lg' className='relative'>
                    <IconPlaceholder
                      lucide='BellIcon'
                      tabler='IconBell'
                      hugeicons='Notification01Icon'
                      phosphor='BellIcon'
                      remixicon='RiNotificationLine'
                    />
                    <span className='bg-destructive absolute top-[14%] right-[23%] size-2 rounded-full' />
                  </Button>
                }
              />
              <ProfileDropdown
                trigger={
                  <Button size='icon-lg' variant='ghost' className='h-full p-0'>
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
        </div>
        <div className='mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-1.5 sm:px-6 sm:max-lg:justify-end'>
          <NavigationMenu viewport={false} className='hidden lg:block'>
            <NavigationMenuList className='flex-wrap justify-start gap-1.5'>
              {navigationData.map(navItem => {
                if (navItem.href) {
                  // Root link item
                  return (
                    <NavigationMenuItem key={navItem.title}>
                      <NavigationMenuLink
                        href={navItem.href}
                        className={cn(navigationMenuTriggerStyle(), 'flex flex-row items-center gap-1.5')}
                      >
                        {navItem.icon}
                        {navItem.title}
                      </NavigationMenuLink>
                    </NavigationMenuItem>
                  )
                }

                // Section with dropdown
                return (
                  <NavigationMenuItem key={navItem.title}>
                    <NavigationMenuTrigger className='gap-1.5'>
                      {navItem.icon}
                      {navItem.title}
                    </NavigationMenuTrigger>
                    <NavigationMenuContent className='data-[motion=from-start]:slide-in-from-left-30! data-[motion=to-start]:slide-out-to-left-30! data-[motion=from-end]:slide-in-from-right-30! data-[motion=to-end]:slide-out-to-right-30! absolute w-auto'>
                      <ul className='grid w-38 gap-4'>
                        <li>
                          {navItem.items?.map(item => (
                            <NavigationMenuLink
                              key={item.title}
                              href={item.href}
                              className='flex flex-row items-center gap-1.5'
                            >
                              {item.icon}
                              {item.title}
                            </NavigationMenuLink>
                          ))}
                        </li>
                      </ul>
                    </NavigationMenuContent>
                  </NavigationMenuItem>
                )
              })}
            </NavigationMenuList>
          </NavigationMenu>
          <div className='flex items-center gap-2 max-sm:w-full'>
            <Input placeholder='Search...' className='input-lg' />
            <Button size='icon-lg'>
              <IconPlaceholder
                lucide='SearchIcon'
                tabler='IconSearch'
                hugeicons='SearchIcon'
                phosphor='MagnifyingGlassIcon'
                remixicon='RiSearchLine'
              />
              <span className='sr-only'>Search</span>
            </Button>
          </div>
        </div>
      </header>
      <main className='mx-auto size-full max-w-7xl flex-1 px-4 py-6 sm:px-6'>
        <Card className='h-250'>
          <CardContent className='h-full'>
            <div className='border-card-foreground/10 h-full rounded-md border bg-[repeating-linear-gradient(45deg,color-mix(in_oklab,var(--card-foreground)10%,transparent),color-mix(in_oklab,var(--card-foreground)10%,transparent)_1px,var(--card)_2px,var(--card)_15px)]' />
          </CardContent>
        </Card>
      </main>
      <footer className='bg-card h-10 border-t'>
        <div className='mx-auto size-full max-w-7xl px-4 sm:px-6'>
          <div className='border-card-foreground/10 h-full bg-[repeating-linear-gradient(45deg,color-mix(in_oklab,var(--card-foreground)10%,transparent),color-mix(in_oklab,var(--card-foreground)10%,transparent)_1px,var(--card)_2px,var(--card)_15px)]' />
        </div>
      </footer>
    </div>
  )
}

export default Header
