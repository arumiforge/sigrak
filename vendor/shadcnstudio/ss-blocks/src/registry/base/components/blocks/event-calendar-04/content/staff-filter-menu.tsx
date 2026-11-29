// Type Imports
import type { StaffMember } from '@/components/shadcn-studio/blocks/event-calendar-04/event-calendar-04'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

interface StaffFilterMenuProps {
  staff: StaffMember[]
  selectedIds: Set<string>
  onToggle: (id: string) => void
  onSelectAll: () => void
  onClear: () => void
}

const StaffFilterMenu = ({ staff, selectedIds, onToggle, onSelectAll, onClear }: StaffFilterMenuProps) => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant='outline' size='sm'>
            <IconPlaceholder
              lucide='UsersIcon'
              tabler='IconUsers'
              hugeicons='UserMultiple03Icon'
              phosphor='UsersIcon'
              remixicon='RiGroupLine'
              className='size-4'
            />
            <span>
              {selectedIds.size} of {staff.length} Staff
            </span>
            <IconPlaceholder
              lucide='ChevronDownIcon'
              tabler='IconChevronDown'
              hugeicons='ArrowDown01Icon'
              phosphor='CaretDownIcon'
              remixicon='RiArrowDownSLine'
              className='size-3.5 opacity-60'
            />
          </Button>
        }
      />
      <DropdownMenuContent align='end' className='w-64'>
        <DropdownMenuGroup>
          <DropdownMenuLabel>Staff</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {staff.map(member => (
            <DropdownMenuCheckboxItem
              key={member.id}
              checked={selectedIds.has(member.id)}
              onCheckedChange={() => onToggle(member.id)}
            >
              <Avatar size='sm' className='shrink-0'>
                <AvatarImage src={member.avatar} alt={member.name} />
                <AvatarFallback>{member.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <span className='flex min-w-0 flex-col'>
                <span className='truncate text-sm'>{member.name}</span>
                <span className='text-muted-foreground truncate text-xs'>{member.role}</span>
              </span>
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <div className='flex items-center gap-1 p-1'>
          <Button variant='ghost' size='sm' className='flex-1' onClick={onSelectAll}>
            Select All
          </Button>
          <Button variant='ghost' size='sm' className='flex-1' onClick={onClear}>
            Reset
          </Button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default StaffFilterMenu
