'use client'

// React Imports
import { memo, useRef, useMemo, useCallback, useContext, createContext, useEffect, useId, useState } from 'react'

// Third-party Imports
import {
  DndContext,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  MouseSensor,
  TouchSensor,
  PointerSensor,
  type DragEndEvent
} from '@dnd-kit/core'
import { restrictToHorizontalAxis } from '@dnd-kit/modifiers'
import { CSS } from '@dnd-kit/utilities'
import {
  addDays,
  addMonths,
  addQuarters,
  addWeeks,
  differenceInCalendarDays,
  differenceInCalendarMonths,
  differenceInCalendarQuarters,
  differenceInCalendarWeeks,
  eachDayOfInterval,
  eachMonthOfInterval,
  eachQuarterOfInterval,
  eachWeekOfInterval,
  endOfMonth,
  endOfQuarter,
  endOfWeek,
  endOfYear,
  format,
  isSameDay,
  isSameMonth,
  isSameQuarter,
  isSameWeek,
  isSameYear,
  parseISO,
  startOfDay,
  startOfMonth,
  startOfQuarter,
  startOfWeek,
  startOfYear
} from 'date-fns'

// Component Imports
import { Button } from '@/components/ui/button'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

// Util Imports
import { cn } from '@/lib/utils'

export type TRange<T> = { from: T; to: T }
export type TCallback<T, K> = (item: T) => K
export type TParams<T> = { item: T; startDate: Date; endDate: Date }
export type TDrop<T> = (params: TParams<T>) => void
export type TRender<T> = (value: T) => React.ReactNode

export type TimeUnit = 'day' | 'week' | 'month' | 'quarter'
export type Position = { left: string; width: string }
export type TData = { id: string; position?: Position; [key: string]: unknown }

export interface TField<T extends TData> {
  state: {
    header: TCallback<T, string>
    startDate: TCallback<T, Date | undefined>
    endDate: TCallback<T, Date | undefined>
  }
  header?: TRender<T>
  cell?: TRender<T>
  cellClassName?: TCallback<T, string>
  onDrop?: TDrop<T>
}

const TIMELINE_CELL = 'w-72'

function getDateValue(item: TData, dateField: TCallback<TData, Date | undefined>): string | undefined {
  const value = dateField(item)

  return value ? format(value, 'yyyy-MM-dd') : undefined
}

function getEndDate(date: Date, unit: TimeUnit) {
  switch (unit) {
    case 'week':
      return endOfWeek(date, { weekStartsOn: 1 })
    case 'month':
      return endOfMonth(date)
    case 'quarter':
      return endOfQuarter(date)
    default:
      return addDays(date, 1)
  }
}

function getWidth(unit: TimeUnit) {
  switch (unit) {
    case 'week':
      return 'min-w-32'
    case 'month':
      return 'min-w-40'
    case 'quarter':
      return 'min-w-48'
    default:
      return 'min-w-24'
  }
}

function inRange(unit: TimeUnit, itemDate: Date, timeUnitDate: Date) {
  switch (unit) {
    case 'day':
      return isSameDay(itemDate, timeUnitDate)
    case 'week':
      return isSameWeek(itemDate, timeUnitDate, { weekStartsOn: 1 })
    case 'month':
      return isSameMonth(itemDate, timeUnitDate)
    case 'quarter':
      return isSameQuarter(itemDate, timeUnitDate)
  }
}

type TimelineContext = {
  ref: React.RefObject<HTMLDivElement | null>
  data: TData[]
  field: TField<TData>
  unit: TimeUnit
  units: Date[]
  isNotEmpty?: boolean
  hideRowHeader?: boolean
}

const TimelineContext = createContext<TimelineContext | null>(null)

function useTimelineContext() {
  const context = useContext(TimelineContext)

  if (!context) {
    throw new Error('The component must be used within a timeline provider')
  }

  return context
}

type TimelineProps = React.ComponentProps<'div'> & {
  context: TimelineContext
  force?: boolean
  hideRowHeader?: boolean
}

function TimelineProvider({ context, force, className, hideRowHeader, children, ...props }: TimelineProps) {
  const getPosition = useCallback(
    (item: TData) => {
      const { startDate, endDate } = context.field.state
      const start = getDateValue(item, startDate)
      const end = getDateValue(item, endDate)

      if (!start || !end) return

      const itemStart = parseISO(start)
      const itemEnd = parseISO(end)

      if (!context.units.length) return

      const firstUnit = context.units[0]
      const lastUnit = getEndDate(context.units[context.units.length - 1], context.unit)

      // Item's range doesn't overlap the currently visible units at all
      if (itemEnd < firstUnit || itemStart > lastUnit) return

      let startIndex = -1
      let endIndex = -1

      context.units.forEach((unitDate, index) => {
        if (inRange(context.unit, itemStart, unitDate) && startIndex === -1) {
          startIndex = index
        }

        if (inRange(context.unit, itemEnd, unitDate)) {
          endIndex = index
        }
      })

      // Clamp to the visible edges instead of dropping the item when it only
      // partially overlaps the visible units (e.g. dropped on the last column)
      if (startIndex === -1) startIndex = 0
      if (endIndex === -1) endIndex = context.units.length - 1

      const span = endIndex - startIndex + 1

      return {
        left: `${(startIndex / context.units.length) * 100}%`,
        width: `${(span / context.units.length) * 100}%`
      }
    },
    [context.field, context.unit, context.units]
  )

  const data = useMemo(() => {
    return context.data
      .map(item => {
        const position = getPosition(item)

        return position || force ? { ...item, position } : null
      })
      .filter(Boolean) as TData[]
  }, [force, getPosition, context.data])

  const isNotEmpty = useMemo(() => {
    return data.find(v => !!v.position) && data.length > 0
  }, [data])

  return (
    <TimelineContext.Provider value={{ ...context, data, isNotEmpty, hideRowHeader }}>
      <div {...props} className={cn('flex flex-col rounded-sm border', className)}>
        {children}
      </div>
    </TimelineContext.Provider>
  )
}

TimelineProvider.displayName = 'TimelineProvider'

function TimelineControl({ className, ...props }: React.ComponentProps<'div'>) {
  return <div {...props} className={cn('bg-sidebar flex flex-wrap items-center gap-1 p-2', className)} />
}

TimelineControl.displayName = 'TimelineControl'

function TimelineContent({ className, style, children, ...props }: React.ComponentProps<'div'>) {
  const { ref } = useTimelineContext()

  return (
    <div
      {...props}
      ref={ref}
      style={style}
      className={cn(
        'min-h-0 flex-1 overflow-x-auto scroll-smooth border-t [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
        className
      )}
    >
      <div className='relative min-w-max'>{children}</div>
    </div>
  )
}

TimelineContent.displayName = 'TimelineContent'

interface TimelineHeaderProps extends React.ComponentProps<'div'> {
  render?: (date: Date) => React.ReactNode
}

const TimelineHeader = memo(({ render, className, ...props }: TimelineHeaderProps) => {
  const { unit, units, isNotEmpty, hideRowHeader } = useTimelineContext()

  const getText = useCallback(
    (date: Date) => {
      if (render) return

      switch (unit) {
        case 'day':
          return format(date, `EEE, ${isSameYear(date, new Date()) ? 'MMM d' : "MMM d ''yy"}`)
        case 'week':
          return `${format(date, 'MMM d')} - ${format(getEndDate(date, 'week'), isSameYear(date, new Date()) ? 'MMM d' : "MMM d ''yy")}`
        case 'month':
          return format(date, 'MMMM yyyy')
        case 'quarter':
          return `Q${format(date, 'q yyyy')}`
      }
    },
    [unit, render]
  )

  return (
    <div {...props} className={cn('border-input bg-sidebar sticky top-0 z-2 flex border-b', className)}>
      {isNotEmpty && !hideRowHeader && <div className={cn('bg-sidebar sticky left-0 z-1 shrink-0', TIMELINE_CELL)} />}
      {units.map(date => (
        <div
          key={date.toString()}
          className={cn(
            'border-input flex-1 border-x py-2 text-center',
            getWidth(unit),
            inRange(unit, new Date(), date) && 'bg-primary/10'
          )}
        >
          {render ? render(date) : <div className='text-xs font-semibold'>{getText(date)}</div>}
        </div>
      ))}
    </div>
  )
})

TimelineHeader.displayName = 'TimelineHeader'

export type TimelineGroup<T extends TData = TData> = { key: string; label: string; items: T[] }

const TimelineRows = memo(
  ({ className, children, groups, ...props }: React.ComponentProps<'div'> & { groups?: TimelineGroup[] }) => {
    const { data, unit, units, field, isNotEmpty, hideRowHeader } = useTimelineContext()
    const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({})

    const getText = useCallback((item: TData) => field.state.header(item), [field.state])

    const shiftByUnit = useCallback(
      (date: Date, amount: number) => {
        switch (unit) {
          case 'week':
            return addWeeks(date, amount)
          case 'month':
            return addMonths(date, amount)
          case 'quarter':
            return addQuarters(date, amount)
          default:
            return addDays(date, amount)
        }
      },
      [unit]
    )

    const getUnitStart = useCallback(
      (date: Date) => {
        switch (unit) {
          case 'week':
            return startOfWeek(date, { weekStartsOn: 1 })
          case 'month':
            return startOfMonth(date)
          case 'quarter':
            return startOfQuarter(date)
          default:
            return startOfDay(date)
        }
      },
      [unit]
    )

    const diffInUnits = useCallback(
      (a: Date, b: Date) => {
        switch (unit) {
          case 'week':
            return differenceInCalendarWeeks(a, b, { weekStartsOn: 1 })
          case 'month':
            return differenceInCalendarMonths(a, b)
          case 'quarter':
            return differenceInCalendarQuarters(a, b)
          default:
            return differenceInCalendarDays(a, b)
        }
      },
      [unit]
    )

    const getDates = useCallback(
      (item: TData, unitIndex: number) => {
        const startValue = getDateValue(item, field.state.startDate)
        const endValue = getDateValue(item, field.state.endDate)

        const newStartDate = units[unitIndex]

        if (!startValue || !endValue) {
          return {
            start: newStartDate,
            end: getEndDate(newStartDate, unit)
          }
        }

        const itemStart = parseISO(startValue)
        const itemEnd = parseISO(endValue)

        const shiftAmount = diffInUnits(newStartDate, getUnitStart(itemStart))

        if (shiftAmount === 0) {
          return { start: itemStart, end: itemEnd }
        }

        return {
          start: shiftByUnit(itemStart, shiftAmount),
          end: shiftByUnit(itemEnd, shiftAmount)
        }
      },
      [unit, units, field.state, shiftByUnit, getUnitStart, diffInUnits]
    )

    const dataById = useMemo(() => new Map(data.map(item => [item.id, item])), [data])

    const handleDrop = useCallback(
      (itemId: string, idx: number) => {
        const item = dataById.get(itemId)

        if (!item || !field.onDrop) return

        const { start, end } = getDates(item, idx)

        field.onDrop({ item, startDate: start, endDate: end })
      },
      [dataById, field, getDates]
    )

    const dndContextId = useId()

    const sensors = useSensors(
      useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
      useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 6 } }),
      useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
    )

    const handleDragEnd = useCallback(
      (event: DragEndEvent) => {
        const { active, over } = event

        if (!over) return

        const itemId = active.data.current?.itemId as string | undefined
        const idx = over.data.current?.idx as number | undefined

        if (itemId === undefined || idx === undefined) return

        handleDrop(itemId, idx)
      },
      [handleDrop]
    )

    const renderRow = useCallback(
      (item: TData) => (
        <div key={item.id} className='relative flex'>
          <div
            title={getText(item)}
            className={cn(
              'bg-sidebar sticky left-0 z-1 flex h-fit min-h-16 shrink-0 items-center truncate overflow-hidden border-r border-b p-2',
              'transition-transform duration-100 ease-out',
              hideRowHeader ? 'hidden -translate-x-full' : 'translate-x-0',
              TIMELINE_CELL
            )}
          >
            {field.header ? field.header(item) : <span className='text-xs font-semibold'>{getText(item)}</span>}
          </div>

          <div className='border-input relative flex min-h-16 flex-1 overflow-hidden border-b'>
            {units.map((date, idx) => (
              <TimelineDropCell key={date.toString()} itemId={item.id} idx={idx} />
            ))}

            {item.position && (
              <TimelineDragCell item={item} className={field.cellClassName?.(item) ?? 'bg-secondary'}>
                <div
                  title={field.cell ? undefined : getText(item)}
                  className='flex h-full items-center truncate p-1 text-xs'
                >
                  {field.cell ? field.cell(item) : <span className='text-xs font-semibold'>{getText(item)}</span>}
                </div>
              </TimelineDragCell>
            )}
          </div>
        </div>
      ),
      [field, hideRowHeader, getText, units]
    )

    if (!isNotEmpty) {
      return (
        <div {...props} className={cn('flex-1 border-b', className)}>
          <div className='text-muted-foreground flex w-full flex-col border-x p-2 text-center text-sm'>
            {children || 'No result'}
          </div>
        </div>
      )
    }

    const content = groups ? (
      <div {...props} className={cn('flex-1 border-b', className)}>
        {groups.map(group => {
          const groupItems = group.items
            .map(item => dataById.get(item.id))
            .filter((item): item is TData => Boolean(item))

          const isCollapsed = collapsedGroups[group.key] === true

          return (
            <div key={group.key}>
              <div className='relative flex'>
                <div
                  className={cn(
                    'bg-background sticky left-0 z-1 flex shrink-0 items-center gap-2 border-r border-b px-2 py-1.5',
                    hideRowHeader ? 'hidden' : '',
                    TIMELINE_CELL
                  )}
                >
                  <Button
                    size='icon-xs'
                    variant='ghost'
                    onClick={() => setCollapsedGroups(prev => ({ ...prev, [group.key]: !isCollapsed }))}
                  >
                    <IconPlaceholder
                      lucide='ChevronRightIcon'
                      tabler='IconChevronRight'
                      hugeicons='ArrowRight01Icon'
                      phosphor='CaretRightIcon'
                      remixicon='RiArrowRightSLine'
                      className={cn('text-muted-foreground size-3.5 transition-transform', !isCollapsed && 'rotate-90')}
                    />
                    <span className='sr-only'>{isCollapsed ? 'Expand group' : 'Collapse group'}</span>
                  </Button>
                  <span className='text-sm font-semibold capitalize'>{group.label}</span>
                  <span className='text-muted-foreground text-xs'>{groupItems.length}</span>
                </div>
                <div className='bg-background flex-1 border-b' />
              </div>
              {!isCollapsed && groupItems.map(renderRow)}
            </div>
          )
        })}
      </div>
    ) : (
      <div {...props} className={cn('flex-1 border-b', className)}>
        {data.map(renderRow)}
      </div>
    )

    return (
      <DndContext
        id={dndContextId}
        sensors={sensors}
        modifiers={[restrictToHorizontalAxis]}
        autoScroll={false}
        onDragEnd={handleDragEnd}
      >
        {content}
      </DndContext>
    )
  }
)

TimelineRows.displayName = 'TimelineRows'

interface TimelineDropCellProps {
  itemId: string
  idx: number
  className?: string
}

const TimelineDropCell = memo(({ itemId, idx, className }: TimelineDropCellProps) => {
  const { unit } = useTimelineContext()

  const { setNodeRef, isOver } = useDroppable({ id: `${itemId}::${idx}`, data: { idx } })

  return (
    <div
      ref={setNodeRef}
      className={cn(
        'border-input flex-1 border-r',
        getWidth(unit),
        isOver ? 'bg-accent' : 'hover:bg-accent',
        className
      )}
    />
  )
})

TimelineDropCell.displayName = 'TimelineDropCell'

interface TimelineDragCellProps extends React.ComponentProps<'div'> {
  item: TData
}

const TimelineDragCell = memo(({ item, className, style, ...props }: TimelineDragCellProps) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: String(item.id),
    data: { itemId: item.id }
  })

  return (
    <div
      {...props}
      {...attributes}
      {...listeners}
      ref={setNodeRef}
      style={{
        left: item.position?.left,
        width: item.position?.width,
        top: '50%',
        transform: `translateY(-50%) ${transform ? CSS.Translate.toString(transform) : ''}`.trim(),
        ...style
      }}
      className={cn(
        'bg-sidebar absolute h-9 cursor-move touch-none rounded-sm border transition-opacity duration-100',
        isDragging ? 'z-10 opacity-50' : 'opacity-100',
        className
      )}
    />
  )
})

TimelineDragCell.displayName = 'TimelineDragCell'

export interface TimelineOptions<T extends TData> {
  data: T[]
  field: TField<T>
  unit: TimeUnit
  dateRange?: Partial<TRange<Date>>
}

export function useTimeline<T extends TData>({ data, field, unit, dateRange }: TimelineOptions<T>) {
  const ref = useRef<HTMLDivElement>(null)

  const start = dateRange?.from ?? startOfYear(new Date())
  const end = dateRange?.to ?? endOfYear(new Date())

  const [range, setRange] = useState<{ start: Date; end: Date }>({ start, end })

  const units = useMemo(() => {
    switch (unit) {
      case 'day':
        return eachDayOfInterval({ start: range.start, end: range.end })
      case 'week':
        return eachWeekOfInterval({ start: range.start, end: range.end }, { weekStartsOn: 1 })
      case 'month':
        return eachMonthOfInterval({ start: range.start, end: range.end })
      case 'quarter':
        return eachQuarterOfInterval({ start: range.start, end: range.end })
      default:
        return eachDayOfInterval({ start: range.start, end: range.end })
    }
  }, [range, unit])

  const navigate = useCallback(
    (direction: 'prev' | 'next') => {
      const amount = direction === 'prev' ? -1 : 1

      setRange(current => {
        switch (unit) {
          case 'day':
            return { start: addDays(current.start, amount * 7), end: addDays(current.end, amount * 7) }
          case 'week':
            return { start: addWeeks(current.start, amount * 4), end: addWeeks(current.end, amount * 4) }
          case 'month':
            return { start: addMonths(current.start, amount * 3), end: addMonths(current.end, amount * 3) }
          case 'quarter':
            return { start: addQuarters(current.start, amount * 2), end: addQuarters(current.end, amount * 2) }
          default:
            return current
        }
      })
    },
    [unit]
  )

  const scrollToday = useCallback(() => {
    if (!ref.current) return

    const todayIndex = units.findIndex(unitDate => {
      const today = new Date()

      switch (unit) {
        case 'day':
          return isSameDay(today, unitDate)
        case 'week':
          return isSameWeek(today, unitDate)
        case 'month':
          return isSameMonth(today, unitDate)
        case 'quarter':
          return isSameQuarter(today, unitDate)
      }
    })

    if (todayIndex > -1) {
      const containerWidth = ref.current.clientWidth
      const scrollWidth = ref.current.scrollWidth
      const scrollPosition = (todayIndex / units.length) * scrollWidth - containerWidth / 3

      ref.current.scrollTo({ left: scrollPosition, behavior: 'smooth' })
    }
  }, [unit, units])

  useEffect(() => {
    const id = requestAnimationFrame(() => scrollToday())

    return () => cancelAnimationFrame(id)
  }, [scrollToday])

  return {
    ref,
    unit,
    units,
    data,

    // The provider stores one field config per timeline instance behind a type-erased
    // `TData` shape so it can host any item type — this is the single boundary where that
    // erasure happens, kept explicit via `unknown` instead of loosening the public `TField<T>` API.
    field: field as unknown as TField<TData>,
    navigate,
    scrollToday
  }
}

export { TimelineProvider, TimelineControl, TimelineHeader, TimelineContent, TimelineRows }
