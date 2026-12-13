import type { IconName } from '~/components/icon'

/**
 * `G` then a letter opens a menu (D-506). One fixed letter per nav item
 * key of inertia/lib/navigation.ts, per area, so a page keeps its letter
 * whichever role or ability shows it. The letters are the setting
 * `nav.shortcut_letters` (defaults and their reasons in
 * app/configuration/registry/appearance.ts). A menu without a letter
 * gets no sequence (it stays in the palette). The `?` sheet lists the
 * ones a person can use.
 */
export type NavArea = 'app' | 'admin'

/** On app. these stay free for the teacher's menus of R5 (D-506). */
export const RESERVED_APP_LETTERS = ['H', 'D', 'B', 'A', 'K'] as const

/**
 * "G L" for a nav item key, from the area's letters (shared prop
 * `navigation.shortcutLetters`, setting `nav.shortcut_letters`), or
 * undefined. Only one capital letter makes a sequence: a value with a
 * modifier or any other key gives none, so no key the browser keeps
 * (`FORBIDDEN`, lib/shortcuts.ts) can become a menu shortcut.
 */
export function navShortcut(
  letters: Readonly<Partial<Record<string, string>>>,
  key: string
): string | undefined {
  const letter = Object.hasOwn(letters, key) ? letters[key] : undefined
  return letter && /^[A-Z]$/.test(letter) ? `G ${letter}` : undefined
}

export type NavTarget = { key: string; href: string; label: string; icon: IconName }

/**
 * Pages outside the menu that still get a sequence: Kabar (a header
 * button on app.; on admin. it is a menu item) and Akun.
 */
export function extraNavTargets(area: NavArea): NavTarget[] {
  if (area === 'app') {
    return [
      { key: 'news', href: '/kabar', label: 'nav.news', icon: 'news' },
      { key: 'account', href: '/akun', label: 'nav.account', icon: 'user' },
    ]
  }
  return [{ key: 'account', href: '/akun', label: 'nav.account', icon: 'user' }]
}

export function isNavArea(value: unknown): value is NavArea {
  return value === 'app' || value === 'admin'
}
