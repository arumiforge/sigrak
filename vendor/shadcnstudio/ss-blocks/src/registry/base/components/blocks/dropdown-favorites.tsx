'use client'

import type { ReactElement } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

type Props = {
  trigger: ReactElement
  defaultOpen?: boolean
  align?: 'start' | 'center' | 'end'
  data: {
    image: string
    title: string
    subtitle: string
    price: string
    oldPrice: string
  }[]
}

const FavoritesDropdown = ({ defaultOpen, align, trigger, data }: Props) => {
  return (
    <DropdownMenu defaultOpen={defaultOpen}>
      <DropdownMenuTrigger render={trigger} />
      <DropdownMenuContent className='flex w-80 flex-col gap-3 p-3' align={align || 'end'}>
        <DropdownMenuGroup>
          <DropdownMenuLabel className='text-muted-foreground p-0 text-base font-normal'>Favorites</DropdownMenuLabel>
        </DropdownMenuGroup>
        {data.map(item => (
          <DropdownMenuItem
            key={item.title}
            closeOnClick={false}
            className='items-start gap-4 p-0 text-base focus:bg-transparent not-data-[variant=destructive]:focus:**:text-[revert-rule]'
          >
            <div className='bg-muted overflow-hidden rounded-sm'>
              <img src={item.image} alt={item.title} className='size-25' />
            </div>
            <div className='flex flex-1 flex-col items-start'>
              <p className='font-medium'>{item.title}</p>
              <p className='text-muted-foreground mb-4 text-sm'>{item.subtitle}</p>
              <div className='flex items-center gap-2'>
                <div className='text-xl font-semibold'>{item.price}</div>
                <div className='text-muted-foreground line-through'>{item.oldPrice}</div>
              </div>
            </div>
            <Button size='icon-sm' variant='destructive' className='**:text-destructive!'>
              <IconPlaceholder
                lucide='Trash2Icon'
                tabler='IconTrash'
                hugeicons='Delete02Icon'
                phosphor='TrashIcon'
                remixicon='RiDeleteBinLine'
                className='text-destructive!'
              />
            </Button>
          </DropdownMenuItem>
        ))}
        <DropdownMenuItem className='not-data-[variant=destructive]:focus:**:text-primary-foreground p-0 focus:bg-transparent'>
          <Button className='w-full'>View All Favorites</Button>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default FavoritesDropdown
