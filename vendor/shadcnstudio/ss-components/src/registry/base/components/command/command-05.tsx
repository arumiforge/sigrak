'use client'

import * as React from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/base/ui/button'
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut
} from '@/registry/base/ui/command'

const CommandShortcutDemo = () => {
  const [open, setOpen] = React.useState(false)

  return (
    <div className='flex flex-col gap-4'>
      <Button onClick={() => setOpen(true)} variant='outline' className='w-fit'>
        Shortcut Menu
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <Command>
          <CommandInput placeholder='Type a command or search...' />
          <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>
            <CommandGroup heading='Settings'>
              <CommandItem>
                <IconPlaceholder
                  lucide='UserIcon'
                  tabler='IconUser'
                  hugeicons='User02Icon'
                  phosphor='UserIcon'
                  remixicon='RiUserLine'
                />
                <span>Profile</span>
                <CommandShortcut>⌘P</CommandShortcut>
              </CommandItem>
              <CommandItem>
                <IconPlaceholder
                  lucide='CreditCardIcon'
                  tabler='IconCreditCard'
                  hugeicons='CreditCardIcon'
                  phosphor='CreditCardIcon'
                  remixicon='RiBankCardLine'
                />
                <span>Billing</span>
                <CommandShortcut>⌘B</CommandShortcut>
              </CommandItem>
              <CommandItem>
                <IconPlaceholder
                  lucide='SettingsIcon'
                  tabler='IconSettings'
                  hugeicons='SettingsIcon'
                  phosphor='GearIcon'
                  remixicon='RiSettings3Line'
                />
                <span>Settings</span>
                <CommandShortcut>⌘S</CommandShortcut>
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </div>
  )
}

export default CommandShortcutDemo
