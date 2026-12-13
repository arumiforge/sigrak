import { DateTime } from 'luxon'
import { isSchoolYear, schoolYearStart } from '../curriculum/school_year.js'

const ZONE = 'Asia/Jakarta'

/**
 * School-year helpers for the layer model. A school year runs from
 * 1 July to 30 June until R1-06 stores real school years with their own
 * dates (the same stand-in as app/regions/effective_dates.ts).
 */
export function todayIso(now: DateTime = DateTime.now()) {
  return now.setZone(ZONE).toISODate()!
}

export function schoolYearOf(date: string) {
  const day = DateTime.fromISO(date, { zone: ZONE })
  const start = day.month >= 7 ? day.year : day.year - 1
  return `${start}/${start + 1}`
}

export function currentSchoolYear(now: DateTime = DateTime.now()) {
  return schoolYearOf(todayIso(now))
}

/**
 * `MM-DD` in `year` as an ISO date; 29 February in a non-leap year
 * becomes 28 February.
 */
export function dayInYear(year: number, monthDay: string) {
  const [month, day] = monthDay.split('-').map(Number)
  const first = DateTime.fromObject({ year, month, day: 1 }, { zone: ZONE })
  return first.set({ day: Math.min(day, first.daysInMonth ?? day) }).toISODate()!
}

/**
 * First and last day of a school year. `start` is the first day as
 * `MM-DD` (`school_year.default_start`, read by the caller; the layer
 * model keeps 1 July); the year ends the day before the next start.
 */
export function schoolYearBounds(schoolYear: string, start = '07-01') {
  const year = schoolYearStart(schoolYear)
  const startsOn = dayInYear(year, start)
  const endsOn = DateTime.fromISO(dayInYear(year + 1, start), { zone: ZONE })
    .minus({ days: 1 })
    .toISODate()!
  return { startsOn, endsOn }
}

/**
 * First day of semester 2 in a school year: the first `evenStart`
 * (`MM-DD`) after the year's first day.
 */
export function evenSemesterStart(schoolYear: string, start = '07-01', evenStart = '01-01') {
  const year = schoolYearStart(schoolYear)
  return evenStart > start ? dayInYear(year, evenStart) : dayInYear(year + 1, evenStart)
}

/**
 * The day a resolution is read for: today when it falls inside the
 * school year, else the year's first day (a coming year) or last day (a
 * past one).
 */
export function resolutionDay(schoolYear: string, today = todayIso()) {
  const { startsOn, endsOn } = schoolYearBounds(schoolYear)
  if (today < startsOn) return startsOn
  if (today > endsOn) return endsOn
  return today
}

/**
 * True when a package's school-year range covers `schoolYear`.
 */
export function coversSchoolYear(from: string, to: string | null, schoolYear: string) {
  const year = schoolYearStart(schoolYear)
  return schoolYearStart(from) <= year && (to === null || year <= schoolYearStart(to))
}

export { isSchoolYear }
