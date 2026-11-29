// Type Imports
import type { StaffMember } from '@/components/shadcn-studio/blocks/event-calendar-04/event-calendar-04'

// Component Imports
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

// Util Imports
import { cn } from '@/lib/utils'

interface StaffColumnHeaderProps {
  staff: StaffMember
  appointmentCount: number
  className?: string
}

const StaffColumnHeader = ({ staff, appointmentCount, className }: StaffColumnHeaderProps) => {
  return (
    <div className={cn('flex items-center gap-2 p-2 sm:p-3', className)}>
      <Avatar className='shrink-0'>
        <AvatarImage src={staff.avatar} alt={staff.name} />
        <AvatarFallback>{staff.name.charAt(0)}</AvatarFallback>
      </Avatar>
      <div className='min-w-0'>
        <p className='truncate text-sm font-semibold'>{staff.name}</p>
        <p className='text-muted-foreground truncate text-xs'>
          {staff.role} · {appointmentCount} appointment{appointmentCount === 1 ? '' : 's'}
        </p>
      </div>
    </div>
  )
}

export default StaffColumnHeader
