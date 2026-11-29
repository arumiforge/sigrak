'use client'

// React Imports
import { useEffect, useMemo, useState } from 'react'

// Third-party Imports
import {
  addDays,
  addHours,
  addMinutes,
  addMonths,
  addWeeks,
  differenceInMinutes,
  endOfMonth,
  endOfWeek,
  format,
  isBefore,
  isSameDay,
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
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import CalendarDndProvider from '@/components/shadcn-studio/blocks/event-calendar-05/content/calendar-dnd-context'
import DayView from '@/components/shadcn-studio/blocks/event-calendar-05/content/day-view'
import EventDialog from '@/components/shadcn-studio/blocks/event-calendar-05/content/event-dialog'
import MonthView from '@/components/shadcn-studio/blocks/event-calendar-05/content/month-view'
import { SidePanel } from '@/components/shadcn-studio/blocks/event-calendar-05/content/side-panel'
import TypeFilterChips from '@/components/shadcn-studio/blocks/event-calendar-05/content/type-filter-chips'
import WeekView from '@/components/shadcn-studio/blocks/event-calendar-05/content/week-view'

// Util Imports
import { cn } from '@/lib/utils'

export const EventHeight = 24
export const EventGap = 4
export const WeekCellsHeight = 96
export const StartHour = 0
export const EndHour = 24
export const DefaultStartHour = 9
export const DefaultEndHour = 10
export const UpNextLimit = 7

export type EventType = 'family' | 'business' | 'personal' | 'holiday' | 'etc'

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

export type CalendarView = 'month' | 'week' | 'day'

export type EventTypeOption = {
  value: EventType
  label: string
  dotClass: string
  chipActiveClass: string
}

export const EVENT_TYPE_OPTIONS: EventTypeOption[] = [
  {
    value: 'family',
    label: 'Family',
    dotClass: 'bg-amber-400',
    chipActiveClass: 'border-amber-400/50 bg-amber-400/15 text-amber-700 dark:text-amber-300'
  },
  {
    value: 'business',
    label: 'Business',
    dotClass: 'bg-violet-400',
    chipActiveClass: 'border-violet-400/50 bg-violet-400/15 text-violet-700 dark:text-violet-300'
  },
  {
    value: 'personal',
    label: 'Personal',
    dotClass: 'bg-rose-400',
    chipActiveClass: 'border-rose-400/50 bg-rose-400/15 text-rose-700 dark:text-rose-300'
  },
  {
    value: 'holiday',
    label: 'Holiday',
    dotClass: 'bg-emerald-400',
    chipActiveClass: 'border-emerald-400/50 bg-emerald-400/15 text-emerald-700 dark:text-emerald-300'
  },
  {
    value: 'etc',
    label: 'Etc',
    dotClass: 'bg-sky-400',
    chipActiveClass: 'border-sky-400/50 bg-sky-400/15 text-sky-700 dark:text-sky-300'
  }
]

export const ALL_EVENT_TYPES: EventType[] = EVENT_TYPE_OPTIONS.map(option => option.value)

export const EVENT_TYPE_DOT_CLASSES = Object.fromEntries(
  EVENT_TYPE_OPTIONS.map(option => [option.value, option.dotClass])
) as Record<EventType, string>

export function normalizeEventType(type?: EventType): EventType {
  return type ?? 'etc'
}

export function getEventColorClasses(type?: EventType): string {
  switch (normalizeEventType(type)) {
    case 'family':
      return 'bg-amber-200/50! text-amber-950/80 dark:bg-amber-400/25! dark:text-amber-200 shadow-amber-700/8'
    case 'business':
      return 'bg-violet-200/50! text-violet-950/80 dark:bg-violet-400/25! dark:text-violet-200 shadow-violet-700/8'
    case 'personal':
      return 'bg-rose-200/50! text-rose-950/80 dark:bg-rose-400/25! dark:text-rose-200 shadow-rose-700/8'
    case 'holiday':
      return 'bg-emerald-200/50! text-emerald-950/80 dark:bg-emerald-400/25! dark:text-emerald-200 shadow-emerald-700/8'
    case 'etc':
    default:
      return 'bg-sky-200/50! text-sky-950/80 dark:bg-sky-400/25! dark:text-sky-200 shadow-sky-700/8'
  }
}

export function getEventAccentClasses(type?: EventType): string {
  switch (normalizeEventType(type)) {
    case 'family':
      return 'border-l-amber-400'
    case 'business':
      return 'border-l-violet-400'
    case 'personal':
      return 'border-l-rose-400'
    case 'holiday':
      return 'border-l-emerald-400'
    case 'etc':
    default:
      return 'border-l-sky-400'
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

const MIN_RESIZE_DURATION_MINUTES = 15

/**
 * Resizing only ever targets a single-day, timed event (month view and multi-day
 * spans don't render resize handles), so the result is clamped to that same
 * calendar day — dragging past midnight just stops at the day's edge instead of
 * bleeding into the next/previous day's slots.
 */
export function getResizedEventRange(
  event: CalendarEvent,
  edge: 'top' | 'bottom',
  deltaMinutes: number
): { start: Date; end: Date } {
  const dayStart = startOfDay(event.start)
  const dayMinuteBounds = { min: StartHour * 60, max: EndHour * 60 }
  const startMinutes = differenceInMinutes(event.start, dayStart)
  const endMinutes = differenceInMinutes(event.end, dayStart)

  if (edge === 'top') {
    const nextStartMinutes = Math.min(
      Math.max(startMinutes + deltaMinutes, dayMinuteBounds.min),
      endMinutes - MIN_RESIZE_DURATION_MINUTES
    )

    return { start: addMinutes(dayStart, nextStartMinutes), end: event.end }
  }

  const nextEndMinutes = Math.max(
    Math.min(endMinutes + deltaMinutes, dayMinuteBounds.max),
    startMinutes + MIN_RESIZE_DURATION_MINUTES
  )

  return { start: event.start, end: addMinutes(dayStart, nextEndMinutes) }
}

function hasSameTypeSelection(current: EventType[], next: EventType[]) {
  if (current.length !== next.length) return false

  return current.every(type => next.includes(type))
}

function getActiveTypes(showAllTypes: boolean, selectedTypes: EventType[]) {
  return showAllTypes ? ALL_EVENT_TYPES : selectedTypes
}

function getTimezoneLabel(): string {
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone
  const offsetMinutes = -new Date().getTimezoneOffset()
  const sign = offsetMinutes >= 0 ? '+' : '-'
  const absMinutes = Math.abs(offsetMinutes)
  const hours = Math.floor(absMinutes / 60)
  const minutes = absMinutes % 60
  const shortOffset = `GMT${sign}${hours}`
  const paddedOffset = `${sign}${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`

  return `${shortOffset} (${paddedOffset}) · ${timeZone}`
}

export interface EventCalendar05Props {
  events: CalendarEvent[]
  users: CalendarUser[]
  initialView?: CalendarView
  className?: string
}

const EventCalendar05 = ({ events: initialEvents, users, initialView = 'week', className }: EventCalendar05Props) => {
  const [events, setEvents] = useState<CalendarEvent[]>(initialEvents)
  const [currentDate, setCurrentDate] = useState(() => new Date())
  const [view, setView] = useState<CalendarView>(initialView)
  const [secondarySelectedDate, setSecondarySelectedDate] = useState<Date | undefined>(new Date())
  const [secondaryMonth, setSecondaryMonth] = useState(new Date())
  const [isEventDialogOpen, setIsEventDialogOpen] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null)
  const [showAllTypes, setShowAllTypesState] = useState(true)
  const [selectedTypes, setSelectedTypes] = useState<EventType[]>(ALL_EVENT_TYPES)
  const [isMobilePanelOpen, setIsMobilePanelOpen] = useState(false)

  const goToToday = () => {
    setCurrentDate(new Date())
    setSecondaryMonth(new Date())
  }

  const goToPrevious = () => {
    setCurrentDate(current => {
      if (view === 'month') return subMonths(current, 1)
      if (view === 'week') return subWeeks(current, 1)

      return addDays(current, -1)
    })
  }

  const goToNext = () => {
    setCurrentDate(current => {
      if (view === 'month') return addMonths(current, 1)
      if (view === 'week') return addWeeks(current, 1)

      return addDays(current, 1)
    })
  }

  const setShowAllTypes = (checked: boolean) => {
    if (checked) {
      if (showAllTypes && hasSameTypeSelection(selectedTypes, ALL_EVENT_TYPES)) return

      setShowAllTypesState(true)
      setSelectedTypes([...ALL_EVENT_TYPES])
    } else {
      if (!showAllTypes && selectedTypes.length === 0) return

      setShowAllTypesState(false)
      setSelectedTypes([])
    }
  }

  const toggleTypeFilter = (type: EventType, checked: boolean) => {
    const activeTypes = getActiveTypes(showAllTypes, selectedTypes)
    const next = checked ? [...new Set([...activeTypes, type])] : activeTypes.filter(item => item !== type)

    if (next.length === ALL_EVENT_TYPES.length) {
      if (showAllTypes && hasSameTypeSelection(selectedTypes, ALL_EVENT_TYPES)) return

      setShowAllTypesState(true)
      setSelectedTypes([...ALL_EVENT_TYPES])
    } else {
      if (!showAllTypes && hasSameTypeSelection(selectedTypes, next)) return

      setShowAllTypesState(false)
      setSelectedTypes(next)
    }
  }

  const filteredEvents = useMemo(() => {
    if (showAllTypes) return events

    return events.filter(event => selectedTypes.includes(normalizeEventType(event.event)))
  }, [events, showAllTypes, selectedTypes])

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

  const upcomingEvents = useMemo(() => {
    const monthStart = startOfMonth(currentDate)
    const monthEnd = endOfMonth(currentDate)

    const inRange = filteredEvents.filter(event => !isBefore(event.end, monthStart) && !isBefore(monthEnd, event.start))

    return sortEvents(inRange).slice(0, UpNextLimit)
  }, [filteredEvents, currentDate])

  const timezoneLabel = useMemo(() => getTimezoneLabel(), [])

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
    setIsMobilePanelOpen(false)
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

  const handleEventResize = (event: CalendarEvent, edge: 'top' | 'bottom', deltaMinutes: number) => {
    if (deltaMinutes === 0) return

    const { start, end } = getResizedEventRange(event, edge, deltaMinutes)

    if (start.getTime() === event.start.getTime() && end.getTime() === event.end.getTime()) return

    setEvents(current => current.map(item => (item.id === event.id ? { ...item, start, end } : item)))
    toast.success(`Event "${event.title}" resized`)
  }

  const handleShareAvailability = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      toast.success('Availability link copied to clipboard')
    } catch {
      toast.error('Could not copy the link')
    }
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

      return format(start, 'MMM d') === format(end, 'MMM d')
        ? format(start, 'MMMM yyyy')
        : `${format(start, 'MMM d')} - ${format(end, 'MMM d, yyyy')}`
    }

    return format(currentDate, 'EEEE, MMMM d, yyyy')
  }, [currentDate, view])

  const sidePanel = (
    <SidePanel
      onNewEvent={openNewEventDialog}
      onShareAvailability={handleShareAvailability}
      secondarySelectedDate={secondarySelectedDate}
      secondaryMonth={secondaryMonth}
      onSelectSecondaryDate={selectSecondaryDate}
      onSecondaryMonthChange={setSecondaryMonth}
      eventsByDay={eventsByDay}
      upcomingEvents={upcomingEvents}
      upcomingMonthLabel={format(currentDate, 'MMMM yyyy')}
      users={users}
      onSelectEvent={openEventDialog}
      timezoneLabel={timezoneLabel}
    />
  )

  return (
    <section className='p-3'>
      <div className='flex h-[calc(100dvh-2rem)] min-h-225 flex-col'>
        <div className={cn('bg-card relative flex h-full flex-col overflow-hidden rounded-xl border', className)}>
          <div className='flex flex-wrap items-center justify-between gap-2 border-b p-3 sm:p-4'>
            <div className='flex items-center gap-1 sm:gap-2'>
              <Button
                variant='outline'
                size='icon'
                className='lg:hidden'
                onClick={() => setIsMobilePanelOpen(true)}
                aria-label='Open calendar menu'
              >
                <IconPlaceholder
                  lucide='PanelRightIcon'
                  tabler='IconLayoutSidebarRight'
                  hugeicons='SidebarRightIcon'
                  phosphor='SidebarSimpleIcon'
                  remixicon='RiLayoutRightLine'
                />
              </Button>
              <Button variant='outline' onClick={goToToday}>
                <IconPlaceholder
                  lucide='CalendarClockIcon'
                  tabler='IconCalendarClock'
                  hugeicons='Calendar01Icon'
                  phosphor='CalendarCheckIcon'
                  remixicon='RiCalendarScheduleLine'
                />
                <span className='max-sm:sr-only'>Today</span>
              </Button>
              <div className='flex items-center gap-0.5'>
                <Button variant='ghost' size='icon-sm' onClick={goToPrevious} aria-label='Previous'>
                  <IconPlaceholder
                    lucide='ChevronLeftIcon'
                    tabler='IconChevronLeft'
                    hugeicons='ArrowLeft01Icon'
                    phosphor='CaretLeftIcon'
                    remixicon='RiArrowLeftSLine'
                  />
                </Button>
                <h2 className='min-w-max px-0.5 text-sm font-semibold sm:text-lg md:text-xl'>{viewTitle}</h2>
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
            </div>

            <div className='flex items-center gap-2'>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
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
                </DropdownMenuTrigger>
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
                </DropdownMenuContent>
              </DropdownMenu>
              <Button className='max-sm:h-8!' onClick={openNewEventDialog}>
                <IconPlaceholder
                  lucide='PlusIcon'
                  tabler='IconPlus'
                  hugeicons='PlusSignIcon'
                  phosphor='PlusIcon'
                  remixicon='RiAddLine'
                  className='size-4'
                />
                <span className='max-sm:sr-only'>New event</span>
              </Button>
            </div>
          </div>

          <div className='border-b px-3 py-2 sm:px-4'>
            <TypeFilterChips
              showAllTypes={showAllTypes}
              selectedTypes={selectedTypes}
              onSetShowAllTypes={setShowAllTypes}
              onToggleTypeFilter={toggleTypeFilter}
            />
          </div>

          <div className='flex min-h-0 flex-1'>
            <CalendarDndProvider onEventUpdate={handleEventUpdate}>
              <div
                className='flex min-h-0 flex-1 flex-col has-data-[slot=month-view]:flex-1'
                style={
                  {
                    '--event-height': `${EventHeight}px`,
                    '--event-gap': `${EventGap}px`,
                    '--week-cells-height': `${WeekCellsHeight}px`
                  } as React.CSSProperties
                }
              >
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
                    onEventResize={handleEventResize}
                  />
                )}
                {view === 'day' && (
                  <DayView
                    currentDate={currentDate}
                    events={filteredEvents}
                    onEventSelect={openEventDialog}
                    onEventCreate={createEventFromSlot}
                    onEventResize={handleEventResize}
                  />
                )}
              </div>
            </CalendarDndProvider>

            <div className='bg-muted hidden w-72 shrink-0 flex-col border-l lg:flex xl:w-80'>{sidePanel}</div>
          </div>
        </div>
      </div>

      <Sheet open={isMobilePanelOpen} onOpenChange={setIsMobilePanelOpen}>
        <SheetContent side='right' className='flex max-w-80! flex-col overflow-hidden p-0' showCloseButton={false}>
          <SheetTitle className='sr-only'>Calendar menu</SheetTitle>
          {sidePanel}
        </SheetContent>
      </Sheet>

      <EventDialog
        event={selectedEvent}
        isOpen={isEventDialogOpen}
        onClose={closeEventDialog}
        onSave={handleEventSave}
        onDelete={handleEventDelete}
        users={users}
      />
    </section>
  )
}

export default EventCalendar05
