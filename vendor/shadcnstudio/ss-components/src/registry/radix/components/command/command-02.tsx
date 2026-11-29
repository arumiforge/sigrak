import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut
} from '@/registry/radix/ui/command'

const CommandPagesActions = () => {
  return (
    <Command className='max-w-sm rounded-lg border'>
      <CommandInput placeholder='Search pages or actions...' />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading='Pages'>
          <CommandItem>
            <IconPlaceholder
              lucide='HomeIcon'
              tabler='IconHome'
              hugeicons='Home03Icon'
              phosphor='HouseIcon'
              remixicon='RiHome4Line'
            />
            <span>Home</span>
            <CommandShortcut>⌘H</CommandShortcut>
          </CommandItem>
          <CommandItem>
            <IconPlaceholder
              lucide='PanelsTopLeftIcon'
              tabler='IconLayout'
              hugeicons='Layout01Icon'
              phosphor='LayoutIcon'
              remixicon='RiLayout3Line'
            />
            <span>Dashboard</span>
            <CommandShortcut>⌘D</CommandShortcut>
          </CommandItem>
          <CommandItem>
            <IconPlaceholder
              lucide='BellIcon'
              tabler='IconBell'
              hugeicons='Notification01Icon'
              phosphor='BellIcon'
              remixicon='RiNotificationLine'
            />
            <span>Notifications</span>
            <CommandShortcut>⌘N</CommandShortcut>
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading='Actions'>
          <CommandItem>
            <IconPlaceholder
              lucide='PlusIcon'
              tabler='IconPlus'
              hugeicons='PlusSignIcon'
              phosphor='PlusIcon'
              remixicon='RiAddLine'
            />
            <span>New Document</span>
            <CommandShortcut>⌘T</CommandShortcut>
          </CommandItem>
          <CommandItem>
            <IconPlaceholder
              lucide='PencilIcon'
              tabler='IconPencil'
              hugeicons='Edit03Icon'
              phosphor='PencilIcon'
              remixicon='RiPencilLine'
            />
            <span>Edit Profile</span>
          </CommandItem>
          <CommandItem>
            <IconPlaceholder
              lucide='LogOutIcon'
              tabler='IconLogout'
              hugeicons='LogoutIcon'
              phosphor='SignOutIcon'
              remixicon='RiLogoutBoxLine'
            />
            <span>Log Out</span>
            <CommandShortcut>⌘Q</CommandShortcut>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  )
}

export default CommandPagesActions
