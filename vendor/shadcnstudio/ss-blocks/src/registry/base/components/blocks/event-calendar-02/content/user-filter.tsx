'use client'

// Type Imports
import type { CalendarUser } from '@/components/shadcn-studio/blocks/event-calendar-02/event-calendar-02'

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

interface UserFilterProps {
  users: CalendarUser[]
  selectedUserId: string
  onSelectUser: (userId: string) => void
}

export function UserFilter({ users, selectedUserId, onSelectUser }: UserFilterProps) {
  const isAllSelected = selectedUserId === ''

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant='outline' className='gap-0 px-1.5 max-sm:h-8!'>
            <AvatarGroup>
              {users.map(user => {
                const isActive = isAllSelected || selectedUserId === user.id

                return (
                  <Avatar
                    key={user.id}
                    size='sm'
                    className={cn('transition-opacity', !isActive ? 'opacity-30' : 'z-1')}
                  >
                    <AvatarImage src={user.avatar} alt={user.name} />
                    <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                )
              })}

              {isAllSelected && <AvatarGroupCount className='z-2 text-[10px] font-semibold'>All</AvatarGroupCount>}
            </AvatarGroup>
          </Button>
        }
      />

      <DropdownMenuContent align='end' className='min-w-44 p-1'>
        <DropdownMenuRadioGroup value={selectedUserId} onValueChange={onSelectUser}>
          <DropdownMenuRadioItem value=''>
            <AvatarGroup>
              {users.slice(0, 3).map(user => (
                <Avatar key={user.id} size='sm'>
                  <AvatarImage src={user.avatar} alt={user.name} />
                  <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                </Avatar>
              ))}
            </AvatarGroup>
            <span>All</span>
          </DropdownMenuRadioItem>

          {users.map(user => (
            <DropdownMenuRadioItem key={user.id} value={user.id}>
              <Avatar size='sm'>
                <AvatarImage src={user.avatar} alt={user.name} />
                <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <span>{user.name}</span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
