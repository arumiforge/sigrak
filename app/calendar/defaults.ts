import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import { settings } from '#configuration/settings'
import type { CalendarDefaults } from './frame.js'

const KEYS = [
  'school_year.default_start',
  'school_year.even_semester_default_start',
  'calendar.default_school_days_per_week',
  'calendar.exam_on_national_holiday',
] as const

/**
 * The calendar and school-year fallbacks set in the console (RS-73,
 * settings-inventory.md "Calendar and school year"; `CalendarDefaults`
 * in frame.ts). Global and region levels, so a school reads the value
 * of its own area: the values in force for a school, or the global
 * ones without one.
 */
export async function calendarDefaults(
  context: { schoolId?: number | null; client?: QueryClientContract } = {}
): Promise<CalendarDefaults> {
  const values = await settings.getMany(KEYS, context)
  return {
    yearStart: values['school_year.default_start'] as string,
    evenSemesterStart: values['school_year.even_semester_default_start'] as string,
    schoolDaysPerWeek: values['calendar.default_school_days_per_week'] === 5 ? 5 : 6,
    examOnHoliday: values['calendar.exam_on_national_holiday'] === 'warning' ? 'warning' : 'error',
  }
}

/** Hosts whose `https://` pages count as official evidence (D-254). */
export async function officialSourceHosts(): Promise<string[]> {
  return settings.get<string[]>('calendar.official_source_hosts')
}
