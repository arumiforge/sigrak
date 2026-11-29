'use client'

// React Imports
import { useEffect, useMemo, useRef, useState } from 'react'

// Third-party Imports
import { addDays, format } from 'date-fns'

// Type Imports
import type {
  GanttStatus,
  GanttStepKind
} from '@/components/shadcn-studio/blocks/gantt-chart-04/content/gantt-configs'
import type {
  StepLayout,
  TimeUnit
} from '@/components/shadcn-studio/blocks/gantt-chart-04/content/gantt-timeline-engine'

// Component Imports
import { Button } from '@/components/ui/button'
import { ButtonGroup, ButtonGroupSeparator } from '@/components/ui/button-group'
import { Card } from '@/components/ui/card'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { GanttConnectors } from '@/components/shadcn-studio/blocks/gantt-chart-04/content/gantt-connectors'
import { GanttFilterPopover } from '@/components/shadcn-studio/blocks/gantt-chart-04/content/gantt-filter-popover'
import { STATUS_OPTIONS } from '@/components/shadcn-studio/blocks/gantt-chart-04/content/gantt-configs'
import { GanttStepSheet } from '@/components/shadcn-studio/blocks/gantt-chart-04/content/gantt-step-sheet'
import {
  DATES_COLUMN,
  DURATION_COLUMN,
  GanttPhaseRow,
  GanttStepRow,
  OWNER_COLUMN,
  STATUS_COLUMN
} from '@/components/shadcn-studio/blocks/gantt-chart-04/content/gantt-step-row'
import {
  GanttPhaseTimelineRow,
  GanttStepTimelineRow,
  GanttTimelineBackdrop,
  GanttTimelineHeader
} from '@/components/shadcn-studio/blocks/gantt-chart-04/content/gantt-timeline-rows'
import {
  DEFAULT_ZOOM_INDEX,
  getDayIndex,
  getDurationDays,
  HEADER_HEIGHT,
  ROW_HEIGHT,
  ROW_HEIGHT_PX,
  useGanttTimeline,
  ZOOM_LEVELS
} from '@/components/shadcn-studio/blocks/gantt-chart-04/content/gantt-timeline-engine'

// Util Imports
import { cn } from '@/lib/utils'

export type { GanttStatus, GanttStepKind }

export type GanttOwner = {
  id: string
  name: string
  role: string
  avatar: string
  initials: string
}

export type GanttPhase = {
  id: string
  name: string
  code: string
}

export type GanttStep = {
  id: string
  phaseId: string
  ownerId: string
  name: string
  kind: GanttStepKind
  status: GanttStatus
  startDate: string
  endDate: string
  progress: number
  dependsOn: string[]
  note?: string
}

// Props
type Props = {
  phases: GanttPhase[]
  owners: GanttOwner[]
  steps: GanttStep[]
}

type FlatRow = { kind: 'phase'; phase: GanttPhase } | { kind: 'step'; step: GanttStep }

const TIME_UNITS: TimeUnit[] = ['week', 'month']

const GanttChart04 = ({ phases, owners, steps: initialSteps }: Props) => {
  // States
  const [steps, setSteps] = useState<GanttStep[]>(initialSteps)
  const [timeUnit, setTimeUnit] = useState<TimeUnit>('month')
  const [zoomIndex, setZoomIndex] = useState(DEFAULT_ZOOM_INDEX)
  const [showLinks, setShowLinks] = useState(true)
  const [collapsedPhaseIds, setCollapsedPhaseIds] = useState<Set<string>>(new Set())
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [viewportWidth, setViewportWidth] = useState(0)
  const [sidebarWidth, setSidebarWidth] = useState(560)
  const [preview, setPreview] = useState<{ stepId: string; layout: StepLayout } | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [sheetStep, setSheetStep] = useState<GanttStep | null>(null)
  const [sheetPhaseId, setSheetPhaseId] = useState<string | undefined>(undefined)

  const [selectedStatuses, setSelectedStatuses] = useState<Set<GanttStatus>>(
    () => new Set(STATUS_OPTIONS.map(option => option.value))
  )

  const [selectedOwners, setSelectedOwners] = useState<Set<string>>(() => new Set(owners.map(owner => owner.id)))

  // Refs
  const sidebarRef = useRef<HTMLDivElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)

  // Hooks
  const timeline = useGanttTimeline(timeUnit)

  // Vars
  const fitWidthPx = Math.floor(viewportWidth / timeline.days.length)
  const zoomRatio = ZOOM_LEVELS[zoomIndex] / ZOOM_LEVELS[DEFAULT_ZOOM_INDEX]
  const dayWidthPx = Math.max(ZOOM_LEVELS[zoomIndex], Math.floor(fitWidthPx * Math.max(1, zoomRatio)))
  const firstDay = timeline.days[0]
  const trackWidth = timeline.days.length * dayWidthPx
  const hasActiveFilter = selectedStatuses.size < STATUS_OPTIONS.length || selectedOwners.size < owners.length

  const ownerById = useMemo(() => new Map(owners.map(owner => [owner.id, owner])), [owners])

  const layout = useMemo(() => {
    const map = new Map<string, StepLayout>()

    steps.forEach(step => {
      if (preview?.stepId === step.id) {
        map.set(step.id, preview.layout)

        return
      }

      map.set(step.id, {
        startIndex: getDayIndex(step.startDate, firstDay),
        endIndex: getDayIndex(step.endDate, firstDay)
      })
    })

    return map
  }, [steps, preview, firstDay])

  const visibleSteps = useMemo(
    () => steps.filter(step => selectedStatuses.has(step.status) && selectedOwners.has(step.ownerId)),
    [steps, selectedStatuses, selectedOwners]
  )

  const phaseStats = useMemo(() => {
    const stats = new Map<string, { done: number; total: number; progress: number; layout: StepLayout | null }>()

    phases.forEach(phase => {
      const phaseSteps = steps.filter(step => step.phaseId === phase.id)

      const weighted = phaseSteps.reduce(
        (sum, step) => {
          const duration = getDurationDays(step.startDate, step.endDate)

          return { value: sum.value + step.progress * duration, weight: sum.weight + duration }
        },
        { value: 0, weight: 0 }
      )

      const layouts = phaseSteps.map(step => layout.get(step.id)).filter((item): item is StepLayout => Boolean(item))

      stats.set(phase.id, {
        done: phaseSteps.filter(step => step.status === 'completed').length,
        total: phaseSteps.length,
        progress: weighted.weight ? Math.round(weighted.value / weighted.weight) : 0,
        layout: layouts.length
          ? {
              startIndex: Math.min(...layouts.map(item => item.startIndex)),
              endIndex: Math.max(...layouts.map(item => item.endIndex))
            }
          : null
      })
    })

    return stats
  }, [phases, steps, layout])

  const rows = useMemo<FlatRow[]>(() => {
    const flat: FlatRow[] = []

    phases.forEach(phase => {
      const phaseSteps = visibleSteps.filter(step => step.phaseId === phase.id)

      if (hasActiveFilter && phaseSteps.length === 0) return

      flat.push({ kind: 'phase', phase })

      if (!collapsedPhaseIds.has(phase.id)) {
        phaseSteps.forEach(step => flat.push({ kind: 'step', step }))
      }
    })

    return flat
  }, [phases, visibleSteps, collapsedPhaseIds, hasActiveFilter])

  const rowIndexByStep = useMemo(() => {
    const map = new Map<string, number>()

    rows.forEach((row, index) => {
      if (row.kind === 'step') map.set(row.step.id, index)
    })

    return map
  }, [rows])

  const statusCounts = useMemo(() => {
    const counts = Object.fromEntries(STATUS_OPTIONS.map(option => [option.value, 0])) as Record<GanttStatus, number>

    steps.forEach(step => {
      counts[step.status] += 1
    })

    return counts
  }, [steps])

  const ownerCounts = useMemo(() => {
    const counts: Record<string, number> = {}

    steps.forEach(step => {
      counts[step.ownerId] = (counts[step.ownerId] ?? 0) + 1
    })

    return counts
  }, [steps])

  // Handlers
  const toggleInSet = <T,>(setter: (updater: (current: Set<T>) => Set<T>) => void, value: T) =>
    setter(current => {
      const next = new Set(current)

      if (next.has(value)) next.delete(value)
      else next.add(value)

      return next
    })

  const clearFilters = () => {
    setSelectedStatuses(new Set(STATUS_OPTIONS.map(option => option.value)))
    setSelectedOwners(new Set(owners.map(owner => owner.id)))
  }

  const closeSheet = () => {
    setSheetOpen(false)
    setSheetStep(null)
  }

  const openEditSheet = (step: GanttStep) => {
    setSheetStep(step)
    setSheetPhaseId(undefined)
    setSheetOpen(true)
  }

  const openCreateSheet = () => {
    setSheetStep(null)
    setSheetPhaseId(phases[0]?.id)
    setSheetOpen(true)
  }

  const handleSaveStep = (step: GanttStep) => {
    if (step.id) {
      setSteps(current => current.map(item => (item.id === step.id ? step : item)))
    } else {
      setSteps(current => [...current, { ...step, id: `step-${Date.now()}` }])
    }

    closeSheet()
  }

  const handleDeleteStep = (stepId: string) => {
    setSteps(current =>
      current
        .filter(step => step.id !== stepId)
        .map(step => ({ ...step, dependsOn: step.dependsOn.filter(id => id !== stepId) }))
    )
    closeSheet()
  }

  const handleCommit = (stepId: string, next: StepLayout) => {
    setSteps(current =>
      current.map(step =>
        step.id === stepId
          ? {
              ...step,
              startDate: format(addDays(firstDay, next.startIndex), 'yyyy-MM-dd'),
              endDate: format(addDays(firstDay, next.endIndex), 'yyyy-MM-dd')
            }
          : step
      )
    )
  }

  const handlePreview = (stepId: string, next: StepLayout | null) => setPreview(next ? { stepId, layout: next } : null)

  const handleSidebarResize = (event: React.PointerEvent<HTMLDivElement>) => {
    event.preventDefault()

    const startX = event.clientX
    const startWidth = sidebarWidth
    const maxWidth = Math.max(240, (bodyRef.current?.clientWidth ?? 960) - 320)

    const handleMove = (moveEvent: PointerEvent) =>
      setSidebarWidth(Math.min(Math.max(startWidth + moveEvent.clientX - startX, 240), maxWidth))

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerup', handleUp)
    }

    window.addEventListener('pointermove', handleMove)
    window.addEventListener('pointerup', handleUp)
  }

  const zoomIn = () => setZoomIndex(current => Math.min(current + 1, ZOOM_LEVELS.length - 1))
  const zoomOut = () => setZoomIndex(current => Math.max(current - 1, 0))

  useEffect(() => {
    const element = timeline.ref.current

    if (!element) return

    const updateWidth = () => {
      const sidebarW = sidebarRef.current?.offsetWidth ?? sidebarWidth

      setViewportWidth(Math.max(300, element.clientWidth - sidebarW))
    }

    updateWidth()

    const observer = new ResizeObserver(updateWidth)

    observer.observe(element)
    if (sidebarRef.current) observer.observe(sidebarRef.current)

    return () => observer.disconnect()
  }, [timeline.ref, sidebarWidth])

  return (
    <section className='min-w-0 p-2 sm:p-3'>
      <Card className='h-[calc(100dvh-1rem)] min-h-175 min-w-0 gap-0 overflow-hidden py-0 sm:h-[calc(100dvh-1.5rem)]'>
        <div className='flex flex-wrap items-center justify-between gap-2 border-b p-2 sm:px-4 sm:py-2.5 md:flex-nowrap md:overflow-x-auto md:[scrollbar-width:none] md:[&::-webkit-scrollbar]:hidden'>
          <div className='flex w-full shrink-0 items-center justify-between gap-2 md:w-auto md:justify-start md:gap-2'>
            <span className='text-sm font-semibold sm:text-base'>{timeline.label}</span>

            <div className='flex shrink-0 items-center gap-1.5'>
              <ButtonGroup>
                <Button size='icon' variant='outline' aria-label='Previous' onClick={() => timeline.navigate('prev')}>
                  <IconPlaceholder
                    lucide='ChevronLeftIcon'
                    tabler='IconChevronLeft'
                    hugeicons='ArrowLeft01Icon'
                    phosphor='CaretLeftIcon'
                    remixicon='RiArrowLeftSLine'
                  />
                </Button>
                <Button size='icon' variant='outline' aria-label='Next' onClick={() => timeline.navigate('next')}>
                  <IconPlaceholder
                    lucide='ChevronRightIcon'
                    tabler='IconChevronRight'
                    hugeicons='ArrowRight01Icon'
                    phosphor='CaretRightIcon'
                    remixicon='RiArrowRightSLine'
                  />
                </Button>
              </ButtonGroup>

              <Button variant='outline' onClick={timeline.goToday}>
                Today
              </Button>

              <Select value={timeUnit} onValueChange={value => setTimeUnit(value as TimeUnit)}>
                <SelectTrigger className='w-22 capitalize sm:w-24'>
                  <SelectValue>{timeUnit}</SelectValue>
                </SelectTrigger>
                <SelectContent className='p-1'>
                  {TIME_UNITS.map(unit => (
                    <SelectItem key={unit} value={unit} className='capitalize'>
                      {unit}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className='flex w-full shrink-0 items-center justify-between gap-2 md:w-auto md:justify-end md:gap-2'>
            <Label htmlFor='gantt-links' className='cursor-pointer gap-1.5 text-xs font-normal sm:text-sm'>
              <Switch id='gantt-links' size='sm' checked={showLinks} onCheckedChange={setShowLinks} />
              Dependencies
            </Label>

            <div className='flex shrink-0 items-center gap-1.5'>
              <GanttFilterPopover
                owners={owners}
                statusCounts={statusCounts}
                ownerCounts={ownerCounts}
                selectedStatuses={selectedStatuses}
                selectedOwners={selectedOwners}
                onToggleStatus={status => toggleInSet(setSelectedStatuses, status)}
                onToggleOwner={ownerId => toggleInSet(setSelectedOwners, ownerId)}
                onClear={clearFilters}
              />

              <Button onClick={openCreateSheet}>
                <IconPlaceholder
                  lucide='PlusIcon'
                  tabler='IconPlus'
                  hugeicons='PlusSignIcon'
                  phosphor='PlusIcon'
                  remixicon='RiAddLine'
                />
                New Step
              </Button>
            </div>
          </div>
        </div>

        <div
          ref={bodyRef}
          className='relative flex min-h-0 min-w-0 flex-1 flex-col'
          style={{ '--sidebar-width': `${sidebarWidth}px` } as React.CSSProperties}
        >
          <div
            ref={timeline.ref}
            tabIndex={0}
            aria-label='Pipeline timeline. Scroll to explore dates and steps.'
            className='min-h-0 min-w-0 flex-1 overflow-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
          >
            <div className='flex min-w-max'>
              <div
                ref={sidebarRef}
                className='bg-card @container sticky left-0 z-30 flex w-48 shrink-0 flex-col border-r sm:w-72 lg:w-(--sidebar-width)'
              >
                <div
                  className={cn(
                    'bg-card text-muted-foreground sticky top-0 z-40 flex items-center gap-2 border-b pr-3 pl-5 text-xs font-medium',
                    HEADER_HEIGHT
                  )}
                >
                  <span className='min-w-0 flex-1 truncate'>Step</span>
                  <span className={OWNER_COLUMN}>Owner</span>
                  <span className={STATUS_COLUMN}>Status</span>
                  <span className={DATES_COLUMN}>Dates</span>
                  <span className={DURATION_COLUMN}>Length</span>
                </div>

                {rows.map(row => {
                  if (row.kind === 'phase') {
                    const stats = phaseStats.get(row.phase.id)

                    return (
                      <GanttPhaseRow
                        key={row.phase.id}
                        phase={row.phase}
                        doneCount={stats?.done ?? 0}
                        totalCount={stats?.total ?? 0}
                        progress={stats?.progress ?? 0}
                        collapsed={collapsedPhaseIds.has(row.phase.id)}
                        onToggleCollapse={() => toggleInSet(setCollapsedPhaseIds, row.phase.id)}
                      />
                    )
                  }

                  return (
                    <GanttStepRow
                      key={row.step.id}
                      step={row.step}
                      owner={ownerById.get(row.step.ownerId)}
                      durationDays={getDurationDays(row.step.startDate, row.step.endDate)}
                      onEdit={openEditSheet}
                    />
                  )
                })}

                <div
                  role='separator'
                  aria-orientation='vertical'
                  aria-label='Resize step list'
                  onPointerDown={handleSidebarResize}
                  className='group absolute inset-y-0 -right-px z-40 hidden w-1 cursor-col-resize touch-none lg:block'
                >
                  <span className='absolute inset-y-0 -left-1.5 w-3' />
                  <span className='group-hover:bg-primary/40 absolute inset-y-0 right-0 w-px transition-colors' />
                </div>
              </div>

              <div className='relative shrink-0' style={{ width: trackWidth }}>
                <GanttTimelineHeader weekBands={timeline.weekBands} dayWidthPx={dayWidthPx} />

                <div className='relative z-0' style={{ height: Math.max(rows.length, 1) * ROW_HEIGHT_PX }}>
                  <GanttTimelineBackdrop days={timeline.days} dayWidthPx={dayWidthPx} />

                  {showLinks && (
                    <GanttConnectors
                      steps={visibleSteps}
                      layout={layout}
                      rowIndexByStep={rowIndexByStep}
                      dayWidthPx={dayWidthPx}
                      width={trackWidth}
                      height={Math.max(rows.length, 1) * ROW_HEIGHT_PX}
                      activeId={hoveredId}
                    />
                  )}

                  {rows.map(row => {
                    if (row.kind === 'phase') {
                      const stats = phaseStats.get(row.phase.id)

                      return (
                        <GanttPhaseTimelineRow
                          key={row.phase.id}
                          layout={stats?.layout ?? null}
                          progress={stats?.progress ?? 0}
                          dayWidthPx={dayWidthPx}
                          onToggleCollapse={() => toggleInSet(setCollapsedPhaseIds, row.phase.id)}
                        />
                      )
                    }

                    return (
                      <GanttStepTimelineRow
                        key={row.step.id}
                        step={row.step}
                        owner={ownerById.get(row.step.ownerId)}
                        layout={layout.get(row.step.id) ?? { startIndex: 0, endIndex: 0 }}
                        dayCount={timeline.days.length}
                        dayWidthPx={dayWidthPx}
                        onEdit={openEditSheet}
                        onHover={setHoveredId}
                        onPreview={handlePreview}
                        onCommit={handleCommit}
                      />
                    )
                  })}

                  {rows.length === 0 && (
                    <div
                      className={cn(
                        'text-muted-foreground sticky left-0 flex items-center justify-center text-sm',
                        ROW_HEIGHT
                      )}
                    >
                      No steps match the current filters
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <ButtonGroup orientation='vertical' className='absolute right-3 bottom-3 z-40'>
            <Button
              size='icon-sm'
              variant='outline'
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
              />
            </Button>
            <ButtonGroupSeparator orientation='horizontal' />
            <Button size='icon-sm' variant='outline' aria-label='Zoom out' disabled={zoomIndex <= 0} onClick={zoomOut}>
              <IconPlaceholder
                lucide='MinusIcon'
                tabler='IconMinus'
                hugeicons='MinusSignIcon'
                phosphor='MinusIcon'
                remixicon='RiSubtractLine'
              />
            </Button>
          </ButtonGroup>
        </div>
      </Card>

      <GanttStepSheet
        step={sheetStep}
        open={sheetOpen}
        phases={phases}
        owners={owners}
        steps={steps}
        defaultPhaseId={sheetPhaseId}
        onClose={closeSheet}
        onSave={handleSaveStep}
        onDelete={handleDeleteStep}
      />
    </section>
  )
}

export default GanttChart04
