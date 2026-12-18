import { formatCurrency, formatNumber } from '#services/i18n/format'

/**
 * Units after a setting's number ("12 hari", "5 MB", "Rp10.000"), shared
 * by the settings editor's Ringkasan and the console's version and log
 * views (RS-87), so a value reads the same everywhere.
 */

/** Kinds with a unit after the number (`configuration.school_settings.unit.<kind>`). */
export const UNIT_KINDS: ReadonlySet<string> = new Set([
  'percent',
  'duration_seconds',
  'duration_minutes',
  'duration_hours',
  'duration_days',
  'duration_months',
  'duration_years',
  'size_mb',
])

/** A number of a unit kind (or money) as text with its unit; null for any other kind. */
export function unitText(
  t: (key: string, data?: Record<string, any>) => string,
  kind: string | undefined,
  value: number
): string | null {
  if (kind === 'money_idr') return formatCurrency(value)
  if (kind && UNIT_KINDS.has(kind)) {
    return t(`configuration.school_settings.unit.${kind}`, { count: formatNumber(value) })
  }
  return null
}
