import logger from '@adonisjs/core/services/logger'
import type StaffUser from '#models/staff_user'
import { abilitiesOf, loadStaffAccess } from '#staff/access'
import type { StaffAbility } from '#staff/abilities'
import { settings } from '#configuration/settings'
import { staffTransaction } from '#tenancy/tenant_transaction'
import { CONSOLE_FAVORITE_ITEMS, type ConsoleItem } from '#configuration/registry/appearance'

/**
 * Favorit in the console sidebar (D-565, D-569, admin-panel.md §3):
 * the services a staff member pinned, in their order, stored per
 * person as `display.console_favorites` like `display.sidebar_collapsed`.
 */
export const CONSOLE_FAVORITES_KEY = 'display.console_favorites'

/** How many services Favorit holds; extra ones on save are dropped from the end. */
export const CONSOLE_FAVORITES_LIMIT = 12

/**
 * The abilities that open each console item, any one of them is
 * enough; the same as the items' `ability` in inertia/lib/navigation.ts
 * (tests/unit/console_favorites.spec.ts keeps the two equal). Used only
 * to drop pins the staff member may not open; every page still checks
 * its own ability on each request.
 */
export const CONSOLE_ITEM_ABILITIES: Record<ConsoleItem, readonly StaffAbility[]> = {
  schools: ['schools.view'],
  users: ['users.view'],
  early_access: ['early_access.view'],
  directory: ['regions.review'],
  region_changes: ['regions.review'],
  area_proposals: ['layers.propose'],
  calendar: ['layers.propose'],
  announcements: ['announcements.write'],
  events: ['events.manage'],
  stories: ['stories.manage'],
  legal: ['legal_pages.manage'],
  help_requests: ['help_requests.view'],
  contact_messages: ['help_requests.manage'],
  support_sessions: ['support_sessions.view'],
  problems: ['problems.view'],
  forum: ['forum.view'],
  curriculum: ['curriculum.view'],
  good_practices: ['good_practices.view'],
  settings: ['settings.view'],
  approvals: ['settings.view'],
  setting_history: ['settings.view'],
  setting_packages: ['config_packages.export', 'config_packages.import'],
  features: ['features.view'],
  texts: ['settings.view', 'texts.manage'],
  templates: ['settings.view', 'message_templates.manage', 'document_templates.manage'],
  integrations: ['integrations.view'],
  ai_models: ['ai_models.view'],
  community_links: ['community_links.manage'],
  system_health: ['system_health.view'],
  map_trial: ['system_health.view'],
  ip_allowlist: ['ip_allowlist.manage'],
  staff: ['staff.view'],
  activity_log: ['audit.view'],
  access: ['access.view'],
}

const ITEMS = new Set<string>(CONSOLE_FAVORITE_ITEMS)

/**
 * The pins worth keeping, in the given order: known console items the
 * staff member may open, each once, at most `CONSOLE_FAVORITES_LIMIT`.
 * Anything else (an unknown key, Persetujuan, which is always on top,
 * a page without the power, a non-text entry) is dropped without an
 * error.
 */
export function cleanFavorites(keys: readonly unknown[], abilities: readonly string[]) {
  const kept: ConsoleItem[] = []
  for (const key of keys) {
    if (typeof key !== 'string' || !ITEMS.has(key) || kept.includes(key as ConsoleItem)) continue
    const item = key as ConsoleItem
    if (!CONSOLE_ITEM_ABILITIES[item].some((ability) => abilities.includes(ability))) continue
    kept.push(item)
    if (kept.length === CONSOLE_FAVORITES_LIMIT) break
  }
  return kept
}

/**
 * The staff member's pins for the shared `consoleFavorites` prop; a
 * pin for a page they may no longer open is left out. A failed read
 * gives none: a menu choice never breaks a page.
 */
export async function consoleFavoritesOf(staff: StaffUser): Promise<ConsoleItem[]> {
  try {
    await loadStaffAccess(staff)
    const values = await staffTransaction((client) =>
      settings.getMany([CONSOLE_FAVORITES_KEY], { staffUserId: staff.id, client })
    )
    const stored = values[CONSOLE_FAVORITES_KEY]
    return cleanFavorites(Array.isArray(stored) ? stored : [], abilitiesOf(staff))
  } catch (err) {
    logger.warn({ err }, 'console favorites read failed; showing none')
    return []
  }
}

/** Saves the whole ordered list (cleaned first); returns what was stored. */
export async function saveConsoleFavorites(staff: StaffUser, keys: readonly unknown[]) {
  await loadStaffAccess(staff)
  const kept = cleanFavorites(keys, abilitiesOf(staff))
  await staffTransaction((client) =>
    settings.setForPerson({ staffUserId: staff.id }, CONSOLE_FAVORITES_KEY, kept, client)
  )
  return kept
}
