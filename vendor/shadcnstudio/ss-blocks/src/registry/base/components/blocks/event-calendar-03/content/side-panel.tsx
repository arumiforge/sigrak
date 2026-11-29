'use client'

// Component Imports
import Logo from '@/components/shadcn-studio/logo'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { EventFilters } from '@/components/shadcn-studio/blocks/event-calendar-03/content/event-filters'
import { SecondaryCalendarDayButton } from '@/components/shadcn-studio/blocks/event-calendar-03/content/secondary-calendar-day-button'
import { TasksOfMonth } from '@/components/shadcn-studio/blocks/event-calendar-03/content/tasks-of-month'

// Type Imports
import type {
  CalendarTask,
  EventType,
  EventTypeOption
} from '@/components/shadcn-studio/blocks/event-calendar-03/event-calendar-03'

// Util Imports
import { cn } from '@/lib/utils'

interface SidePanelProps {
  onNewEvent: () => void
  secondarySelectedDate: Date | undefined
  secondaryMonth: Date
  onSelectSecondaryDate: (date: Date | undefined) => void
  onSecondaryMonthChange: (month: Date) => void
  eventsByDay: Map<string, EventType[]>
  tasks: CalendarTask[]
  eventTypeOptions: EventTypeOption[]
  onAddEventTypeOption: (label: string) => void
  onRemoveEventTypeOption: (value: string) => void
  showAllTypes: boolean
  selectedTypes: EventType[]
  onSetShowAllTypes: (checked: boolean) => void
  onToggleTypeFilter: (type: EventType, checked: boolean) => void
  className?: string
}

export function SidePanel({
  onNewEvent,
  secondarySelectedDate,
  secondaryMonth,
  onSelectSecondaryDate,
  onSecondaryMonthChange,
  eventsByDay,
  tasks,
  eventTypeOptions,
  onAddEventTypeOption,
  onRemoveEventTypeOption,
  showAllTypes,
  selectedTypes,
  onSetShowAllTypes,
  onToggleTypeFilter,
  className
}: SidePanelProps) {
  return (
    <div className={cn('flex h-full flex-col justify-between', className)}>
      <div className='divide-y'>
        <div className='flex items-center gap-2 p-4'>
          <Button className='flex-1' onClick={onNewEvent}>
            <IconPlaceholder
              lucide='PlusIcon'
              tabler='IconPlus'
              hugeicons='PlusSignIcon'
              phosphor='PlusIcon'
              remixicon='RiAddLine'
              className='size-4'
              aria-hidden='true'
            />
            <span>New event</span>
          </Button>
          <EventFilters
            eventTypeOptions={eventTypeOptions}
            showAllTypes={showAllTypes}
            selectedTypes={selectedTypes}
            onSetShowAllTypes={onSetShowAllTypes}
            onToggleTypeFilter={onToggleTypeFilter}
            onAddOption={onAddEventTypeOption}
            onRemoveOption={onRemoveEventTypeOption}
          />
        </div>

        <div>
          <Calendar
            mode='single'
            className='bg-muted w-full p-2 [--cell-size:--spacing(8)]'
            classNames={{
              root: 'w-full',
              month: 'flex w-full flex-col gap-2',
              weekdays: 'flex w-full',
              weekday: 'flex-1 min-w-0 text-center text-[0.8rem] font-normal text-muted-foreground select-none',
              week: 'mt-1 flex w-full',
              day: 'group/day relative flex min-w-0 flex-1 basis-0 flex-col items-stretch p-0 text-center select-none',
              today: 'rounded-xl bg-primary/20'
            }}
            selected={secondarySelectedDate}
            onSelect={onSelectSecondaryDate}
            month={secondaryMonth}
            onMonthChange={onSecondaryMonthChange}
            components={{
              DayButton: props => <SecondaryCalendarDayButton {...props} eventsByDay={eventsByDay} />
            }}
          />
        </div>

        <TasksOfMonth month={secondaryMonth} tasks={tasks} />
      </div>
      <div className='p-4'>
        <Logo />
      </div>
    </div>
  )
}
