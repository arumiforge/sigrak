import type { IconName } from '~/components/icon'
import type { FeatureFlags } from '~/lib/features'

/**
 * The one role-aware menu config of the shell (R1-12, D-473). Labels
 * are keys in resources/lang/id/nav.json (first word capitalised,
 * D-472). Each area lists its items once; each role picks and orders
 * them. The app shows the first items as the bottom navigation on
 * phones (at most five, the fifth becomes "Lainnya" when there are
 * more) and all of them, grouped, in the sidebar from 1024 px.
 *
 * To add a page: add an item here, then its key to the roles that see
 * it. An item with `available: false` is a placeholder for a page that
 * is still being built (it is never shown); set it to true when the
 * page lands.
 */

export type SchoolRole = 'principal' | 'operator' | 'teacher'

export type NavItem = {
  key: string
  href: string
  label: string
  icon: IconName
  /** Sidebar group heading (nav.sections.*); items without one come first. */
  section?: string
  /** Only the exact path counts as this item (the console home). */
  exact?: boolean
  /** Paths outside `href` whose pages belong to this item (its tabs with their own URL). */
  also?: readonly string[]
  /** False while the page is still being built in another task. */
  available?: boolean
  /**
   * Console only: the staff ability that opens the page (app/staff/
   * abilities.ts), or a list of which any one opens it; the item is
   * hidden from staff without it. The server checks again on every
   * request.
   */
  ability?: string | readonly string[]
  /**
   * The feature switch behind the item (`features.<name>`, RS-74,
   * D-577): the item is hidden when the shared prop `features` says the
   * switch is off for the person's school or the person.
   */
  feature?: string
  /**
   * App only: a teacher sees the item only while they are Wali kelas of
   * a class this school year (shared prop `homeroom`, D-694); the
   * operator and the principal always see it. The server checks again.
   */
  homeroomOnly?: boolean
}

const appItems = {
  calendar: { key: 'calendar', href: '/kalender', label: 'nav.calendar', icon: 'calendar' },
  school_years: {
    key: 'school_years',
    href: '/tahun-ajaran',
    label: 'nav.school_years',
    icon: 'school-years',
    section: 'nav.sections.school',
  },
  classes: {
    key: 'classes',
    href: '/kelas',
    label: 'nav.classes',
    icon: 'classes',
    section: 'nav.sections.school',
  },
  students: {
    // Data murid (RS-91, D-694); the import at /murid/impor belongs to it.
    key: 'students',
    href: '/murid',
    label: 'nav.students',
    icon: 'users',
    section: 'nav.sections.school',
    homeroomOnly: true,
  },
  teachers: {
    key: 'teachers',
    href: '/guru',
    label: 'nav.teachers',
    icon: 'teachers',
    section: 'nav.sections.school',
  },
  timetable: {
    key: 'timetable',
    href: '/jadwal',
    label: 'nav.timetable',
    icon: 'timetable',
    section: 'nav.sections.school',
  },
  my_timetable: {
    key: 'my_timetable',
    href: '/kelas-saya/jadwal',
    label: 'nav.my_timetable',
    icon: 'timetable',
  },
  extracurricular: {
    key: 'extracurricular',
    href: '/ekstrakurikuler',
    label: 'nav.extracurricular',
    icon: 'extracurricular',
    section: 'nav.sections.layers',
  },
  packages: {
    key: 'packages',
    href: '/paket-daerah',
    label: 'nav.packages',
    icon: 'packages',
    section: 'nav.sections.layers',
  },
  proposals: {
    key: 'proposals',
    href: '/usulan',
    label: 'nav.proposals',
    icon: 'proposals',
    section: 'nav.sections.layers',
  },
  approvals: {
    key: 'approvals',
    href: '/persetujuan',
    label: 'nav.approvals',
    icon: 'done',
    section: 'nav.sections.school',
  },
  setting_log: {
    // Log pengaturan (RS-73 part d): what changed in the school's settings.
    key: 'setting_log',
    href: '/log-pengaturan',
    label: 'nav.setting_log',
    icon: 'activity',
    section: 'nav.sections.school',
  },
  school_settings: {
    // Pengaturan sekolah (RS-73 part e): operator and principal. Shown once a role's
    // `nav.app_menus` lists it (APP_NAV_ITEMS in app/configuration/registry/appearance.ts).
    key: 'school_settings',
    href: '/pengaturan-sekolah',
    label: 'nav.school_settings',
    icon: 'settings',
    // Its tab Peran sekolah (D-690) has no menu item of its own.
    also: ['/peran-sekolah'],
    section: 'nav.sections.school',
  },
  ai_demo: { key: 'ai_demo', href: '/coba-ai', label: 'nav.ai_demo', icon: 'lab' },
} satisfies Record<string, NavItem>

/**
 * The menu settings of the area (shared prop `navigation`, settings
 * `nav.*` in app/configuration/registry/appearance.ts): which item keys
 * each role or console group shows, in order, and the `G` letters. The
 * owner changes them in the console; the code defaults are the menus of
 * the product concept (operator: Kalender first, D-474; Coba AI, the R0
 * test page, in no menu). A key this file does not know is skipped.
 */
export type NavSettings = {
  appMenus: Partial<Record<string, string[]>>
  consoleSections: Partial<Record<string, string[]>>
  shortcutLetters: Partial<Record<string, string>>
}

const visible = (item: NavItem) => item.available !== false

/**
 * The items whose feature switch is not off (`featureOn` of
 * lib/features.ts, repeated here so the unit tests load this file in
 * Node with type imports only).
 */
function switchedOn(items: NavItem[], features: FeatureFlags | undefined) {
  return items.filter((item) => !item.feature || features?.[item.feature] !== false)
}

/** Whether the role may see an item that asks for a Wali kelas (`homeroomOnly`, D-694). */
function forRole(item: NavItem, role: SchoolRole | null, homeroom: boolean) {
  if (!item.homeroomOnly) return true
  return role === 'operator' || role === 'principal' || (role === 'teacher' && homeroom)
}

/** Known keys of `table`, in the given order, each once. */
function pick(table: Readonly<Record<string, NavItem>>, keys: readonly string[] = []) {
  const seen = new Set<string>()
  return keys.flatMap((key) => {
    if (seen.has(key) || !Object.hasOwn(table, key)) return []
    seen.add(key)
    return [table[key]]
  })
}

/**
 * The app. menu of a role (`appMenus` of the settings); without a
 * school (a teacher who signed up alone, D-459) the `none` list. Items
 * behind a switch that is off (shared prop `features`) are left out, and
 * so is Data murid for a teacher who is not Wali kelas (shared prop
 * `homeroom`, D-694; absent means hidden).
 */
export function appNavFor(
  role: SchoolRole | null,
  menus: NavSettings['appMenus'] = {},
  features?: FeatureFlags,
  homeroom = false
): NavItem[] {
  return switchedOn(
    pick(appItems, menus[role ?? 'none'])
      .filter(visible)
      .filter((item) => forRole(item, role, homeroom)),
    features
  )
}

/** At most five bottom slots; with more items the fifth is "Lainnya". */
export const BOTTOM_NAV_SLOTS = 5

export function splitForBottomNav(items: NavItem[]) {
  if (items.length <= BOTTOM_NAV_SLOTS) return { primary: items, more: [] as NavItem[] }
  return {
    primary: items.slice(0, BOTTOM_NAV_SLOTS - 1),
    more: items.slice(BOTTOM_NAV_SLOTS - 1),
  }
}

/**
 * Console menu by service group (D-565, D-569): Ringkasan and
 * Persetujuan on top, then the person's Favorit, then Sekolah dan
 * pengguna, Konten dan kurikulum, Bantuan, Bisnis, Pengaturan, Tim dan
 * akses and Sistem, in this order. The settings (`consoleSections`) say
 * which items each group holds and in what order; a group with no item
 * the person may open is not shown (Bisnis stays hidden while empty).
 * Group headings are `nav.sections.console_<group>`.
 */
export const CONSOLE_SECTIONS = [
  'schools',
  'content',
  'support',
  'business',
  'settings',
  'team',
  'system',
] as const

export type ConsoleSection = (typeof CONSOLE_SECTIONS)[number]

/** The heading key of a console group. */
export function consoleSectionLabel(section: string) {
  return `nav.sections.console_${section}`
}

const consoleHome: NavItem = {
  key: 'home',
  href: '/',
  label: 'nav.console.home',
  icon: 'home',
  exact: true,
}

/**
 * Persetujuan (RS-73 part b, D-569): always at the top, under
 * Ringkasan, with the count of waiting usulan (shared prop
 * `approvalCount`). Pemilik decides; other staff see their own. It has
 * no ability of its own: the shared prop `mayOpenApprovals` (RS-88,
 * D-594) decides, the same rule as the server's Persetujuan check.
 */
const consoleApprovals: NavItem = {
  key: 'approvals',
  href: '/persetujuan',
  label: 'nav.console.approvals',
  icon: 'done',
}

const consoleItems = {
  schools: {
    key: 'schools',
    href: '/sekolah',
    label: 'nav.console.schools',
    icon: 'school',
    ability: 'schools.view',
  },
  users: {
    key: 'users',
    href: '/pengguna',
    label: 'nav.console.users',
    icon: 'users',
    ability: 'users.view',
  },
  early_access: {
    key: 'early_access',
    href: '/akses-awal',
    label: 'nav.console.early_access',
    icon: 'inbox',
    ability: 'early_access.view',
  },
  directory: {
    key: 'directory',
    href: '/direktori-sekolah',
    label: 'nav.console.directory',
    icon: 'directory',
    ability: 'regions.review',
  },
  region_changes: {
    key: 'region_changes',
    href: '/perubahan-wilayah',
    label: 'nav.console.region_changes',
    icon: 'region',
    ability: 'regions.review',
  },
  area_proposals: {
    key: 'area_proposals',
    href: '/usulan-wilayah',
    label: 'nav.console.area_proposals',
    icon: 'proposals',
    ability: 'layers.propose',
  },
  calendar: {
    key: 'calendar',
    href: '/kalender',
    label: 'nav.console.calendar',
    icon: 'calendar',
    ability: 'layers.propose',
  },
  announcements: {
    key: 'announcements',
    href: '/kabar',
    label: 'nav.console.announcements',
    icon: 'news',
    ability: 'announcements.write',
  },
  events: {
    key: 'events',
    href: '/acara',
    label: 'nav.console.events',
    icon: 'event',
    ability: 'events.manage',
  },
  stories: {
    key: 'stories',
    href: '/cerita-sekolah',
    label: 'nav.console.stories',
    icon: 'story',
    ability: 'stories.manage',
  },
  legal: {
    key: 'legal',
    href: '/halaman-legal',
    label: 'nav.console.legal',
    icon: 'legal',
    ability: 'legal_pages.manage',
  },
  help_requests: {
    key: 'help_requests',
    href: '/bantuan',
    label: 'nav.console.help_requests',
    icon: 'support',
    ability: 'help_requests.view',
  },
  contact_messages: {
    // Messages from the contact form on sigrak.com/kontak (UX-12c).
    key: 'contact_messages',
    href: '/pesan-kontak',
    label: 'nav.console.contact_messages',
    icon: 'inbox',
    ability: 'help_requests.manage',
  },
  support_sessions: {
    key: 'support_sessions',
    href: '/sesi-bantuan',
    label: 'nav.console.support_sessions',
    icon: 'school-view',
    ability: 'support_sessions.view',
  },
  problems: {
    key: 'problems',
    href: '/bank-masalah',
    label: 'nav.console.problems',
    icon: 'problem',
    ability: 'problems.view',
  },
  forum: {
    key: 'forum',
    href: '/forum',
    label: 'nav.console.forum',
    icon: 'forum',
    ability: 'forum.view',
  },
  curriculum: {
    key: 'curriculum',
    href: '/kurikulum',
    label: 'nav.console.curriculum',
    icon: 'curriculum',
    ability: 'curriculum.view',
  },
  good_practices: {
    key: 'good_practices',
    href: '/bank-praktik-baik',
    label: 'nav.console.good_practices',
    icon: 'practice',
    ability: 'good_practices.view',
  },
  settings: {
    key: 'settings',
    href: '/pengaturan',
    label: 'nav.console.settings',
    icon: 'settings',
    ability: 'settings.view',
    // Integrasi and Model AI below are pages of the same area (R2-03).
    exact: true,
  },
  setting_history: {
    // Riwayat versi and restore (RS-73 part d).
    key: 'setting_history',
    href: '/pengaturan/riwayat',
    label: 'nav.console.setting_history',
    icon: 'activity',
    ability: 'settings.view',
  },
  setting_packages: {
    // Paket pengaturan (RS-73 part f, D-575): export on staging, import on production.
    key: 'setting_packages',
    href: '/pengaturan/paket',
    label: 'nav.console.setting_packages',
    icon: 'packages',
    ability: ['config_packages.export', 'config_packages.import'],
  },
  features: {
    // Sakelar fitur (RS-74 part b, D-577): who gets which feature, and the public-site flags.
    key: 'features',
    href: '/sakelar-fitur',
    label: 'nav.console.features',
    icon: 'toggle',
    ability: 'features.view',
  },
  texts: {
    // Teks dan istilah (RS-75 part b, D-583): read with either power, change with `texts.manage`.
    key: 'texts',
    href: '/teks-istilah',
    label: 'nav.console.texts',
    icon: 'edit',
    ability: ['settings.view', 'texts.manage'],
  },
  templates: {
    // Templat (RS-76 parts a and b, D-585, D-586): read with any of these powers; messages change
    // with `message_templates.manage`, the print frame with `document_templates.manage`.
    key: 'templates',
    href: '/templat',
    label: 'nav.console.templates',
    icon: 'mail',
    ability: ['settings.view', 'message_templates.manage', 'document_templates.manage'],
  },
  integrations: {
    key: 'integrations',
    href: '/pengaturan/integrasi',
    label: 'nav.console.integrations',
    icon: 'integrations',
    ability: 'integrations.view',
  },
  ai_models: {
    key: 'ai_models',
    href: '/pengaturan/model-ai',
    label: 'nav.console.ai_models',
    icon: 'ai-models',
    ability: 'ai_models.view',
  },
  community_links: {
    // D-504: Admin and Koordinator wilayah (the WhatsApp groups of their regions).
    key: 'community_links',
    href: '/pengaturan/tautan-komunitas',
    label: 'nav.console.community_links',
    icon: 'users',
    ability: 'community_links.manage',
  },
  system_health: {
    key: 'system_health',
    href: '/kesehatan-sistem',
    label: 'nav.console.system_health',
    icon: 'health',
    ability: 'system_health.view',
  },
  map_trial: {
    // RS-14 spike: the trial map for the technical roles (D-437).
    key: 'map_trial',
    href: '/peta-uji-coba',
    label: 'nav.console.map_trial',
    icon: 'map',
    ability: 'system_health.view',
    feature: 'features.map_trial',
  },
  ip_allowlist: {
    key: 'ip_allowlist',
    href: '/daftar-ip-sekolah',
    label: 'nav.console.ip_allowlist',
    icon: 'region',
    ability: 'ip_allowlist.manage',
  },
  staff: {
    key: 'staff',
    href: '/staf',
    label: 'nav.console.staff',
    icon: 'staff',
    ability: 'staff.view',
  },
  activity_log: {
    key: 'activity_log',
    href: '/log-aktivitas',
    label: 'nav.console.activity_log',
    icon: 'activity',
    ability: 'audit.view',
  },
  access: {
    key: 'access',
    href: '/peran',
    label: 'nav.console.access',
    icon: 'access',
    ability: 'access.view',
  },
} satisfies Record<string, NavItem>

/**
 * The console menu for a staff member's abilities (shared prop
 * `staffAbilities`) and the group settings: Ringkasan and Persetujuan
 * first, then each group's items with the group as their section. An
 * item listed in two groups shows in the first; Persetujuan listed in a
 * group (an older stored value) stays on top and shows only with
 * `mayOpenApprovals` (shared prop, D-594; absent means hidden); other
 * items without an ability show to everyone; items behind a switch that
 * is off (shared prop `features`) are left out.
 */
export function consoleNav(
  abilities: readonly string[] = [],
  sections: NavSettings['consoleSections'] = {},
  features?: FeatureFlags,
  mayOpenApprovals = false
): NavItem[] {
  const seen = new Set<string>([consoleApprovals.key])
  const grouped = CONSOLE_SECTIONS.flatMap((section) =>
    pick(consoleItems, sections[section]).flatMap((item) => {
      if (seen.has(item.key)) return []
      seen.add(item.key)
      return [{ ...item, section: consoleSectionLabel(section) }]
    })
  )
  const top = mayOpenApprovals ? [consoleHome, consoleApprovals] : [consoleHome]
  return switchedOn(
    [...top, ...grouped].filter(visible).filter((item) => opens(item, abilities)),
    features
  )
}

/** Every console item key the code knows, Persetujuan included (for checks and tests). */
export const CONSOLE_ITEM_KEYS: readonly string[] = [
  consoleApprovals.key,
  ...Object.keys(consoleItems),
]

/** At most this many favourites are kept (`display.console_favorites`). */
export const MAX_FAVORITES = 12

/**
 * The Favorit group (D-565, D-569): the pinned keys, in the person's
 * order, as the menu items they open. Keys the person may no longer
 * open (an ability or switch went away) or that are not in the menu are
 * skipped, so a favourite never opens a page the sidebar hides. The
 * items keep their own group as `section`, for the subtitle.
 */
export function favoriteItems(items: readonly NavItem[], keys: readonly string[] = []) {
  const byKey = new Map(items.filter(pinnable).map((item) => [item.key, item]))
  const seen = new Set<string>()
  return keys.flatMap((key) => {
    const item = byKey.get(key)
    if (!item || seen.has(key)) return []
    seen.add(key)
    return [item]
  })
}

/** Only grouped services are pinned; Ringkasan and Persetujuan are always on top. */
export function pinnable(item: NavItem) {
  return Boolean(item.section)
}

/**
 * The list with `key` pinned at the end, or taken out when it is pinned
 * already. A full list (12) stays as it is: the person unpins one first.
 */
export function toggleFavorite(keys: readonly string[], key: string): string[] {
  if (keys.includes(key)) return keys.filter((k) => k !== key)
  if (!canPinMore(keys)) return [...keys]
  return [...keys, key]
}

/** Whether another favourite can be pinned (the list holds fewer than 12). */
export function canPinMore(keys: readonly string[]) {
  return keys.length < MAX_FAVORITES
}

/**
 * The list with `key` moved one place up (-1) or down (+1): the
 * keyboard path for the order (Naikkan, Turunkan). At the edge nothing
 * changes.
 */
export function moveFavorite(keys: readonly string[], key: string, step: -1 | 1): string[] {
  const from = keys.indexOf(key)
  const to = from + step
  if (from === -1 || to < 0 || to >= keys.length) return [...keys]
  const next = [...keys]
  next.splice(from, 1)
  next.splice(to, 0, key)
  return next
}

/**
 * "Semua layanan" (D-565): the grouped services, group by group in menu
 * order (Ringkasan and Persetujuan are not services of a group).
 */
export function serviceGroups(items: readonly NavItem[]) {
  return groupBySection(items.filter(pinnable)) as { section: string; items: NavItem[] }[]
}

type Searchable = { value: string; label: string; keywords?: string[] }

/**
 * The services that match a search, in menu order: every word must
 * appear in the name, the description, the group or the palette
 * keywords (`textOf`). `filter` is `filterOptions` of
 * lib/option_filter.ts, passed in so this file stays free of value
 * imports for the unit tests. An empty search keeps everything.
 */
export function servicesMatching(
  items: readonly NavItem[],
  query: string,
  filter: <T extends Searchable>(options: readonly T[], query: string) => T[],
  textOf: (item: NavItem) => { label: string; keywords: string[] }
): NavItem[] {
  if (!query.trim()) return items.filter(pinnable)
  const options = items.filter(pinnable).map((item) => ({ value: item.key, item, ...textOf(item) }))
  const found = new Set(filter(options, query).map((option) => option.value))
  return items.filter((item) => found.has(item.key))
}

/** Whether a staff member with these abilities may open the item. */
function opens(item: NavItem, abilities: readonly string[]) {
  if (!item.ability) return true
  const needed: readonly string[] = typeof item.ability === 'string' ? [item.ability] : item.ability
  return needed.some((ability) => abilities.includes(ability))
}

/** The path part of an Inertia URL ("/kelas?tahun=…" → "/kelas"). */
export function pathOf(url: string) {
  return url.split(/[?#]/)[0] || '/'
}

/**
 * The item a URL belongs to: the exact path or a path below it, so
 * "/kelas/…" is Kelas but "/kelas-saya/jadwal" is not. The paths in
 * `also` count the same way.
 */
export function isActive(item: NavItem, url: string) {
  const path = pathOf(url)
  if (item.exact || item.href === '/') return path === item.href
  return [item.href, ...(item.also ?? [])].some(
    (href) => path === href || path.startsWith(`${href}/`)
  )
}

/**
 * Runs of items with the same section, in menu order, for the sidebar
 * (a group without a section has no heading).
 */
export function groupBySection(items: NavItem[]) {
  const groups: { section: string | null; items: NavItem[] }[] = []
  for (const item of items) {
    const section = item.section ?? null
    const last = groups.at(-1)
    if (last && last.section === section) last.items.push(item)
    else groups.push({ section, items: [item] })
  }
  return groups
}

/** One breadcrumb of the header; the last one is the current page. */
export type ShellCrumb = { label: string; href?: string }

/**
 * What a page adds below its menu item (shell state, D-565): the record
 * it shows and, on a page with tabs, the open tab. Without a record the
 * page's own title is the last crumb.
 */
export type PageCrumbs = {
  title: string | null
  record?: { label: string; href?: string } | null
  tab?: string | null
}

/**
 * The header breadcrumb (UX-03, D-565): group › service › record › tab.
 * The menu group (no link), the menu item the URL belongs to (a link,
 * unless it is the current page), then what the page gives: its record
 * (a link back to the record's first tab while another tab is open) and
 * the open tab, or else its own title when the page sits below the item
 * ("Kelas › Kelas 4A"). Pages outside the menu (Akun, Kabar) show only
 * their title. `translate` turns the nav keys into words.
 */
export function crumbsFor(
  items: NavItem[],
  url: string,
  page: string | null | PageCrumbs,
  translate: (key: string) => string
): ShellCrumb[] {
  const { title, record, tab } =
    page === null || typeof page === 'string' ? { title: page, record: null, tab: null } : page
  const item = items.find((candidate) => isActive(candidate, url))
  const crumbs: ShellCrumb[] = []
  if (item?.section) crumbs.push({ label: translate(item.section) })
  if (item) {
    const onItemPage = pathOf(url) === item.href
    const label = translate(item.label)
    crumbs.push(onItemPage && !record ? { label } : { label, href: item.href })
    if (record) {
      crumbs.push(
        tab ? { label: record.label, href: record.href ?? pathOf(url) } : { label: record.label }
      )
      if (tab) crumbs.push({ label: tab })
    } else if (!onItemPage && title && title !== label) {
      crumbs.push({ label: title })
    }
  } else if (record) {
    crumbs.push(
      tab ? { label: record.label, href: record.href ?? pathOf(url) } : { label: record.label }
    )
    if (tab) crumbs.push({ label: tab })
  } else if (title) {
    crumbs.push({ label: title })
  }
  return crumbs
}

/**
 * The one link a phone shows instead of the trail ("‹ Sakelar fitur",
 * D-565): the nearest crumb above the current page that has a link;
 * null on a menu page itself.
 */
export function parentCrumb(crumbs: readonly ShellCrumb[]): ShellCrumb | null {
  for (let index = crumbs.length - 2; index >= 0; index--) {
    if (crumbs[index].href) return crumbs[index]
  }
  return null
}
