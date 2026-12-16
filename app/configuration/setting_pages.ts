import type StaffUser from '#models/staff_user'
import { isStaffAbility, type StaffAbility } from '#staff/abilities'
import { hasRole, staffCan } from '#staff/access'
import { registry } from './registry.js'
import type { SettingEntry } from './types.js'

/**
 * Who sees a registry entry in the console and which page edits it
 * (D-589, D-588): the settings editor (`/pengaturan`), the palette and
 * the dedicated pages share these rules. Staff access must be loaded
 * (`loadStaffAccess`).
 */

/** An entry with a level other than the personal one: listed by the console. */
export function consoleEntry(entry: SettingEntry) {
  return entry.levels.some((level) => level !== 'user')
}

/** Whether the person may see an entry: Pemilik, `settings.view`, or the entry's own staff power. */
export function mayViewEntry(staff: StaffUser, entry: SettingEntry) {
  if (hasRole(staff, 'owner') || staffCan(staff, 'settings.view')) return true
  const power = entry.changeBy.staff
  return power !== undefined && isStaffAbility(power) && staffCan(staff, power)
}

/** The console entries the person may see, in registry order. */
export function viewableEntries(staff: StaffUser) {
  return registry.all().filter((entry) => consoleEntry(entry) && mayViewEntry(staff, entry))
}

/** Whether `/pengaturan` opens for the person: at least one entry to show. */
export function mayOpenSettingsEditor(staff: StaffUser) {
  return hasRole(staff, 'owner') || viewableEntries(staff).length > 0
}

/**
 * The dedicated page that edits an entry instead of the editor, with
 * the power that opens it: integrations, AI models, and the public-site
 * and feature entries on Sakelar fitur. Null for the editor's own.
 */
export function ownPageOf(entry: SettingEntry): { path: string; ability: StaffAbility } | null {
  if (entry.changeBy.staff === 'integrations.manage') {
    return { path: '/pengaturan/integrasi', ability: 'integrations.view' }
  }
  if (entry.changeBy.staff === 'ai_models.manage') {
    return { path: '/pengaturan/model-ai', ability: 'ai_models.view' }
  }
  if (entry.key.startsWith('site.') || entry.key.startsWith('features.')) {
    return { path: '/sakelar-fitur', ability: 'features.view' }
  }
  return null
}

/** Riwayat versi of one setting. */
export function historyPathOf(key: string) {
  return `/pengaturan/riwayat?key=${encodeURIComponent(key)}`
}

/** Whether the person may open Riwayat versi of the entry (`settings.view`; `features.view` for `site.*`). */
export function mayOpenHistory(staff: StaffUser, entry: SettingEntry) {
  if (hasRole(staff, 'owner') || staffCan(staff, 'settings.view')) return true
  return entry.key.startsWith('site.') && staffCan(staff, 'features.view')
}

/** The entry's own page when the person may open it, else null. */
export function reachableOwnPage(staff: StaffUser, entry: SettingEntry) {
  const page = ownPageOf(entry)
  if (!page) return null
  return hasRole(staff, 'owner') || staffCan(staff, page.ability) ? page.path : null
}
