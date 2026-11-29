'use client'

import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

const SortByDropdownMenu = () => {
  const [value, setValue] = useState('name')

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            size='icon-lg'
            className='bg-primary/10 text-primary hover:bg-primary/20 focus-visible:ring-primary/20 dark:focus-visible:ring-primary/40 rounded-full'
          >
            <IconPlaceholder
              lucide='ListFilterIcon'
              tabler='IconFilter2'
              hugeicons='FilterMailIcon'
              phosphor='FunnelSimpleIcon'
              remixicon='RiFilter3Line'
            />
            <span className='sr-only'>Toggle filter</span>
          </Button>
        }
      />
      <DropdownMenuContent align='end' className='w-46'>
        <DropdownMenuGroup>
          <DropdownMenuLabel>Sort By:</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuRadioGroup value={value} onValueChange={setValue}>
            <DropdownMenuRadioItem value='name'>Name</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value='price-up'>Price: Low to High</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value='price-down'>Price: High to Low</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default SortByDropdownMenu
