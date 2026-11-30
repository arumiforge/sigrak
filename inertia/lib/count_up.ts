/**
 * Counting numbers for stats (design system, Motion → Numbers): they
 * count up once on first view in `--duration-count`, easing out, with
 * tabular figures; under reduced motion they show the final value at
 * once. The final value is always in the DOM for screen readers and
 * copying (StatCard renders it as text; the counting copy is hidden
 * from assistive technology).
 *
 * Plain functions without imports, so the unit tests load them in Node.
 */

/** The counting time in milliseconds: `--duration-count` (`duration.count` in lib/motion.ts; a unit test keeps them equal). */
export const COUNT_DURATION_MS = 900

/** Ease-out cubic: fast at first, settling on the final value. */
export function easeOutCubic(progress: number): number {
  const t = Math.min(Math.max(progress, 0), 1)
  return 1 - (1 - t) ** 3
}

/**
 * The number to show `elapsed` ms after counting started from `from`
 * to `to`, rounded to `decimals`. Reduced motion, a zero duration or a
 * finished count give `to` exactly.
 */
export function countUpValue({
  from = 0,
  to,
  elapsed,
  durationMs = COUNT_DURATION_MS,
  decimals = 0,
  reduced = false,
}: {
  from?: number
  to: number
  elapsed: number
  durationMs?: number
  decimals?: number
  reduced?: boolean
}): number {
  if (reduced || durationMs <= 0 || elapsed >= durationMs) return to
  const value = from + (to - from) * easeOutCubic(elapsed / durationMs)
  const factor = 10 ** decimals
  return Math.round(value * factor) / factor
}

/** Where counting starts: the final value under reduced motion, else 0 (or `from`). */
export function countUpStart(to: number, reduced: boolean, from = 0): number {
  return reduced ? to : from
}
