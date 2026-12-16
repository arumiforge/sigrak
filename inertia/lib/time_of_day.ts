/**
 * A time of day in the 24-hour Indonesian format (D-590): people read
 * and type `07.30`; the registry stores `HH:MM` (`time_of_day` of
 * app/configuration/types.ts). The browser's time input is not used,
 * since it shows AM/PM on some systems. Only plain code, so the unit
 * tests load this file in Node.
 */

/** `7.30`, `07.30`, `07:30`; digits only (`730`, `0730`) for a numeric keypad without a dot. */
const TYPED = /^(\d{1,2})[.:](\d{2})$|^(\d{1,2})(\d{2})$/

/** The stored `HH:MM` of what a person typed, or null when it is no time of day. */
export function parseTimeOfDay(input: string): string | null {
  const match = TYPED.exec(input.trim())
  if (!match) return null
  const hour = Number(match[1] ?? match[3])
  const minute = Number(match[2] ?? match[4])
  if (hour > 23 || minute > 59) return null
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
}

/** A stored `HH:MM` as people read it, `07.30`; anything else stays as it is. */
export function timeOfDayText(value: string): string {
  return /^\d{2}:\d{2}$/.test(value) ? value.replace(':', '.') : value
}

/** What the field shows after the person leaves it: `730` becomes `07.30`; a bad time stays. */
export function tidyTimeOfDay(input: string): string {
  const parsed = parseTimeOfDay(input)
  return parsed ? timeOfDayText(parsed) : input
}
