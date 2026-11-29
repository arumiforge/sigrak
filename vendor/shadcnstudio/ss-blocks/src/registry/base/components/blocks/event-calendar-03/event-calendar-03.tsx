'use client'

// React Imports
import { useEffect, useMemo, useState } from 'react'

// Third-party Imports
import {
  addDays,
  addHours,
  addMonths,
  addWeeks,
  endOfWeek,
  format,
  isBefore,
  isSameDay,
  isSameMonth,
  startOfDay,
  startOfMonth,
  startOfWeek,
  subMonths,
  subWeeks
} from 'date-fns'
import { toast } from 'sonner'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuShortcut,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import AgendaView from '@/components/shadcn-studio/blocks/event-calendar-03/content/agenda-view'
import CalendarDndProvider from '@/components/shadcn-studio/blocks/event-calendar-03/content/calendar-dnd-context'
import DayView from '@/components/shadcn-studio/blocks/event-calendar-03/content/day-view'
import EventDialog from '@/components/shadcn-studio/blocks/event-calendar-03/content/event-dialog'
import MonthView from '@/components/shadcn-studio/blocks/event-calendar-03/content/month-view'
import { SidePanel } from '@/components/shadcn-studio/blocks/event-calendar-03/content/side-panel'
import { UserFilter } from '@/components/shadcn-studio/blocks/event-calendar-03/content/user-filter'
import WeekView from '@/components/shadcn-studio/blocks/event-calendar-03/content/week-view'
import YearView from '@/components/shadcn-studio/blocks/event-calendar-03/content/year-view'

// Util Imports
import { cn } from '@/lib/utils'

export const EventHeight = 20
export const EventGap = 4
export const WeekCellsHeight = 72
export const AgendaDaysToShow = 30
export const StartHour = 0
export const EndHour = 24
export const DefaultStartHour = 9
export const DefaultEndHour = 10

export type EventType = string

export interface CalendarUser {
  id: string
  name: string
  avatar: string
}

export interface CalendarEvent {
  id: string
  title: string
  description?: string
  start: Date
  end: Date
  allDay?: boolean
  event?: EventType
  location?: string
  assigneeId?: string
}

export type CalendarView = 'month' | 'week' | 'day' | 'agenda' | 'year'

export type EventTypeOption = {
  value: EventType
  label: string
  bgClass: string
  borderClass: string
  dotClass: string
}

export const EVENT_TYPE_OPTIONS: EventTypeOption[] = [
  {
    value: 'family',
    label: 'Family',
    bgClass: 'data-checked:bg-amber-400 dark:data-checked:bg-amber-400',
    borderClass: 'data-checked:border-amber-400',
    dotClass: 'bg-amber-400'
  },
  {
    value: 'business',
    label: 'Business',
    bgClass: 'data-checked:bg-violet-400 dark:data-checked:bg-violet-400',
    borderClass: 'data-checked:border-violet-400',
    dotClass: 'bg-violet-400'
  },
  {
    value: 'personal',
    label: 'Personal',
    bgClass: 'data-checked:bg-rose-400 dark:data-checked:bg-rose-400',
    borderClass: 'data-checked:border-rose-400',
    dotClass: 'bg-rose-400'
  },
  {
    value: 'holiday',
    label: 'Holiday',
    bgClass: 'data-checked:bg-emerald-400 dark:data-checked:bg-emerald-400',
    borderClass: 'data-checked:border-emerald-400',
    dotClass: 'bg-emerald-400'
  },
  {
    value: 'etc',
    label: 'Etc',
    bgClass: 'data-checked:bg-sky-400 dark:data-checked:bg-sky-400',
    borderClass: 'data-checked:border-sky-400',
    dotClass: 'bg-sky-400'
  }
]

export const ALL_EVENT_TYPES: EventType[] = EVENT_TYPE_OPTIONS.map(option => option.value)

const FILTER_COLOR_PALETTE: Pick<EventTypeOption, 'bgClass' | 'borderClass' | 'dotClass'>[] = [
  {
    bgClass: 'data-checked:bg-amber-400 dark:data-checked:bg-amber-400',
    borderClass: 'data-checked:border-amber-400',
    dotClass: 'bg-amber-400'
  },
  {
    bgClass: 'data-checked:bg-violet-400 dark:data-checked:bg-violet-400',
    borderClass: 'data-checked:border-violet-400',
    dotClass: 'bg-violet-400'
  },
  {
    bgClass: 'data-checked:bg-rose-400 dark:data-checked:bg-rose-400',
    borderClass: 'data-checked:border-rose-400',
    dotClass: 'bg-rose-400'
  },
  {
    bgClass: 'data-checked:bg-emerald-400 dark:data-checked:bg-emerald-400',
    borderClass: 'data-checked:border-emerald-400',
    dotClass: 'bg-emerald-400'
  },
  {
    bgClass: 'data-checked:bg-sky-400 dark:data-checked:bg-sky-400',
    borderClass: 'data-checked:border-sky-400',
    dotClass: 'bg-sky-400'
  },
  {
    bgClass: 'data-checked:bg-cyan-400 dark:data-checked:bg-cyan-400',
    borderClass: 'data-checked:border-cyan-400',
    dotClass: 'bg-cyan-400'
  },
  {
    bgClass: 'data-checked:bg-fuchsia-400 dark:data-checked:bg-fuchsia-400',
    borderClass: 'data-checked:border-fuchsia-400',
    dotClass: 'bg-fuchsia-400'
  },
  {
    bgClass: 'data-checked:bg-lime-400 dark:data-checked:bg-lime-400',
    borderClass: 'data-checked:border-lime-400',
    dotClass: 'bg-lime-400'
  }
]

function slugifyFilterLabel(label: string): string {
  return (
    label
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'filter'
  )
}

export const EVENT_TYPE_DOT_CLASSES = Object.fromEntries(
  EVENT_TYPE_OPTIONS.map(option => [option.value, option.dotClass])
) as Record<EventType, string>

export function normalizeEventType(type?: EventType): EventType {
  return type ?? 'etc'
}

export interface CalendarTask {
  id: string
  date: Date
  title: string
  time?: string
  location?: string
  dotClass: string
  avatar?: string
  badge?: string
}

export function getEventColorClasses(type?: EventType): string {
  switch (normalizeEventType(type)) {
    case 'family':
      return 'bg-amber-200/50 text-amber-950/80 dark:bg-amber-400/25 dark:text-amber-200 shadow-amber-700/8'
    case 'business':
      return 'bg-violet-200/50 text-violet-950/80 dark:bg-violet-400/25 dark:text-violet-200 shadow-violet-700/8'
    case 'personal':
      return 'bg-rose-200/50 text-rose-950/80 dark:bg-rose-400/25 dark:text-rose-200 shadow-rose-700/8'
    case 'holiday':
      return 'bg-emerald-200/50 text-emerald-950/80 dark:bg-emerald-400/25 dark:text-emerald-200 shadow-emerald-700/8'
    case 'etc':
    default:
      return 'bg-sky-200/50 text-sky-950/80 dark:bg-sky-400/25 dark:text-sky-200 shadow-sky-700/8'
  }
}

export function getBorderRadiusClasses(isFirstDay: boolean, isLastDay: boolean): string {
  if (isFirstDay && isLastDay) return 'rounded-sm'
  if (isFirstDay) return 'rounded-l-sm rounded-tr-none rounded-br-none'
  if (isLastDay) return 'rounded-r-sm rounded-tl-none rounded-bl-none'

  return 'rounded-none'
}

export function getMonthViewBleedClasses(spansRight: boolean): string {
  if (!spansRight) return ''

  return cn(
    'overflow-visible',
    'after:absolute after:top-0 after:bottom-0 after:left-full after:z-0 after:w-[calc(0.125rem+1px+0.125rem)] after:rounded-none after:bg-inherit after:content-[""] sm:after:w-[calc(0.25rem+1px+0.25rem)]'
  )
}

export function getMonthViewEventPaddingClasses(spansLeft: boolean, spansRight: boolean): string {
  if (!spansLeft && !spansRight) return 'px-1 sm:px-2'

  return cn(!spansLeft && 'pl-1 sm:pl-2', !spansRight && 'pr-1 sm:pr-2', spansLeft && 'pl-0', spansRight && 'pr-0')
}

export function isMultiDayEvent(event: CalendarEvent): boolean {
  return event.allDay || event.start.getDate() !== event.end.getDate()
}

export function getEventsForDay(events: CalendarEvent[], day: Date): CalendarEvent[] {
  return events.filter(event => isSameDay(day, event.start)).sort((a, b) => a.start.getTime() - b.start.getTime())
}

export function sortEvents(events: CalendarEvent[]): CalendarEvent[] {
  return [...events].sort((a, b) => {
    const aIsMultiDay = isMultiDayEvent(a)
    const bIsMultiDay = isMultiDayEvent(b)

    if (aIsMultiDay && !bIsMultiDay) return -1
    if (!aIsMultiDay && bIsMultiDay) return 1

    return a.start.getTime() - b.start.getTime()
  })
}

export function getSpanningEventsForDay(events: CalendarEvent[], day: Date): CalendarEvent[] {
  return events.filter(event => {
    if (!isMultiDayEvent(event)) return false

    return !isSameDay(day, event.start) && (isSameDay(day, event.end) || (day > event.start && day < event.end))
  })
}

export function getAllEventsForDay(events: CalendarEvent[], day: Date): CalendarEvent[] {
  return events.filter(
    event => isSameDay(day, event.start) || isSameDay(day, event.end) || (day > event.start && day < event.end)
  )
}

export function getAgendaEventsForDay(events: CalendarEvent[], day: Date): CalendarEvent[] {
  return events
    .filter(event => isSameDay(day, event.start) || isSameDay(day, event.end) || (day > event.start && day < event.end))
    .sort((a, b) => a.start.getTime() - b.start.getTime())
}

function snapToFifteenMinutes(date: Date): Date {
  const snapped = new Date(date)
  const minutes = snapped.getMinutes()
  const remainder = minutes % 15

  if (remainder !== 0) {
    snapped.setMinutes(remainder < 7.5 ? minutes - remainder : minutes + (15 - remainder))
    snapped.setSeconds(0)
    snapped.setMilliseconds(0)
  }

  return snapped
}

function hasSameTypeSelection(current: EventType[], next: EventType[]) {
  if (current.length !== next.length) return false

  return current.every(type => next.includes(type))
}

function getActiveTypes(showAllTypes: boolean, selectedTypes: EventType[], allTypes: EventType[]) {
  return showAllTypes ? allTypes : selectedTypes
}

export interface EventCalendar03Props {
  events: CalendarEvent[]
  users: CalendarUser[]
  initialView?: CalendarView
  className?: string
}

const EventCalendar03 = ({ events: initialEvents, users, initialView = 'year', className }: EventCalendar03Props) => {
  const [events, setEvents] = useState<CalendarEvent[]>(initialEvents)
  const [currentDate, setCurrentDate] = useState(() => new Date())
  const [view, setView] = useState<CalendarView>(initialView)
  const [isEventDialogOpen, setIsEventDialogOpen] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null)
  const [secondarySelectedDate, setSecondarySelectedDate] = useState<Date | undefined>(new Date())
  const [secondaryMonth, setSecondaryMonth] = useState(new Date())
  const [eventTypeOptions, setEventTypeOptions] = useState<EventTypeOption[]>(EVENT_TYPE_OPTIONS)
  const [showAllTypes, setShowAllTypesState] = useState(true)
  const [selectedTypes, setSelectedTypes] = useState<EventType[]>(ALL_EVENT_TYPES)
  const [selectedUserId, setSelectedUserId] = useState('')

  const allTypeValues = useMemo(() => eventTypeOptions.map(option => option.value), [eventTypeOptions])

  const addEventTypeOption = (label: string) => {
    const trimmed = label.trim()

    if (!trimmed) return

    const baseValue = slugifyFilterLabel(trimmed)
    let value = baseValue
    let suffix = 1

    while (eventTypeOptions.some(option => option.value === value)) {
      value = `${baseValue}-${suffix++}`
    }

    const palette = FILTER_COLOR_PALETTE[eventTypeOptions.length % FILTER_COLOR_PALETTE.length]

    setEventTypeOptions(current => [...current, { value, label: trimmed, ...palette }])
  }

  const removeEventTypeOption = (value: string) => {
    setEventTypeOptions(current => current.filter(option => option.value !== value))
    setSelectedTypes(current => current.filter(type => type !== value))
    setEvents(current => current.filter(event => normalizeEventType(event.event) !== value))
  }

  const goToToday = () => setCurrentDate(new Date())

  const goToPrevious = () => {
    setCurrentDate(current => {
      if (view === 'month') return subMonths(current, 1)
      if (view === 'week') return subWeeks(current, 1)
      if (view === 'day') return addDays(current, -1)
      if (view === 'agenda') return addDays(current, -AgendaDaysToShow)

      return new Date(current.getFullYear() - 1, current.getMonth(), 1)
    })
  }

  const goToNext = () => {
    setCurrentDate(current => {
      if (view === 'month') return addMonths(current, 1)
      if (view === 'week') return addWeeks(current, 1)
      if (view === 'day') return addDays(current, 1)
      if (view === 'agenda') return addDays(current, AgendaDaysToShow)

      return new Date(current.getFullYear() + 1, current.getMonth(), 1)
    })
  }

  const setShowAllTypes = (checked: boolean) => {
    if (checked) {
      if (showAllTypes && hasSameTypeSelection(selectedTypes, allTypeValues)) return

      setShowAllTypesState(true)
      setSelectedTypes([...allTypeValues])
    } else {
      if (!showAllTypes && selectedTypes.length === 0) return

      setShowAllTypesState(false)
      setSelectedTypes([])
    }
  }

  const toggleTypeFilter = (type: EventType, checked: boolean) => {
    const activeTypes = getActiveTypes(showAllTypes, selectedTypes, allTypeValues)
    const next = checked ? [...new Set([...activeTypes, type])] : activeTypes.filter(item => item !== type)

    if (next.length === allTypeValues.length) {
      if (showAllTypes && hasSameTypeSelection(selectedTypes, allTypeValues)) return

      setShowAllTypesState(true)
      setSelectedTypes([...allTypeValues])
    } else {
      if (!showAllTypes && hasSameTypeSelection(selectedTypes, next)) return

      setShowAllTypesState(false)
      setSelectedTypes(next)
    }
  }

  const filteredEvents = useMemo(() => {
    let result = events

    if (!showAllTypes) {
      result = result.filter(event => selectedTypes.includes(normalizeEventType(event.event)))
    }

    if (selectedUserId) {
      result = result.filter(event => event.assigneeId === selectedUserId)
    }

    return result
  }, [events, showAllTypes, selectedTypes, selectedUserId])

  const eventsByDay = useMemo(() => {
    const map = new Map<string, EventType[]>()

    for (const event of filteredEvents) {
      const eventType = normalizeEventType(event.event)
      let day = startOfDay(event.start)
      const lastDay = startOfDay(event.end)

      while (!isBefore(lastDay, day)) {
        const key = format(day, 'yyyy-MM-dd')

        map.set(key, [...(map.get(key) ?? []), eventType])
        day = addDays(day, 1)
      }
    }

    return map
  }, [filteredEvents])

  const eventTasks = useMemo<CalendarTask[]>(() => {
    return events.map(event => {
      const option = eventTypeOptions.find(opt => opt.value === normalizeEventType(event.event))

      return {
        id: `event-${event.id}`,
        date: event.start,
        title: event.title,
        time: event.allDay ? 'All day' : format(event.start, 'h:mm a'),
        location: event.location,
        dotClass: option?.dotClass ?? 'bg-sky-400',
        avatar: users.find(user => user.id === event.assigneeId)?.avatar
      }
    })
  }, [events, eventTypeOptions, users])

  useEffect(() => {
    setSecondaryMonth(startOfMonth(currentDate))
  }, [currentDate])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        isEventDialogOpen ||
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        (e.target instanceof HTMLElement && e.target.isContentEditable)
      ) {
        return
      }

      switch (e.key.toLowerCase()) {
        case 'm':
          setView('month')
          break
        case 'w':
          setView('week')
          break
        case 'd':
          setView('day')
          break
        case 'a':
          setView('agenda')
          break
        case 'y':
          setView('year')
          break
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isEventDialogOpen])

  const openNewEventDialog = () => {
    setSelectedEvent(null)
    setIsEventDialogOpen(true)
  }

  const openEventDialog = (event: CalendarEvent) => {
    setSelectedEvent(event)
    setIsEventDialogOpen(true)
  }

  const closeEventDialog = () => {
    setIsEventDialogOpen(false)
    setSelectedEvent(null)
  }

  const createEventFromSlot = (startTime: Date) => {
    const snapped = snapToFifteenMinutes(startTime)

    setSelectedEvent({ id: '', title: '', start: snapped, end: addHours(snapped, 1), allDay: false })
    setIsEventDialogOpen(true)
  }

  const handleEventSave = (event: CalendarEvent) => {
    if (event.id) {
      setEvents(current => current.map(item => (item.id === event.id ? event : item)))
      toast.success(`Event "${event.title}" updated`)
    } else {
      setEvents(current => [...current, { ...event, id: Math.random().toString(36).substring(2, 11) }])
      toast.success(`Event "${event.title}" added`)
    }

    closeEventDialog()
  }

  const handleEventDelete = (eventId: string) => {
    const deletedEvent = events.find(e => e.id === eventId)

    setEvents(current => current.filter(item => item.id !== eventId))
    closeEventDialog()

    if (deletedEvent) {
      toast.success(`Event "${deletedEvent.title}" deleted`)
    }
  }

  const handleEventUpdate = (updatedEvent: CalendarEvent) => {
    setEvents(current => current.map(item => (item.id === updatedEvent.id ? updatedEvent : item)))
    toast.success(`Event "${updatedEvent.title}" moved`)
  }

  const handleGoToToday = () => {
    goToToday()
    setSecondaryMonth(new Date())
  }

  const selectSecondaryDate = (date: Date | undefined) => {
    if (!date) return

    setSecondarySelectedDate(date)
    setCurrentDate(date)
  }

  const viewTitle = useMemo(() => {
    if (view === 'month') return format(currentDate, 'MMMM yyyy')

    if (view === 'week') {
      const start = startOfWeek(currentDate, { weekStartsOn: 0 })
      const end = endOfWeek(currentDate, { weekStartsOn: 0 })

      return isSameMonth(start, end)
        ? format(start, 'MMMM yyyy')
        : `${format(start, 'MMM')} - ${format(end, 'MMM yyyy')}`
    }

    if (view === 'day') return format(currentDate, 'EEE MMMM d, yyyy')

    if (view === 'agenda') {
      const end = addDays(currentDate, AgendaDaysToShow - 1)

      return isSameMonth(currentDate, end)
        ? format(currentDate, 'MMMM yyyy')
        : `${format(currentDate, 'MMM')} - ${format(end, 'MMM yyyy')}`
    }

    return format(currentDate, 'yyyy')
  }, [currentDate, view])

  return (
    <section className='p-3'>
      <div className='flex h-[calc(100dvh-2rem)] min-h-225 flex-col'>
        <div className={cn('bg-card relative flex h-full overflow-hidden rounded-xl border', className)}>
          <div className='grid h-full min-w-0 flex-1 grid-cols-12'>
            <CalendarDndProvider onEventUpdate={handleEventUpdate}>
              <div className='bg-muted col-span-3 h-full border-r max-lg:hidden 2xl:col-span-2'>
                <SidePanel
                  onNewEvent={openNewEventDialog}
                  secondarySelectedDate={secondarySelectedDate}
                  secondaryMonth={secondaryMonth}
                  onSelectSecondaryDate={selectSecondaryDate}
                  onSecondaryMonthChange={setSecondaryMonth}
                  eventsByDay={eventsByDay}
                  tasks={eventTasks}
                  eventTypeOptions={eventTypeOptions}
                  onAddEventTypeOption={addEventTypeOption}
                  onRemoveEventTypeOption={removeEventTypeOption}
                  showAllTypes={showAllTypes}
                  selectedTypes={selectedTypes}
                  onSetShowAllTypes={setShowAllTypes}
                  onToggleTypeFilter={toggleTypeFilter}
                />
              </div>

              <div
                className='col-span-9 flex h-full min-h-0 flex-col has-data-[slot=month-view]:flex-1 max-lg:col-span-full 2xl:col-span-10'
                style={
                  {
                    '--event-height': `${EventHeight}px`,
                    '--event-gap': `${EventGap}px`,
                    '--week-cells-height': `${WeekCellsHeight}px`
                  } as React.CSSProperties
                }
              >
                <div className='flex items-center justify-between gap-1 border-b p-2 sm:p-4'>
                  <div className='flex items-center gap-1 max-sm:justify-between sm:gap-4'>
                    <div className='flex items-center gap-1'>
                      <Sheet>
                        <SheetTrigger
                          render={
                            <Button
                              variant='outline'
                              size='icon'
                              aria-label='Open calendar menu'
                              className='lg:hidden'
                            />
                          }
                        >
                          <IconPlaceholder
                            lucide='MenuIcon'
                            tabler='IconMenu2'
                            hugeicons='Menu01Icon'
                            phosphor='ListIcon'
                            remixicon='RiMenuLine'
                          />
                        </SheetTrigger>
                        <SheetContent
                          side='left'
                          className='flex max-w-80! flex-col overflow-hidden border-r'
                          showCloseButton={false}
                        >
                          <SheetTitle className='sr-only'>Calendar menu</SheetTitle>
                          <div className='overflow-y-auto'>
                            <SidePanel
                              onNewEvent={openNewEventDialog}
                              secondarySelectedDate={secondarySelectedDate}
                              secondaryMonth={secondaryMonth}
                              onSelectSecondaryDate={selectSecondaryDate}
                              onSecondaryMonthChange={setSecondaryMonth}
                              eventsByDay={eventsByDay}
                              tasks={eventTasks}
                              eventTypeOptions={eventTypeOptions}
                              onAddEventTypeOption={addEventTypeOption}
                              onRemoveEventTypeOption={removeEventTypeOption}
                              showAllTypes={showAllTypes}
                              selectedTypes={selectedTypes}
                              onSetShowAllTypes={setShowAllTypes}
                              onToggleTypeFilter={toggleTypeFilter}
                            />
                          </div>
                        </SheetContent>
                      </Sheet>
                      <Button variant='outline' className='max-sm:hidden md:max-lg:h-8' onClick={handleGoToToday}>
                        <IconPlaceholder
                          lucide='CalendarClockIcon'
                          tabler='IconCalendarClock'
                          hugeicons='Calendar01Icon'
                          phosphor='CalendarCheckIcon'
                          remixicon='RiCalendarScheduleLine'
                        />
                        <span>Today</span>
                      </Button>
                      <Button
                        variant='outline'
                        size='icon'
                        className='sm:hidden'
                        onClick={handleGoToToday}
                        aria-label='Today'
                      >
                        <IconPlaceholder
                          lucide='CalendarClockIcon'
                          tabler='IconCalendarClock'
                          hugeicons='Calendar01Icon'
                          phosphor='CalendarCheckIcon'
                          remixicon='RiCalendarScheduleLine'
                        />
                      </Button>
                    </div>
                  </div>
                  <div className='flex items-center gap-1'>
                    <Button variant='ghost' size='icon-sm' onClick={goToPrevious} aria-label='Previous'>
                      <IconPlaceholder
                        lucide='ChevronLeftIcon'
                        tabler='IconChevronLeft'
                        hugeicons='ArrowLeft01Icon'
                        phosphor='CaretLeftIcon'
                        remixicon='RiArrowLeftSLine'
                      />
                    </Button>
                    <h2 className='text-sm font-semibold sm:text-lg md:text-xl'>{viewTitle}</h2>
                    <Button variant='ghost' size='icon-sm' onClick={goToNext} aria-label='Next'>
                      <IconPlaceholder
                        lucide='ChevronRightIcon'
                        tabler='IconChevronRight'
                        hugeicons='ArrowRight01Icon'
                        phosphor='CaretRightIcon'
                        remixicon='RiArrowRightSLine'
                      />
                    </Button>
                  </div>
                  <div className='flex items-center gap-2'>
                    <span className='flex max-sm:hidden'>
                      <UserFilter users={users} selectedUserId={selectedUserId} onSelectUser={setSelectedUserId} />
                    </span>
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={
                          <Button variant='outline' className='max-sm:h-8!'>
                            <span>
                              <span className='sm:hidden' aria-hidden='true'>
                                {view.charAt(0).toUpperCase()}
                              </span>
                              <span className='max-sm:sr-only'>{view.charAt(0).toUpperCase() + view.slice(1)}</span>
                            </span>
                            <IconPlaceholder
                              lucide='ChevronDownIcon'
                              tabler='IconChevronDown'
                              hugeicons='ArrowDown01Icon'
                              phosphor='CaretDownIcon'
                              remixicon='RiArrowDownSLine'
                              className='-me-1 opacity-60'
                            />
                          </Button>
                        }
                      />
                      <DropdownMenuContent align='end' className='min-w-32'>
                        <DropdownMenuItem onClick={() => setView('month')}>
                          Month <DropdownMenuShortcut>M</DropdownMenuShortcut>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setView('week')}>
                          Week <DropdownMenuShortcut>W</DropdownMenuShortcut>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setView('day')}>
                          Day <DropdownMenuShortcut>D</DropdownMenuShortcut>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setView('agenda')}>
                          Agenda <DropdownMenuShortcut>A</DropdownMenuShortcut>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setView('year')}>
                          Year <DropdownMenuShortcut>Y</DropdownMenuShortcut>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>

                <div className='flex min-h-0 flex-1 flex-col'>
                  {view === 'month' && (
                    <MonthView
                      currentDate={currentDate}
                      events={filteredEvents}
                      onEventSelect={openEventDialog}
                      onEventCreate={createEventFromSlot}
                    />
                  )}
                  {view === 'week' && (
                    <WeekView
                      currentDate={currentDate}
                      events={filteredEvents}
                      onEventSelect={openEventDialog}
                      onEventCreate={createEventFromSlot}
                    />
                  )}
                  {view === 'day' && (
                    <DayView
                      currentDate={currentDate}
                      events={filteredEvents}
                      onEventSelect={openEventDialog}
                      onEventCreate={createEventFromSlot}
                    />
                  )}
                  {view === 'agenda' && (
                    <AgendaView currentDate={currentDate} events={filteredEvents} onEventSelect={openEventDialog} />
                  )}
                  {view === 'year' && (
                    <YearView
                      currentDate={currentDate}
                      events={filteredEvents}
                      onEventSelect={openEventDialog}
                      onEventCreate={createEventFromSlot}
                    />
                  )}
                </div>
              </div>
            </CalendarDndProvider>
          </div>
        </div>
      </div>

      <EventDialog
        event={selectedEvent}
        isOpen={isEventDialogOpen}
        onClose={closeEventDialog}
        onSave={handleEventSave}
        onDelete={handleEventDelete}
        users={users}
        eventTypeOptions={eventTypeOptions}
      />
    </section>
  )
}

export default EventCalendar03
