import type { ResolvedItem } from '../layers/resolver/resolve_core.js'
import { evenSemesterStart, schoolYearBounds } from '../layers/school_years.js'
import type { CalendarValue, FrameKey } from './types.js'

/**
 * The school-year frame a calendar counts in (D-259, D-323): first day,
 * start of semester 2, last day and school days per week.
 *
 * Each value comes from the nearest layer that sets it as a `setting`
 * item (the Jawa Tengah kaldik sets all four, mandatory for its
 * schools, D-466). Without one, the school's academic year (R1-06)
 * gives the dates; without that, the console defaults (`CalendarDefaults`:
 * 1 July – 30 June with semester 2 from 1 January, 6 days per week,
 * D-323) until the timetable (R1-09) gives each class its own days.
 */
export interface CalendarFrame {
  startsOn: string
  evenSemesterStartsOn: string
  endsOn: string
  schoolDaysPerWeek: 5 | 6
  /** Where the dates came from. */
  source: 'layer' | 'academic_year' | 'default'
  /** The frame item that set the first day, for its source badge. */
  sourceItem: ResolvedItem<CalendarValue> | null
  /** The school's academic year differs from an official frame (shown to the operator). */
  academicYearDiffers: boolean
}

export interface YearDates {
  startsOn: string
  evenSemesterStartsOn: string
  endsOn: string
}

/**
 * The fallbacks set in the console (RS-73: `school_year.default_start`,
 * `school_year.even_semester_default_start`,
 * `calendar.default_school_days_per_week`,
 * `calendar.exam_on_national_holiday`), read by `calendarDefaults` in
 * defaults.ts. They apply only where no layer `FRAME-…` item and no
 * academic year gives a value (D-259).
 */
export interface CalendarDefaults {
  /** `MM-DD`, first day of a school year. */
  yearStart: string
  /** `MM-DD`, first day of semester 2. */
  evenSemesterStart: string
  schoolDaysPerWeek: 5 | 6
  /**
   * Whether an STS or SAS on a national holiday is refused or only
   * warned about (D-260); joint leave is always refused.
   */
  examOnHoliday: 'error' | 'warning'
}

/** The registry defaults, for pure code and tests that read no settings. */
export const BUILT_IN_CALENDAR_DEFAULTS: CalendarDefaults = {
  yearStart: '07-01',
  evenSemesterStart: '01-01',
  schoolDaysPerWeek: 6,
  examOnHoliday: 'warning',
}

export function frameOf(
  items: ResolvedItem<CalendarValue>[],
  academicYear: YearDates | null,
  schoolYear: string,
  defaults: CalendarDefaults = BUILT_IN_CALENDAR_DEFAULTS
): CalendarFrame {
  const settings = new Map<string, ResolvedItem<CalendarValue>>()
  for (const item of items) {
    if (item.value.kind === 'setting' && item.value.settingValue !== null) {
      settings.set(item.itemKey, item)
    }
  }
  const setting = (key: FrameKey) => settings.get(key)?.value.settingValue ?? null
  const bounds = schoolYearBounds(schoolYear, defaults.yearStart)
  const fallback: YearDates = academicYear ?? {
    startsOn: bounds.startsOn,
    evenSemesterStartsOn: evenSemesterStart(
      schoolYear,
      defaults.yearStart,
      defaults.evenSemesterStart
    ),
    endsOn: bounds.endsOn,
  }

  const startsOn = setting('FRAME-starts_on') ?? fallback.startsOn
  const evenSemesterStartsOn =
    setting('FRAME-even_semester_starts_on') ?? fallback.evenSemesterStartsOn
  const endsOn = setting('FRAME-ends_on') ?? fallback.endsOn
  const days =
    Number(setting('FRAME-school_days_per_week') ?? defaults.schoolDaysPerWeek) === 5 ? 5 : 6
  const fromLayer = settings.has('FRAME-starts_on') || settings.has('FRAME-ends_on')

  return {
    startsOn,
    evenSemesterStartsOn,
    endsOn,
    schoolDaysPerWeek: days,
    source: fromLayer ? 'layer' : academicYear ? 'academic_year' : 'default',
    sourceItem: settings.get('FRAME-starts_on') ?? null,
    academicYearDiffers:
      fromLayer &&
      academicYear !== null &&
      (academicYear.startsOn !== startsOn ||
        academicYear.evenSemesterStartsOn !== evenSemesterStartsOn ||
        academicYear.endsOn !== endsOn),
  }
}

/** Weekdays with lessons (ISO 1 Monday … 6 Saturday) for a 5- or 6-day week. */
export function schoolWeekdays(daysPerWeek: 5 | 6) {
  return new Set(daysPerWeek === 5 ? [1, 2, 3, 4, 5] : [1, 2, 3, 4, 5, 6])
}
