import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

import { cn } from '@/lib/utils'

type Props = {
  defaultOpen?: boolean
  align?: 'start' | 'center' | 'end'
  userStatus: 'offline' | 'busy' | 'available' | 'on-break' | 'in-meeting'
}

const statusOptions = [
  {
    value: 'offline',
    statusClasses: 'bg-primary/50',
    label: 'Offline'
  },
  {
    value: 'busy',
    statusClasses: 'bg-destructive',
    label: 'Busy'
  },
  {
    value: 'available',
    statusClasses: 'bg-green-600 dark:bg-green-400',
    label: 'Available'
  },
  {
    value: 'on-break',
    statusClasses: 'bg-amber-600 dark:bg-amber-400',
    label: 'On Break'
  },
  {
    value: 'in-meeting',
    statusClasses: 'bg-sky-600 dark:bg-sky-400',
    label: 'In Meeting'
  }
]

const StatusDropdown = ({ defaultOpen, align, userStatus }: Props) => {
  const getStatusIndicatorClasses = (currentStatus: Props['userStatus']) => {
    const statusOption = statusOptions.find(option => option.value === currentStatus)

    return statusOption?.statusClasses || statusOptions[0].statusClasses
  }

  return (
    <DropdownMenu defaultOpen={defaultOpen}>
      <DropdownMenuTrigger asChild>
        <div className='relative'>
          <Avatar size='lg' className='cursor-pointer rounded-lg after:border-0'>
            <AvatarImage
              src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-1.png'
              alt='John Doe'
              className='rounded-lg'
            />
            <AvatarFallback>JD</AvatarFallback>
          </Avatar>
          <div
            className={cn(
              'ring-card absolute -top-1 right-0 size-2 rounded-full ring-2',
              getStatusIndicatorClasses(userStatus)
            )}
          />
        </div>
      </DropdownMenuTrigger>
      <DropdownMenuContent className='w-74.5' align={align || 'end'}>
        <DropdownMenuRadioGroup value={userStatus} className='space-y-0.5'>
          {statusOptions.map(option => (
            <DropdownMenuRadioItem
              key={option.value}
              value={option.value}
              className='data-checked:bg-accent data-checked:text-accent-foreground gap-2 px-4 py-2.5 text-base [&>span]:hidden'
            >
              <div className={cn('size-2.5 rounded-full', option.statusClasses)} />
              {option.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default StatusDropdown
