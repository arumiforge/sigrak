import { registry } from '#configuration/registry'
import { settings } from '#configuration/settings'
import { defaultOf } from '#configuration/types'
import { SchoolContext } from '#tenancy/school_context'
import type { GeneratorRules } from './draft_generator.js'
import { parseClock } from './time.js'
import { weekdays, type DayFrame, type Preferences } from './types.js'

/**
 * Timetable values set in the console (RS-73, settings-inventory.md
 * "Timetable"). Each read names the school of the open tenant
 * transaction, so the school's own value (operator) or its area's wins
 * over the global one; outside a school the global value applies.
 */

function context() {
  return { schoolId: SchoolContext.schoolId() }
}

type StoredFrame = {
  start: string
  days: { weekday: number; lessons: number; ceremony_minutes: number }[]
  breaks: { after_lesson: number; minutes: number }[]
}

type StoredPreferences = {
  max_consecutive: boolean
  pjok_morning: boolean
  core_early: boolean
  spread_week: boolean
  no_split_break: boolean
}

/** `timetable.default_frame` as the timetable's own frame; a weekday left out has no lessons. */
export function frameOfSetting(value: StoredFrame): DayFrame {
  const startsAt = parseClock(value.start) ?? 7 * 60
  return {
    days: weekdays.map((weekday) => {
      const day = value.days.find((row) => row.weekday === weekday)
      if (!day) return { weekday, startsAt, lessons: 0, opening: null }
      return {
        weekday,
        startsAt,
        lessons: day.lessons,
        opening:
          day.ceremony_minutes > 0
            ? { kind: 'ceremony' as const, label: null, minutes: day.ceremony_minutes }
            : null,
      }
    }),
    breaks: value.breaks
      .map((row) => ({ afterLesson: row.after_lesson, minutes: row.minutes }))
      .sort((a, b) => a.afterLesson - b.afterLesson),
  }
}

function preferencesOf(prefs: StoredPreferences): Preferences {
  return {
    maxConsecutive: prefs.max_consecutive,
    pjokMorning: prefs.pjok_morning,
    coreEarly: prefs.core_early,
    spreadWeek: prefs.spread_week,
    noSplitBreak: prefs.no_split_break,
  }
}

/** The registry defaults of the frame and switches, without reading any value (staging data). */
export function builtInTimetableSettings() {
  return {
    frame: frameOfSetting(defaultOf(registry.get('timetable.default_frame')) as StoredFrame),
    preferences: preferencesOf(
      defaultOf(registry.get('timetable.default_preferences')) as StoredPreferences
    ),
  }
}

/**
 * The frame and switches used until the operator saves the school's
 * own (`timetable.default_frame`, `timetable.default_preferences`; D-262).
 */
export async function defaultTimetableSettings(): Promise<{
  frame: DayFrame
  preferences: Preferences
}> {
  const values = await settings.getMany(
    ['timetable.default_frame', 'timetable.default_preferences'],
    context()
  )
  return {
    frame: frameOfSetting(values['timetable.default_frame'] as StoredFrame),
    preferences: preferencesOf(values['timetable.default_preferences'] as StoredPreferences),
  }
}

/**
 * The thresholds of the soft preferences for the draft generator
 * (`timetable.max_consecutive_jp`, `timetable.pjok_latest_end`,
 * `timetable.core_subjects`).
 */
export async function generatorRules(): Promise<GeneratorRules> {
  const values = await settings.getMany(
    ['timetable.max_consecutive_jp', 'timetable.pjok_latest_end', 'timetable.core_subjects'],
    context()
  )
  const max = values['timetable.max_consecutive_jp'] as {
    default: number
    by_subject: Record<string, number>
  }
  return {
    maxConsecutive: { default: max.default, bySubject: { ...max.by_subject } },
    pjokLatestEnd: parseClock(values['timetable.pjok_latest_end'] as string) ?? 10 * 60,
    coreSubjects: [...(values['timetable.core_subjects'] as string[])],
  }
}

/** Drafts kept per school; older ones are removed (`timetable.kept_drafts`, D-381). */
export async function keptDrafts(): Promise<number> {
  return settings.get<number>('timetable.kept_drafts')
}

/**
 * Form values for the timetable pages: the weekdays shown
 * (`timetable.weekdays`), the minutes of a new opening row
 * (`timetable.opening_minutes`) and the scope a new draft starts with
 * (`timetable.compose.default_scope`).
 */
export async function timetableFormDefaults(): Promise<{
  weekdays: number[]
  openingMinutes: number
  draftScope: 'all' | 'one'
}> {
  const values = await settings.getMany(
    ['timetable.weekdays', 'timetable.opening_minutes', 'timetable.compose.default_scope'],
    context()
  )
  return {
    weekdays: [...new Set(values['timetable.weekdays'] as number[])].sort((a, b) => a - b),
    openingMinutes: values['timetable.opening_minutes'] as number,
    draftScope: values['timetable.compose.default_scope'] === 'one' ? 'one' : 'all',
  }
}
