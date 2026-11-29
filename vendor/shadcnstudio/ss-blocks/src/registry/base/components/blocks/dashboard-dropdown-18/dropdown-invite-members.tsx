'use client'

import type { ReactElement } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

const roleItems = [
  { label: 'Developer', value: 'developer' },
  { label: 'Designer', value: 'designer' },
  { label: 'Manager', value: 'manager' }
]

type Props = {
  trigger: ReactElement
  defaultOpen?: boolean
  align?: 'start' | 'center' | 'end'
  data: {
    email: string
    role: string
  }[]
}

const InviteMembersDropdown = ({ defaultOpen, align, trigger, data }: Props) => {
  return (
    <DropdownMenu defaultOpen={defaultOpen}>
      <DropdownMenuTrigger render={trigger} />
      <DropdownMenuContent className='flex w-xs flex-col gap-5 px-6 py-2 sm:w-110' align={align || 'end'}>
        <DropdownMenuGroup>
          <DropdownMenuLabel className='text-foreground flex flex-col items-center justify-center p-0 text-center text-base font-normal'>
            <div className='bg-muted mb-3 flex size-15 items-center justify-center rounded-full'>
              <IconPlaceholder
                lucide='Share2Icon'
                tabler='IconShare'
                hugeicons='Share08Icon'
                phosphor='ShareNetworkIcon'
                remixicon='RiShare2Line'
                className='size-7.5'
              />
            </div>
            <span className='font-medium'>Invite New Members</span>
            <span className='text-muted-foreground text-sm'>Send invitation to team members</span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <div className='flex flex-col gap-5 sm:gap-3'>
          {data.map(item => (
            <div key={item.email} className='flex items-center gap-3'>
              <div className='grid flex-1 grid-cols-1 gap-3 sm:grid-cols-12'>
                <Input type='email' placeholder='Email' defaultValue={item.email} className='sm:col-span-7' />
                <Select defaultValue={item.role} items={roleItems}>
                  <SelectTrigger className='w-full sm:col-span-5'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {roleItems.map(item => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
              <a href='#'>
                <IconPlaceholder
                  lucide='CircleXIcon'
                  tabler='IconCircleX'
                  hugeicons='CircleX'
                  phosphor='XCircleIcon'
                  remixicon='RiCloseCircleLine'
                  className='shrink-0'
                />
              </a>
            </div>
          ))}
        </div>
        <div className='flex w-full items-center justify-between gap-4'>
          <a href='#' className='text-muted-foreground flex items-center gap-1.5 text-sm font-medium'>
            <IconPlaceholder
              lucide='CirclePlusIcon'
              tabler='IconCirclePlus'
              hugeicons='AddCircleIcon'
              phosphor='PlusCircleIcon'
              remixicon='RiAddCircleLine'
              className='size-4'
            />
            Add another member
          </a>
          <Button size='sm'>
            Invite{' '}
            <IconPlaceholder
              lucide='Share2Icon'
              tabler='IconShare'
              hugeicons='Share08Icon'
              phosphor='ShareNetworkIcon'
              remixicon='RiShare2Line'
            />
          </Button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default InviteMembersDropdown
