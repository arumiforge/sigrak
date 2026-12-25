import { currentYear, today, yearsOfSchool } from '../school_year/academic_years.js'
import type AcademicYear from '../school_year/models/academic_year.js'

/**
 * The school year the pupil pages and the import speak of: the one that
 * holds today, else the next one; null when every year is over. Runs in
 * the school's tenant transaction.
 */
export async function runningYear(now = today()): Promise<AcademicYear | null> {
  const year = currentYear(await yearsOfSchool(), now)
  return year && year.endsOn.toISODate()! >= now.toISODate()! ? year : null
}

/**
 * The day (`YYYY-MM-DD`) a pupil's class is read on: today, or the first
 * day of a year that has not started, since the import places pupils
 * from that day (D-687).
 */
export function rollDate(year: AcademicYear | null, now = today()): string {
  const date = now.toISODate()!
  const start = year?.startsOn.toISODate()
  return start && start > date ? start : date
}
