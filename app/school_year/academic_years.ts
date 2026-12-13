import { DateTime } from 'luxon'
import AcademicYear from './models/academic_year.js'
import SchoolClass from './models/school_class.js'
import { SchoolYearRuleError } from './errors.js'

const ZONE = 'Asia/Jakarta'

/**
 * Academic years (D-241): the name follows the start date, a year lasts
 * at most 12 months and never overlaps another year of the school, the
 * form suggests the year after the latest one, and a year with classes
 * cannot be deleted. A closed year is read-only (D-318).
 *
 * Every function here runs inside a tenant transaction of the school.
 */

export interface YearDates {
  startsOn: DateTime
  evenSemesterStartsOn: DateTime
  endsOn: DateTime
}

/** `2026-07-13` → `2026/2027`. */
export function yearName(startsOn: DateTime) {
  return `${startsOn.year}/${startsOn.year + 1}`
}

/** Today in WIB (D-165), as a date. */
export function today(now: DateTime = DateTime.now()) {
  return now.setZone(ZONE).startOf('day')
}

/** `MM-DD` in `year`; 29 February in a non-leap year becomes 28 February. */
function dayIn(year: number, monthDay: string) {
  const [month, day] = monthDay.split('-').map(Number)
  const first = DateTime.fromObject({ year, month, day: 1 }, { zone: ZONE })
  return first.set({ day: Math.min(day, first.daysInMonth ?? day) })
}

/**
 * Dates the form suggests: the year after the latest one, else the
 * school year that holds today. The first day and the start of
 * semester 2 come from `school_year.default_start` and
 * `school_year.even_semester_default_start` (read by the caller; 1 July
 * and 1 January by default); the year ends the day before the next
 * start.
 */
export function suggestedDates(
  latest: YearDates | null,
  now = today(),
  defaults: { yearStart: string; evenSemesterStart: string } = {
    yearStart: '07-01',
    evenSemesterStart: '01-01',
  }
): YearDates {
  let start: DateTime
  if (latest) {
    start = dayIn(latest.startsOn.year + 1, defaults.yearStart)
    if (start <= latest.endsOn) start = latest.endsOn.plus({ days: 1 })
  } else {
    const thisYear = dayIn(now.year, defaults.yearStart)
    start = thisYear <= now ? thisYear : dayIn(now.year - 1, defaults.yearStart)
  }
  let even = dayIn(start.year, defaults.evenSemesterStart)
  if (even <= start) even = dayIn(start.year + 1, defaults.evenSemesterStart)
  let next = dayIn(start.year + 1, defaults.yearStart)
  if (next <= start) next = dayIn(start.year + 2, defaults.yearStart)
  return {
    startsOn: start,
    evenSemesterStartsOn: even,
    endsOn: next.minus({ days: 1 }),
  }
}

/**
 * The "current" year (D-241): the one that holds today, else the next
 * one, else the latest. `years` in any order.
 */
export function currentYear<T extends YearDates>(years: T[], now = today()): T | null {
  const sorted = [...years].sort((a, b) => a.startsOn.toMillis() - b.startsOn.toMillis())
  const date = now.toISODate()!
  return (
    sorted.find((year) => year.startsOn.toISODate()! <= date && date <= year.endsOn.toISODate()!) ??
    sorted.find((year) => year.startsOn.toISODate()! > date) ??
    sorted.at(-1) ??
    null
  )
}

/** The school's years, oldest first. */
export function yearsOfSchool() {
  return AcademicYear.query().orderBy('starts_on', 'asc')
}

/**
 * The latest year of the school that starts before `target` (the source
 * of a class copy, D-246).
 */
export function previousYear(target: AcademicYear) {
  return AcademicYear.query()
    .where('starts_on', '<', target.startsOn.toISODate()!)
    .whereNot('id', target.id)
    .orderBy('starts_on', 'desc')
    .first()
}

export function refuseClosed(year: AcademicYear) {
  if (year.isClosed) {
    throw new SchoolYearRuleError(null, 'classes.errors.year_closed', { year: year.name })
  }
}

/**
 * Checks the dates and saves a new year, or changes `existing`.
 */
export async function saveAcademicYear(dates: YearDates, existing?: AcademicYear) {
  if (existing) refuseClosed(existing)

  const { startsOn, evenSemesterStartsOn, endsOn } = dates
  if (!(startsOn < evenSemesterStartsOn)) {
    throw new SchoolYearRuleError('even_semester_starts_on', 'classes.errors.even_after_start')
  }
  if (!(evenSemesterStartsOn < endsOn)) {
    throw new SchoolYearRuleError('ends_on', 'classes.errors.end_after_even')
  }
  if (!(endsOn < startsOn.plus({ years: 1 }))) {
    throw new SchoolYearRuleError('ends_on', 'classes.errors.at_most_a_year')
  }

  const name = yearName(startsOn)
  const others = () => {
    const query = AcademicYear.query()
    if (existing) query.whereNot('id', existing.id)
    return query
  }
  const overlap = await others()
    .where('starts_on', '<=', endsOn.toISODate()!)
    .where('ends_on', '>=', startsOn.toISODate()!)
    .first()
  if (overlap) {
    throw new SchoolYearRuleError('starts_on', 'classes.errors.year_overlap', {
      year: overlap.name,
    })
  }
  const sameName = await others().where('name', name).first()
  if (sameName) {
    throw new SchoolYearRuleError('starts_on', 'classes.errors.year_name_taken', { year: name })
  }

  const year = existing ?? new AcademicYear()
  year.merge({ name, startsOn, evenSemesterStartsOn, endsOn })
  await year.save()
  return year
}

/**
 * Deletes a year without classes (D-241).
 */
export async function deleteAcademicYear(year: AcademicYear) {
  refuseClosed(year)
  const hasClasses = await SchoolClass.query().where('academic_year_id', year.id).first()
  if (hasClasses) {
    throw new SchoolYearRuleError(null, 'classes.errors.year_has_classes', { year: year.name })
  }
  await year.delete()
}
