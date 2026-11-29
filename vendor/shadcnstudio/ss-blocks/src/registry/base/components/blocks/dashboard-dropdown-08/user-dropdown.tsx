'use client'

import { useState, type ReactElement } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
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
  trigger: ReactElement
  defaultOpen?: boolean
  align?: 'start' | 'center' | 'end'
}

const UserDropdown = ({ trigger, defaultOpen, align = 'end' }: Props) => {
  const [mode, setMode] = useState<'light' | 'dark' | 'system'>('light')

  return (
    <DropdownMenu defaultOpen={defaultOpen}>
      <DropdownMenuTrigger render={trigger} />
      <DropdownMenuContent className='w-74.5 space-y-1' align={align || 'end'}>
        <DropdownMenuGroup>
          <DropdownMenuLabel className='flex items-center gap-4 px-4 py-2.5 font-normal'>
            <Avatar size='lg'>
              <AvatarImage src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-1.png' alt='John Doe' />
              <AvatarFallback>JD</AvatarFallback>
            </Avatar>
            <div className='flex flex-1 flex-col items-start gap-0.5'>
              <span className='text-foreground text-lg font-semibold'>John Doe</span>
              <span className='text-muted-foreground text-base'>john@example.com</span>
            </div>
          </DropdownMenuLabel>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuGroup className='space-y-0.5'>
          <DropdownMenuItem className='gap-2 px-4 py-2.5 text-base'>
            <IconPlaceholder
              lucide='UserIcon'
              tabler='IconUser'
              hugeicons='User02Icon'
              phosphor='UserIcon'
              remixicon='RiUserLine'
              className='text-foreground size-5'
            />
            <span>My account</span>
          </DropdownMenuItem>
          <DropdownMenuItem className='gap-2 px-4 py-2.5 text-base'>
            <IconPlaceholder
              lucide='LayoutGridIcon'
              tabler='IconLayoutGrid'
              hugeicons='GridViewIcon'
              phosphor='SquaresFourIcon'
              remixicon='RiFunctionLine'
              className='text-foreground size-5'
            />
            <span>Feed</span>
          </DropdownMenuItem>
          <DropdownMenuItem className='gap-2 px-4 py-2.5 text-base'>
            <IconPlaceholder
              lucide='SettingsIcon'
              tabler='IconSettings'
              hugeicons='SettingsIcon'
              phosphor='GearIcon'
              remixicon='RiSettings3Line'
              className='text-foreground size-5'
            />
            <span>Account Settings</span>
          </DropdownMenuItem>
          <DropdownMenuItem className='gap-2 px-4 py-2.5 text-base'>
            <IconPlaceholder
              lucide='ChartPieIcon'
              tabler='IconChartPie2'
              hugeicons='PieChartIcon'
              phosphor='ChartPieIcon'
              remixicon='RiPieChartLine'
              className='text-foreground size-5'
            />
            <span>Analytics</span>
          </DropdownMenuItem>
          <DropdownMenuItem className='gap-2 px-4 py-2.5 text-base'>
            <IconPlaceholder
              lucide='BookIcon'
              tabler='IconBook2'
              hugeicons='Book03Icon'
              phosphor='BookIcon'
              remixicon='RiBookLine'
              className='text-foreground size-5'
            />
            <span>Guide</span>
          </DropdownMenuItem>
          <DropdownMenuItem className='gap-2 px-4 py-2.5 text-base'>
            <IconPlaceholder
              lucide='InfoIcon'
              tabler='IconInfoCircle'
              hugeicons='InformationCircleIcon'
              phosphor='InfoIcon'
              remixicon='RiInformationLine'
              className='text-foreground size-5'
            />
            <span>Help Center</span>
          </DropdownMenuItem>
          <div className='flex items-center justify-between gap-2 px-4 py-2.5 select-none'>
            <span>Theme</span>
            <ToggleGroup
              type='single'
              defaultValue={[mode]}
              className='bg-primary/10 overflow-hidden rounded-full p-0.5'
            >
              <ToggleGroupItem
                value='light'
                aria-label='Toggle light'
                className='size-6 min-w-6 px-0!'
                motionProps={{
                  className:
                    '[&_[data-slot=active-toggle-group-item]]:bg-background text-foreground [&_[data-slot=active-toggle-group-item]]:!rounded-full'
                }}
                onClick={() => setMode('light')}
              >
                <IconPlaceholder
                  lucide='SunMediumIcon'
                  tabler='IconSunLow'
                  hugeicons='Sun01Icon'
                  phosphor='SunDimIcon'
                  remixicon='RiSunLine'
                  className='text-primary size-3.5'
                />
              </ToggleGroupItem>
              <ToggleGroupItem
                value='dark'
                aria-label='Toggle dark'
                className='size-6 min-w-6 px-0!'
                motionProps={{
                  className:
                    '[&_[data-slot=active-toggle-group-item]]:bg-background text-foreground [&_[data-slot=active-toggle-group-item]]:!rounded-full'
                }}
                onClick={() => setMode('dark')}
              >
                <IconPlaceholder
                  lucide='MoonIcon'
                  tabler='IconMoon'
                  hugeicons='Moon02Icon'
                  phosphor='MoonIcon'
                  remixicon='RiMoonLine'
                  className='text-primary size-3.5'
                />
              </ToggleGroupItem>
              <ToggleGroupItem
                value='system'
                aria-label='Toggle system'
                className='size-6 min-w-6 px-0!'
                motionProps={{
                  className:
                    '[&_[data-slot=active-toggle-group-item]]:bg-background text-foreground [&_[data-slot=active-toggle-group-item]]:!rounded-full'
                }}
                onClick={() => setMode('system')}
              >
                <IconPlaceholder
                  lucide='LaptopMinimalIcon'
                  tabler='IconDeviceLaptop'
                  hugeicons='LaptopIcon'
                  phosphor='LaptopIcon'
                  remixicon='RiMacbookLine'
                  className='text-primary size-3.5'
                />
              </ToggleGroupItem>
            </ToggleGroup>
          </div>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <DropdownMenuItem className='justify-between gap-2 rounded-md px-4 py-2.5 text-base not-data-[variant=destructive]:focus:**:text-[revert-rule]'>
            <div className='flex flex-col gap-0.5'>
              <span>Free Plan</span>
              <span className='text-muted-foreground'>13200 Views</span>
            </div>
            <Button size='sm' className='bg-primary/10 text-primary hover:bg-primary/20'>
              Upgrade
            </Button>
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <DropdownMenuItem variant='destructive' className='gap-2 px-4 py-2.5 text-base'>
            <IconPlaceholder
              lucide='LogOutIcon'
              tabler='IconLogout'
              hugeicons='LogoutIcon'
              phosphor='SignOutIcon'
              remixicon='RiLogoutBoxLine'
              className='size-5'
            />
            <span>Sign out</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default UserDropdown
