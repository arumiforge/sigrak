'use client'

// React Imports
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

// Third-party Imports
import {
  addMonths,
  addWeeks,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  getISOWeek,
  isSameDay,
  isSameMonth,
  isSameYear,
  parseISO,
  startOfMonth,
  startOfWeek
} from 'date-fns'

export type TimeUnit = 'week' | 'month'

export type BarPosition = { left: string; width: string; startIndex: number; endIndex: number }

export const TIMELINE_HEADER_HEIGHT = 'h-14'
export const RESOURCE_ROW_HEIGHT = 'h-16'
export const GROUP_ROW_HEIGHT = 'h-11'
export const DAY_WIDTH_PX = 56

export const ZOOM_LEVELS = [36, 48, 56, 72, 96, 128]
export const DEFAULT_ZOOM_INDEX = ZOOM_LEVELS.indexOf(DAY_WIDTH_PX)

export const COLUMNS_MENU_SPACER = 'size-6 shrink-0'

export const GANTT_ROW_MIN_WIDTH = 'min-w-0'

// Compact two-line bookings with consistent spacing between stacked lanes.
export const LANE_HEIGHT_PX = 60
export const LANE_GAP_PX = 8

// A booking spanning very few days (or a heavily zoomed-out view) would otherwise render
// too narrow to fit its own content — floor it to a legible pixel width instead of letting
// the card's internal layout overflow/collide with neighboring bars.
export const MIN_BAR_WIDTH_PX = 128

export function getRowHeightPx(laneCount: number) {
  return Math.max(1, laneCount) * (LANE_HEIGHT_PX + LANE_GAP_PX) + LANE_GAP_PX
}

export function getLaneTop(laneIndex: number) {
  return LANE_GAP_PX + laneIndex * (LANE_HEIGHT_PX + LANE_GAP_PX)
}

// Greedily packs bookings that overlap in date range onto separate lanes (classic interval
// scheduling) so overlapping bars stack in parallel instead of visually colliding.
export function assignLanes(bookings: { id: string; startDate: string; dueDate: string }[]) {
  const sorted = [...bookings].sort((a, b) => a.startDate.localeCompare(b.startDate))
  const laneEnds: string[] = []
  const laneOf = new Map<string, number>()

  sorted.forEach(booking => {
    let lane = laneEnds.findIndex(end => end < booking.startDate)

    if (lane === -1) {
      lane = laneEnds.length
      laneEnds.push(booking.dueDate)
    } else {
      laneEnds[lane] = booking.dueDate
    }

    laneOf.set(booking.id, lane)
  })

  return { laneOf, laneCount: Math.max(laneEnds.length, 1) }
}

export type WeekBand = { key: string; label: string; days: Date[] }

function getRange(anchor: Date, unit: TimeUnit) {
  if (unit === 'week')
    return { start: startOfWeek(anchor, { weekStartsOn: 1 }), end: endOfWeek(anchor, { weekStartsOn: 1 }) }

  return { start: startOfMonth(anchor), end: endOfMonth(anchor) }
}

export function useGanttTimeline(unit: TimeUnit) {
  const ref = useRef<HTMLDivElement>(null)
  const [anchor, setAnchor] = useState(() => new Date())

  const range = useMemo(() => getRange(anchor, unit), [anchor, unit])
  const days = useMemo(() => eachDayOfInterval(range), [range])

  const weekBands = useMemo<WeekBand[]>(() => {
    const bands: WeekBand[] = []

    days.forEach(day => {
      const weekStart = startOfWeek(day, { weekStartsOn: 1 })
      const weekEnd = endOfWeek(day, { weekStartsOn: 1 })
      const key = weekStart.toISOString()
      const sameMonth = isSameMonth(weekStart, weekEnd)
      const label = `W${getISOWeek(weekStart)} ${format(weekStart, 'MMM d')} - ${format(weekEnd, sameMonth ? 'd' : 'MMM d')}`

      const existing = bands.find(band => band.key === key)

      if (existing) existing.days.push(day)
      else bands.push({ key, label, days: [day] })
    })

    return bands
  }, [days])

  const navigate = useCallback(
    (direction: 'prev' | 'next') => {
      const step = direction === 'prev' ? -1 : 1

      setAnchor(current => (unit === 'week' ? addWeeks(current, step) : addMonths(current, step)))
    },
    [unit]
  )

  const goToday = useCallback(() => setAnchor(new Date()), [])

  const scrollToday = useCallback(() => {
    if (!ref.current) return

    const todayIndex = days.findIndex(day => isSameDay(day, new Date()))

    if (todayIndex > -1) {
      const containerWidth = ref.current.clientWidth
      const scrollWidth = ref.current.scrollWidth
      const scrollPosition = (todayIndex / days.length) * scrollWidth - containerWidth / 3

      ref.current.scrollTo({ left: scrollPosition, behavior: 'smooth' })
    }
  }, [days])

  useEffect(() => {
    const id = requestAnimationFrame(() => scrollToday())

    return () => cancelAnimationFrame(id)
  }, [scrollToday])

  const label = useMemo(() => format(anchor, unit === 'week' ? "'Week of' MMM d, yyyy" : 'MMMM yyyy'), [anchor, unit])

  return { ref, days, weekBands, navigate, goToday, scrollToday, label }
}

export function getBarPosition(startDate: string, dueDate: string, days: Date[]): BarPosition | undefined {
  if (!days.length) return undefined

  const itemStart = parseISO(startDate)
  const itemEnd = parseISO(dueDate)

  const firstDay = days[0]
  const lastDay = days[days.length - 1]

  if (itemEnd < firstDay || itemStart > lastDay) return undefined

  let startIndex = days.findIndex(day => isSameDay(day, itemStart) || day > itemStart)

  if (startIndex === -1) startIndex = 0
  if (itemStart < firstDay) startIndex = 0

  let endIndex = -1

  days.forEach((day, index) => {
    if (day <= itemEnd) endIndex = index
  })

  if (endIndex === -1) endIndex = days.length - 1

  const span = Math.max(endIndex - startIndex + 1, 1)

  return {
    left: `${(startIndex / days.length) * 100}%`,
    width: `${(span / days.length) * 100}%`,
    startIndex,
    endIndex
  }
}

export function isTodayColumn(date: Date) {
  return isSameDay(date, new Date())
}

export function getDayLabel(date: Date) {
  return { weekday: format(date, 'EEE'), day: format(date, isSameYear(date, new Date()) ? 'd' : "d MMM ''yy") }
}

export const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)
