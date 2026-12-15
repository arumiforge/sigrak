import logger from '@adonisjs/core/services/logger'
import { registry } from '../registry.js'
import { settings } from '../settings.js'
import { defaultOf } from '../types.js'
import { CONSOLE_TOP_ITEMS } from '../registry/appearance.js'

/**
 * The menus and `G` letters of the current area for the shared Inertia
 * prop `navigation` (settings `nav.*`, registry/appearance.ts). The
 * layouts pick the items from inertia/lib/navigation.ts by these keys
 * and still hide what the viewer may not open (`ability`, role); the
 * server checks every request again. Each area gets only its own part:
 * app. the role menus, admin. the console groups.
 */
export type NavigationSettings = {
  /** app.: item keys per role (`principal`, `operator`, `teacher`, `none`). */
  appMenus: Record<string, string[]>
  /**
   * admin.: item keys per console group (`schools`, `content`, `support`,
   * `business`, `settings`, `team`, `system`), in sidebar order; never
   * `approvals`, the top item.
   */
  consoleSections: Record<string, string[]>
  /** The letter after `G` per item key, for the area's menu and pages. */
  shortcutLetters: Record<string, string>
}

const KEYS = ['nav.app.menus', 'nav.console.sections', 'nav.shortcut_letters'] as const

type Values = {
  'nav.app.menus': Record<string, string[]>
  'nav.console.sections': Record<string, string[]>
  'nav.shortcut_letters': Record<'app' | 'admin', Record<string, string>>
}

const EMPTY: NavigationSettings = { appMenus: {}, consoleSections: {}, shortcutLetters: {} }

function shape(area: string | null, values: Values): NavigationSettings {
  if (area === 'app') {
    return {
      ...EMPTY,
      appMenus: values['nav.app.menus'],
      shortcutLetters: values['nav.shortcut_letters'].app,
    }
  }
  if (area === 'admin') {
    return {
      ...EMPTY,
      consoleSections: withoutTopItems(values['nav.console.sections']),
      shortcutLetters: values['nav.shortcut_letters'].admin,
    }
  }
  return { ...EMPTY }
}

/** Persetujuan is the sidebar's top item (D-569), so no group lists it as well. */
function withoutTopItems(sections: Record<string, string[]>): Record<string, string[]> {
  const top = new Set<string>(CONSOLE_TOP_ITEMS)
  return Object.fromEntries(
    Object.entries(sections).map(([section, items]) => [
      section,
      items.filter((item) => !top.has(item)),
    ])
  )
}

function defaults(): Values {
  return Object.fromEntries(KEYS.map((key) => [key, defaultOf(registry.get(key))])) as Values
}

/**
 * The navigation settings for `area` (`app`, `admin`; nothing for the
 * other hosts). A failed read gives the code defaults: a menu setting
 * never breaks a page (error pages render through the same props).
 */
export async function navigationSettingsFor(area: string | null): Promise<NavigationSettings> {
  if (area !== 'app' && area !== 'admin') return { ...EMPTY }
  try {
    return shape(area, (await settings.getMany(KEYS)) as unknown as Values)
  } catch (error) {
    logger.warn({ err: error }, 'Navigation settings read failed; defaults used')
    return shape(area, defaults())
  }
}
