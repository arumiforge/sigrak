// Type Imports
import type { Appointment, StaffMember } from '@/components/shadcn-studio/blocks/event-calendar-04/event-calendar-04'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import {
  formatMinutesLabel,
  getStatusClasses,
  STATUS_LABELS
} from '@/components/shadcn-studio/blocks/event-calendar-04/event-calendar-04'

// Util Imports
import { cn } from '@/lib/utils'

interface AppointmentDetailSheetProps {
  appointment: Appointment | null
  staff: StaffMember[]
  isOpen: boolean
  onClose: () => void
  onEdit: (appointment: Appointment) => void
  onDelete: (id: string) => void
}

const AppointmentDetailSheet = ({
  appointment,
  staff,
  isOpen,
  onClose,
  onEdit,
  onDelete
}: AppointmentDetailSheetProps) => {
  if (!appointment) return null

  const staffMember = staff.find(item => item.id === appointment.staffId)
  const endMinutes = appointment.startMinutes + appointment.durationMinutes

  return (
    <Sheet open={isOpen} onOpenChange={open => !open && onClose()}>
      <SheetContent className='flex flex-col gap-0 sm:max-w-100'>
        <SheetHeader>
          <div className='flex items-center gap-3'>
            <Avatar size='lg'>
              <AvatarImage src={appointment.avatar} alt={appointment.customer} />
              <AvatarFallback>{appointment.customer.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className='min-w-0'>
              <SheetTitle className='flex items-center gap-2 truncate'>{appointment.customer}</SheetTitle>
              <Badge variant='outline' className={cn('mt-1', getStatusClasses(appointment.status))}>
                {STATUS_LABELS[appointment.status]}
              </Badge>
            </div>
          </div>
          <SheetDescription className='sr-only'>Appointment details for {appointment.customer}</SheetDescription>
        </SheetHeader>

        <div className='flex flex-1 flex-col gap-3 overflow-y-auto px-4 text-sm'>
          <div className='flex items-center gap-2'>
            <IconPlaceholder
              lucide='BriefcaseBusinessIcon'
              tabler='IconBriefcase'
              hugeicons='Briefcase06Icon'
              phosphor='BriefcaseIcon'
              remixicon='RiBriefcaseLine'
              className='text-muted-foreground size-4 shrink-0'
            />
            <span>{appointment.service}</span>
          </div>

          {staffMember && (
            <div className='flex items-center gap-2'>
              <Avatar size='sm'>
                <AvatarImage src={staffMember.avatar} alt={staffMember.name} />
                <AvatarFallback>{staffMember.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <span>
                {staffMember.name} <span className='text-muted-foreground'>· {staffMember.role}</span>
              </span>
            </div>
          )}

          <div className='flex items-center gap-2'>
            <IconPlaceholder
              lucide='ClockIcon'
              tabler='IconClock'
              hugeicons='Clock01Icon'
              phosphor='ClockIcon'
              remixicon='RiTimeLine'
              className='text-muted-foreground size-4 shrink-0'
            />
            <span>
              {appointment.allDay
                ? 'All day'
                : `${formatMinutesLabel(appointment.startMinutes)} - ${formatMinutesLabel(endMinutes)} · ${appointment.durationMinutes}m`}
            </span>
          </div>

          {appointment.note && <p className='bg-muted rounded-md p-2 text-sm'>{appointment.note}</p>}
        </div>

        <SheetFooter className='flex-row sm:justify-between'>
          <Button
            variant='destructive'
            size='icon'
            onClick={() => onDelete(appointment.id)}
            aria-label='Delete appointment'
          >
            <IconPlaceholder
              lucide='Trash2Icon'
              tabler='IconTrash'
              hugeicons='Delete02Icon'
              phosphor='TrashIcon'
              remixicon='RiDeleteBinLine'
              className='size-4'
            />
          </Button>
          <Button onClick={() => onEdit(appointment)}>
            <IconPlaceholder
              lucide='PencilIcon'
              tabler='IconPencil'
              hugeicons='PencilEdit02Icon'
              phosphor='PencilIcon'
              remixicon='RiPencilLine'
            />
            <span>Edit</span>
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

export default AppointmentDetailSheet
