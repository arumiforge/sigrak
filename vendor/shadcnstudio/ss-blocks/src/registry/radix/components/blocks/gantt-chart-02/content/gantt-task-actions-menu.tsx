'use client'

// Third-party Imports
import { differenceInCalendarDays, format } from 'date-fns'
import type { DateRange } from 'react-day-picker'

// Type Imports
import type { GanttTask, GanttUser } from '@/components/shadcn-studio/blocks/gantt-chart-02/gantt-chart-02'
import type {
  GanttTaskPriority,
  GanttTaskStatus
} from '@/components/shadcn-studio/blocks/gantt-chart-02/content/gantt-task-configs'

// Component Imports
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import {
  PRIORITY_OPTIONS,
  STATUS_OPTIONS
} from '@/components/shadcn-studio/blocks/gantt-chart-02/content/gantt-task-configs'

type ContentProps = {
  task: GanttTask
  users: GanttUser[]
  onUpdate: (taskId: string, patch: Partial<GanttTask>) => void
  onDelete: (taskId: string) => void
  onEditDetails: (task: GanttTask) => void
}

export function GanttTaskActionsMenuContent({ task, users, onUpdate, onDelete, onEditDetails }: ContentProps) {
  const duration = differenceInCalendarDays(new Date(task.dueDate), new Date(task.startDate)) + 1

  const toggleAssignee = (userId: string) => {
    onUpdate(task.id, {
      assigneeIds: task.assigneeIds.includes(userId)
        ? task.assigneeIds.filter(id => id !== userId)
        : [...task.assigneeIds, userId]
    })
  }

  const scheduleRange: DateRange = { from: new Date(task.startDate), to: new Date(task.dueDate) }

  const handleScheduleSelect = (range: DateRange | undefined) => {
    if (range?.from) onUpdate(task.id, { startDate: format(range.from, 'yyyy-MM-dd') })
    if (range?.to) onUpdate(task.id, { dueDate: format(range.to, 'yyyy-MM-dd') })
  }

  return (
    <>
      <DropdownMenuItem onSelect={() => onEditDetails(task)}>
        <IconPlaceholder
          lucide='PencilIcon'
          tabler='IconPencil'
          hugeicons='Edit03Icon'
          phosphor='PencilIcon'
          remixicon='RiPencilLine'
          className='size-4'
        />
        <span className='truncate font-medium'>{task.title}</span>
      </DropdownMenuItem>

      <DropdownMenuSeparator />

      <DropdownMenuSub>
        <DropdownMenuSubTrigger>
          <IconPlaceholder
            lucide='CalendarClockIcon'
            tabler='IconCalendarClock'
            hugeicons='Calendar01Icon'
            phosphor='CalendarIcon'
            remixicon='RiCalendarScheduleLine'
            className='size-4'
          />
          Schedule task
        </DropdownMenuSubTrigger>
        <DropdownMenuPortal>
          <DropdownMenuSubContent className='p-0'>
            <Calendar
              mode='range'
              selected={scheduleRange}
              defaultMonth={scheduleRange.from}
              onSelect={handleScheduleSelect}
            />
            <DropdownMenuItem disabled className='m-1 mt-0 justify-between opacity-100!'>
              <span>Duration</span>
              <span className='text-muted-foreground'>
                {duration} day{duration === 1 ? '' : 's'}
              </span>
            </DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuPortal>
      </DropdownMenuSub>

      <DropdownMenuSub>
        <DropdownMenuSubTrigger>
          <IconPlaceholder
            lucide='UsersIcon'
            tabler='IconUsers'
            hugeicons='UserMultiple03Icon'
            phosphor='UsersIcon'
            remixicon='RiGroupLine'
            className='size-4'
          />
          Assignee
        </DropdownMenuSubTrigger>
        <DropdownMenuPortal>
          <DropdownMenuSubContent className='p-1'>
            {users.map(user => (
              <DropdownMenuCheckboxItem
                key={user.id}
                checked={task.assigneeIds.includes(user.id)}
                onSelect={e => e.preventDefault()}
                onCheckedChange={() => toggleAssignee(user.id)}
                className='gap-2'
              >
                <Avatar size='sm'>
                  <AvatarImage src={`${user.avatar}?width=32&format=auto`} alt={user.name} loading='lazy' />
                  <AvatarFallback className='text-[9px]'>{user.initials}</AvatarFallback>
                </Avatar>
                {user.name}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuSubContent>
        </DropdownMenuPortal>
      </DropdownMenuSub>

      <DropdownMenuSub>
        <DropdownMenuSubTrigger>
          <IconPlaceholder
            lucide='CircleDotIcon'
            tabler='IconCircleDot'
            hugeicons='CircleIcon'
            phosphor='CircleIcon'
            remixicon='RiRecordCircleLine'
            className='size-4'
          />
          Status
        </DropdownMenuSubTrigger>
        <DropdownMenuPortal>
          <DropdownMenuSubContent className='p-1'>
            <DropdownMenuRadioGroup
              value={task.status}
              onValueChange={value => onUpdate(task.id, { status: value as GanttTaskStatus })}
            >
              {STATUS_OPTIONS.map(option => (
                <DropdownMenuRadioItem key={option.value} value={option.value} className='gap-2'>
                  {option.icon}
                  {option.label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuPortal>
      </DropdownMenuSub>

      <DropdownMenuSub>
        <DropdownMenuSubTrigger>
          <IconPlaceholder
            lucide='FlagIcon'
            tabler='IconFlag'
            hugeicons='FlagIcon'
            phosphor='FlagIcon'
            remixicon='RiFlagLine'
            className='size-4'
          />
          Priority
        </DropdownMenuSubTrigger>
        <DropdownMenuPortal>
          <DropdownMenuSubContent className='p-1'>
            <DropdownMenuRadioGroup
              value={task.priority}
              onValueChange={value => onUpdate(task.id, { priority: value as GanttTaskPriority })}
            >
              {PRIORITY_OPTIONS.filter(option => option.value !== 'none').map(option => (
                <DropdownMenuRadioItem key={option.value} value={option.value} className='gap-2'>
                  {option.icon}
                  {option.label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuPortal>
      </DropdownMenuSub>

      <DropdownMenuSeparator />

      <DropdownMenuItem variant='destructive' onSelect={() => onDelete(task.id)}>
        <IconPlaceholder
          lucide='Trash2Icon'
          tabler='IconTrash'
          hugeicons='Delete02Icon'
          phosphor='TrashIcon'
          remixicon='RiDeleteBinLine'
          className='size-4'
        />
        Delete task
      </DropdownMenuItem>
    </>
  )
}

type Props = ContentProps & { className?: string }

export function GanttTaskActionsMenu({ className, ...contentProps }: Props) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size='icon-xs' variant='ghost' className={className} aria-label='Task actions'>
          <IconPlaceholder
            lucide='EllipsisIcon'
            tabler='IconDots'
            hugeicons='MoreHorizontalIcon'
            phosphor='DotsThreeIcon'
            remixicon='RiMoreLine'
            className='size-4'
          />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-56'>
        <GanttTaskActionsMenuContent {...contentProps} />
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
