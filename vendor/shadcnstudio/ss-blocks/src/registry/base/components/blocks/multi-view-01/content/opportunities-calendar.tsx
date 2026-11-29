'use client'

// React Imports
import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

// Third-party Imports
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors
} from '@dnd-kit/core'

// Component Imports
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

// Type Imports
import type { Opportunity, OpportunityIcons } from '@/components/shadcn-studio/blocks/multi-view-01/multi-view-01'

// Local Imports
import OpportunityCard from '@/components/shadcn-studio/blocks/multi-view-01/content/opportunity-card'

// Util Imports
import { cn } from '@/lib/utils'
import {
  formatMonthLabel,
  MONTH_OPTIONS,
  TODAY
} from '@/components/shadcn-studio/blocks/multi-view-01/content/opportunity-meta'

type OpportunitiesCalendarProps = {
  opportunities: Opportunity[]
  icons: OpportunityIcons
  onOpportunitiesChange: (opportunities: Opportunity[]) => void
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const DESKTOP_QUERY = '(min-width: 1024px)'

const toISODate = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

const TODAY_ISO = toISODate(TODAY)

const buildMonthGrid = (year: number, month: number) => {
  const firstDay = new Date(year, month, 1)
  const mondayOffset = (firstDay.getDay() + 6) % 7
  const gridStart = new Date(year, month, 1 - mondayOffset)

  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(gridStart)

    date.setDate(gridStart.getDate() + index)

    return date
  })
}

const useIsDesktop = () => {
  const [isDesktop, setIsDesktop] = useState(true)

  useEffect(() => {
    const mql = window.matchMedia(DESKTOP_QUERY)
    const onChange = () => setIsDesktop(mql.matches)

    onChange()
    mql.addEventListener('change', onChange)

    return () => mql.removeEventListener('change', onChange)
  }, [])

  return isDesktop
}

const DraggableCard = ({ opportunity, icons }: { opportunity: Opportunity; icons: OpportunityIcons }) => {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: opportunity.id,
    data: { opportunity }
  })

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className={cn('cursor-grab touch-none active:cursor-grabbing', isDragging && 'opacity-40')}
    >
      <OpportunityCard opportunity={opportunity} icons={icons} showActions={false} />
    </div>
  )
}

type DroppableDayProps = {
  date: Date
  isCurrentMonth: boolean
  isToday: boolean
  children: ReactNode
}

const DroppableDay = ({ date, isCurrentMonth, isToday, children }: DroppableDayProps) => {
  const iso = toISODate(date)
  const { setNodeRef, isOver } = useDroppable({ id: iso, data: { date } })

  return (
    <div
      ref={setNodeRef}
      className={cn(
        'flex min-h-32 flex-col gap-1.5 border-r border-b p-1.5 last:border-r-0 nth-[7n]:border-r-0 sm:min-h-36',
        isOver && 'bg-accent',
        !isCurrentMonth && 'bg-muted/20'
      )}
    >
      <span
        className={cn(
          'self-end text-xs',
          isToday
            ? 'flex size-5 items-center justify-center rounded-md bg-blue-600 font-medium text-white'
            : isCurrentMonth
              ? 'text-muted-foreground'
              : 'text-muted-foreground/40'
        )}
      >
        {date.getDate()}
      </span>
      <div className='flex max-h-[22rem] flex-col gap-1.5 overflow-y-auto'>{children}</div>
    </div>
  )
}

type AgendaDayProps = {
  date: Date
  isToday: boolean
  opportunities: Opportunity[]
  icons: OpportunityIcons
}

const AgendaDay = ({ date, isToday, opportunities, icons }: AgendaDayProps) => {
  const iso = toISODate(date)
  const { setNodeRef, isOver } = useDroppable({ id: iso, data: { date } })
  const weekday = date.toLocaleDateString('en-US', { weekday: 'long' })

  return (
    <div ref={setNodeRef} className={cn('flex flex-col gap-3 rounded-lg p-1', isOver && 'bg-accent')}>
      <div className='flex items-center justify-between gap-2 border-b pb-2'>
        <span className='flex items-center gap-2 text-sm'>
          <span className={cn('font-semibold', isToday && 'text-blue-600')}>{date.getDate()}</span>
          <span className='text-muted-foreground'>{weekday}</span>
        </span>
        <span className='text-muted-foreground text-xs'>{opportunities.length}</span>
      </div>

      <div className='grid grid-cols-1 gap-3 sm:grid-cols-2'>
        {opportunities.map(opportunity => (
          <DraggableCard key={opportunity.id} opportunity={opportunity} icons={icons} />
        ))}
      </div>
    </div>
  )
}

const OpportunitiesCalendar = ({ opportunities, icons, onOpportunitiesChange }: OpportunitiesCalendarProps) => {
  const [activeId, setActiveId] = useState<string | null>(null)
  const [year, setYear] = useState(TODAY.getFullYear())
  const [month, setMonth] = useState(TODAY.getMonth())
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }))
  const isDesktop = useIsDesktop()

  const days = useMemo(() => buildMonthGrid(year, month), [year, month])

  const opportunitiesByDate = useMemo(() => {
    const map: Record<string, Opportunity[]> = {}

    opportunities.forEach(opportunity => {
      if (!opportunity.closeDate) return
      map[opportunity.closeDate] = [...(map[opportunity.closeDate] ?? []), opportunity]
    })

    return map
  }, [opportunities])

  const agendaDays = useMemo(
    () => days.filter(date => date.getMonth() === month && (opportunitiesByDate[toISODate(date)]?.length ?? 0) > 0),
    [days, month, opportunitiesByDate]
  )

  const activeOpportunity = activeId ? (opportunities.find(opportunity => opportunity.id === activeId) ?? null) : null

  const goToMonth = (offset: number) => {
    const next = new Date(year, month + offset, 1)

    setYear(next.getFullYear())
    setMonth(next.getMonth())
  }

  const goToToday = () => {
    setYear(TODAY.getFullYear())
    setMonth(TODAY.getMonth())
  }

  const handleDragStart = (event: DragStartEvent) => setActiveId(String(event.active.id))

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null)

    const { active, over } = event

    if (!over) return

    const newCloseDate = String(over.id)
    const opportunity = opportunities.find(item => item.id === active.id)

    if (!opportunity || opportunity.closeDate === newCloseDate) return

    onOpportunitiesChange(
      opportunities.map(item => (item.id === opportunity.id ? { ...item, closeDate: newCloseDate } : item))
    )
  }

  return (
    <div className='flex flex-col gap-3'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <Select
          value={`${year}-${month}`}
          onValueChange={value => {
            if (typeof value !== 'string') return

            const [nextYear, nextMonth] = value.split('-').map(Number)

            setYear(nextYear)
            setMonth(nextMonth)
          }}
        >
          <SelectTrigger size='sm'>
            <SelectValue>{formatMonthLabel(year, month)}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {MONTH_OPTIONS.map(option => (
              <SelectItem key={`${option.year}-${option.month}`} value={`${option.year}-${option.month}`}>
                {formatMonthLabel(option.year, option.month)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className='flex items-center gap-1'>
          <Button
            variant='ghost'
            size='icon-sm'
            type='button'
            aria-label='Previous month'
            onClick={() => goToMonth(-1)}
          >
            {icons.chevronLeft}
          </Button>
          <Button variant='outline' size='sm' type='button' onClick={goToToday}>
            Today
          </Button>
          <Button variant='ghost' size='icon-sm' type='button' aria-label='Next month' onClick={() => goToMonth(1)}>
            {icons.chevronRight}
          </Button>
        </div>
      </div>

      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setActiveId(null)}
      >
        {isDesktop ? (
          <div className='overflow-x-auto rounded-lg border'>
            <div className='min-w-[980px]'>
              <div className='bg-muted/40 text-muted-foreground grid grid-cols-7 border-b text-center text-xs font-medium'>
                {WEEKDAYS.map(day => (
                  <div key={day} className='px-2 py-2'>
                    {day}
                  </div>
                ))}
              </div>

              <div className='grid grid-cols-7'>
                {days.map(date => {
                  const iso = toISODate(date)

                  return (
                    <DroppableDay
                      key={iso}
                      date={date}
                      isCurrentMonth={date.getMonth() === month}
                      isToday={iso === TODAY_ISO}
                    >
                      {(opportunitiesByDate[iso] ?? []).map(opportunity => (
                        <DraggableCard key={opportunity.id} opportunity={opportunity} icons={icons} />
                      ))}
                    </DroppableDay>
                  )
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className='flex flex-col gap-5'>
            {agendaDays.length === 0 ? (
              <p className='text-muted-foreground text-sm'>No opportunities this month.</p>
            ) : (
              agendaDays.map(date => {
                const iso = toISODate(date)

                return (
                  <AgendaDay
                    key={iso}
                    date={date}
                    isToday={iso === TODAY_ISO}
                    opportunities={opportunitiesByDate[iso] ?? []}
                    icons={icons}
                  />
                )
              })
            )}
          </div>
        )}

        <DragOverlay>
          {activeOpportunity ? (
            <div className='w-64'>
              <OpportunityCard opportunity={activeOpportunity} icons={icons} showActions={false} />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  )
}

export default OpportunitiesCalendar
