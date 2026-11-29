'use client'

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
import { type FeatureAssignee } from '@/components/shadcn-studio/blocks/kanban-app-07/content/feature-configs'

// Util Imports
import { cn } from '@/lib/utils'

interface AssigneeFilterProps {
  assignees: FeatureAssignee[]
  selectedAssigneeId: string
  onSelectAssignee: (assigneeId: string) => void
}

export function AssigneeFilter({ assignees, selectedAssigneeId, onSelectAssignee }: AssigneeFilterProps) {
  const isAllSelected = selectedAssigneeId === ''

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant='outline' className='h-8 gap-0 px-3'>
          <AvatarGroup>
            {assignees.map(assignee => {
              const isActive = isAllSelected || selectedAssigneeId === assignee.id

              return (
                <Avatar
                  key={assignee.id}
                  size='sm'
                  className={cn('transition-opacity', !isActive ? 'opacity-30' : 'z-1')}
                >
                  <AvatarImage src={`${assignee.avatar}?width=32&format=auto`} alt={assignee.name} loading='lazy' />
                  <AvatarFallback className='text-xs'>{assignee.initials}</AvatarFallback>
                </Avatar>
              )
            })}

            {isAllSelected && <AvatarGroupCount className='z-2 text-xs font-semibold'>All</AvatarGroupCount>}
          </AvatarGroup>
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align='end' className='min-w-48 p-1'>
        <DropdownMenuRadioGroup value={selectedAssigneeId} onValueChange={onSelectAssignee}>
          <DropdownMenuRadioItem value='' className='gap-2'>
            <AvatarGroup>
              {assignees.slice(0, 3).map(assignee => (
                <Avatar key={assignee.id} size='sm'>
                  <AvatarImage src={`${assignee.avatar}?width=32&format=auto`} alt={assignee.name} loading='lazy' />
                  <AvatarFallback className='text-xs'>{assignee.initials}</AvatarFallback>
                </Avatar>
              ))}
            </AvatarGroup>
            <span>All</span>
          </DropdownMenuRadioItem>

          {assignees.map(assignee => (
            <DropdownMenuRadioItem key={assignee.id} value={assignee.id} className='gap-2'>
              <Avatar size='sm'>
                <AvatarImage src={`${assignee.avatar}?width=32&format=auto`} alt={assignee.name} loading='lazy' />
                <AvatarFallback className='text-xs'>{assignee.initials}</AvatarFallback>
              </Avatar>
              <span>{assignee.name}</span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
