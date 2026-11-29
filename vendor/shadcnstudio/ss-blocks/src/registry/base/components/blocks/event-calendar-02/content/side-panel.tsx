'use client'

// Component Imports
import Logo from '@/components/shadcn-studio/logo'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Checkbox } from '@/components/ui/checkbox'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Label } from '@/components/ui/label'
import { SecondaryCalendarDayButton } from '@/components/shadcn-studio/blocks/event-calendar-02/content/secondary-calendar-day-button'

// Type Imports
import type { EventType } from '@/components/shadcn-studio/blocks/event-calendar-02/event-calendar-02'

// Data Imports
import { EVENT_TYPE_OPTIONS } from '@/components/shadcn-studio/blocks/event-calendar-02/event-calendar-02'

// Util Imports
import { cn } from '@/lib/utils'

interface SidePanelProps {
  onNewEvent: () => void
  secondarySelectedDate: Date | undefined
  secondaryMonth: Date
  onSelectSecondaryDate: (date: Date | undefined) => void
  onSecondaryMonthChange: (month: Date) => void
  eventsByDay: Map<string, EventType[]>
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
  showAllTypes,
  selectedTypes,
  onSetShowAllTypes,
  onToggleTypeFilter,
  className
}: SidePanelProps) {
  return (
    <div className={cn('flex h-full flex-col justify-between', className)}>
      <div className='divide-y'>
        <div className='p-4'>
          <Button className='w-full' onClick={onNewEvent}>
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

        <div className='flex flex-col gap-4 p-4'>
          <span className='font-semibold'>Event filters</span>
          <div className='flex flex-col gap-3'>
            <div className='flex items-center gap-2'>
              <Checkbox
                id='filter-all'
                checked={showAllTypes}
                onCheckedChange={checked => onSetShowAllTypes(checked === true)}
              />
              <Label htmlFor='filter-all' className='cursor-pointer font-normal'>
                All
              </Label>
            </div>
            {EVENT_TYPE_OPTIONS.map(option => {
              const isChecked = showAllTypes || selectedTypes.includes(option.value)

              return (
                <div key={option.value} className='flex items-center gap-2'>
                  <Checkbox
                    id={`filter-${option.value}`}
                    checked={isChecked}
                    onCheckedChange={checked => onToggleTypeFilter(option.value, checked === true)}
                    aria-label={option.label}
                    className={cn(
                      'data-checked:text-primary-foreground size-4 border-2 shadow-none',
                      option.bgClass,
                      option.borderClass
                    )}
                  />
                  <Label htmlFor={`filter-${option.value}`} className='cursor-pointer font-normal'>
                    {option.label}
                  </Label>
                </div>
              )
            })}
          </div>
        </div>
      </div>
      <a href='#' className='p-4'>
        <Logo />
      </a>
    </div>
  )
}
