import { DateTime } from 'luxon'

/**
 * Cell values of an import sheet read back per D-150: text, digits kept
 * as text, "Ya"/"Tidak", enum labels, and `dd/mm/yyyy` or real date
 * cells. Each parser answers a value or a reason (`<import>.import.
 * reasons.<reason>` in the import's lang file); none of them throws.
 */

/** A number cell as the file wrote it (`"12345678"`, `"1.5"`), so digits keep their text. */
export class NumberText {
  constructor(readonly text: string) {}
}

export type Cell = string | NumberText | boolean | Date | null

export type Parsed<T> =
  { ok: true; value: T } | { ok: false; reason: string; params?: Record<string, string | number> }

const ok = <T>(value: T): Parsed<T> => ({ ok: true, value })
const refuse = <T>(reason: string, params?: Record<string, string | number>): Parsed<T> =>
  params ? { ok: false, reason, params } : { ok: false, reason }

const SPACES = /[\s\u00a0\u2007\u202f]+/g
// eslint-disable-next-line no-control-regex -- matching control characters is the point
const CONTROL_CHARS = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/

/** One space between words, no outer spaces; letter case kept. */
export function squeeze(value: string) {
  return value.replace(SPACES, ' ').trim()
}

/**
 * A heading as compared (D-150): letter case, extra spaces and a
 * trailing `*` or `:` do not count; `Orang Tua / Wali` equals
 * `Orang Tua/Wali`.
 */
export function headingKey(value: string) {
  return squeeze(value)
    .replace(/[\s*:]+$/u, '')
    .replace(/\s*\/\s*/g, '/')
    .toLocaleLowerCase('id')
}

/** An enum label or "Ya"/"Tidak" as compared: letter case, spaces and hyphens do not count. */
export function labelKey(value: string) {
  return squeeze(value.replace(/[-_]/g, ' ')).toLocaleLowerCase('id')
}

/** True for an empty cell: nothing, or only spaces. */
export function isBlank(cell: Cell | undefined): boolean {
  return cell === null || cell === undefined || (typeof cell === 'string' && squeeze(cell) === '')
}

/**
 * Text of a cell; a number cell gives the digits it holds. With
 * `squeezeSpaces` (names), runs of spaces become one; otherwise only
 * the outer spaces go. `max` is the column's length.
 */
export function textOf(
  cell: Cell,
  options: { max: number; squeezeSpaces?: boolean }
): Parsed<string> {
  let text: string
  if (typeof cell === 'string') text = cell
  else if (cell instanceof NumberText) text = cell.text
  else return refuse('not_text')
  // NUL and other control characters (raw or Excel's `_x0000_`) cannot
  // be stored; tab and line breaks are fine (names squeeze them).
  if (CONTROL_CHARS.test(text)) return refuse('control_chars')
  text = options.squeezeSpaces ? squeeze(text) : text.trim()
  if (text.length > options.max) return refuse('too_long', { max: options.max })
  return ok(text)
}

/**
 * A code of exactly `length` digits kept as text (NISN). A number cell
 * lost its leading zeros in the spreadsheet, so a whole number of
 * `length - 2` to `length` digits is padded back; text must already
 * have them.
 */
export function digitsOf(cell: Cell, length: number): Parsed<string> {
  if (cell instanceof NumberText) {
    // Excel drops the leading zeros of a number: put back at most two
    // (a NISN starts with "00"); a shorter number is a wrong number.
    if (!/^\d+$/.test(cell.text) || cell.text.length > length || cell.text.length < length - 2) {
      return refuse('digits', { length })
    }
    return ok(cell.text.padStart(length, '0'))
  }
  if (typeof cell !== 'string') return refuse('digits', { length })
  const text = cell.trim()
  return new RegExp(`^\\d{${length}}$`).test(text) ? ok(text) : refuse('digits', { length })
}

/** "Ya"/"Tidak" (any letter case), or a TRUE/FALSE cell. */
export function yesNoOf(cell: Cell): Parsed<boolean> {
  if (typeof cell === 'boolean') return ok(cell)
  if (typeof cell !== 'string') return refuse('yes_no')
  const key = labelKey(cell)
  if (key === 'ya') return ok(true)
  if (key === 'tidak') return ok(false)
  return refuse('yes_no')
}

/**
 * An enum value from its label. `labels` maps each accepted label (the
 * export's label and older ones) to the stored value; compared with
 * `labelKey`. `params.choices` lists the main labels for the message.
 */
export function enumOf<V>(
  cell: Cell,
  labels: ReadonlyMap<string, V>,
  choices: readonly string[]
): Parsed<V> {
  const text = typeof cell === 'string' ? cell : cell instanceof NumberText ? cell.text : null
  const value = text === null ? undefined : labels.get(labelKey(text))
  if (value === undefined) return refuse('not_in_list', { choices: choices.join(', ') })
  return ok(value)
}

/** Builds the `labels` map of `enumOf` from `[label, value]` pairs. */
export function labelMap<V>(pairs: Iterable<readonly [string, V]>): Map<string, V> {
  const map = new Map<string, V>()
  for (const [label, value] of pairs) map.set(labelKey(label), value)
  return map
}

const DATE_TEXT = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/
/** Excel day numbers of 1 January 1900 and 31 December 9999. */
const FIRST_SERIAL = 1
const LAST_SERIAL = 2_958_465

/**
 * A calendar date: a date cell (read as midnight UTC of its day), a
 * `dd/mm/yyyy` text (also with `-` or `.`), or a plain day number of a
 * date cell whose format was lost.
 */
export function dateOf(cell: Cell): Parsed<DateTime> {
  let date: DateTime | null = null
  if (cell instanceof Date) {
    date = Number.isNaN(cell.getTime())
      ? null
      : DateTime.fromObject({
          year: cell.getUTCFullYear(),
          month: cell.getUTCMonth() + 1,
          day: cell.getUTCDate(),
        })
  } else if (typeof cell === 'string') {
    const parts = DATE_TEXT.exec(cell.trim())
    if (parts) {
      date = DateTime.fromObject({
        day: Number(parts[1]),
        month: Number(parts[2]),
        year: Number(parts[3]),
      })
    }
  } else if (cell instanceof NumberText && /^\d+$/.test(cell.text)) {
    const serial = Number(cell.text)
    if (serial >= FIRST_SERIAL && serial <= LAST_SERIAL) {
      date = DateTime.fromObject({ year: 1899, month: 12, day: 30 }).plus({ days: serial })
    }
  }
  return date?.isValid ? ok(date.startOf('day')) : refuse('date_format')
}
