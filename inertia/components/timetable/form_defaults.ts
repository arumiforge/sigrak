/**
 * Timetable values that come from the settings (RS-73): the weekdays
 * shown (`timetable.weekdays`), the minutes of a new opening row
 * (`timetable.opening_minutes`) and the scope a new draft starts with
 * (`timetable.compose.default_scope`). The constants are the defaults of
 * D-262, used when a page gets no value. Pure functions, so the unit
 * tests load this file directly.
 */

/** Days a timetable row can fall on: Monday (1) to Saturday (6), D-262. */
export const WEEKDAYS = [1, 2, 3, 4, 5, 6] as const

/** Minutes of a new opening row (D-262). */
export const OPENING_MINUTES = 30

export type DraftScope = 'all' | 'one'

export type TimetableFormDefaults = {
  weekdays: number[]
  openingMinutes: number
  draftScope: DraftScope
}

const SUPPORTED = new Set<number>(WEEKDAYS)

/**
 * The days a page lists: the setting's days, plus any day that already
 * holds something (`extra`), so a row on a day left out is never hidden.
 * Days the timetable cannot hold (Sunday) are dropped; with nothing left,
 * Monday to Saturday.
 */
export function shownWeekdays(
  weekdays: readonly number[] | null | undefined,
  extra: readonly number[] = []
): number[] {
  const chosen = (weekdays ?? []).filter((day) => SUPPORTED.has(day))
  const base = chosen.length > 0 ? chosen : [...WEEKDAYS]
  const days = new Set([...base, ...extra.filter((day) => SUPPORTED.has(day))])
  return [...days].sort((a, b) => a - b)
}

/** Minutes a new opening row starts with. */
export function openingMinutesOf(defaults: Partial<TimetableFormDefaults> | null | undefined) {
  const minutes = defaults?.openingMinutes
  return typeof minutes === 'number' && minutes > 0 ? minutes : OPENING_MINUTES
}

/**
 * The target a new draft starts with: every class, or the first class
 * when the setting says `one` (and the year has a class).
 */
export function defaultDraftTarget(
  scope: DraftScope | null | undefined,
  classes: readonly { publicId: string }[]
) {
  return scope === 'one' && classes.length > 0 ? classes[0].publicId : 'all'
}
