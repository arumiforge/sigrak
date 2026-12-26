import type { IconName } from '~/components/icon'
import type { NavItem } from '~/lib/navigation'

/**
 * Plain helpers of the command palette (UX-04, D-506): keyword lookup,
 * the extra "Pergi ke" pages, the record sent to Terakhir dibuka and the
 * grouping of server results. Only type imports, so the unit tests load
 * this file in Node.
 */

/** The server searches from two characters (`GET /cari`). */
export const MIN_SEARCH_LENGTH = 2

/** Server result groups, in the order the palette shows them. */
export const SEARCH_GROUPS = [
  'classes',
  'teachers',
  'calendar',
  'kabar',
  'schools',
  'regions',
  'users',
  'staff',
  'help_requests',
  'setting_changes',
] as const

/**
 * The "Pengaturan" group of the console (admin-panel.md §4): registry
 * entries the person may view, shown as their own group after "Cari".
 */
export const SETTINGS_GROUP = 'settings'

export type SearchGroup = (typeof SEARCH_GROUPS)[number] | typeof SETTINGS_GROUP

export type SearchResult = {
  group: SearchGroup
  id: string
  title: string
  subtitle: string | null
  href: string
  icon: string
}

export type RecentItem = {
  href: string
  title: string
  icon: string
  kind: 'page' | 'record'
  openedAt: string
}

export type RecentEntry = { href: string; title: string; icon: IconName; kind: 'page' | 'record' }

/** The icon of a recent record that matches no menu item. */
export const FALLBACK_ICON: IconName = 'document'

/**
 * Synonyms and old terms that also find an entry, from
 * `palette.keywords.<scope>.<key>` (comma-separated). None when the key
 * is missing.
 */
export function keywordsFor(
  messages: Record<string, string>,
  scope: string,
  key: string
): string[] {
  const value = messages[`palette.keywords.${scope}.${key}`]
  if (!value) return []
  return value
    .split(',')
    .map((word) => word.trim())
    .filter(Boolean)
}

/**
 * "Pergi ke": the role's menu plus the pages outside the menu that every
 * signed-in person has (`extraNavTargets()` of lib/nav_shortcuts.ts:
 * Akun, and Kabar on app.), each page once.
 */
export function goToItems(items: readonly NavItem[], extra: readonly NavItem[]): NavItem[] {
  const hrefs = new Set(items.map((item) => item.href))
  return [...items, ...extra.filter((item) => !hrefs.has(item.href))]
}

/** "G L" → ["G", "L"]; nothing for no hint. */
export function sequenceKeys(hint: string | undefined): string[] {
  return hint ? hint.split(/\s+/).filter(Boolean) : []
}

/** `pageTitle()` (lib/page_title.ts) adds this to every tab title. */
export const TITLE_SUFFIX = ' · SIGRAK'

/** `pageTitle()` puts this before every title on staging (D-567). */
export const STAGING_PREFIX = '[Staging]'

/**
 * The page's own title from the tab title: "Kelas 4A · SIGRAK" → "Kelas 4A";
 * "[Staging] Kelas 4A · SIGRAK" → "Kelas 4A"; "SIGRAK" → "".
 */
export function titleFromDocument(documentTitle: string): string {
  const trimmed = documentTitle.trim()
  const title = trimmed.startsWith(STAGING_PREFIX)
    ? trimmed.slice(STAGING_PREFIX.length).trim()
    : trimmed
  if (title === 'SIGRAK') return ''
  return title.endsWith(TITLE_SUFFIX.trim())
    ? title.slice(0, title.length - TITLE_SUFFIX.length).trim()
    : title
}

/**
 * Query parameters that must not come back when a recent entry is
 * opened again: `aksi=buat` would open the create form once more.
 */
const ONE_TIME_PARAMS = ['aksi']

/**
 * "?aksi=buat&tahun=2" → "?tahun=2". On `/murid` and below, `cari` goes
 * too: it holds a pupil's name or number, which is never stored (D-694).
 * Elsewhere it stays, e.g. for a setting's key.
 */
export function cleanSearch(search: string, pathname: string): string {
  const params = new URLSearchParams(search)
  for (const name of ONE_TIME_PARAMS) params.delete(name)
  if (pathname === '/murid' || pathname.startsWith('/murid/')) params.delete('cari')
  const rest = params.toString()
  return rest ? `?${rest}` : ''
}

/**
 * Below `/murid`, only the pages about no one pupil are kept (D-694): any
 * other address there names a pupil or a draft about one, so it is never
 * sent. The server refuses the same ones (`namesPupil` in
 * app/palette/validators.ts).
 */
const PUPIL_PAGES_KEPT = ['/murid', '/murid/impor', '/murid/draf']

export function namesPupil(pathname: string): boolean {
  return pathname.startsWith('/murid/') && !PUPIL_PAGES_KEPT.includes(pathname.replace(/\/+$/, ''))
}

/**
 * The entry POSTed to `/terakhir-dibuka` for a page visit (D-506), or
 * null when the visit is not kept: an error page, a page without its own
 * title, a page about one pupil, or the same address as the last entry. The
 * icon is the one of the menu item the page belongs to; `kind` is
 * "page" for a menu page itself and "record" for anything below it.
 */
export function buildRecentEntry(
  visit: {
    pathname: string
    search: string
    documentTitle: string
    component: string
    previousHref?: string | null
  },
  items: readonly NavItem[],
  isActive: (item: NavItem, url: string) => boolean
): RecentEntry | null {
  if (visit.component.startsWith('errors/') || namesPupil(visit.pathname)) return null
  const title = titleFromDocument(visit.documentTitle)
  if (!title) return null
  const href = `${visit.pathname}${cleanSearch(visit.search, visit.pathname)}`
  if (href === visit.previousHref) return null

  // The most specific item: "/pengaturan/integrasi" over "/pengaturan".
  const match = items
    .filter((item) => isActive(item, visit.pathname))
    .sort((a, b) => b.href.length - a.href.length)[0]
  const exact = items.some((item) => item.href === visit.pathname)
  return {
    href,
    title,
    icon: match?.icon ?? FALLBACK_ICON,
    kind: exact ? 'page' : 'record',
  }
}

/**
 * Server data results ("Cari") in the palette's group order; unknown
 * groups and the settings results are dropped.
 */
export function groupSearchResults(
  results: readonly SearchResult[]
): { group: SearchGroup; results: SearchResult[] }[] {
  return SEARCH_GROUPS.map((group) => ({
    group,
    results: results.filter((result) => result.group === group),
  })).filter((entry) => entry.results.length > 0)
}

/** A server icon name the client bundles, or the fallback. */
export function knownIcon(name: string, known: readonly string[]): IconName {
  return (known.includes(name) ? name : FALLBACK_ICON) as IconName
}

/** The settings results of a search, in the server's order (most relevant first). */
export function settingResults(results: readonly SearchResult[]): SearchResult[] {
  return results.filter((result) => result.group === SETTINGS_GROUP)
}
