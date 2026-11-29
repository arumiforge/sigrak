import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarSeparator,
  MenubarShortcut,
  MenubarTrigger
} from '@/registry/radix/ui/menubar'

const MenuBarLabelDemo = () => {
  return (
    <div className='flex flex-col items-center justify-center space-y-4'>
      <div className='text-muted-foreground text-sm font-medium'>Label Variant - Address Book</div>
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger>Contacts</MenubarTrigger>
          <MenubarContent>
            <MenubarLabel className='text-muted-foreground'>Recent</MenubarLabel>
            <MenubarItem>
              John Doe <MenubarShortcut>⌘1</MenubarShortcut>
            </MenubarItem>
            <MenubarItem>
              Jane Smith <MenubarShortcut>⌘2</MenubarShortcut>
            </MenubarItem>
            <MenubarSeparator />
            <MenubarLabel className='text-muted-foreground'>Favorites</MenubarLabel>
            <MenubarItem>
              Alice Johnson <MenubarShortcut>⌘3</MenubarShortcut>
            </MenubarItem>
            <MenubarItem>
              Bob Wilson <MenubarShortcut>⌘4</MenubarShortcut>
            </MenubarItem>
            <MenubarSeparator />
            <MenubarItem>
              Add Contact <MenubarShortcut>⌘N</MenubarShortcut>
            </MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>Groups</MenubarTrigger>
          <MenubarContent>
            <MenubarLabel className='text-muted-foreground'>Work</MenubarLabel>
            <MenubarItem>Team A</MenubarItem>
            <MenubarItem>Team B</MenubarItem>
            <MenubarSeparator />
            <MenubarLabel className='text-muted-foreground'>Personal</MenubarLabel>
            <MenubarItem>Family</MenubarItem>
            <MenubarItem>Friends</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    </div>
  )
}

export default MenuBarLabelDemo
