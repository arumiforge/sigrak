import { formatNumber } from '#services/i18n/format'
import { settings } from '#configuration/settings'

/**
 * The "<5" rule of D-437 for counts on maps and in tables: outside the
 * school's own view a count from 1 to 4 is never sent to the browser,
 * only the fact that it is small. A zero is not shown at all. Apply it
 * on the server, before the data leaves; the browser must not be able
 * to work the number out (not in the payload, not in a colour scale).
 *
 * - `own`: the school's own view (its principal looking at its own
 *   pupils): every count is exact.
 * - `shared`: every other view (pengawas, dinas, Tim SIGRAK, sums over
 *   several schools): 1–4 becomes "<5".
 *
 * Sums are masked after adding up the exact numbers, never by adding
 * masked parts: a district with villages of 2, 2 and 3 shows 7.
 */

export type CountView = 'own' | 'shared'

/**
 * The threshold of D-437, `privacy.small_count_limit` (5 by default,
 * Pemilik only): counts below it are shown as "<5". Read it once per
 * request and pass it to the functions below.
 */
export async function smallCountLimit() {
  return settings.get<number>('privacy.small_count_limit')
}

export type ShownCount =
  /** Nothing to show (0, or no data). */
  | { kind: 'none' }
  /** 1–4 outside the own view: the number is withheld. */
  | { kind: 'small' }
  | { kind: 'exact'; value: number }

export function showCount(count: number, view: CountView, limit: number): ShownCount {
  if (!Number.isInteger(count) || count < 0) {
    throw new RangeError(`A count must be a whole number of 0 or more, got ${count}`)
  }
  if (count === 0) return { kind: 'none' }
  if (view === 'shared' && count < limit) return { kind: 'small' }
  return { kind: 'exact', value: count }
}

/** The text of a shown count: "", "<5" (the limit) or the number in Indonesian format. */
export function countLabel(shown: ShownCount, limit: number) {
  if (shown.kind === 'none') return ''
  if (shown.kind === 'small') return `<${limit}`
  return formatNumber(shown.value)
}

/**
 * Compact form for a map payload: `0` for "<5" (a real count is never 0
 * here, because zeros are left out), else the exact count. Entries with
 * nothing to show are dropped.
 */
export function maskCounts(
  counts: Map<string, number>,
  view: CountView,
  limit: number
): Record<string, number> {
  const out: Record<string, number> = {}
  for (const [code, count] of counts) {
    const shown = showCount(count, view, limit)
    if (shown.kind === 'small') out[code] = 0
    else if (shown.kind === 'exact') out[code] = shown.value
  }
  return out
}
