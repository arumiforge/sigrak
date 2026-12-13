import app from '@adonisjs/core/services/app'
import { businessEntries } from './registry/business.js'
import { settingsEntries } from './registry/settings.js'
import { systemEntries } from './registry/system.js'
import { GROUPS, LEVELS, defaultOf, isValidValue, type SettingEntry } from './types.js'

/**
 * The registry: every setting, one file per service group (§3, D-557).
 * The database holds values only. `checkRegistry` runs when this module
 * loads, so a duplicate key or a default that does not fit its type
 * stops the app at boot instead of misbehaving later.
 */
export const ENTRY_LISTS: readonly SettingEntry[][] = [
  businessEntries,
  settingsEntries,
  systemEntries,
]

const KEY = /^[a-z][a-z0-9_]*(\.[a-z0-9_]+)+$/

export class RegistryError extends Error {}

/** Throws on the first broken entry; returns the entries by key. */
export function checkRegistry(lists: readonly SettingEntry[][]) {
  const byKey = new Map<string, SettingEntry>()
  for (const entry of lists.flat()) {
    const where = `Setting "${entry.key}"`
    if (!KEY.test(entry.key) || entry.key.length > 120) {
      throw new RegistryError(
        `${where}: the key is not dotted snake_case of at most 120 characters`
      )
    }
    if (byKey.has(entry.key)) throw new RegistryError(`${where} is registered twice`)
    if (entry.levels.length === 0 || !entry.levels.every((level) => LEVELS.includes(level))) {
      throw new RegistryError(`${where}: levels must be a non-empty subset of ${LEVELS.join(', ')}`)
    }
    if (!GROUPS.includes(entry.group)) throw new RegistryError(`${where}: unknown group`)
    if (entry.type.kind === 'secret' && (entry.lockable || entry.levels.includes('user'))) {
      throw new RegistryError(`${where}: a secret is never lockable or set per person`)
    }
    if (entry.type.kind === 'secret' && !['', null].includes(defaultOf(entry) as string | null)) {
      throw new RegistryError(`${where}: a secret has no default value`)
    }
    if (entry.type.kind !== 'secret' && !isValidValue(entry.type, defaultOf(entry))) {
      throw new RegistryError(`${where}: the default does not fit the type ${entry.type.kind}`)
    }
    if (
      entry.cacheTtl !== undefined &&
      !(Number.isInteger(entry.cacheTtl) && entry.cacheTtl >= 0)
    ) {
      throw new RegistryError(`${where}: cacheTtl must be whole seconds`)
    }
    byKey.set(entry.key, entry)
  }
  return byKey
}

const entries = checkRegistry(ENTRY_LISTS)

export class UnknownSettingError extends Error {
  constructor(key: string) {
    super(`Setting "${key}" is not in the registry`)
  }
}

export const registry = {
  get(key: string): SettingEntry {
    const entry = entries.get(key)
    if (!entry) throw new UnknownSettingError(key)
    return entry
  },
  has(key: string) {
    return entries.has(key)
  },
  all(): SettingEntry[] {
    return [...entries.values()]
  },
}

/**
 * Adds an entry for one test (school-level entries with a principal
 * route have no real user yet, part c brings them). Refused outside
 * tests; returns the function that removes it again.
 */
export function registerTestEntry(entry: SettingEntry) {
  if (!app.inTest) throw new RegistryError('Test entries are for tests only')
  checkRegistry([[...entries.values()].filter((one) => one.key !== entry.key), [entry]])
  entries.set(entry.key, entry)
  return () => entries.delete(entry.key)
}
