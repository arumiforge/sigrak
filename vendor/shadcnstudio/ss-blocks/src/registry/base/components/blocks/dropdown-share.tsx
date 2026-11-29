'use client'

import type { ReactElement } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

type Props = {
  trigger: ReactElement
  defaultOpen?: boolean
  align?: 'start' | 'center' | 'end'
  morePeople?: {
    img: string
    name: string
  }[]
  data: {
    img: string
    name: string
    email: string
    role: string
  }[]
}

const roleItems = [
  { label: 'Owner', value: 'owner' },
  { label: 'Admin', value: 'admin' },
  { label: 'Can Edit', value: 'can-edit' },
  { label: 'Can View', value: 'can-view' }
]

const ShareDropdown = ({ defaultOpen, align, trigger, data, morePeople }: Props) => {
  return (
    <DropdownMenu defaultOpen={defaultOpen}>
      <DropdownMenuTrigger render={trigger} />
      <DropdownMenuContent className='w-xs sm:w-116' align={align || 'end'}>
        <DropdownMenuGroup>
          <DropdownMenuLabel className='text-muted-foreground text-sm font-normal uppercase'>
            Share Read-only Link
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <div className='mt-4 flex flex-col gap-3 px-2'>
          <div className='flex items-center gap-2.5'>
            <Input type='email' placeholder='Enter email' className='h-8' />
            <Button>Send</Button>
          </div>
          <p className='text-sm font-medium'>Team Members</p>
          <div className='flex flex-col gap-3'>
            {data.map(item => (
              <div key={item.email} className='flex flex-wrap items-center gap-4 px-3 py-1'>
                <Avatar className='size-9.5'>
                  <AvatarImage src={item.img} />
                  <AvatarFallback>
                    {item.name.split(/\s/).reduce((response, word) => (response += word.slice(0, 1)), '')}
                  </AvatarFallback>
                </Avatar>
                <div className='flex flex-1 flex-col gap-x-4 gap-y-2 sm:flex-row sm:items-center'>
                  <div className='flex flex-1 flex-col items-start'>
                    <p className='font-medium'>{item.name}</p>
                    <p className='text-muted-foreground'>{item.email}</p>
                  </div>
                  <Select items={roleItems} defaultValue={item.role}>
                    <SelectTrigger size='sm' className='border-0 px-2 font-medium shadow-none'>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {roleItems.map(r => (
                          <SelectItem key={r.value} value={r.value}>
                            {r.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            ))}
            {morePeople && (
              <div className='flex items-center gap-4 px-3 py-1'>
                <div className='*:data-[slot=avatar]:ring-background flex -space-x-2 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:grayscale'>
                  {morePeople.map(person => (
                    <Avatar key={person.name} className='size-7'>
                      <AvatarImage src={person.img} />
                      <AvatarFallback>
                        {person.name.split(/\s/).reduce((response, word) => (response += word.slice(0, 1)), '')}
                      </AvatarFallback>
                    </Avatar>
                  ))}
                </div>
                <p className='text-muted-foreground flex-1'>{`${morePeople.length} more people`}</p>
                <IconPlaceholder
                  lucide='MoreHorizontalIcon'
                  tabler='IconDots'
                  hugeicons='MoreHorizontalCircle01Icon'
                  phosphor='DotsThreeIcon'
                  remixicon='RiMoreLine'
                  className='size-4'
                />
              </div>
            )}
          </div>
        </div>
        <DropdownMenuSeparator />
        <div className='flex items-center gap-4 px-2 py-1'>
          <div className='text-muted-foreground flex flex-1 items-center gap-1.5'>
            <IconPlaceholder
              lucide='InfoIcon'
              tabler='IconInfoCircle'
              hugeicons='InformationCircleIcon'
              phosphor='InfoIcon'
              remixicon='RiInformationLine'
              className='size-4'
            />
            <span className='text-sm'>Read more about sharing</span>
          </div>
          <Button variant='ghost' size='sm'>
            <IconPlaceholder
              lucide='LinkIcon'
              tabler='IconLink'
              hugeicons='Link01Icon'
              phosphor='LinkIcon'
              remixicon='RiLinksLine'
            />
            Copy Link
          </Button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default ShareDropdown
