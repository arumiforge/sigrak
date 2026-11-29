'use client'

// React Imports
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

// Third-party Imports
import {
  addMonths,
  addWeeks,
  differenceInCalendarDays,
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

// Type Imports
import type { GanttStepKind } from '@/components/shadcn-studio/blocks/gantt-chart-04/content/gantt-configs'

export type TimeUnit = 'week' | 'month'

export type StepLayout = { startIndex: number; endIndex: number }

export type WeekBand = { key: string; label: string; days: Date[] }

export const HEADER_HEIGHT = 'h-14'
export const ROW_HEIGHT = 'h-12'
export const ROW_HEIGHT_PX = 48
export const BAR_HEIGHT_PX = 32
export const MILESTONE_SIZE_PX = 28

export const ZOOM_LEVELS = [32, 40, 48, 64, 88, 120]
export const DEFAULT_ZOOM_INDEX = 2

export const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

export function getDayIndex(date: string, firstDay: Date) {
  return differenceInCalendarDays(parseISO(date), firstDay)
}

export function getDurationDays(startDate: string, endDate: string) {
  return differenceInCalendarDays(parseISO(endDate), parseISO(startDate)) + 1
}

export function getStepBounds(kind: GanttStepKind, layout: StepLayout, dayWidthPx: number) {
  if (kind === 'milestone') {
    const center = (layout.startIndex + 0.5) * dayWidthPx

    return { left: center - MILESTONE_SIZE_PX / 2, right: center + MILESTONE_SIZE_PX / 2 }
  }

  return { left: layout.startIndex * dayWidthPx, right: (layout.endIndex + 1) * dayWidthPx }
}

export function isTodayColumn(date: Date) {
  return isSameDay(date, new Date())
}

export function getDayLabel(date: Date) {
  return { weekday: format(date, 'EEE'), day: format(date, isSameYear(date, new Date()) ? 'd' : "d MMM ''yy") }
}

function getRange(anchor: Date, unit: TimeUnit) {
  if (unit === 'week')
    return { start: startOfWeek(anchor, { weekStartsOn: 1 }), end: endOfWeek(anchor, { weekStartsOn: 1 }) }

  return { start: startOfMonth(anchor), end: endOfMonth(anchor) }
}

export function useGanttTimeline(unit: TimeUnit) {
  // States
  const [anchor, setAnchor] = useState(() => new Date())

  // Refs
  const ref = useRef<HTMLDivElement>(null)

  // Vars
  const range = useMemo(() => getRange(anchor, unit), [anchor, unit])
  const days = useMemo(() => eachDayOfInterval(range), [range])

  const weekBands = useMemo<WeekBand[]>(() => {
    const bands: WeekBand[] = []

    days.forEach(day => {
      const weekStart = startOfWeek(day, { weekStartsOn: 1 })
      const weekEnd = endOfWeek(day, { weekStartsOn: 1 })
      const key = weekStart.toISOString()
      const sameMonth = isSameMonth(weekStart, weekEnd)
      const label = `W${getISOWeek(weekStart)} · ${format(weekStart, 'MMM d')} – ${format(weekEnd, sameMonth ? 'd' : 'MMM d')}`
      const existing = bands.find(band => band.key === key)

      if (existing) existing.days.push(day)
      else bands.push({ key, label, days: [day] })
    })

    return bands
  }, [days])

  const label = useMemo(() => format(anchor, unit === 'week' ? "'Week of' MMM d, yyyy" : 'MMMM yyyy'), [anchor, unit])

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
      const scrollPosition = (todayIndex / days.length) * ref.current.scrollWidth - ref.current.clientWidth / 3

      ref.current.scrollTo({ left: scrollPosition, behavior: 'smooth' })
    }
  }, [days])

  useEffect(() => {
    const id = requestAnimationFrame(() => scrollToday())

    return () => cancelAnimationFrame(id)
  }, [scrollToday])

  return { ref, days, weekBands, navigate, goToday, label }
}
