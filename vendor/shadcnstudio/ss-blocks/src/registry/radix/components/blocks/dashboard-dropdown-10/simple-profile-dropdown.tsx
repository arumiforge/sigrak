'use client'

import { useState, type ReactNode } from 'react'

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
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/motion-toggle-group'

type Props = {
  trigger: ReactNode
  defaultOpen?: boolean
  align?: 'start' | 'center' | 'end'
}

const SimpleProfileDropdown = ({ trigger, defaultOpen, align = 'end' }: Props) => {
  const [mode, setMode] = useState<'light' | 'dark' | 'system'>('light')

  return (
    <DropdownMenu defaultOpen={defaultOpen}>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent className='w-80' align={align || 'end'}>
        <DropdownMenuLabel className='flex items-center gap-4 px-4 py-2.5 font-normal'>
          <Avatar size='lg'>
            <AvatarImage src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-1.png' alt='John Doe' />
            <AvatarFallback>JD</AvatarFallback>
          </Avatar>
          <div className='flex flex-1 flex-col items-start'>
            <span className='text-popover-foreground text-base font-semibold'>John Doe</span>
            <span className='text-muted-foreground text-base'>john.doe@example.com</span>
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator className='my-2' />

        <ToggleGroup
          type='single'
          defaultValue={mode}
          className='bg-primary/10 w-full justify-between rounded-lg p-0.5'
        >
          <ToggleGroupItem
            value='light'
            aria-label='Toggle light'
            className='h-7 min-w-7 px-1'
            buttonProps={{
              className:
                'aria-[checked=true]:[&_[data-slot=active-toggle-group-item]]:bg-background [&>span]:w-full text-foreground flex-1 rounded-lg'
            }}
            onClick={() => setMode('light')}
          >
            <IconPlaceholder
              lucide='SunMediumIcon'
              tabler='IconSunLow'
              hugeicons='Sun01Icon'
              phosphor='SunDimIcon'
              remixicon='RiSunLine'
              className='mx-auto'
            />
          </ToggleGroupItem>
          <ToggleGroupItem
            value='dark'
            aria-label='Toggle dark'
            className='h-7 min-w-7 px-1'
            buttonProps={{
              className:
                'aria-[checked=true]:[&_[data-slot=active-toggle-group-item]]:bg-background [&>span]:w-full text-foreground flex-1 rounded-lg'
            }}
            onClick={() => setMode('dark')}
          >
            <IconPlaceholder
              lucide='MoonIcon'
              tabler='IconMoon'
              hugeicons='Moon02Icon'
              phosphor='MoonIcon'
              remixicon='RiMoonLine'
              className='mx-auto'
            />
          </ToggleGroupItem>
          <ToggleGroupItem
            value='system'
            aria-label='Toggle system'
            className='h-7 min-w-7 px-1'
            buttonProps={{
              className:
                'aria-[checked=true]:[&_[data-slot=active-toggle-group-item]]:bg-background [&>span]:w-full text-foreground flex-1 rounded-lg'
            }}
            onClick={() => setMode('system')}
          >
            <IconPlaceholder
              lucide='LaptopMinimalIcon'
              tabler='IconDeviceLaptop'
              hugeicons='LaptopIcon'
              phosphor='LaptopIcon'
              remixicon='RiMacbookLine'
              className='mx-auto'
            />
          </ToggleGroupItem>
        </ToggleGroup>

        <DropdownMenuSeparator className='my-2' />

        <DropdownMenuGroup className='space-y-0.5'>
          <DropdownMenuItem className='gap-2 px-4 py-2.5 text-base'>
            <IconPlaceholder
              lucide='StoreIcon'
              tabler='IconBuildingStore'
              hugeicons='Store01Icon'
              phosphor='StorefrontIcon'
              remixicon='RiStore2Line'
              className='text-popover-foreground size-5'
            />
            <span>Your Shop</span>
          </DropdownMenuItem>
          <DropdownMenuItem className='gap-2 px-4 py-2.5 text-base'>
            <IconPlaceholder
              lucide='BookIcon'
              tabler='IconBook2'
              hugeicons='Book03Icon'
              phosphor='BookIcon'
              remixicon='RiBookLine'
              className='text-popover-foreground size-5'
            />
            <span>Documentation</span>
          </DropdownMenuItem>
          <DropdownMenuItem className='gap-2 px-4 py-2.5 text-base'>
            <IconPlaceholder
              lucide='ReplaceIcon'
              tabler='IconReplace'
              hugeicons='ReplaceIcon'
              phosphor='Swap'
              remixicon='RiExchange2Line'
              className='text-popover-foreground size-5'
            />
            <span>Affiliate</span>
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
            <span>Settings</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuItem variant='destructive' className='gap-2 px-4 py-2.5 text-base'>
          <IconPlaceholder
            lucide='LogOutIcon'
            tabler='IconLogout'
            hugeicons='LogoutIcon'
            phosphor='SignOutIcon'
            remixicon='RiLogoutBoxLine'
            className='size-5'
          />
          <span>Logout</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default SimpleProfileDropdown
