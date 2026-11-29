'use client'

import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from '@/registry/radix/ui/breadcrumb'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/registry/radix/ui/dropdown-menu'

const BreadcrumbWithIconDemo = () => {
  const [open, setOpen] = useState(false)

  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href='#'>
            <IconPlaceholder
              lucide='HomeIcon'
              tabler='IconHome'
              hugeicons='Home03Icon'
              phosphor='HouseIcon'
              remixicon='RiHome4Line'
              className='size-4'
            />
            <span className='sr-only'>Home</span>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator>
          <IconPlaceholder
            lucide='ChevronsRightIcon'
            tabler='IconChevronsRight'
            hugeicons='ArrowRightDoubleIcon'
            phosphor='CaretDoubleRightIcon'
            remixicon='RiArrowRightDoubleLine'
          />
        </BreadcrumbSeparator>
        <BreadcrumbItem>
          <DropdownMenu open={open} onOpenChange={setOpen}>
            <DropdownMenuTrigger className='flex cursor-pointer items-center gap-1'>
              {open ? (
                <IconPlaceholder
                  lucide='FolderOpenIcon'
                  tabler='IconFolderOpen'
                  hugeicons='Folder02Icon'
                  phosphor='FolderOpenIcon'
                  remixicon='RiFolderOpenLine'
                  className='size-4'
                />
              ) : (
                <IconPlaceholder
                  lucide='FolderIcon'
                  tabler='IconFolder'
                  hugeicons='Folder01Icon'
                  phosphor='FolderIcon'
                  remixicon='RiFolderLine'
                  className='size-4'
                />
              )}
              <span className='sr-only'>{open ? 'Open' : 'Close'}</span>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>Documentation</DropdownMenuItem>
              <DropdownMenuItem>Themes</DropdownMenuItem>
              <DropdownMenuItem>GitHub</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </BreadcrumbItem>
        <BreadcrumbSeparator>
          <IconPlaceholder
            lucide='ChevronsRightIcon'
            tabler='IconChevronsRight'
            hugeicons='ArrowRightDoubleIcon'
            phosphor='CaretDoubleRightIcon'
            remixicon='RiArrowRightDoubleLine'
          />
        </BreadcrumbSeparator>
        <BreadcrumbItem>
          <BreadcrumbPage>Add Document</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  )
}

export default BreadcrumbWithIconDemo
