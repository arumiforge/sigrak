'use client'

// Type Imports
import type { GanttUser } from '@/components/shadcn-studio/blocks/gantt-chart-02/gantt-chart-02'

// Component Imports
import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

// Util Imports
import { cn } from '@/lib/utils'

type Props = {
  users: GanttUser[]
  selectedUserId: string
  onSelectUser: (userId: string) => void
}

export function GanttUserFilter({ users, selectedUserId, onSelectUser }: Props) {
  const isAllSelected = selectedUserId === ''

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant='outline' className='h-8 gap-0 px-1.5'>
          <AvatarGroup>
            {users.map(user => {
              const isActive = isAllSelected || selectedUserId === user.id

              return (
                <Avatar key={user.id} size='sm' className={cn('transition-opacity', !isActive ? 'opacity-30' : 'z-1')}>
                  <AvatarImage src={`${user.avatar}?width=32&format=auto`} alt={user.name} loading='lazy' />
                  <AvatarFallback className='text-[9px]'>{user.initials}</AvatarFallback>
                </Avatar>
              )
            })}

            {isAllSelected && <AvatarGroupCount className='z-2 text-[10px] font-semibold'>All</AvatarGroupCount>}
          </AvatarGroup>
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align='end' className='min-w-44 p-1'>
        <DropdownMenuRadioGroup value={selectedUserId} onValueChange={onSelectUser}>
          <DropdownMenuRadioItem value='' className='gap-2'>
            <AvatarGroup>
              {users.slice(0, 3).map(user => (
                <Avatar key={user.id} size='sm'>
                  <AvatarImage src={`${user.avatar}?width=32&format=auto`} alt={user.name} loading='lazy' />
                  <AvatarFallback className='text-[9px]'>{user.initials}</AvatarFallback>
                </Avatar>
              ))}
            </AvatarGroup>
            <span>All</span>
          </DropdownMenuRadioItem>

          {users.map(user => (
            <DropdownMenuRadioItem key={user.id} value={user.id} className='gap-2'>
              <Avatar size='sm'>
                <AvatarImage src={`${user.avatar}?width=32&format=auto`} alt={user.name} loading='lazy' />
                <AvatarFallback className='text-[9px]'>{user.initials}</AvatarFallback>
              </Avatar>
              <span>{user.name}</span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
