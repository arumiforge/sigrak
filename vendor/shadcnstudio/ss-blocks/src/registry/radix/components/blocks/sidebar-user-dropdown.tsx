'use client'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from '@/components/ui/sidebar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

const SidebarUserDropdown = () => {
  const { isMobile } = useSidebar()

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size='lg'
              className='data-open:bg-sidebar-accent data-open:text-sidebar-accent-foreground'
            >
              <Avatar className='rounded-lg after:rounded-[inherit]'>
                <AvatarImage
                  src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-1.png'
                  alt='John Doe'
                  className='rounded-[inherit]'
                />
                <AvatarFallback className='rounded-[inherit]'>CN</AvatarFallback>
              </Avatar>
              <div className='grid flex-1 text-left text-sm leading-tight'>
                <span className='truncate font-medium'>John Doe</span>
                <span className='text-muted-foreground truncate text-xs'>Admin</span>
              </div>
              <IconPlaceholder
                lucide='ChevronRightIcon'
                tabler='IconChevronRight'
                hugeicons='ArrowRight01Icon'
                phosphor='CaretRightIcon'
                remixicon='RiArrowRightSLine'
                className='ml-auto size-4 transition-transform duration-200 max-lg:rotate-270 [[data-state=open]>&]:rotate-90 lg:[[data-state=open]>&]:-rotate-180'
              />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className='w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg'
            side={isMobile ? 'bottom' : 'right'}
            align='end'
            sideOffset={isMobile ? 8 : 16}
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel className='p-0 font-normal'>
                <div className='flex items-center gap-2 px-1 py-1.5 text-left text-sm'>
                  <Avatar className='rounded-lg'>
                    <AvatarImage src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-1.png' alt='John Doe' />
                    <AvatarFallback className='rounded-lg'>CN</AvatarFallback>
                  </Avatar>
                  <div className='grid flex-1 text-left text-sm leading-tight'>
                    <span className='text-popover-foreground truncate font-medium'>John Doe</span>
                    <span className='text-muted-foreground truncate text-xs'>Admin</span>
                  </div>
                </div>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem>
                <IconPlaceholder
                  lucide='UserIcon'
                  tabler='IconUser'
                  hugeicons='User02Icon'
                  phosphor='UserIcon'
                  remixicon='RiUserLine'
                />
                My Account
              </DropdownMenuItem>
              <DropdownMenuItem>
                <IconPlaceholder
                  lucide='SettingsIcon'
                  tabler='IconSettings'
                  hugeicons='SettingsIcon'
                  phosphor='GearIcon'
                  remixicon='RiSettings3Line'
                />
                Settings
              </DropdownMenuItem>
              <DropdownMenuItem>
                <IconPlaceholder
                  lucide='CreditCardIcon'
                  tabler='IconCreditCard'
                  hugeicons='CreditCardIcon'
                  phosphor='CreditCardIcon'
                  remixicon='RiBankCardLine'
                />
                Billing
              </DropdownMenuItem>
              <DropdownMenuItem>
                <IconPlaceholder
                  lucide='UsersIcon'
                  tabler='IconUsers'
                  hugeicons='UserMultiple03Icon'
                  phosphor='UsersIcon'
                  remixicon='RiGroupLine'
                />
                Manage Team
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <IconPlaceholder
                lucide='LogOutIcon'
                tabler='IconLogout'
                hugeicons='LogoutIcon'
                phosphor='SignOutIcon'
                remixicon='RiLogoutBoxLine'
              />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}

export default SidebarUserDropdown
