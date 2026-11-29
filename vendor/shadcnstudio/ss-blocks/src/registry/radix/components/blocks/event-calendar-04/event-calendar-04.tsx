'use client'

// React Imports
import { useId, useMemo, useRef, useState } from 'react'

// Third-party Imports
import {
  DndContext,
  DragOverlay,
  MouseSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent
} from '@dnd-kit/core'
import { addDays, differenceInCalendarDays, format, subDays } from 'date-fns'
import { toast } from 'sonner'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ButtonGroup } from '@/components/ui/button-group'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import AppointmentCard from '@/components/shadcn-studio/blocks/event-calendar-04/content/appointment-card'
import AppointmentDetailSheet from '@/components/shadcn-studio/blocks/event-calendar-04/content/appointment-detail-sheet'
import AppointmentFormSheet from '@/components/shadcn-studio/blocks/event-calendar-04/content/appointment-form-sheet'
import BlockedSlotCard from '@/components/shadcn-studio/blocks/event-calendar-04/content/blocked-slot-card'
import DroppableColumn from '@/components/shadcn-studio/blocks/event-calendar-04/content/droppable-column'
import LogHistory from '@/components/shadcn-studio/blocks/event-calendar-04/content/log-history'
import StaffColumnHeader from '@/components/shadcn-studio/blocks/event-calendar-04/content/staff-column-header'
import StaffFilterMenu from '@/components/shadcn-studio/blocks/event-calendar-04/content/staff-filter-menu'
import StatusFilterMenu from '@/components/shadcn-studio/blocks/event-calendar-04/content/status-filter-menu'
import WeekView from '@/components/shadcn-studio/blocks/event-calendar-04/content/week-view'

// Util Imports
import { cn } from '@/lib/utils'

export const StartHour = 8
export const EndHour = 19
export const HourHeight = 72
export const ResizeSnapMinutes = 15
export const MinDurationMinutes = 15

export const HOURS = Array.from({ length: EndHour - StartHour }, (_, index) => StartHour + index)

export type CalendarView = 'day' | 'week'

export type AppointmentStatus = 'booked' | 'arrived' | 'in-chair' | 'completed' | 'unpaid' | 'cancelled'

export interface StaffMember {
  id: string
  name: string
  role: string
  avatar: string
}

export interface Appointment {
  id: string
  staffId: string
  customer: string
  avatar: string
  service: string
  status: AppointmentStatus
  startMinutes: number
  durationMinutes: number

  /** Day this appointment belongs to, relative to the day the calendar was first loaded. */
  dayOffset: number
  allDay?: boolean
  note?: string
}

export type AppointmentDraft = Omit<Appointment, 'dayOffset'>

export interface BlockedSlot {
  id: string
  staffId: string
  label: string
  startMinutes: number
  durationMinutes: number
}

export type LogAction = 'Booked' | 'Rescheduled' | 'Status' | 'Cancelled'

export interface LogEntry {
  id: string
  customer: string
  action: LogAction
  staffName: string
  service: string
  detail: string
  timestamp: Date
}

export const STATUS_LABELS: Record<AppointmentStatus, string> = {
  booked: 'Booked',
  arrived: 'Arrived',
  'in-chair': 'In Chair',
  completed: 'Completed',
  unpaid: 'Unpaid',
  cancelled: 'Cancelled'
}

export const ALL_STATUSES = Object.keys(STATUS_LABELS) as AppointmentStatus[]

export const STATUS_DOT_CLASSES: Record<AppointmentStatus, string> = {
  booked: 'bg-primary',
  arrived: 'bg-sky-600 dark:bg-sky-400',
  'in-chair': 'bg-violet-600 dark:bg-violet-400',
  completed: 'bg-green-600 dark:bg-green-400',
  unpaid: 'bg-amber-600 dark:bg-amber-400',
  cancelled: 'bg-destructive'
}

export function getStatusClasses(status: AppointmentStatus): string {
  switch (status) {
    case 'completed':
      return 'bg-card bg-linear-to-r from-emerald-200/50 to-emerald-200/50 text-emerald-950/80 dark:from-emerald-400/25 dark:to-emerald-400/25 dark:text-emerald-200'
    case 'arrived':
      return 'bg-card bg-linear-to-r from-sky-200/50 to-sky-200/50 text-sky-950/80 dark:from-sky-400/25 dark:to-sky-400/25 dark:text-sky-200'
    case 'in-chair':
      return 'bg-card bg-linear-to-r from-violet-200/50 to-violet-200/50 text-violet-950/80 dark:from-violet-400/25 dark:to-violet-400/25 dark:text-violet-200'
    case 'unpaid':
      return 'bg-card bg-linear-to-r from-amber-200/50 to-amber-200/50 text-amber-950/80 dark:from-amber-400/25 dark:to-amber-400/25 dark:text-amber-200'
    case 'cancelled':
      return 'bg-card bg-linear-to-r from-rose-200/50 to-rose-200/50 text-rose-950/80 dark:from-rose-400/25 dark:to-rose-400/25 dark:text-rose-200 line-through decoration-rose-500/40'
    case 'booked':
    default:
      return 'bg-card bg-linear-to-r from-slate-200/50 to-slate-200/50 text-slate-950/80 dark:from-slate-400/25 dark:to-slate-400/25 dark:text-slate-200'
  }
}

export function getStatusBadgeClasses(status: AppointmentStatus): string {
  switch (status) {
    case 'completed':
      return 'bg-emerald-300/50 text-emerald-900 dark:bg-emerald-400/25 dark:text-emerald-200'
    case 'arrived':
      return 'bg-sky-300/50 text-sky-900 dark:bg-sky-400/25 dark:text-sky-200'
    case 'in-chair':
      return 'bg-violet-300/50 text-violet-900 dark:bg-violet-400/25 dark:text-violet-200'
    case 'unpaid':
      return 'bg-amber-300/50 text-amber-900 dark:bg-amber-400/25 dark:text-amber-200'
    case 'cancelled':
      return 'bg-rose-300/50 text-rose-900 dark:bg-rose-400/25 dark:text-rose-200'
    case 'booked':
    default:
      return 'bg-slate-300/50 text-slate-900 dark:bg-slate-400/25 dark:text-slate-200'
  }
}

export function getSlotStyle(startMinutes: number, durationMinutes: number) {
  const safeStart = Number.isFinite(startMinutes) ? startMinutes : StartHour * 60
  const safeDuration = Number.isFinite(durationMinutes) && durationMinutes > 0 ? durationMinutes : 30
  const top = ((safeStart - StartHour * 60) / 60) * HourHeight + 1
  const height = Math.max((safeDuration / 60) * HourHeight - 2, 34)

  return { top: `${top}px`, height: `${height}px` }
}

export function getResizedRange(
  appointment: Appointment,
  edge: 'top' | 'bottom',
  deltaMinutes: number
): { startMinutes: number; durationMinutes: number } {
  const end = appointment.startMinutes + appointment.durationMinutes

  if (edge === 'top') {
    const nextStart = Math.min(
      Math.max(appointment.startMinutes + deltaMinutes, StartHour * 60),
      end - MinDurationMinutes
    )

    return { startMinutes: nextStart, durationMinutes: end - nextStart }
  }

  const nextEnd = Math.max(Math.min(end + deltaMinutes, EndHour * 60), appointment.startMinutes + MinDurationMinutes)

  return { startMinutes: appointment.startMinutes, durationMinutes: nextEnd - appointment.startMinutes }
}

export function formatMinutesLabel(minutes: number): string {
  const safeMinutes = Number.isFinite(minutes) ? minutes : StartHour * 60
  const date = new Date(2000, 0, 1, Math.floor(safeMinutes / 60), safeMinutes % 60)

  return format(date, 'h:mm a')
}

function overlaps(aStart: number, aDuration: number, bStart: number, bDuration: number): boolean {
  return aStart < bStart + bDuration && aStart + aDuration > bStart
}

export interface AppointmentLayout {
  left: number
  width: number
}

/**
 * Splits same-column appointments that overlap in time into equal-width side-by-side
 * slots (like a scheduling app's day view) instead of letting them render on top of
 * each other. Appointments are grouped into clusters by transitively-overlapping time
 * ranges; every appointment in a cluster shares that cluster's column count so the
 * split stays even even when only some pairs within it actually overlap.
 */
export function getAppointmentLayout(appointments: Appointment[]): Map<string, AppointmentLayout> {
  const layout = new Map<string, AppointmentLayout>()

  const sorted = [...appointments].sort(
    (a, b) => a.startMinutes - b.startMinutes || b.durationMinutes - a.durationMinutes
  )

  let cluster: Appointment[] = []
  let clusterColumns: Appointment[][] = []
  let clusterEnd = -Infinity

  const flushCluster = () => {
    if (cluster.length === 0) return

    const totalColumns = clusterColumns.length

    cluster.forEach(item => {
      const columnIndex = clusterColumns.findIndex(column => column.includes(item))

      layout.set(item.id, { left: columnIndex / totalColumns, width: 1 / totalColumns })
    })

    cluster = []
    clusterColumns = []
    clusterEnd = -Infinity
  }

  sorted.forEach(item => {
    const start = item.startMinutes
    const end = item.startMinutes + item.durationMinutes

    if (cluster.length > 0 && start >= clusterEnd) flushCluster()

    const columnIndex = clusterColumns.findIndex(column => {
      const last = column[column.length - 1]

      return !overlaps(last.startMinutes, last.durationMinutes, start, end - start)
    })

    if (columnIndex === -1) clusterColumns.push([item])
    else clusterColumns[columnIndex].push(item)

    cluster.push(item)
    clusterEnd = Math.max(clusterEnd, end)
  })

  flushCluster()

  return layout
}

function hasConflict(
  dayAppointments: Appointment[],
  blockedSlots: BlockedSlot[],
  staffId: string,
  startMinutes: number,
  durationMinutes: number,
  excludeId: string
): boolean {
  const blockedHit = blockedSlots.some(
    slot => slot.staffId === staffId && overlaps(startMinutes, durationMinutes, slot.startMinutes, slot.durationMinutes)
  )

  const appointmentHit = dayAppointments.some(
    item =>
      !item.allDay &&
      item.id !== excludeId &&
      item.staffId === staffId &&
      overlaps(startMinutes, durationMinutes, item.startMinutes, item.durationMinutes)
  )

  return blockedHit || appointmentHit
}

export interface EventCalendar04Props {
  staff: StaffMember[]
  appointments: Appointment[]
  blockedSlots: BlockedSlot[]
  logEntries: LogEntry[]
  className?: string
}

const EventCalendar04 = ({
  staff,
  appointments: initialAppointments,
  blockedSlots,
  logEntries: initialLogEntries,
  className
}: EventCalendar04Props) => {
  const anchorDateRef = useRef(new Date())
  const [currentDate, setCurrentDate] = useState(() => new Date())
  const [view, setView] = useState<CalendarView>('day')
  const [appointments, setAppointments] = useState<Appointment[]>(initialAppointments)
  const [logEntries, setLogEntries] = useState<LogEntry[]>(initialLogEntries)
  const [selectedStaffIds, setSelectedStaffIds] = useState<Set<string>>(() => new Set(staff.map(member => member.id)))
  const [selectedStatuses, setSelectedStatuses] = useState<Set<AppointmentStatus>>(() => new Set(ALL_STATUSES))
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [formAppointment, setFormAppointment] = useState<Appointment | null>(null)
  const [formPrefill, setFormPrefill] = useState<{ staffId?: string; allDay?: boolean }>({})
  const [activeAppointment, setActiveAppointment] = useState<Appointment | null>(null)

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 6 } }),
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  )

  const dndContextId = useId()

  const dayOffset = differenceInCalendarDays(currentDate, anchorDateRef.current)

  const visibleStaff = useMemo(() => staff.filter(member => selectedStaffIds.has(member.id)), [staff, selectedStaffIds])

  const dayAppointments = useMemo(
    () => appointments.filter(item => item.dayOffset === dayOffset),
    [appointments, dayOffset]
  )

  const visibleAppointments = useMemo(
    () => dayAppointments.filter(item => selectedStatuses.has(item.status) && selectedStaffIds.has(item.staffId)),
    [dayAppointments, selectedStatuses, selectedStaffIds]
  )

  const weekAppointments = useMemo(
    () => appointments.filter(item => selectedStatuses.has(item.status) && selectedStaffIds.has(item.staffId)),
    [appointments, selectedStatuses, selectedStaffIds]
  )

  const goToToday = () => setCurrentDate(new Date())
  const goToPrevious = () => setCurrentDate(current => subDays(current, view === 'week' ? 7 : 1))
  const goToNext = () => setCurrentDate(current => addDays(current, view === 'week' ? 7 : 1))

  const appointmentsFor = (staffId: string) => visibleAppointments.filter(item => item.staffId === staffId)
  const hourlyAppointmentsFor = (staffId: string) => appointmentsFor(staffId).filter(item => !item.allDay)
  const allDayAppointmentsFor = (staffId: string) => appointmentsFor(staffId).filter(item => item.allDay)
  const blockedSlotsFor = (staffId: string) => blockedSlots.filter(item => item.staffId === staffId)

  const toggleStaff = (id: string) => {
    setSelectedStaffIds(current => {
      const next = new Set(current)

      if (next.has(id)) next.delete(id)
      else next.add(id)

      return next
    })
  }

  const selectAllStaff = () => setSelectedStaffIds(new Set(staff.map(member => member.id)))
  const clearStaff = () => setSelectedStaffIds(new Set())

  const toggleStatus = (status: AppointmentStatus) => {
    setSelectedStatuses(current => {
      const next = new Set(current)

      if (next.has(status)) next.delete(status)
      else next.add(status)

      return next
    })
  }

  const selectAllStatuses = () => setSelectedStatuses(new Set(ALL_STATUSES))
  const clearStatuses = () => setSelectedStatuses(new Set())

  const openDetail = (appointment: Appointment) => {
    setSelectedAppointment(appointment)
    setIsDetailOpen(true)
  }

  const closeDetail = () => {
    setIsDetailOpen(false)
    setSelectedAppointment(null)
  }

  const openCreateForm = (prefill?: { staffId?: string; allDay?: boolean }) => {
    setFormAppointment(null)
    setFormPrefill(prefill ?? {})
    setIsFormOpen(true)
  }

  const openEditForm = (appointment: Appointment) => {
    setIsDetailOpen(false)
    setFormAppointment(appointment)
    setIsFormOpen(true)
  }

  const closeForm = () => {
    setIsFormOpen(false)
    setFormAppointment(null)
    setFormPrefill({})
  }

  const addLogEntry = (entry: Omit<LogEntry, 'id' | 'timestamp'>) => {
    setLogEntries(current => [
      { ...entry, id: Math.random().toString(36).slice(2, 10), timestamp: new Date() },
      ...current
    ])
  }

  const upsertAppointment = (appointment: Appointment) => {
    const staffMember = staff.find(item => item.id === appointment.staffId)
    const staffName = staffMember?.name ?? ''
    const previous = appointments.find(item => item.id === appointment.id)

    if (!previous) {
      setAppointments(current => [...current, { ...appointment, id: Math.random().toString(36).slice(2, 10) }])
      addLogEntry({
        customer: appointment.customer,
        action: 'Booked',
        staffName,
        service: appointment.service,
        detail: `Scheduled for ${formatMinutesLabel(appointment.startMinutes)}`
      })

      return
    }

    setAppointments(current => current.map(item => (item.id === appointment.id ? appointment : item)))

    if (
      previous.startMinutes !== appointment.startMinutes ||
      previous.staffId !== appointment.staffId ||
      previous.dayOffset !== appointment.dayOffset
    ) {
      addLogEntry({
        customer: appointment.customer,
        action: 'Rescheduled',
        staffName,
        service: appointment.service,
        detail: `Moved to ${formatMinutesLabel(appointment.startMinutes)}`
      })
    } else if (previous.durationMinutes !== appointment.durationMinutes) {
      addLogEntry({
        customer: appointment.customer,
        action: 'Rescheduled',
        staffName,
        service: appointment.service,
        detail: `Duration changed to ${appointment.durationMinutes} min`
      })
    } else if (previous.status !== appointment.status) {
      addLogEntry({
        customer: appointment.customer,
        action: appointment.status === 'cancelled' ? 'Cancelled' : 'Status',
        staffName,
        service: appointment.service,
        detail: `Marked ${STATUS_LABELS[appointment.status]}`
      })
    }
  }

  const handleFormSave = (draft: AppointmentDraft, date: Date) => {
    upsertAppointment({ ...draft, dayOffset: differenceInCalendarDays(date, anchorDateRef.current) })
    closeForm()
  }

  const handleDelete = (id: string) => {
    const removed = appointments.find(item => item.id === id)

    setAppointments(current => current.filter(item => item.id !== id))
    closeDetail()
    closeForm()

    if (removed) {
      addLogEntry({
        customer: removed.customer,
        action: 'Cancelled',
        staffName: staff.find(item => item.id === removed.staffId)?.name ?? '',
        service: removed.service,
        detail: 'Removed from calendar'
      })
    }
  }

  const handleDragStart = (event: DragStartEvent) => {
    const dragged = event.active.data.current?.appointment as Appointment | undefined

    if (dragged) setActiveAppointment(dragged)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const dragged = event.active.data.current?.appointment as Appointment | undefined

    setActiveAppointment(null)

    if (!dragged || !event.over) return

    const targetStaffId = String(event.over.id)
    const quarterSteps = Math.round(event.delta.y / (HourHeight / 4))
    const rawStart = dragged.startMinutes + quarterSteps * 15
    const maxStart = EndHour * 60 - dragged.durationMinutes
    const nextStart = Math.min(Math.max(rawStart, StartHour * 60), maxStart)

    if (nextStart === dragged.startMinutes && targetStaffId === dragged.staffId) return

    if (hasConflict(dayAppointments, blockedSlots, targetStaffId, nextStart, dragged.durationMinutes, dragged.id)) {
      toast.error(`Can't move ${dragged.customer} there — that slot isn't free`)

      return
    }

    upsertAppointment({ ...dragged, staffId: targetStaffId, startMinutes: nextStart })
  }

  const handleResize = (appointment: Appointment, edge: 'top' | 'bottom', deltaMinutes: number) => {
    const next = getResizedRange(appointment, edge, deltaMinutes)

    if (next.startMinutes === appointment.startMinutes && next.durationMinutes === appointment.durationMinutes) return

    if (
      hasConflict(
        dayAppointments,
        blockedSlots,
        appointment.staffId,
        next.startMinutes,
        next.durationMinutes,
        appointment.id
      )
    ) {
      toast.error(`Can't resize ${appointment.customer} — that slot isn't free`)

      return
    }

    upsertAppointment({ ...appointment, ...next })
  }

  const handleWeekReschedule = (dragged: Appointment, targetDayOffset: number, startMinutes: number) => {
    if (targetDayOffset === dragged.dayOffset && startMinutes === dragged.startMinutes) return

    const targetDayAppointments = appointments.filter(item => item.dayOffset === targetDayOffset)

    if (
      hasConflict(
        targetDayAppointments,
        blockedSlots,
        dragged.staffId,
        startMinutes,
        dragged.durationMinutes,
        dragged.id
      )
    ) {
      toast.error(`Can't move ${dragged.customer} there — that slot isn't free`)

      return
    }

    upsertAppointment({ ...dragged, dayOffset: targetDayOffset, startMinutes })
  }

  const dateLabel =
    view === 'week' ? `Week of ${format(currentDate, 'MMM d, yyyy')}` : format(currentDate, 'EEEE, MMMM d, yyyy')

  return (
    <section className='p-3'>
      <div className='flex h-[calc(100dvh-2rem)] min-h-225 flex-col'>
        <Tabs
          defaultValue='calendar'
          className={cn('bg-card flex h-full flex-col overflow-hidden rounded-xl border', className)}
        >
          <div className='flex items-center justify-between gap-2 border-b p-2 sm:p-3'>
            <TabsList variant='line'>
              <TabsTrigger value='calendar'>Calendar</TabsTrigger>
              <TabsTrigger value='log'>Log History</TabsTrigger>
            </TabsList>
            <Badge variant='secondary' className='hidden sm:inline-flex'>
              {visibleAppointments.length} booked in view
            </Badge>
          </div>

          <TabsContent value='calendar' className='flex min-h-0 flex-1 flex-col'>
            <div className='flex flex-wrap items-center justify-between gap-2 border-b p-2 sm:p-3'>
              <div className='flex items-center gap-1'>
                <Button variant='outline' size='sm' onClick={goToToday}>
                  Today
                </Button>
                <Button variant='ghost' size='icon-sm' onClick={goToPrevious} aria-label='Previous'>
                  <IconPlaceholder
                    lucide='ChevronLeftIcon'
                    tabler='IconChevronLeft'
                    hugeicons='ArrowLeft01Icon'
                    phosphor='CaretLeftIcon'
                    remixicon='RiArrowLeftSLine'
                  />
                </Button>
                <h2 className='text-sm font-semibold sm:text-base'>{dateLabel}</h2>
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

              <div className='flex flex-wrap items-center gap-2'>
                <ButtonGroup>
                  <Button variant={view === 'day' ? 'default' : 'outline'} size='sm' onClick={() => setView('day')}>
                    Day
                  </Button>
                  <Button variant={view === 'week' ? 'default' : 'outline'} size='sm' onClick={() => setView('week')}>
                    Week
                  </Button>
                </ButtonGroup>

                <StaffFilterMenu
                  staff={staff}
                  selectedIds={selectedStaffIds}
                  onToggle={toggleStaff}
                  onSelectAll={selectAllStaff}
                  onClear={clearStaff}
                />

                <StatusFilterMenu
                  selectedStatuses={selectedStatuses}
                  onToggle={toggleStatus}
                  onSelectAll={selectAllStatuses}
                  onClear={clearStatuses}
                />

                <Button size='sm' onClick={() => openCreateForm()}>
                  <IconPlaceholder
                    lucide='PlusIcon'
                    tabler='IconPlus'
                    hugeicons='PlusSignIcon'
                    phosphor='PlusIcon'
                    remixicon='RiAddLine'
                  />
                  <span>New Booking</span>
                </Button>
              </div>
            </div>

            {view === 'week' ? (
              <WeekView
                currentDate={currentDate}
                anchorDate={anchorDateRef.current}
                appointments={weekAppointments}
                onSelect={openDetail}
                onReschedule={handleWeekReschedule}
              />
            ) : (
              <div className='min-h-0 flex-1 overflow-auto'>
                <div className='flex min-w-fit flex-col'>
                  <div className='bg-card sticky top-0 z-20 flex flex-col'>
                    <div className='bg-muted/40 flex border-b'>
                      <div className='w-16 shrink-0 border-r' />
                      {visibleStaff.map(member => (
                        <StaffColumnHeader
                          key={member.id}
                          staff={member}
                          appointmentCount={appointmentsFor(member.id).length}
                          className='min-w-45 flex-1 border-r last:border-r-0'
                        />
                      ))}
                    </div>
                    <div className='flex border-b'>
                      <div className='text-muted-foreground flex w-16 shrink-0 items-start justify-end pe-2 pt-2 text-[10px]'>
                        All day
                      </div>
                      {visibleStaff.map(member => (
                        <button
                          key={member.id}
                          type='button'
                          onClick={() => openCreateForm({ staffId: member.id, allDay: true })}
                          className='hover:bg-accent/40 flex min-h-10 min-w-45 flex-1 flex-col gap-1 border-r p-1 text-left last:border-r-0'
                        >
                          {allDayAppointmentsFor(member.id).map(appointment => (
                            <span
                              key={appointment.id}
                              role='button'
                              tabIndex={0}
                              onClick={e => {
                                e.stopPropagation()
                                openDetail(appointment)
                              }}
                              className={cn(
                                'truncate rounded-md px-2 py-1 text-[11px] font-medium',
                                getStatusClasses(appointment.status)
                              )}
                            >
                              {appointment.customer} · {appointment.service}
                            </span>
                          ))}
                        </button>
                      ))}
                    </div>
                  </div>

                  <DndContext
                    id={dndContextId}
                    sensors={sensors}
                    onDragStart={handleDragStart}
                    onDragEnd={handleDragEnd}
                  >
                    <div className='flex'>
                      <div className='relative w-16 shrink-0 border-r' style={{ height: HOURS.length * HourHeight }}>
                        {HOURS.map(
                          (hour, index) =>
                            index > 0 && (
                              <span
                                key={hour}
                                className='text-muted-foreground absolute right-2 -translate-y-1/2 text-[10px]'
                                style={{ top: index * HourHeight }}
                              >
                                {format(new Date(2000, 0, 1, hour), 'h a')}
                              </span>
                            )
                        )}
                      </div>

                      {visibleStaff.map(member => {
                        const columnAppointments = hourlyAppointmentsFor(member.id)
                        const appointmentLayout = getAppointmentLayout(columnAppointments)

                        return (
                          <DroppableColumn
                            key={member.id}
                            staffId={member.id}
                            className='relative min-w-45 flex-1 border-r last:border-r-0'
                            style={{ height: HOURS.length * HourHeight }}
                          >
                            {HOURS.map(hour => (
                              <div key={hour} className='border-border/70 border-b' style={{ height: HourHeight }} />
                            ))}

                            {blockedSlotsFor(member.id).map(slot => (
                              <BlockedSlotCard key={slot.id} slot={slot} />
                            ))}

                            {columnAppointments.map(appointment => (
                              <AppointmentCard
                                key={appointment.id}
                                appointment={appointment}
                                layout={appointmentLayout.get(appointment.id)}
                                onClick={() => openDetail(appointment)}
                                onResize={handleResize}
                              />
                            ))}
                          </DroppableColumn>
                        )
                      })}
                    </div>

                    <DragOverlay dropAnimation={null}>
                      {activeAppointment && (
                        <div
                          className={cn(
                            'w-45 rounded-lg px-2.5 py-1.5 text-left leading-tight shadow-lg',
                            getStatusClasses(activeAppointment.status)
                          )}
                        >
                          <div className='flex items-center justify-between gap-1'>
                            <span className='truncate text-xs font-semibold'>{activeAppointment.customer}</span>
                            <Badge
                              variant='outline'
                              className={cn(
                                'shrink-0 border-transparent px-1.5 py-0 text-[10px] leading-tight',
                                getStatusBadgeClasses(activeAppointment.status)
                              )}
                            >
                              {STATUS_LABELS[activeAppointment.status]}
                            </Badge>
                          </div>
                          <span className='truncate text-[11px] opacity-80'>
                            {formatMinutesLabel(activeAppointment.startMinutes)} · {activeAppointment.service}
                          </span>
                        </div>
                      )}
                    </DragOverlay>
                  </DndContext>
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value='log' className='min-h-0 flex-1 overflow-y-auto'>
            <LogHistory entries={logEntries} />
          </TabsContent>
        </Tabs>
      </div>

      <AppointmentDetailSheet
        appointment={selectedAppointment}
        staff={staff}
        isOpen={isDetailOpen}
        onClose={closeDetail}
        onEdit={openEditForm}
        onDelete={handleDelete}
      />

      <AppointmentFormSheet
        appointment={formAppointment}
        staff={staff}
        isOpen={isFormOpen}
        currentDate={currentDate}
        anchorDate={anchorDateRef.current}
        defaultStaffId={formPrefill.staffId}
        defaultAllDay={formPrefill.allDay}
        onClose={closeForm}
        onSave={handleFormSave}
        onDelete={handleDelete}
      />
    </section>
  )
}

export default EventCalendar04
