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
 * behind a switch that is off (shared prop `features`) are left out.
 */
export function appNavFor(
  role: SchoolRole | null,
  menus: NavSettings['appMenus'] = {},
  features?: FeatureFlags
): NavItem[] {
  return switchedOn(pick(appItems, menus[role ?? 'none']).filter(visible), features)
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
 * Console menu in six groups (R2-09): Sekolah, Konten, Bantuan,
 * Kurikulum, Sistem, Tim, in this order after Ringkasan. The settings
 * (`consoleSections`) say which items each group holds and in what
 * order: by default Bank Masalah and the forum sit under Bantuan (help
 * requests become problems, D-477) and Bank Praktik Baik under
 * Kurikulum (Tim Kurikulum dan Riset keeps it, D-439).
 */
export const CONSOLE_SECTIONS = [
  'schools',
  'content',
  'support',
  'curriculum',
  'system',
  'team',
] as const

const consoleHome: NavItem = {
  key: 'home',
  href: '/',
  label: 'nav.console.home',
  icon: 'home',
  exact: true,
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
  approvals: {
    // Ringkasan perubahan and Persetujuan (RS-73 part b): Pemilik decides, others see their own.
    key: 'approvals',
    href: '/persetujuan',
    label: 'nav.console.approvals',
    icon: 'done',
    ability: 'settings.view',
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
 * `staffAbilities`) and the group settings: Ringkasan first, then each
 * group's items with the group as their section. An item listed in two
 * groups shows in the first; items without an ability show to everyone;
 * items behind a switch that is off (shared prop `features`) are left out.
 */
export function consoleNav(
  abilities: readonly string[] = [],
  sections: NavSettings['consoleSections'] = {},
  features?: FeatureFlags
): NavItem[] {
  const seen = new Set<string>()
  const grouped = CONSOLE_SECTIONS.flatMap((section) =>
    pick(consoleItems, sections[section]).flatMap((item) => {
      if (seen.has(item.key)) return []
      seen.add(item.key)
      return [{ ...item, section: `nav.sections.console_${section}` }]
    })
  )
  return switchedOn(
    [consoleHome, ...grouped].filter(visible).filter((item) => opens(item, abilities)),
    features
  )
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
 * "/kelas/…" is Kelas but "/kelas-saya/jadwal" is not.
 */
export function isActive(item: NavItem, url: string) {
  const path = pathOf(url)
  if (item.exact || item.href === '/') return path === item.href
  return path === item.href || path.startsWith(`${item.href}/`)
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
 * The header breadcrumb (UX-03): the menu section (no link), the menu
 * item the URL belongs to (a link, unless it is the current page) and
 * the page's own title when the page sits below that item ("Kelas ›
 * Kelas 4A"). Pages outside the menu (Akun, Kabar) show only their
 * title. `translate` turns the nav keys into words.
 */
export function crumbsFor(
  items: NavItem[],
  url: string,
  pageTitle: string | null,
  translate: (key: string) => string
): ShellCrumb[] {
  const item = items.find((candidate) => isActive(candidate, url))
  const crumbs: ShellCrumb[] = []
  if (item?.section) crumbs.push({ label: translate(item.section) })
  if (item) {
    const onItemPage = pathOf(url) === item.href
    const label = translate(item.label)
    crumbs.push(onItemPage ? { label } : { label, href: item.href })
    if (!onItemPage && pageTitle && pageTitle !== label) crumbs.push({ label: pageTitle })
  } else if (pageTitle) {
    crumbs.push({ label: pageTitle })
  }
  return crumbs
}
