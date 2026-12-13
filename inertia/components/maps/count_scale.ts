/**
 * Colour steps of the trial map's counts (RS-14), shared by the map and
 * its legend. Sequential blue from the primary colour (D-495). The first
 * step starts at 1, so 1–4 and "<5" (sent as 0) share one colour and the
 * colour never reveals a withheld number (D-437).
 *
 * The page gets the steps from the settings (`countSteps`, RS-73): the
 * small-count limit (`privacy.small_count_limit`) and the lower bounds
 * per level (`maps.count_breaks`). The constants are their defaults,
 * used when the page gets no value. No imports, so the unit tests load
 * this file directly; `count_steps.ts` adds the number format.
 */
export const COUNT_COLORS = ['#dbe9fe', '#99c3ff', '#4d98ff', '#0369da', '#004492'] as const

/** Lower bounds of the steps after the first, per level. */
export const COUNT_BREAKS = {
  village: [5, 10, 25, 50],
  district: [5, 100, 200, 300],
  /** Zoomed out furthest: regency totals (D-493). */
  regency: [5, 1000, 2000, 4000],
} as const

/** Counts below this are shown as "<5" outside the own view (D-437). */
export const SMALL_COUNT_LIMIT = 5

export type CountLevel = keyof typeof COUNT_BREAKS

/** The page prop: the small-count limit and the lower bounds per level. */
export type CountSteps = {
  limit: number
  breaks: Partial<Record<CountLevel, number[]>>
}

function positiveWhole(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value > 0
}

/** The small-count limit in force. */
export function countLimit(steps?: CountSteps | null) {
  return positiveWhole(steps?.limit) ? steps.limit : SMALL_COUNT_LIMIT
}

/**
 * Lower bounds of one level: ascending, without repeats, and at most one
 * per colour after the first (the palette has five steps), so the
 * legend never shows two steps in one colour.
 */
export function countBreaks(level: CountLevel, steps?: CountSteps | null): number[] {
  const given = (steps?.breaks?.[level] ?? []).filter(positiveWhole)
  const list = given.length > 0 ? given : [...COUNT_BREAKS[level]]
  return [...new Set(list)].sort((a, b) => a - b).slice(0, COUNT_COLORS.length - 1)
}

/**
 * Colours of the steps of a level: all five for four breaks; with
 * fewer, spread over the palette so the steps stay far apart.
 */
export function countColors(level: CountLevel, steps?: CountSteps | null): string[] {
  const breaks = countBreaks(level, steps).length
  const last = COUNT_COLORS.length - 1
  return Array.from({ length: breaks + 1 }, (_, index) =>
    breaks === 0 ? COUNT_COLORS[0] : COUNT_COLORS[Math.round((index * last) / breaks)]
  )
}

/** The map's fill steps of a level: [colour, from, colour, from, colour, …]. */
export function fillSteps(level: CountLevel, steps?: CountSteps | null): (string | number)[] {
  const breaks = countBreaks(level, steps)
  const colors = countColors(level, steps)
  return [colors[0], ...breaks.flatMap((from, index) => [from, colors[index + 1]])]
}

/**
 * Legend labels, numbers through `formatNumber`: "<5" (or "1–4" in the
 * own view, up to the first break, which is what the first colour
 * covers), then "5–9", …, "≥50".
 *
 * The shared view withholds counts below the limit (sent as 0, so in the
 * first colour). The first label is then "<n" with n the larger of the
 * limit and the first break; a later step starts at the limit at the
 * earliest, and a step wholly below the limit never shows, so it leaves
 * the legend. Every shown count thus has exactly one label.
 */
export function stepLabelsWith(
  formatNumber: (value: number) => string,
  level: CountLevel,
  own: boolean,
  steps?: CountSteps | null
) {
  const range = (from: number, to: number) =>
    from === to ? formatNumber(from) : `${formatNumber(from)}–${formatNumber(to)}`
  const breaks = countBreaks(level, steps)
  const colors = countColors(level, steps)
  const limit = own ? 1 : countLimit(steps)
  const labels: { color: string; label: string }[] = []
  colors.forEach((color, index) => {
    if (index === 0) {
      const first = breaks[0]
      const label = !own
        ? `<${formatNumber(Math.max(limit, first ?? limit))}`
        : first === undefined || first <= 1
          ? `<${formatNumber(first ?? 1)}`
          : range(1, first - 1)
      labels.push({ color, label })
      return
    }
    const from = Math.max(breaks[index - 1], limit)
    const next = breaks[index] as number | undefined
    if (next === undefined) {
      labels.push({ color, label: `≥${formatNumber(from)}` })
    } else if (from <= next - 1) {
      labels.push({ color, label: range(from, next - 1) })
    }
  })
  return labels
}
