// Type Imports
import type { AppointmentStatus } from '@/components/shadcn-studio/blocks/event-calendar-04/event-calendar-04'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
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
import {
  ALL_STATUSES,
  STATUS_DOT_CLASSES,
  STATUS_LABELS
} from '@/components/shadcn-studio/blocks/event-calendar-04/event-calendar-04'

// Util Imports
import { cn } from '@/lib/utils'

interface StatusFilterMenuProps {
  selectedStatuses: Set<AppointmentStatus>
  onToggle: (status: AppointmentStatus) => void
  onSelectAll: () => void
  onClear: () => void
}

const StatusFilterMenu = ({ selectedStatuses, onToggle, onSelectAll, onClear }: StatusFilterMenuProps) => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant='outline' size='sm'>
            <IconPlaceholder
              lucide='FilterIcon'
              tabler='IconFilter'
              hugeicons='FilterIcon'
              phosphor='Funnel'
              remixicon='RiFilterLine'
              className='size-4'
            />
            <span>Filters</span>
            <Badge variant='secondary' className='px-1.5 py-0 text-[10px]'>
              {selectedStatuses.size}
            </Badge>
          </Button>
        }
      />
      <DropdownMenuContent align='end' className='w-52'>
        <DropdownMenuGroup>
          <DropdownMenuLabel>Status</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {ALL_STATUSES.map(status => (
            <DropdownMenuCheckboxItem
              key={status}
              checked={selectedStatuses.has(status)}
              onCheckedChange={() => onToggle(status)}
            >
              <span className={cn('size-2 shrink-0 rounded-full', STATUS_DOT_CLASSES[status])} />
              <span>{STATUS_LABELS[status]}</span>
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

export default StatusFilterMenu
