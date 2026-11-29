'use client'

import type { ReactElement } from 'react'
import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar
} from '@/components/ui/sidebar'

import LogoSvg from '@/assets/svg/logo'

import { cn } from '@/lib/utils'

type MenuItem = {
  icon: ReactElement
  label: string
  href: string
  isActive?: boolean
}

type NavGroup = {
  label: string
  icon: ReactElement
  items: MenuItem[]
}

const navGroups: NavGroup[] = [
  {
    label: 'Main',
    icon: (
      <IconPlaceholder
        lucide='HomeIcon'
        tabler='IconHome'
        hugeicons='Home01Icon'
        phosphor='HouseIcon'
        remixicon='RiHome4Line'
      />
    ),
    items: [
      {
        icon: (
          <IconPlaceholder
            lucide='LayoutDashboardIcon'
            tabler='IconLayoutDashboard'
            hugeicons='DashboardSquare02Icon'
            phosphor='SquaresFourIcon'
            remixicon='RiDashboardLine'
          />
        ),
        label: 'Dashboard',
        href: '#'
      },
      {
        icon: (
          <IconPlaceholder
            lucide='ReceiptIcon'
            tabler='IconReceipt'
            hugeicons='Invoice01Icon'
            phosphor='ReceiptIcon'
            remixicon='RiFileList3Line'
          />
        ),
        label: 'POS',
        href: '#'
      },
      {
        icon: (
          <IconPlaceholder
            lucide='LayoutGridIcon'
            tabler='IconLayoutGrid'
            hugeicons='GridViewIcon'
            phosphor='GridFourIcon'
            remixicon='RiLayoutGridLine'
          />
        ),
        label: 'Floor Plan',
        href: '#',
        isActive: true
      },
      {
        icon: (
          <IconPlaceholder
            lucide='MonitorIcon'
            tabler='IconDeviceDesktop'
            hugeicons='ComputerIcon'
            phosphor='MonitorIcon'
            remixicon='RiComputerLine'
          />
        ),
        label: 'Kitchen Display',
        href: '#'
      },
      {
        icon: (
          <IconPlaceholder
            lucide='ShoppingBagIcon'
            tabler='IconShoppingBag'
            hugeicons='ShoppingBag02Icon'
            phosphor='ShoppingBagIcon'
            remixicon='RiShoppingBagLine'
          />
        ),
        label: 'Orders',
        href: '#'
      },
      {
        icon: (
          <IconPlaceholder
            lucide='CalendarDaysIcon'
            tabler='IconCalendarWeek'
            hugeicons='Calendar03Icon'
            phosphor='CalendarDotsIcon'
            remixicon='RiCalendar2Line'
          />
        ),
        label: 'Reservations',
        href: '#'
      }
    ]
  },
  {
    label: 'Operations',
    icon: (
      <IconPlaceholder
        lucide='BuildingIcon'
        tabler='IconBuilding'
        hugeicons='Building02Icon'
        phosphor='BuildingIcon'
        remixicon='RiBuilding4Line'
      />
    ),
    items: [
      {
        icon: (
          <IconPlaceholder
            lucide='UsersIcon'
            tabler='IconUsers'
            hugeicons='UserMultiple03Icon'
            phosphor='UsersIcon'
            remixicon='RiGroupLine'
          />
        ),
        label: 'Customers',
        href: '#'
      },
      {
        icon: (
          <IconPlaceholder
            lucide='ReceiptIcon'
            tabler='IconReceipt'
            hugeicons='Invoice01Icon'
            phosphor='ReceiptIcon'
            remixicon='RiFileList3Line'
          />
        ),
        label: 'Invoices',
        href: '#'
      },
      {
        icon: (
          <IconPlaceholder
            lucide='CreditCardIcon'
            tabler='IconCreditCard'
            hugeicons='CreditCardIcon'
            phosphor='CreditCardIcon'
            remixicon='RiBankCardLine'
          />
        ),
        label: 'Payments',
        href: '#'
      }
    ]
  },
  {
    label: 'Auth Pages',
    icon: (
      <IconPlaceholder
        lucide='UserIcon'
        tabler='IconUser'
        hugeicons='User02Icon'
        phosphor='UserIcon'
        remixicon='RiUserLine'
      />
    ),
    items: [
      {
        icon: (
          <IconPlaceholder
            lucide='LogInIcon'
            tabler='IconLogin'
            hugeicons='Login03Icon'
            phosphor='SignInIcon'
            remixicon='RiLoginBoxLine'
          />
        ),
        label: 'Login',
        href: '#'
      },
      {
        icon: (
          <IconPlaceholder
            lucide='UserPlusIcon'
            tabler='IconUserPlus'
            hugeicons='UserAdd01Icon'
            phosphor='UserPlusIcon'
            remixicon='RiUserAddLine'
          />
        ),
        label: 'Register',
        href: '#'
      },
      {
        icon: (
          <IconPlaceholder
            lucide='KeyRoundIcon'
            tabler='IconKey'
            hugeicons='SquareLock02Icon'
            phosphor='KeyIcon'
            remixicon='RiKey2Line'
          />
        ),
        label: 'Forget Password',
        href: '#'
      }
    ]
  },
  {
    label: 'Setting',
    icon: (
      <IconPlaceholder
        lucide='SettingsIcon'
        tabler='IconSettings'
        hugeicons='SettingsIcon'
        phosphor='GearIcon'
        remixicon='RiSettings3Line'
      />
    ),
    items: [
      {
        icon: (
          <IconPlaceholder
            lucide='SettingsIcon'
            tabler='IconSettings'
            hugeicons='SettingsIcon'
            phosphor='GearIcon'
            remixicon='RiSettings3Line'
          />
        ),
        label: 'Store Setting',
        href: '#'
      },
      {
        icon: (
          <IconPlaceholder
            lucide='ShieldCheckIcon'
            tabler='IconShieldCheck'
            hugeicons='ShieldEnergyIcon'
            phosphor='ShieldCheckIcon'
            remixicon='RiShieldCheckLine'
          />
        ),
        label: 'Administration',
        href: '#'
      }
    ]
  }
]

const SidebarAppNav = () => {
  const [activeGroupIndex, setActiveGroupIndex] = useState(0)
  const { open, openMobile, isMobile } = useSidebar()
  const panelOpen = isMobile ? openMobile : open

  const activeGroup = navGroups[activeGroupIndex]

  return (
    <>
      <Sidebar collapsible='none' className='w-16! shrink-0 items-center border-r'>
        <SidebarHeader className='items-center'>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                size='lg'
                className='size-9! justify-center gap-0 bg-transparent! p-1! [&>svg]:size-8'
                asChild
              >
                <a href='#'>
                  <LogoSvg className='[&_rect]:fill-sidebar [&_rect:first-child]:fill-primary' />
                </a>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>

        <SidebarContent className='items-center overflow-y-auto'>
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                {navGroups.map((group, index) => (
                  <SidebarMenuItem key={group.label}>
                    <SidebarMenuButton
                      tooltip={group.label}
                      isActive={activeGroupIndex === index}
                      className='data-active:[&>svg]:text-primary data-active:bg-primary/10! size-10! justify-center [&>svg]:size-5'
                      onClick={() => setActiveGroupIndex(index)}
                    >
                      {group.icon}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>

      <div
        className={cn(
          'bg-sidebar sticky top-0 flex h-dvh shrink-0 flex-col overflow-hidden border-r transition-[width] duration-200 ease-linear',
          panelOpen ? 'w-50 lg:w-65' : 'w-0 border-r-0'
        )}
      >
        <div className='flex h-full w-50 flex-col overflow-y-auto lg:w-65'>
          <div className='px-4 py-3.5 text-lg font-semibold text-nowrap'>{activeGroup.label}</div>
          <div className='flex flex-col gap-1 px-2 pb-4'>
            {activeGroup.items.map(item => (
              <a
                key={item.label}
                href={item.href}
                className={cn(
                  'flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-nowrap transition-colors [&_svg]:size-4 [&_svg]:shrink-0',
                  item.isActive
                    ? 'bg-primary/10 text-primary'
                    : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                )}
              >
                {item.icon}
                {item.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}

export default SidebarAppNav
