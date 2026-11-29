'use client'

import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from '@/components/ui/sidebar'

type Workspace = {
  name: string
  image: string
  workspace: string
}

const workspaces: Workspace[] = [
  {
    name: 'shadcn/studio',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/dropdown/icon-16.png',
    workspace: 'Workspace'
  },
  {
    name: 'FlyonUI',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/dropdown/icon-15.png',
    workspace: 'Workspace'
  },
  {
    name: 'ThemeSelection',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/dropdown/icon-17.png',
    workspace: 'Workspace'
  },
  {
    name: 'Pixinvent',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/dropdown/icon-18.png',
    workspace: 'Workspace'
  }
]

const WorkspaceSwitcher = ({ showCheck = false }: { showCheck?: boolean }) => {
  const { isMobile } = useSidebar()
  const [activeWorkspace, setActiveWorkspace] = useState(workspaces[0])

  if (!activeWorkspace) {
    return null
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size='lg'
              className='data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground'
            >
              <img src={activeWorkspace.image} alt={activeWorkspace.name} className='size-8' />
              <div className='flex flex-col items-start'>
                <span className='text-sm font-medium'>{activeWorkspace.name}</span>
                <span className='text-xs font-light'>{activeWorkspace.workspace}</span>
              </div>
              <IconPlaceholder
                lucide='ChevronRightIcon'
                tabler='IconChevronRight'
                hugeicons='ArrowRight01Icon'
                phosphor='CaretRightIcon'
                remixicon='RiArrowRightSLine'
                className='ml-auto size-4 transition-transform duration-200 max-lg:rotate-90 [[data-state=open]>&]:rotate-270 lg:[[data-state=open]>&]:rotate-180'
              />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className='w-(--radix-dropdown-menu-trigger-width) min-w-56'
            side={isMobile ? 'bottom' : 'right'}
            sideOffset={isMobile ? 8 : 16}
          >
            {workspaces.map(workspace => (
              <DropdownMenuCheckboxItem
                key={workspace.name}
                className={showCheck ? 'gap-4 py-2.5 pr-10 pl-4' : 'gap-4 px-4 py-2.5 [&>span]:hidden'}
                checked={activeWorkspace.name === workspace.name}
                onCheckedChange={() => setActiveWorkspace(workspace)}
              >
                <img src={workspace.image} alt={workspace.name} className='size-9.5' />
                <div className='flex flex-col items-start'>
                  <span className='text-base font-medium'>{workspace.name}</span>
                  <span className='text-muted-foreground! text-sm'>{workspace.workspace}</span>
                </div>
              </DropdownMenuCheckboxItem>
            ))}
            <DropdownMenuItem className='bg-primary/10 text-primary mt-1 justify-center'>
              <span>Add New Workspace</span>
              <IconPlaceholder
                lucide='PlusIcon'
                tabler='IconPlus'
                hugeicons='PlusSignIcon'
                phosphor='PlusIcon'
                remixicon='RiAddLine'
                className='text-primary'
              />
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}

export default WorkspaceSwitcher
