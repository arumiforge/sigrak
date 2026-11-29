'use client'

// React Imports
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

// Third-party Imports
import {
  addDays,
  addMonths,
  addQuarters,
  addWeeks,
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
  startOfYear
} from 'date-fns'

export type TimeUnit = 'day' | 'week' | 'month' | 'quarter'

export type BarPosition = { left: string; width: string; startIndex: number; endIndex: number }

export const TIMELINE_ROW_HEIGHT = 'h-11'

export const GANTT_ROW_MIN_WIDTH = 'min-w-64'

export function getWidth(unit: TimeUnit) {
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

function getExclusiveEnd(date: Date, unit: TimeUnit) {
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

// The last calendar day actually inside a unit column — used when committing a resize/move
// back to a task's real `dueDate`, as opposed to `getExclusiveEnd` used for range overlap math.
export function unitInclusiveEnd(date: Date, unit: TimeUnit) {
  switch (unit) {
    case 'week':
      return endOfWeek(date, { weekStartsOn: 1 })
    case 'month':
      return endOfMonth(date)
    case 'quarter':
      return endOfQuarter(date)
    default:
      return date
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

function addUnits(date: Date, unit: TimeUnit, amount: number) {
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
}

export function getBarPosition(
  startDate: string | null,
  dueDate: string | null,
  units: Date[],
  unit: TimeUnit
): BarPosition | undefined {
  if (!startDate || !dueDate || !units.length) return undefined

  const itemStart = parseISO(startDate)
  const itemEnd = parseISO(dueDate)
  const firstUnit = units[0]
  const lastUnit = getExclusiveEnd(units[units.length - 1], unit)

  if (itemEnd < firstUnit || itemStart > lastUnit) return undefined

  let startIndex = -1
  let endIndex = -1

  units.forEach((unitDate, index) => {
    if (inRange(unit, itemStart, unitDate) && startIndex === -1) startIndex = index
    if (inRange(unit, itemEnd, unitDate)) endIndex = index
  })

  if (startIndex === -1) startIndex = 0
  if (endIndex === -1) endIndex = units.length - 1

  const span = endIndex - startIndex + 1

  return {
    left: `${(startIndex / units.length) * 100}%`,
    width: `${(span / units.length) * 100}%`,
    startIndex,
    endIndex
  }
}

export function useGanttTimeline(unit: TimeUnit) {
  const ref = useRef<HTMLDivElement>(null)

  const [range, setRange] = useState(() => ({ start: startOfYear(new Date()), end: endOfYear(new Date()) }))

  // Bumped only by goToday — lets the auto-scroll effect below tell "range reset by the Today
  // button" apart from "range shifted by prev/next", which must NOT re-trigger a scroll.
  const [resetToken, setResetToken] = useState(0)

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
      const step = { day: 7, week: 4, month: 3, quarter: 2 }[unit] * (direction === 'prev' ? -1 : 1)

      setRange(current => ({ start: addUnits(current.start, unit, step), end: addUnits(current.end, unit, step) }))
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

  // Resets the visible window back to the current year and re-centers on today — unlike
  // `scrollToday`, which only scrolls within whatever range is already loaded, so it couldn't
  // bring today back into view once prev/next had shifted today outside (or far from the
  // center of) that range.
  const goToday = useCallback(() => {
    setRange({ start: startOfYear(new Date()), end: endOfYear(new Date()) })
    setResetToken(token => token + 1)
  }, [])

  const scrollTodayRef = useRef(scrollToday)

  scrollTodayRef.current = scrollToday

  // Re-centers on today when the component mounts, the zoom level changes, or goToday resets
  // the range — but not on every `units` recompute, otherwise prev/next navigation would
  // immediately get scrolled back to today.
  useEffect(() => {
    const id = requestAnimationFrame(() => scrollTodayRef.current())

    return () => cancelAnimationFrame(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unit, resetToken])

  return { ref, units, navigate, scrollToday, goToday }
}

export function getUnitLabel(date: Date, unit: TimeUnit) {
  switch (unit) {
    case 'day':
      return format(date, `EEE, ${isSameYear(date, new Date()) ? 'MMM d' : "MMM d ''yy"}`)
    case 'week':
      return `${format(date, 'MMM d')} - ${format(getExclusiveEnd(date, 'week'), isSameYear(date, new Date()) ? 'MMM d' : "MMM d ''yy")}`
    case 'month':
      return format(date, 'MMMM yyyy')
    case 'quarter':
      return `Q${format(date, 'q yyyy')}`
  }
}

export function isTodayColumn(unit: TimeUnit, date: Date) {
  return inRange(unit, new Date(), date)
}

export const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)
