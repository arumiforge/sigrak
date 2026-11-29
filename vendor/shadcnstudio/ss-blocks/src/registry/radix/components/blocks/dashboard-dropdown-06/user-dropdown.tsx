'use client'

import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'

type Props = {
  defaultOpen?: boolean
  align?: 'start' | 'center' | 'end'
}

const users = [
  {
    id: 1,
    src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-1.png',
    fallback: 'JD',
    name: 'John Doe',
    mail: 'john@example.com'
  },
  {
    id: 2,
    src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-2.png',
    fallback: 'MS',
    name: 'Mia de Silva',
    mail: 'Mia@example.com'
  }
]

const UserDropdown = ({ defaultOpen, align = 'end' }: Props) => {
  const [selectUser, setSelectUser] = useState(users[0])

  return (
    <DropdownMenu defaultOpen={defaultOpen}>
      <DropdownMenuTrigger>
        <Avatar size='lg' className='cursor-pointer'>
          <AvatarImage src={selectUser.src} alt={selectUser.name} />
          <AvatarFallback>{selectUser.fallback}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent className='w-80' align={align || 'end'}>
        <DropdownMenuGroup className='space-y-0.5'>
          <DropdownMenuItem className='gap-2 px-4 py-2.5 text-base'>
            <IconPlaceholder
              lucide='UserIcon'
              tabler='IconUser'
              hugeicons='User02Icon'
              phosphor='UserIcon'
              remixicon='RiUserLine'
              className='text-popover-foreground size-5'
            />
            <span>My profile</span>
          </DropdownMenuItem>
          <DropdownMenuItem className='gap-2 px-4 py-2.5 text-base'>
            <IconPlaceholder
              lucide='SettingsIcon'
              tabler='IconSettings'
              hugeicons='SettingsIcon'
              phosphor='GearIcon'
              remixicon='RiSettings3Line'
              className='text-popover-foreground size-5'
            />
            <span>Account setting</span>
          </DropdownMenuItem>
          <DropdownMenuItem className='gap-2 px-4 py-2.5 text-base'>
            <IconPlaceholder
              lucide='SmartphoneIcon'
              tabler='IconDeviceMobile'
              hugeicons='SmartPhone01Icon'
              phosphor='DeviceMobileCameraIcon'
              remixicon='RiSmartphoneLine'
              className='text-popover-foreground size-5'
            />
            <span>Device management</span>
          </DropdownMenuItem>
          <DropdownMenuItem className='gap-2 px-4 py-2.5 text-base'>
            <IconPlaceholder
              lucide='LogOutIcon'
              tabler='IconLogout'
              hugeicons='LogoutIcon'
              phosphor='SignOutIcon'
              remixicon='RiLogoutBoxLine'
              className='text-popover-foreground size-5'
            />
            <span>Sign out</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuLabel className='text-muted-foreground px-2 py-1.5 text-sm font-normal uppercase'>
          Switch Account
        </DropdownMenuLabel>

        <DropdownMenuGroup className='space-y-0.5'>
          {users.map(user => (
            <DropdownMenuItem
              key={user.id}
              className='px-4 py-2.5 text-base not-data-[variant=destructive]:focus:**:text-[revert-rule]'
              onClick={() => setSelectUser(user)}
            >
              <div className='flex items-center gap-4'>
                <Avatar size='lg'>
                  <AvatarImage src={user.src} alt={user.name} />
                  <AvatarFallback className='text-xs'>{user.fallback}</AvatarFallback>
                </Avatar>
                <div className='flex flex-col gap-0.5'>
                  <span className='truncate font-semibold'>{user.name}</span>
                  <span className='text-muted-foreground truncate'>{user.mail}</span>
                </div>
              </div>
              {selectUser.id === user.id && (
                <div className='border-input ml-auto flex size-5 items-center justify-center rounded-full border'>
                  <IconPlaceholder
                    lucide='CircleSmallIcon'
                    tabler='IconCircle'
                    hugeicons='CircleSmallIcon'
                    phosphor='CircleIcon'
                    remixicon='RiCircleLine'
                    className='fill-primary stroke-primary size-4'
                  />
                </div>
              )}
            </DropdownMenuItem>
          ))}
          <DropdownMenuItem className='not-data-[variant=destructive]:focus:**:text-primary-foreground p-0'>
            <Button className='w-full' size='lg'>
              <IconPlaceholder
                lucide='LogOutIcon'
                tabler='IconLogout'
                hugeicons='LogoutIcon'
                phosphor='SignOutIcon'
                remixicon='RiLogoutBoxLine'
                className='text-primary-foreground'
              />
              <span>Sign Out of all account</span>
            </Button>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default UserDropdown
