import { formatNumber } from '~/lib/format'

/**
 * Colour steps of the trial map's counts (RS-14), shared by the map and
 * its legend. Sequential blue from the primary colour (D-495). The first step
 * starts at 1, so 1–4 and "<5" (sent as 0) share one colour and the
 * colour never reveals a withheld number (D-437).
 */
export const COUNT_COLORS = ['#dbe9fe', '#99c3ff', '#4d98ff', '#0369da', '#004492'] as const

/** Lower bounds of the steps after the first, per level. */
export const COUNT_BREAKS = {
  village: [5, 10, 25, 50],
  district: [5, 100, 200, 300],
  /** Zoomed out furthest: regency totals (D-493). */
  regency: [5, 1000, 2000, 4000],
} as const

export type CountLevel = keyof typeof COUNT_BREAKS

/** Legend labels: "<5" (or "1–4" in the own view), then "5–9", …, "≥50". */
export function stepLabels(level: CountLevel, own: boolean) {
  const breaks = COUNT_BREAKS[level]
  return COUNT_COLORS.map((color, index) => {
    if (index === 0) return { color, label: own ? '1–4' : '<5' }
    const from = breaks[index - 1]
    const next = breaks[index] as number | undefined
    return {
      color,
      label:
        next === undefined
          ? `≥${formatNumber(from)}`
          : `${formatNumber(from)}–${formatNumber(next - 1)}`,
    }
  })
}
