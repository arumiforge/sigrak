import { DateTime } from 'luxon'
import type { RegionChangeApplyFrom } from '#models/region_change_review'

const ZONE = 'Asia/Jakarta'

/**
 * Today in WIB as "YYYY-MM-DD" (D-165).
 */
export function todayInJakarta(now: DateTime = DateTime.now()) {
  return now.setZone(ZONE).toISODate()!
}

/**
 * First day of the next school year. `start` is the first day as
 * `MM-DD` (`school_year.default_start`, read by the caller, 1 July by
 * default): this year's when it is still to come, else next year's.
 * Until R1-06 stores school years this day stands for the start; the
 * region calendars start a little later (Jawa Tengah 2026/2027: 13 July),
 * and nothing happens at school in between.
 */
export function nextSchoolYearStart(today: string, start = '07-01') {
  const date = DateTime.fromISO(today, { zone: ZONE })
  const [month, day] = start.split('-').map(Number)
  const at = (year: number) => {
    const first = DateTime.fromObject({ year, month, day: 1 }, { zone: ZONE })
    return first.set({ day: Math.min(day, first.daysInMonth ?? day) })
  }
  const thisYear = at(date.year)
  return (thisYear > date ? thisYear : at(date.year + 1)).toISODate()!
}

/**
 * The day an accepted region change takes effect (D-466): the next day,
 * or the first day of the next school year.
 */
export function effectiveOn(applyFrom: RegionChangeApplyFrom, today: string, start = '07-01') {
  if (applyFrom === 'next_school_year') return nextSchoolYearStart(today, start)
  return DateTime.fromISO(today, { zone: ZONE }).plus({ days: 1 }).toISODate()!
}
