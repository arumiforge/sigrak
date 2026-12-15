import {
  defaultOf,
  isValidValue,
  parseEnv,
  type Level,
  type RowLevel,
  type SettingEntry,
  type SettingValue,
} from './types.js'

/**
 * The pure settings resolver (§4.2, §4.3), beside the layer resolver's
 * `resolve_core.ts`: no database, no cache, so every rule is tested
 * directly.
 *
 * 1. The entry has `env` and env is non-empty and fits the type → env.
 * 2. Walk global → province → regency → district → school → user over
 *    the entry's levels; a value replaces the one above it.
 * 3. A locked value (lockable entries, global or region level) stops
 *    the walk: lower values are inert, not deleted.
 * 4. Nothing set → the code default.
 *
 * A stored value that no longer fits the type (a release changed it)
 * is skipped, as if not set, unless the entry's `upgrade` reads it
 * into the current shape.
 */

export const WALK: readonly RowLevel[] = [
  'global',
  'province',
  'regency',
  'district',
  'school',
  'user',
]

export function levelOf(row: RowLevel): Level {
  return row === 'province' || row === 'regency' || row === 'district' ? 'region' : row
}

export interface ValueRow {
  level: RowLevel
  value: SettingValue
  locked: boolean
  /** Region, school, user or staff id of the row; null for global. */
  scopeId: number | null
}

export type Source =
  | { kind: 'env'; name: string }
  | { kind: 'default' }
  | { kind: 'value'; level: RowLevel; scopeId: number | null }

export interface Resolved<V extends SettingValue = SettingValue> {
  value: V
  source: Source
  /** The level whose lock stopped the walk, if any (§4.3). */
  lockedAt: RowLevel | null
  /** Rows set below a lock: inert while it holds. */
  inert: ValueRow[]
}

export function resolveSetting<V extends SettingValue>(
  entry: SettingEntry<V>,
  rows: readonly ValueRow[],
  env: (name: string) => string | undefined = () => undefined
): Resolved<V> {
  if (entry.env) {
    const raw = env(entry.env)
    if (raw !== undefined && raw !== '') {
      const value = parseEnv(entry.type, raw)
      if (value !== undefined) {
        return {
          value: value as V,
          source: { kind: 'env', name: entry.env },
          lockedAt: null,
          inert: [],
        }
      }
    }
  }

  let found: Resolved<V> = {
    value: defaultOf(entry),
    source: { kind: 'default' },
    lockedAt: null,
    inert: [],
  }
  for (const level of WALK) {
    if (!entry.levels.includes(levelOf(level))) continue
    const row = rows.find((candidate) => candidate.level === level)
    if (!row) continue
    if (found.lockedAt) {
      found.inert.push(row)
      continue
    }
    // An older shape is read into the current one first (`upgrade`). The
    // type check below would already skip most old shapes; the hook makes
    // the replacement explicit. The old row stays until the next save, so
    // the source reads "value at <level>" while it holds the upgraded value.
    const value = entry.upgrade ? entry.upgrade(row.value) : row.value
    if (!isValidValue(entry.type, value)) continue
    // A stored value that breaks the entry's safety rule counts as not set.
    if (entry.allowed && !entry.allowed(value)) continue
    found = {
      value: value as V,
      source: { kind: 'value', level, scopeId: row.scopeId },
      lockedAt:
        entry.lockable && row.locked && level !== 'school' && level !== 'user' ? level : null,
      inert: [],
    }
  }
  return found
}
