import app from '@adonisjs/core/services/app'
import { ADD_ON_CODES } from '../registry/business.js'
import { registry, RegistryError } from '../registry.js'
import { GROUPS } from '../types.js'
import { FEATURE_ENTRIES, TARGET_KINDS, type FeatureEntry } from './entries.js'

/**
 * The feature registry (RS-74 part a): the entries of `entries.ts`,
 * checked when this module loads like the settings registry, so a
 * duplicate or broken entry stops the app at boot.
 */

const KEY = /^features\.[a-z][a-z0-9_]*$/

/**
 * The longest feature key: change items keep a plan or level target in
 * `subject_key` as `<key>:level:<code>` (at most 120 characters).
 */
export const MAX_FEATURE_KEY = 80

/** Throws on the first broken entry; returns the entries by key. */
export function checkFeatures(list: readonly FeatureEntry[]) {
  const byKey = new Map<string, FeatureEntry>()
  for (const entry of list) {
    const where = `Feature "${entry.key}"`
    if (!KEY.test(entry.key) || entry.key.length > MAX_FEATURE_KEY) {
      throw new RegistryError(
        `${where}: the key is not features.<snake_case> of at most 80 characters`
      )
    }
    if (byKey.has(entry.key)) throw new RegistryError(`${where} is registered twice`)
    // One namespace with the settings (`features.plan_mapping` is a setting).
    if (registry.has(entry.key)) throw new RegistryError(`${where} is also a setting`)
    if (!GROUPS.includes(entry.group)) throw new RegistryError(`${where}: unknown group`)
    if (
      !entry.targets.includes('global') ||
      !entry.targets.every((kind) => TARGET_KINDS.includes(kind))
    ) {
      throw new RegistryError(`${where}: targets must include global and be known kinds`)
    }
    const fallback = typeof entry.default === 'function' ? entry.default() : entry.default
    if (typeof fallback !== 'boolean')
      throw new RegistryError(`${where}: the default is not on/off`)
    if (entry.addOn && !(ADD_ON_CODES as readonly string[]).includes(entry.addOn)) {
      throw new RegistryError(`${where}: unknown add-on`)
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

const entries = checkFeatures(FEATURE_ENTRIES)

export class UnknownFeatureError extends Error {
  constructor(key: string) {
    super(`Feature "${key}" is not in the registry`)
  }
}

export const featureRegistry = {
  get(key: string): FeatureEntry {
    const entry = entries.get(key)
    if (!entry) throw new UnknownFeatureError(key)
    return entry
  },
  has(key: string) {
    return entries.has(key)
  },
  all(): FeatureEntry[] {
    return [...entries.values()]
  },
}

/** Adds a feature for one test; refused outside tests. Returns the function that removes it. */
export function registerTestFeature(entry: FeatureEntry) {
  if (!app.inTest) throw new RegistryError('Test entries are for tests only')
  checkFeatures([...[...entries.values()].filter((one) => one.key !== entry.key), entry])
  entries.set(entry.key, entry)
  return () => entries.delete(entry.key)
}
