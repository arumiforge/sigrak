import { FEATURE_ENTRIES, FEATURE_KEYS } from '../features/entries.js'
import type { SettingEntry } from '../types.js'

/**
 * Price tiers by school level (D-157, D-524): SD/MI and SMP/MTs. A tier
 * missing from a price value has no decided price yet.
 */
export const PRICE_TIERS = ['sd_mi', 'smp_mts'] as const

/** The D-158 add-ons; copy `marketing.pricing.add_ons.*`, `marketing_tools.calculator.add_ons.*`. */
export const ADD_ON_CODES = [
  'tka',
  'games',
  'report',
  'finance',
  'school_book',
  'student_book',
] as const

export const PAYERS = ['teacher', 'school', 'supervisor'] as const

/**
 * The links of sigrak.com's navbar and footer, by their copy key
 * (`marketing.nav.<key>`); targets and icons stay in
 * inertia/components/marketing/site_links.ts, which has one link per key.
 */
export const SITE_LINK_KEYS = [
  'home',
  'features',
  'pricing',
  'for_teachers',
  'for_principals',
  'for_operators',
  'for_supervisors',
  'level_sd',
  'level_madrasah',
  'announcements',
  'events',
  'stories',
  'good_practice',
  'whats_new',
  'guides',
  'about',
  'partners',
  'careers',
  'help',
  'contact',
  'demo',
  'pricing_calculator',
  'security',
  'ai_policy',
  'status',
  'terms',
  'privacy',
  'student_data',
] as const

/** Group headings of the mega menus (`marketing.nav.<group>`). */
export const SITE_NAV_GROUPS = [
  'for_whom',
  'levels',
  'see_all',
  'read',
  'follow',
  'learn',
  'about_us',
  'need_help',
] as const

/** Footer column headings (`marketing.footer.<group>`). */
export const SITE_FOOTER_GROUPS = ['product', 'resources', 'company', 'trust'] as const

const tierPrice = {
  kind: 'map',
  key: { kind: 'enum', values: PRICE_TIERS },
  of: { kind: 'money_idr' },
} as const

const siteLinkList = { kind: 'list', of: { kind: 'enum', values: SITE_LINK_KEYS } } as const

const navGroups = {
  kind: 'list',
  of: {
    kind: 'object',
    fields: { group: { kind: 'enum', values: SITE_NAV_GROUPS }, links: siteLinkList },
  },
} as const

const footerGroups = {
  kind: 'list',
  of: {
    kind: 'object',
    fields: { group: { kind: 'enum', values: SITE_FOOTER_GROUPS }, links: siteLinkList },
  },
} as const

/** Price entries share everything but key, type and default (D-561: Pemilik approves). */
const priceEntry = (
  key: string,
  type: SettingEntry['type'],
  value: SettingEntry['default']
): SettingEntry => ({
  key,
  type,
  default: value,
  levels: ['global'],
  lockable: false,
  changeBy: { staff: 'prices.manage' },
  ownerOnly: false,
  schoolApproval: 'none',
  preview: 'none',
  group: 'business',
})

/**
 * Trials, early access, prices and the public site's menus (group
 * `business`; settings-inventory.md). Values in force are read through
 * `#accounts/settings`, `#early_access/settings` and, for sigrak.com,
 * `#publishing/site` (`siteProps`).
 */
export const businessEntries: SettingEntry[] = [
  {
    key: 'trial.default_days',
    type: { kind: 'duration_days' },
    // D-160: one week, made a setting by D-459.
    default: 7,
    // The school level holds a school's own trial length (was `schools.trial_days`).
    levels: ['global', 'school'],
    lockable: false,
    changeBy: { staff: 'settings.manage' },
    ownerOnly: false,
    schoolApproval: 'none',
    preview: 'none',
    group: 'business',
  },
  {
    key: 'trial.extend_max_days',
    type: { kind: 'duration_days' },
    // D-481: most days one "Tambah hari" may add.
    default: 14,
    levels: ['global'],
    lockable: false,
    changeBy: { staff: 'settings.manage' },
    ownerOnly: false,
    schoolApproval: 'none',
    preview: 'none',
    group: 'business',
  },
  {
    key: 'trial.extend_default_days',
    type: { kind: 'duration_days' },
    // The "Tambah hari" form's prefill (was 7 in trial_form.tsx).
    default: 7,
    levels: ['global'],
    lockable: false,
    changeBy: { staff: 'trials.manage' },
    ownerOnly: false,
    schoolApproval: 'none',
    preview: 'none',
    group: 'business',
  },
  {
    key: 'early_access.quota.school',
    type: { kind: 'count' },
    default: 20,
    levels: ['global', 'region'],
    lockable: true,
    changeBy: { staff: 'settings.manage' },
    ownerOnly: false,
    schoolApproval: 'none',
    preview: 'none',
    group: 'business',
  },
  {
    key: 'early_access.quota.teacher',
    type: { kind: 'count' },
    default: 100,
    levels: ['global', 'region'],
    lockable: true,
    changeBy: { staff: 'settings.manage' },
    ownerOnly: false,
    schoolApproval: 'none',
    preview: 'none',
    group: 'business',
  },
  {
    key: 'early_access.invitations_bypass_quota',
    type: { kind: 'boolean' },
    // D-502: an invitation may not go over the quota.
    default: false,
    levels: ['global'],
    lockable: false,
    changeBy: { staff: 'settings.manage' },
    ownerOnly: false,
    schoolApproval: 'none',
    preview: 'none',
    group: 'business',
  },
  {
    key: 'early_access.beta_length_months',
    type: { kind: 'duration_months' },
    // D-498: one full free month.
    default: 1,
    levels: ['global'],
    lockable: false,
    changeBy: { staff: 'settings.manage' },
    ownerOnly: false,
    schoolApproval: 'none',
    preview: 'none',
    group: 'business',
  },
  {
    key: 'early_access.invitation_valid_days',
    type: { kind: 'duration_days' },
    // D-498: a special invitation link stays valid two weeks unless revoked.
    default: 14,
    levels: ['global'],
    lockable: false,
    changeBy: { staff: 'settings.manage' },
    ownerOnly: false,
    schoolApproval: 'none',
    preview: 'none',
    group: 'business',
  },
  {
    key: 'early_access.setup_link_valid_days',
    type: { kind: 'duration_days' },
    // The "Atur kata sandi" link of the approval mail (RS-32): one week.
    default: 7,
    levels: ['global'],
    lockable: false,
    changeBy: { staff: 'settings.manage' },
    ownerOnly: false,
    schoolApproval: 'none',
    preview: 'none',
    group: 'business',
  },
  {
    key: 'early_access.extend_default_days',
    type: { kind: 'duration_days' },
    // D-498: the "Tambah hari akses awal" form's prefill (was 7 in beta_extend_form.tsx).
    default: 7,
    levels: ['global'],
    lockable: false,
    changeBy: { staff: 'early_access.decide' },
    ownerOnly: false,
    schoolApproval: 'none',
    preview: 'none',
    group: 'business',
  },
  {
    // D-211, D-576: which feature is core and which is an add-on (a D-158 code); a feature
    // not listed is core. Starts from the entries' `addOn`; the plan cap reads it (§6.1).
    key: 'features.plan_mapping',
    type: {
      kind: 'map',
      key: { kind: 'enum', values: FEATURE_KEYS },
      of: { kind: 'enum', values: ['core', ...ADD_ON_CODES] },
    },
    default: () =>
      Object.fromEntries(
        FEATURE_ENTRIES.flatMap((entry) => (entry.addOn ? [[entry.key, entry.addOn]] : []))
      ),
    levels: ['global'],
    lockable: false,
    changeBy: { staff: 'features.manage' },
    ownerOnly: false,
    schoolApproval: 'none',
    preview: 'none',
    group: 'business',
  },
  // D-157 per school year; SMP/MTs not decided yet (D-524), so no tier value.
  priceEntry('prices.teacher', tierPrice, { sd_mi: 60_000 }),
  // D-157: SIGRAK Guru when the teacher's school has SIGRAK Sekolah.
  priceEntry('prices.teacher_with_school', tierPrice, { sd_mi: 50_000 }),
  // D-157: principal and operator accounts.
  priceEntry('prices.school', tierPrice, { sd_mi: 100_000 }),
  // D-158: one price for every add-on.
  priceEntry('prices.add_on', { kind: 'money_idr' }, 50_000),
  // D-158: the add-ons and their order on /harga and the calculator.
  priceEntry('prices.add_ons', { kind: 'list', of: { kind: 'enum', values: ADD_ON_CODES } }, [
    ...ADD_ON_CODES,
  ]),
  // UX-12c: the calculator opens for a teacher.
  priceEntry('prices.calculator.default_payer', { kind: 'enum', values: PAYERS }, 'teacher'),
  {
    // Order and grouping of sigrak.com's mega menus and footer (sitemap.md
    // "Navigation", "Footer"); link targets stay code. Harga sits between the menus.
    key: 'site.menus',
    type: {
      kind: 'object',
      fields: {
        product: navGroups,
        resources: navGroups,
        company: navGroups,
        footer: footerGroups,
      },
    },
    default: {
      product: [
        {
          group: 'for_whom',
          links: ['for_teachers', 'for_principals', 'for_operators', 'for_supervisors'],
        },
        { group: 'levels', links: ['level_sd', 'level_madrasah'] },
        { group: 'see_all', links: ['features', 'demo'] },
      ],
      resources: [
        { group: 'read', links: ['announcements', 'stories', 'good_practice'] },
        { group: 'follow', links: ['events', 'whats_new'] },
        { group: 'learn', links: ['guides'] },
      ],
      company: [
        { group: 'about_us', links: ['about', 'partners', 'careers'] },
        { group: 'need_help', links: ['help', 'contact', 'status'] },
      ],
      footer: [
        {
          group: 'product',
          links: [
            'features',
            'for_teachers',
            'for_principals',
            'for_operators',
            'for_supervisors',
            'level_sd',
            'level_madrasah',
            'pricing',
            'pricing_calculator',
            'demo',
          ],
        },
        {
          group: 'resources',
          links: ['announcements', 'events', 'stories', 'good_practice', 'whats_new', 'guides'],
        },
        { group: 'company', links: ['about', 'partners', 'careers', 'contact', 'help'] },
        {
          group: 'trust',
          links: ['security', 'ai_policy', 'status', 'terms', 'privacy', 'student_data'],
        },
      ],
    },
    levels: ['global'],
    lockable: false,
    changeBy: { staff: 'settings.manage' },
    ownerOnly: false,
    schoolApproval: 'none',
    preview: 'none',
    group: 'business',
  },
]
