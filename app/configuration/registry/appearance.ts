import type { SettingEntry, SettingValue } from '../types.js'

/**
 * Appearance (group `settings`): brand, theme and navigation
 * (settings-inventory.md). Every entry holding a colour names its
 * `contrastPairs` (boot check).
 * Labels: `resources/lang/id/setting_labels/appearance.json`.
 */
/**
 * Navigation and shortcuts: which menu items each role or console group
 * shows, in what order, and the `G` letters (inertia/lib/navigation.ts,
 * inertia/lib/nav_shortcuts.ts). The items themselves (path, icon,
 * label) and their permission checks (`ability`) stay in code; these
 * entries only pick and order them. A key the code does not know is
 * left out of the menu.
 */
export const APP_NAV_ITEMS = [
  'calendar',
  'school_years',
  'classes',
  'teachers',
  'timetable',
  'my_timetable',
  'extracurricular',
  'packages',
  'proposals',
  'approvals',
  'setting_log',
  'school_settings',
  'ai_demo',
] as const

/** Pages outside the app. menu that still get a `G` letter (Kabar, Akun). */
export const APP_NAV_EXTRA_TARGETS = ['news', 'account'] as const

/**
 * The console groups (D-565, D-569), in sidebar order after Ringkasan,
 * Persetujuan and Favorit, which are not groups of this setting:
 * Persetujuan is the top item with its count, Favorit is each person's
 * own (`display.console_favorites`).
 */
export const CONSOLE_NAV_SECTIONS = [
  'schools',
  'content',
  'support',
  'business',
  'settings',
  'team',
  'system',
] as const

/** Persetujuan sits at the top of the sidebar, never in a group (D-569). */
export const CONSOLE_TOP_ITEMS = ['approvals'] as const

export const CONSOLE_NAV_ITEMS = [
  'schools',
  'users',
  'early_access',
  'directory',
  'region_changes',
  'area_proposals',
  'calendar',
  'announcements',
  'events',
  'stories',
  'legal',
  'help_requests',
  'contact_messages',
  'support_sessions',
  'problems',
  'forum',
  'curriculum',
  'good_practices',
  'settings',
  'approvals',
  'setting_history',
  'setting_packages',
  'features',
  'texts',
  'templates',
  'integrations',
  'ai_models',
  'community_links',
  'system_health',
  'map_trial',
  'ip_allowlist',
  'staff',
  'activity_log',
  'access',
] as const

/** What Favorit may hold: the grouped items, not the top ones (D-569). */
export const CONSOLE_FAVORITE_ITEMS = CONSOLE_NAV_ITEMS.filter(
  (item) => !(CONSOLE_TOP_ITEMS as readonly string[]).includes(item)
)

/** Targets of `G` letters on admin.: Ringkasan, the console items and Akun. */
export const CONSOLE_NAV_TARGETS = ['home', ...CONSOLE_NAV_ITEMS, 'account'] as const

/** One capital letter: a `G` sequence never holds a modifier, so no browser key (FORBIDDEN) fits. */
const LETTERS = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ']

const appItem = { kind: 'enum', values: APP_NAV_ITEMS } as const
const consoleItem = { kind: 'enum', values: CONSOLE_NAV_ITEMS } as const
const letter = { kind: 'enum', values: LETTERS } as const

/** The items of each console group by default (admin-panel.md §3). */
export const CONSOLE_SECTION_DEFAULTS: Record<ConsoleSection, ConsoleItem[]> = {
  schools: [
    'schools',
    'users',
    'early_access',
    'directory',
    'region_changes',
    'area_proposals',
    'calendar',
    'ip_allowlist',
  ],
  content: ['announcements', 'events', 'stories', 'legal', 'curriculum', 'good_practices'],
  support: ['help_requests', 'contact_messages', 'support_sessions', 'problems', 'forum'],
  // Paket dan harga, Pembayaran and Mitra come with their pages; hidden while empty.
  business: [],
  settings: [
    'settings',
    'integrations',
    'ai_models',
    'community_links',
    'features',
    'texts',
    'templates',
    'setting_packages',
    'setting_history',
  ],
  team: ['staff', 'activity_log', 'access'],
  system: ['system_health', 'map_trial'],
}

export type ConsoleSection = (typeof CONSOLE_NAV_SECTIONS)[number]
export type ConsoleItem = (typeof CONSOLE_NAV_ITEMS)[number]

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

/**
 * Reads a stored `nav.console.sections` of another set of groups (the
 * six of R2-09: `curriculum`, and the settings pages under `system`)
 * into the current groups: a known group keeps its stored items in
 * their order, an unknown group is skipped, and an item that no known
 * group lists goes to the end of its default group, so no page goes
 * missing. A value with exactly the current groups is returned as is
 * (an item left out of it stays hidden, as chosen).
 */
export function upgradeConsoleSections(stored: SettingValue): SettingValue {
  if (!isRecord(stored)) return stored
  const groups = Object.keys(stored)
  const current =
    groups.length === CONSOLE_NAV_SECTIONS.length &&
    CONSOLE_NAV_SECTIONS.every((section) => groups.includes(section))
  if (current) return stored
  const items = new Set<string>(CONSOLE_NAV_ITEMS)
  const listed = new Set<string>()
  const out = {} as Record<ConsoleSection, string[]>
  for (const section of CONSOLE_NAV_SECTIONS) {
    const kept = stored[section]
    out[section] = Array.isArray(kept)
      ? kept.filter((item): item is string => typeof item === 'string' && items.has(item))
      : []
    for (const item of out[section]) listed.add(item)
  }
  for (const section of CONSOLE_NAV_SECTIONS) {
    for (const item of CONSOLE_SECTION_DEFAULTS[section]) {
      if (!listed.has(item)) out[section].push(item)
    }
  }
  return out
}

const navigationEntries: SettingEntry[] = [
  {
    // D-473, D-474: operator order puts Kalender first; Coba AI stays out of every menu.
    // The first items fill the phone bottom bar (at most five).
    key: 'nav.app.menus',
    type: {
      kind: 'object',
      fields: {
        operator: { kind: 'list', of: appItem },
        principal: { kind: 'list', of: appItem },
        teacher: { kind: 'list', of: appItem },
        // Without a school (a teacher who signed up alone, D-459).
        none: { kind: 'list', of: appItem },
      },
    },
    default: {
      operator: [
        'calendar',
        'classes',
        'teachers',
        'timetable',
        'school_years',
        'setting_log',
        'school_settings',
        'extracurricular',
        'packages',
        'proposals',
      ],
      principal: [
        'calendar',
        'approvals',
        'setting_log',
        'school_settings',
        'extracurricular',
        'packages',
        'proposals',
      ],
      teacher: ['calendar', 'my_timetable', 'extracurricular', 'proposals'],
      none: ['calendar'],
    },
    levels: ['global'],
    lockable: true,
    changeBy: { staff: 'settings.manage' },
    ownerOnly: false,
    schoolApproval: 'none',
    preview: 'none',
    group: 'settings',
  },
  {
    // D-565, D-569 (admin-panel.md §3): Bank Masalah and the forum under Bantuan
    // (D-477), Bank Praktik Baik with the curriculum (D-439). Each item's `ability`
    // stays in code. A value saved with the six groups of R2-09 still loads (`upgrade`).
    key: 'nav.console.sections',
    type: {
      kind: 'object',
      fields: Object.fromEntries(
        CONSOLE_NAV_SECTIONS.map((section) => [section, { kind: 'list' as const, of: consoleItem }])
      ),
    },
    default: { ...CONSOLE_SECTION_DEFAULTS },
    levels: ['global'],
    lockable: false,
    changeBy: { staff: 'settings.manage' },
    ownerOnly: false,
    schoolApproval: 'none',
    preview: 'none',
    group: 'settings',
    upgrade: upgradeConsoleSections,
  },
  {
    // D-506: one fixed letter per item and area, so a page keeps its letter
    // whichever role shows it. H D B A K stay free on app. for the teacher's
    // menus of R5 (RESERVED_APP_LETTERS, inertia/lib/nav_shortcuts.ts), so on
    // app.: kaLender L, Rombel R, Guru G, Jadwal J (timetable and my_timetable
    // never show together), Tahun ajaran T, Ekstrakurikuler E, Paket daerah P,
    // Usulan U, Kabar I (Info), Akun S (Setelan). On admin. the first free
    // letter of the menu name: Ringkasan H, Pengguna U (User), Perubahan
    // Wilayah W, Kalender L, Kabar I, Acara E (Event), Bank Masalah M, Staf T
    // (Tim), Akun N (akuN); the rarer system pages have no letter.
    key: 'nav.shortcut_letters',
    type: {
      kind: 'object',
      fields: {
        app: {
          kind: 'map',
          key: { kind: 'enum', values: [...APP_NAV_ITEMS, ...APP_NAV_EXTRA_TARGETS] },
          of: letter,
        },
        admin: { kind: 'map', key: { kind: 'enum', values: CONSOLE_NAV_TARGETS }, of: letter },
      },
    },
    default: {
      app: {
        calendar: 'L',
        classes: 'R',
        teachers: 'G',
        timetable: 'J',
        my_timetable: 'J',
        school_years: 'T',
        extracurricular: 'E',
        packages: 'P',
        proposals: 'U',
        news: 'I',
        account: 'S',
      },
      admin: {
        home: 'H',
        schools: 'S',
        users: 'U',
        early_access: 'A',
        directory: 'D',
        region_changes: 'W',
        calendar: 'L',
        announcements: 'I',
        events: 'E',
        stories: 'C',
        help_requests: 'B',
        problems: 'M',
        forum: 'F',
        curriculum: 'K',
        settings: 'P',
        staff: 'T',
        access: 'R',
        account: 'N',
      },
    },
    levels: ['global'],
    lockable: false,
    changeBy: { staff: 'settings.manage' },
    ownerOnly: false,
    schoolApproval: 'none',
    preview: 'none',
    group: 'settings',
  },
]

/** A plain CSS length for `theme.tokens.radius` (D-575): a number with `rem` or `px`. */
export const THEME_RADIUS = /^\d+(\.\d+)?(rem|px)$/

/** The colour tokens of one mode that the panel may change (inertia/css/tokens.css). */
export const TOKEN_FIELDS = [
  'primary',
  'primary_foreground',
  'secondary',
  'secondary_foreground',
  'muted',
  'muted_foreground',
  'accent',
  'accent_foreground',
  'destructive',
  'destructive_foreground',
  'destructive_soft',
  'border',
  'input',
  'ring',
  'success',
  'success_foreground',
  'success_soft',
  'warning',
  'warning_foreground',
  'warning_soft',
  'info',
  'info_foreground',
  'info_soft',
] as const

const tokenSet = {
  kind: 'object' as const,
  fields: Object.fromEntries(TOKEN_FIELDS.map((field) => [field, { kind: 'colour' as const }])),
}

/**
 * The pairs of one mode that must stay readable, on its own colours
 * and on the page and card behind them (light `#F2F2F7`/`#FFFFFF`,
 * dark `#000000`/`#1C1C1E`, which stay code).
 */
function tokenPairs(mode: 'light' | 'dark', page: string, card: string) {
  const at = (field: string) => `${mode}.${field}`
  const onOwn = (name: string) => ({ foreground: at(`${name}_foreground`), background: at(name) })
  const pairs: { foreground: string; background: string; large?: boolean }[] = [
    onOwn('primary'),
    onOwn('secondary'),
    onOwn('muted'),
    onOwn('accent'),
    onOwn('destructive'),
    onOwn('success'),
    onOwn('warning'),
    onOwn('info'),
    { foreground: at('destructive'), background: at('destructive_soft') },
    { foreground: at('success'), background: at('success_soft') },
    { foreground: at('warning'), background: at('warning_soft') },
    { foreground: at('info'), background: at('info_soft') },
  ]
  for (const background of [page, card]) {
    for (const text of [
      'primary',
      'muted_foreground',
      'destructive',
      'success',
      'warning',
      'info',
    ]) {
      pairs.push({ foreground: at(text), background })
    }
    pairs.push({ foreground: at('input'), background, large: true })
    pairs.push({ foreground: at('ring'), background, large: true })
  }
  return pairs
}

/** Brand and theme (settings-inventory.md, Brand and theme). */
const brandThemeEntries: SettingEntry[] = [
  {
    // public_head.tsx: the 1200 × 630 share image; a page may pass its own.
    key: 'brand.share_image',
    type: { kind: 'file' },
    default: '/og/sigrak.jpg',
    levels: ['global'],
    lockable: false,
    changeBy: { staff: 'settings.manage' },
    ownerOnly: false,
    schoolApproval: 'none',
    preview: 'none',
    group: 'settings',
  },
  {
    // D-495: the Apple system colours of tokens.css (hex of each line), radius 0.625rem.
    key: 'theme.tokens',
    type: {
      kind: 'object',
      fields: { light: tokenSet, dark: tokenSet, radius: { kind: 'text' } },
    },
    default: {
      light: {
        primary: '#0068DB',
        primary_foreground: '#FFFFFF',
        secondary: '#E5E5EA',
        secondary_foreground: '#1C1C1E',
        muted: '#F2F2F7',
        muted_foreground: '#636366',
        accent: '#E6F2FF',
        accent_foreground: '#0040DD',
        destructive: '#D70015',
        destructive_foreground: '#FFFFFF',
        destructive_soft: '#FCEBEC',
        border: '#E5E5EA',
        input: '#8A8A8E',
        ring: '#007AFF',
        success: '#037D2E',
        success_foreground: '#FFFFFF',
        success_soft: '#EBF5EE',
        warning: '#A05C01',
        warning_foreground: '#FFFFFF',
        warning_soft: '#F7F2EB',
        info: '#5856D6',
        info_foreground: '#FFFFFF',
        info_soft: '#F2F1FC',
      },
      dark: {
        primary: '#409CFF',
        primary_foreground: '#000000',
        secondary: '#3A3A3C',
        secondary_foreground: '#F2F2F7',
        muted: '#2C2C2E',
        muted_foreground: '#98989F',
        accent: '#18314B',
        accent_foreground: '#9ECBFF',
        destructive: '#FF6961',
        destructive_foreground: '#000000',
        destructive_soft: '#402829',
        border: '#38383A',
        input: '#7C7C80',
        ring: '#0A84FF',
        success: '#30D158',
        success_foreground: '#000000',
        success_soft: '#1F3927',
        warning: '#FF9F0A',
        warning_foreground: '#000000',
        warning_soft: '#40311B',
        info: '#8890FF',
        info_foreground: '#000000',
        info_soft: '#2D2F42',
      },
      radius: '0.625rem',
    },
    levels: ['global'],
    lockable: true,
    changeBy: { staff: 'settings.manage' },
    ownerOnly: false,
    schoolApproval: 'none',
    preview: 'none',
    group: 'settings',
    // D-575: written into the page's <style> (app/configuration/shared/theme.ts),
    // so the radius is only a plain length; colours are `#rrggbb` by type.
    allowed: (value) =>
      typeof value === 'object' &&
      value !== null &&
      !Array.isArray(value) &&
      typeof value.radius === 'string' &&
      THEME_RADIUS.test(value.radius),
    contrastPairs: [
      ...tokenPairs('light', '#F2F2F7', '#FFFFFF'),
      ...tokenPairs('dark', '#000000', '#1C1C1E'),
    ],
  },
]

export const appearanceEntries: SettingEntry[] = [...navigationEntries, ...brandThemeEntries]
