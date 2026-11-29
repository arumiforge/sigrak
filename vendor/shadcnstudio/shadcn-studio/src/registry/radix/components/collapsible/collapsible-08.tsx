'use client'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/registry/radix/ui/collapsible'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuGroup,
  DropdownMenuTrigger
} from '@/registry/radix/ui/dropdown-menu'

const CollapsibleDropdownMenuDemo = () => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant='outline'>Dropdown with collapsible</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className='w-56'>
        <DropdownMenuItem>
          <IconPlaceholder
            lucide='UserIcon'
            tabler='IconUser'
            hugeicons='User02Icon'
            phosphor='UserIcon'
            remixicon='RiUserLine'
          />
          <span>Profile</span>
        </DropdownMenuItem>
        <Collapsible asChild>
          <DropdownMenuGroup>
            <CollapsibleTrigger asChild>
              <DropdownMenuItem onSelect={event => event.preventDefault()} className='justify-between'>
                <div className='flex items-center gap-2'>
                  <IconPlaceholder
                    lucide='SettingsIcon'
                    tabler='IconSettings'
                    hugeicons='SettingsIcon'
                    phosphor='GearIcon'
                    remixicon='RiSettings3Line'
                  />
                  <span>Settings</span>
                </div>
                <IconPlaceholder
                  lucide='ChevronRightIcon'
                  tabler='IconChevronRight'
                  hugeicons='ArrowRight01Icon'
                  phosphor='CaretRightIcon'
                  remixicon='RiArrowRightSLine'
                  className='shrink-0 transition-transform [[data-state=open]>&]:rotate-90'
                />
              </DropdownMenuItem>
            </CollapsibleTrigger>
            <CollapsibleContent className='pl-4'>
              <DropdownMenuItem>
                <IconPlaceholder
                  lucide='CircleSmallIcon'
                  tabler='IconCircle'
                  hugeicons='CircleSmallIcon'
                  phosphor='CircleIcon'
                  remixicon='RiCircleLine'
                />
                <span>Account</span>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <IconPlaceholder
                  lucide='CircleSmallIcon'
                  tabler='IconCircle'
                  hugeicons='CircleSmallIcon'
                  phosphor='CircleIcon'
                  remixicon='RiCircleLine'
                />
                <span>Security</span>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <IconPlaceholder
                  lucide='CircleSmallIcon'
                  tabler='IconCircle'
                  hugeicons='CircleSmallIcon'
                  phosphor='CircleIcon'
                  remixicon='RiCircleLine'
                />
                <span>Billing & plans</span>
              </DropdownMenuItem>
            </CollapsibleContent>
          </DropdownMenuGroup>
        </Collapsible>
        <Collapsible asChild>
          <DropdownMenuGroup>
            <CollapsibleTrigger asChild>
              <DropdownMenuItem onSelect={event => event.preventDefault()} className='justify-between'>
                <div className='flex items-center gap-2'>
                  <IconPlaceholder
                    lucide='UsersIcon'
                    tabler='IconUsers'
                    hugeicons='UserMultiple03Icon'
                    phosphor='UsersIcon'
                    remixicon='RiGroupLine'
                  />
                  <span>Users</span>
                </div>
                <IconPlaceholder
                  lucide='ChevronRightIcon'
                  tabler='IconChevronRight'
                  hugeicons='ArrowRight01Icon'
                  phosphor='CaretRightIcon'
                  remixicon='RiArrowRightSLine'
                  className='shrink-0 transition-transform [[data-state=open]>&]:rotate-90'
                />
              </DropdownMenuItem>
            </CollapsibleTrigger>
            <CollapsibleContent className='pl-4'>
              <DropdownMenuItem>
                <IconPlaceholder
                  lucide='CircleSmallIcon'
                  tabler='IconCircle'
                  hugeicons='CircleSmallIcon'
                  phosphor='CircleIcon'
                  remixicon='RiCircleLine'
                />
                <span>Teams</span>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <IconPlaceholder
                  lucide='CircleSmallIcon'
                  tabler='IconCircle'
                  hugeicons='CircleSmallIcon'
                  phosphor='CircleIcon'
                  remixicon='RiCircleLine'
                />
                <span>Projects</span>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <IconPlaceholder
                  lucide='CircleSmallIcon'
                  tabler='IconCircle'
                  hugeicons='CircleSmallIcon'
                  phosphor='CircleIcon'
                  remixicon='RiCircleLine'
                />
                <span>Connections</span>
              </DropdownMenuItem>
            </CollapsibleContent>
          </DropdownMenuGroup>
        </Collapsible>
        <DropdownMenuItem>
          <IconPlaceholder
            lucide='LogOutIcon'
            tabler='IconLogout'
            hugeicons='LogoutIcon'
            phosphor='SignOutIcon'
            remixicon='RiLogoutBoxLine'
          />
          <span>Log out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default CollapsibleDropdownMenuDemo
