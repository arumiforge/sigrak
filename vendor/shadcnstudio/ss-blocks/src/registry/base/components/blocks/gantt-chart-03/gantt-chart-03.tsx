'use client'

// React Imports
import { useMemo, useRef, useState } from 'react'

// Type Imports
import type {
  GanttPriority,
  GanttStage,
  GanttWorkstream
} from '@/components/shadcn-studio/blocks/gantt-chart-03/content/gantt-configs'
import type { ColumnVisibility } from '@/components/shadcn-studio/blocks/gantt-chart-03/content/gantt-columns-menu'
import type { TimeUnit } from '@/components/shadcn-studio/blocks/gantt-chart-03/content/gantt-timeline-engine'

// Component Imports
import { Button } from '@/components/ui/button'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { GanttBookingSheet } from '@/components/shadcn-studio/blocks/gantt-chart-03/content/gantt-booking-sheet'
import { GanttColumnsMenu } from '@/components/shadcn-studio/blocks/gantt-chart-03/content/gantt-columns-menu'
import { GanttFilterPopover } from '@/components/shadcn-studio/blocks/gantt-chart-03/content/gantt-filter-popover'
import { WORKSTREAM_OPTIONS } from '@/components/shadcn-studio/blocks/gantt-chart-03/content/gantt-configs'
import {
  GanttResourceRow,
  GanttSquadHeaderRow
} from '@/components/shadcn-studio/blocks/gantt-chart-03/content/gantt-resource-row'
import {
  GanttResourceTimelineRow,
  GanttSquadProgressRow,
  GanttTimelineHeader
} from '@/components/shadcn-studio/blocks/gantt-chart-03/content/gantt-timeline-row'
import {
  assignLanes,
  DEFAULT_ZOOM_INDEX,
  GANTT_ROW_MIN_WIDTH,
  getRowHeightPx,
  RESOURCE_ROW_HEIGHT,
  useGanttTimeline,
  ZOOM_LEVELS
} from '@/components/shadcn-studio/blocks/gantt-chart-03/content/gantt-timeline-engine'

// Util Imports
import { cn } from '@/lib/utils'

export type { GanttWorkstream, GanttPriority, GanttStage }

export type GanttResource = {
  id: string
  squadId: string
  name: string
  role: string
  avatar: string
  initials: string
  capacity: number
}

export type GanttSquad = {
  id: string
  name: string
  leadId: string
}

export type GanttBooking = {
  id: string
  resourceId: string
  title: string
  client: string
  workstream: GanttWorkstream
  priority: GanttPriority
  stage: GanttStage
  load: number
  startDate: string
  dueDate: string
  note?: string
}

const TIME_UNITS: TimeUnit[] = ['week', 'month']

type Props = {
  squads: GanttSquad[]
  resources: GanttResource[]
  bookings: GanttBooking[]
}

type FlatRow =
  | { kind: 'squad'; squad: GanttSquad; resources: GanttResource[] }
  | { kind: 'resource'; resource: GanttResource; squad: GanttSquad }

const GanttChart03 = ({ squads, resources, bookings: initialBookings }: Props) => {
  // States
  const [bookings, setBookings] = useState<GanttBooking[]>(initialBookings)
  const [timeUnit, setTimeUnit] = useState<TimeUnit>('month')
  const [collapsedSquadIds, setCollapsedSquadIds] = useState<Set<string>>(new Set())
  const [columns, setColumns] = useState<ColumnVisibility>({ role: true, load: true })

  const [selectedWorkstreams, setSelectedWorkstreams] = useState<Set<GanttWorkstream>>(
    () => new Set(WORKSTREAM_OPTIONS.map(option => option.value))
  )

  const [selectedSquads, setSelectedSquads] = useState<Set<string>>(() => new Set(squads.map(squad => squad.id)))
  const [sheetOpen, setSheetOpen] = useState(false)
  const [sheetBooking, setSheetBooking] = useState<GanttBooking | null>(null)
  const [sheetDefaultResourceId, setSheetDefaultResourceId] = useState<string | undefined>(undefined)
  const [zoomIndex, setZoomIndex] = useState(DEFAULT_ZOOM_INDEX)

  // Refs
  const leftScrollRef = useRef<HTMLDivElement>(null)

  // Vars
  const timeline = useGanttTimeline(timeUnit)
  const dayWidthPx = ZOOM_LEVELS[zoomIndex]

  const loadByResource = useMemo(() => {
    const map = new Map<string, number>()

    bookings.forEach(booking => map.set(booking.resourceId, (map.get(booking.resourceId) ?? 0) + booking.load))

    return map
  }, [bookings])

  const visibleSquads = useMemo(() => squads.filter(squad => selectedSquads.has(squad.id)), [squads, selectedSquads])

  const rows = useMemo<FlatRow[]>(() => {
    const flat: FlatRow[] = []

    visibleSquads.forEach(squad => {
      const squadResources = resources.filter(resource => resource.squadId === squad.id)

      flat.push({ kind: 'squad', squad, resources: squadResources })

      if (!collapsedSquadIds.has(squad.id)) {
        squadResources.forEach(resource => flat.push({ kind: 'resource', resource, squad }))
      }
    })

    return flat
  }, [visibleSquads, resources, collapsedSquadIds])

  const visibleBookings = useMemo(
    () => bookings.filter(booking => selectedWorkstreams.has(booking.workstream)),
    [bookings, selectedWorkstreams]
  )

  const laneInfoByResource = useMemo(() => {
    const map = new Map<string, { laneOf: Map<string, number>; laneCount: number }>()

    resources.forEach(resource => {
      const resourceBookings = visibleBookings.filter(booking => booking.resourceId === resource.id)

      map.set(resource.id, assignLanes(resourceBookings))
    })

    return map
  }, [resources, visibleBookings])

  const workstreamCounts = useMemo(() => {
    const counts = Object.fromEntries(WORKSTREAM_OPTIONS.map(option => [option.value, 0])) as Record<
      GanttWorkstream,
      number
    >

    bookings.forEach(booking => {
      counts[booking.workstream] += 1
    })

    return counts
  }, [bookings])

  const squadCounts = useMemo(
    () =>
      squads.map(squad => ({
        id: squad.id,
        name: squad.name,
        count: resources.filter(resource => resource.squadId === squad.id).length
      })),
    [squads, resources]
  )

  // Handlers
  const toggleSquadCollapse = (squadId: string) =>
    setCollapsedSquadIds(current => {
      const next = new Set(current)

      if (next.has(squadId)) next.delete(squadId)
      else next.add(squadId)

      return next
    })

  const toggleColumn = (column: keyof ColumnVisibility) =>
    setColumns(current => ({ ...current, [column]: !current[column] }))

  const toggleWorkstreamFilter = (value: GanttWorkstream) =>
    setSelectedWorkstreams(current => {
      const next = new Set(current)

      if (next.has(value)) next.delete(value)
      else next.add(value)

      return next
    })

  const toggleSquadFilter = (squadId: string) =>
    setSelectedSquads(current => {
      const next = new Set(current)

      if (next.has(squadId)) next.delete(squadId)
      else next.add(squadId)

      return next
    })

  const clearFilters = () => {
    setSelectedWorkstreams(new Set(WORKSTREAM_OPTIONS.map(option => option.value)))
    setSelectedSquads(new Set(squads.map(squad => squad.id)))
  }

  const updateBooking = (bookingId: string, patch: Partial<GanttBooking>) =>
    setBookings(current => current.map(booking => (booking.id === bookingId ? { ...booking, ...patch } : booking)))

  const deleteBooking = (bookingId: string) => {
    setBookings(current => current.filter(booking => booking.id !== bookingId))
    closeSheet()
  }

  const openEditSheet = (booking: GanttBooking) => {
    setSheetBooking(booking)
    setSheetDefaultResourceId(undefined)
    setSheetOpen(true)
  }

  const openCreateSheet = () => {
    setSheetBooking(null)
    setSheetDefaultResourceId(resources[0]?.id)
    setSheetOpen(true)
  }

  const closeSheet = () => {
    setSheetOpen(false)
    setSheetBooking(null)
  }

  const handleSaveBooking = (booking: GanttBooking) => {
    if (booking.id) {
      updateBooking(booking.id, booking)
    } else {
      setBookings(current => [...current, { ...booking, id: `booking-${Date.now()}` }])
    }

    closeSheet()
  }

  const handleBarCommit = (bookingId: string, startDate: string, dueDate: string) => {
    updateBooking(bookingId, { startDate, dueDate })
  }

  const zoomIn = () => setZoomIndex(current => Math.min(current + 1, ZOOM_LEVELS.length - 1))
  const zoomOut = () => setZoomIndex(current => Math.max(current - 1, 0))

  // Synced by comparing scrollTop rather than a one-shot "we just wrote this" flag — a flag
  // consumed by exactly one follow-up event drops every other frame during fast trackpad/
  // momentum scrolling (each write's echo arrives after the *next* source event has already
  // fired), which reads as jerky, lagging scroll. Writing only on an actual mismatch is
  // idempotent and naturally reentrancy-safe, since setting scrollTop to its current value
  // doesn't fire another scroll event.
  // The write itself must be instant: the timeline panel has `scroll-smooth` (for the
  // Today/prev/next buttons), and `scrollTop = n` still honors that CSS behavior, so every
  // sync write was animating instead of jumping — each panel keeps chasing the other's
  // still-easing position, which is the actual source of the jerk. `scrollTo({ behavior:
  // 'instant' })` overrides that per-call.
  const handleLeftScroll = () => {
    if (!leftScrollRef.current || !timeline.ref.current) return

    const nextTop = leftScrollRef.current.scrollTop

    if (timeline.ref.current.scrollTop !== nextTop) {
      timeline.ref.current.scrollTo({ top: nextTop, behavior: 'instant' })
    }
  }

  const handleRightScroll = () => {
    if (!leftScrollRef.current || !timeline.ref.current) return

    const nextTop = timeline.ref.current.scrollTop

    if (leftScrollRef.current.scrollTop !== nextTop) {
      leftScrollRef.current.scrollTo({ top: nextTop, behavior: 'instant' })
    }
  }

  return (
    <section className='min-w-0 p-2 sm:p-3'>
      <div className='flex h-[calc(100dvh-1rem)] min-h-0 min-w-0 flex-col sm:h-[calc(100dvh-1.5rem)]'>
        <div className='bg-card flex h-full min-h-0 min-w-0 flex-col overflow-hidden rounded-xl border'>
          <div className='flex flex-wrap items-center justify-between gap-2 border-b px-3 py-3 sm:gap-3 sm:px-4'>
            <div className='flex w-full flex-wrap items-center gap-2 lg:w-auto lg:gap-3'>
              <Button variant='outline' onClick={timeline.goToday}>
                Today
              </Button>

              <Select value={timeUnit} onValueChange={value => setTimeUnit(value as TimeUnit)}>
                <SelectTrigger className='w-24 capitalize'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TIME_UNITS.map(unit => (
                    <SelectItem key={unit} value={unit} className='capitalize'>
                      {unit}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <div className='flex gap-1.5'>
                <Button size='icon' variant='outline' aria-label='Previous' onClick={() => timeline.navigate('prev')}>
                  <IconPlaceholder
                    lucide='ChevronLeftIcon'
                    tabler='IconChevronLeft'
                    hugeicons='ArrowLeft01Icon'
                    phosphor='CaretLeftIcon'
                    remixicon='RiArrowLeftSLine'
                    className='size-4'
                  />
                </Button>
                <Button size='icon' variant='outline' aria-label='Next' onClick={() => timeline.navigate('next')}>
                  <IconPlaceholder
                    lucide='ChevronRightIcon'
                    tabler='IconChevronRight'
                    hugeicons='ArrowRight01Icon'
                    phosphor='CaretRightIcon'
                    remixicon='RiArrowRightSLine'
                    className='size-4'
                  />
                </Button>
              </div>

              <span className='order-first w-full text-base font-semibold sm:order-0 sm:w-auto sm:text-lg'>
                {timeline.label}
              </span>
            </div>

            <div className='flex w-full items-center justify-between gap-2 sm:w-auto'>
              <GanttFilterPopover
                workstreamCounts={workstreamCounts}
                squads={squadCounts}
                selectedWorkstreams={selectedWorkstreams}
                selectedSquads={selectedSquads}
                onToggleWorkstream={toggleWorkstreamFilter}
                onToggleSquad={toggleSquadFilter}
                onClear={clearFilters}
              />
              <Button className='gap-1.5' onClick={openCreateSheet}>
                <IconPlaceholder
                  lucide='PlusIcon'
                  tabler='IconPlus'
                  hugeicons='PlusSignIcon'
                  phosphor='PlusIcon'
                  remixicon='RiAddLine'
                  className='size-3.5'
                />
                New Booking
              </Button>
            </div>
          </div>

          <ResizablePanelGroup orientation='horizontal' className='min-h-0 flex-1'>
            <ResizablePanel
              defaultSize='30%'
              minSize='20%'
              className='bg-card @container flex min-h-0 min-w-0 flex-col max-lg:flex-[0_0_9rem]! sm:max-lg:flex-[0_0_14rem]!'
            >
              <div
                ref={leftScrollRef}
                onScroll={handleLeftScroll}
                className='min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
              >
                <div
                  className={cn(
                    'bg-sidebar text-muted-foreground border-input sticky top-0 z-10 flex h-14 items-center gap-2 border-b px-2 text-sm font-medium',
                    GANTT_ROW_MIN_WIDTH
                  )}
                >
                  <span className='min-w-0 flex-1 truncate @sm:pl-8'>Resources</span>
                  {columns.role && <span className='hidden w-28 shrink-0 @xl:inline'>Role</span>}
                  {columns.load && <span className='hidden w-20 shrink-0 text-center @sm:inline'>Load</span>}
                  <GanttColumnsMenu columns={columns} onToggleColumn={toggleColumn} />
                </div>
                {rows.map(row =>
                  row.kind === 'squad' ? (
                    <GanttSquadHeaderRow
                      key={row.squad.id}
                      name={row.squad.name}
                      count={row.resources.length}
                      lead={row.resources.find(resource => resource.id === row.squad.leadId)}
                      load={row.resources.reduce((sum, resource) => sum + (loadByResource.get(resource.id) ?? 0), 0)}
                      capacity={row.resources.reduce((sum, resource) => sum + resource.capacity, 0)}
                      collapsed={collapsedSquadIds.has(row.squad.id)}
                      onToggleCollapse={() => toggleSquadCollapse(row.squad.id)}
                      columns={columns}
                    />
                  ) : (
                    <GanttResourceRow
                      key={row.resource.id}
                      resource={row.resource}
                      load={loadByResource.get(row.resource.id) ?? 0}
                      heightPx={getRowHeightPx(laneInfoByResource.get(row.resource.id)?.laneCount ?? 1)}
                      columns={columns}
                    />
                  )
                )}
              </div>
            </ResizablePanel>

            <ResizableHandle withHandle className='max-lg:pointer-events-none max-lg:[&>div]:hidden' />

            <ResizablePanel
              defaultSize='70%'
              minSize='45%'
              className='relative flex min-h-0 min-w-0 flex-col max-lg:flex-1!'
            >
              <div
                ref={timeline.ref}
                data-gantt-scroll-root
                onScroll={handleRightScroll}
                tabIndex={0}
                aria-label='Booking timeline. Scroll to explore dates and resources.'
                className='min-h-0 min-w-0 flex-1 overflow-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
              >
                <div className='bg-background relative min-w-max'>
                  <GanttTimelineHeader weekBands={timeline.weekBands} dayWidthPx={dayWidthPx} />

                  {rows.map(row =>
                    row.kind === 'squad' ? (
                      <GanttSquadProgressRow
                        key={row.squad.id}
                        load={row.resources.reduce((sum, resource) => sum + (loadByResource.get(resource.id) ?? 0), 0)}
                        capacity={row.resources.reduce((sum, resource) => sum + resource.capacity, 0)}
                      />
                    ) : (
                      <GanttResourceTimelineRow
                        key={row.resource.id}
                        resource={row.resource}
                        days={timeline.days}
                        dayWidthPx={dayWidthPx}
                        heightPx={getRowHeightPx(laneInfoByResource.get(row.resource.id)?.laneCount ?? 1)}
                        bookings={visibleBookings}
                        laneOf={laneInfoByResource.get(row.resource.id)?.laneOf ?? new Map()}
                        assigneesFor={booking => resources.filter(resource => resource.id === booking.resourceId)}
                        onEdit={openEditSheet}
                        onCommit={handleBarCommit}
                      />
                    )
                  )}

                  {rows.length === 0 && (
                    <div
                      className={`text-muted-foreground flex items-center justify-center text-sm ${RESOURCE_ROW_HEIGHT}`}
                    >
                      No resources
                    </div>
                  )}
                </div>
              </div>

              <div className='bg-card absolute right-3 bottom-3 z-40 flex flex-col overflow-hidden rounded-full border shadow-sm'>
                <Button
                  size='icon-sm'
                  variant='ghost'
                  className='rounded-none'
                  aria-label='Zoom in'
                  disabled={zoomIndex >= ZOOM_LEVELS.length - 1}
                  onClick={zoomIn}
                >
                  <IconPlaceholder
                    lucide='PlusIcon'
                    tabler='IconPlus'
                    hugeicons='PlusSignIcon'
                    phosphor='PlusIcon'
                    remixicon='RiAddLine'
                    className='size-3.5'
                  />
                </Button>
                <div className='bg-border h-px w-full' />
                <Button
                  size='icon-sm'
                  variant='ghost'
                  className='rounded-none'
                  aria-label='Zoom out'
                  disabled={zoomIndex <= 0}
                  onClick={zoomOut}
                >
                  <IconPlaceholder
                    lucide='MinusIcon'
                    tabler='IconMinus'
                    hugeicons='MinusSignIcon'
                    phosphor='MinusIcon'
                    remixicon='RiSubtractLine'
                    className='size-3.5'
                  />
                </Button>
              </div>
            </ResizablePanel>
          </ResizablePanelGroup>
        </div>
      </div>

      <GanttBookingSheet
        booking={sheetBooking}
        open={sheetOpen}
        resources={resources}
        defaultResourceId={sheetDefaultResourceId}
        onClose={closeSheet}
        onSave={handleSaveBooking}
        onDelete={deleteBooking}
      />
    </section>
  )
}

export default GanttChart03
