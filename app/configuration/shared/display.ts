import User from '#models/user'
import StaffUser from '#models/staff_user'
import {
  DEFAULT_DISPLAY_SETTINGS,
  DISPLAY_KEYS,
  displaySettingsFrom,
  ownSettingsOf,
  type DisplaySettings,
} from '#accounts/display_settings'
import { registry } from '#configuration/registry'
import { settings } from '#configuration/settings'
import { defaultOf } from '#configuration/types'

/**
 * The interface preferences every page needs besides the Tampilan
 * switches (settings-inventory.md, Display and feedback): theme, table
 * density, the gap of a `G` sequence and how long toasts stay. A
 * person's own value wins over the global one, which wins over the
 * code default (registry).
 */
export type InterfacePreferences = {
  theme: 'device' | 'light' | 'dark'
  tableDensity: 'comfortable' | 'standard' | 'compact'
  shortcutSequenceSeconds: number
  toastSeconds: number
  undoSeconds: number
  bulkUndoSeconds: number
  visibleToasts: number
}

const PREFERENCE_KEYS: Record<keyof InterfacePreferences, string> = {
  theme: 'display.theme',
  tableDensity: 'display.table_density',
  shortcutSequenceSeconds: 'display.shortcut_sequence_seconds',
  toastSeconds: 'feedback.toast_seconds',
  undoSeconds: 'feedback.undo_seconds',
  bulkUndoSeconds: 'feedback.bulk_undo_seconds',
  visibleToasts: 'feedback.visible_toasts',
}

function preferencesFrom(values: Record<string, unknown>): InterfacePreferences {
  const out = {} as Record<keyof InterfacePreferences, unknown>
  for (const [field, key] of Object.entries(PREFERENCE_KEYS)) {
    out[field as keyof InterfacePreferences] = values[key]
  }
  return out as InterfacePreferences
}

/** The code defaults, for a page whose read failed. */
export function defaultPreferences(): InterfacePreferences {
  const values: Record<string, unknown> = {}
  for (const key of Object.values(PREFERENCE_KEYS)) values[key] = defaultOf(registry.get(key))
  return preferencesFrom(values)
}

const isPerson = (viewer: unknown): viewer is User | StaffUser =>
  viewer instanceof User || viewer instanceof StaffUser

/**
 * The shared props `display` and `preferences` with one stamps query:
 * the signed-in person's values on app. and admin., the global values
 * for guests and pupils. A failed read gives the code defaults: a
 * display choice never breaks a page (error pages render through the
 * same props). Guests keep the default Tampilan switches, which only a
 * person can set.
 */
export async function interfaceSettingsFor(
  viewer: unknown
): Promise<{ display: DisplaySettings; preferences: InterfacePreferences }> {
  const keys = Object.values(PREFERENCE_KEYS)
  try {
    if (isPerson(viewer)) {
      const values = await ownSettingsOf(viewer, [...DISPLAY_KEYS, ...keys])
      return { display: displaySettingsFrom(values), preferences: preferencesFrom(values) }
    }
    const values = await settings.getMany(keys)
    return { display: { ...DEFAULT_DISPLAY_SETTINGS }, preferences: preferencesFrom(values) }
  } catch {
    return { display: { ...DEFAULT_DISPLAY_SETTINGS }, preferences: defaultPreferences() }
  }
}

/**
 * Rows per page of a list (`lists.page_size`, R7): the person's own
 * value, else the global one, else 50.
 */
export async function pageSizeFor(viewer: unknown): Promise<number> {
  const key = 'lists.page_size'
  if (isPerson(viewer)) {
    const values = await ownSettingsOf(viewer, [key])
    return values[key] as number
  }
  return settings.get<number>(key)
}
