import { STAFF_ABILITIES, type StaffAbility } from './abilities.js'
import type { StaffRole } from './roles.js'

/**
 * What each role may do to start with (D-314, D-338), the "Bawaan" of
 * the Peran matrix; stored `role_powers` cells override it (D-578) and
 * Pemilik's column always stays this one. The access
 * matrix of docs/drafts/internal-roles.md §3, with D-340 (payments
 * confirmed by Keuangan or the owner, recorded by Penjualan), D-341
 * (support views a school read-only under the MoU), D-439 (the three
 * teams and Peneliti), D-477 (payments, pipeline and pengawas requests
 * come in R5; their keys are already here) and D-482 (admin changes
 * integrations and AI models; the owner opens a school's view; Support,
 * Teknis and Admin keep the school IP allowlist) and D-498 (Admin and
 * Penjualan run the early-access waiting list and invitations; the
 * region scope limits Penjualan, app/early_access/access.ts) and D-504
 * (community links: Admin all, Koordinator wilayah the WhatsApp groups
 * of their regions, app/publishing/community_links.ts).
 *
 * The matrix's "within scope" cells are the assignment's scope (see
 * app/staff/roles.ts and access.ts); "read only" cells are the `.view`
 * keys. Student data is in no role; teachers' documents only through a
 * support session.
 *
 * Seeded rows override POWERS (D-579): migration
 * 1765700000001_create_role_powers_table.ts stored a row for every role
 * but owner and every ability known then, so editing this file changes
 * only cells without a row (a power added later). Changing the starting
 * holder of an existing cell, or revoking a seeded power, needs a
 * forward migration (update only untouched rows: `version = 1 AND
 * change_request_id IS NULL`) or an usulan through Peran; never edit
 * the applied seed (D-085).
 */

/** Every staff member: the Peran page and area proposals (R1-07: every staff role). */
const EVERYONE: StaffAbility[] = ['access.view', 'layers.propose']

/** Kabar kinds every general writer may pick (D-578, formerly the announcement rules' default). */
const GENERAL_KINDS: StaffAbility[] = ['announcements.kind_general', 'announcements.kind_event']

/** Bank Masalah and the forum for all three teams of D-439. */
const TEAMS: StaffAbility[] = ['problems.view', 'good_practices.view', 'forum.view']

/** Tim Lapangan: support, sales, regional lead, marketing (D-439). */
const FIELD_TEAM: StaffAbility[] = [...TEAMS, 'problems.record', 'problems.triage']

/** Tim Kurikulum & Riset: validator, content, curriculum curator, researcher (D-439). */
const RESEARCH_TEAM: StaffAbility[] = [...TEAMS, 'problems.analyse', 'good_practices.manage']

/**
 * The owner holds every ability except recording a payment (the person
 * who confirms a payment does not record it, D-340) and deciding as Tim
 * Validasi (their own approval is Pemilik's, D-703). The owner may open
 * a school's read-only view without the Support role (D-482).
 */
const OWNER_EXCLUDED: StaffAbility[] = ['payments.record', 'data_review.decide']

/**
 * Powers a person with the owner role never has, also not through a
 * second role: one person never gives both approvals of a data portion
 * (docs/drafts/data-validation-flow.md §6). Checked in access.ts.
 */
export const NEVER_WITH_OWNER: readonly StaffAbility[] = ['data_review.decide']

const admin: StaffAbility[] = [
  ...EVERYONE,
  'staff.view',
  'staff.manage',
  'staff.reset_2fa',
  'audit.view',
  'schools.view',
  'schools.manage',
  'users.view',
  'invitations.manage',
  'trials.manage',
  'regions.review',
  'layers.approve',
  'early_access.view',
  'early_access.decide',
  'early_access.invite',
  'subscriptions.view',
  'subscriptions.manage',
  'payments.view',
  'prices.view',
  'templates.view',
  'catalogs.view',
  'embeds.view',
  'embeds.manage',
  'curriculum.view',
  'data_review.view',
  'data_review.release',
  'announcements.manage',
  'announcements.write',
  'announcements.public',
  ...GENERAL_KINDS,
  'announcements.kind_curriculum',
  'announcements.kind_maintenance',
  'events.manage',
  'stories.manage',
  'legal_pages.manage',
  'help_requests.view',
  'help_requests.manage',
  'support_sessions.view',
  'supervisor_requests.manage',
  'problems.view',
  'problems.record',
  'problems.triage',
  'good_practices.view',
  'forum.view',
  'forum.manage',
  'settings.view',
  'settings.manage',
  // D-576: Pemilik and Admin keep the feature switches.
  'features.view',
  'features.manage',
  // D-575: setting packages go with the roles that change settings.
  'config_packages.export',
  'config_packages.import',
  'community_links.manage',
  'integrations.view',
  'integrations.manage',
  'ai_models.view',
  'ai_models.manage',
  'texts.manage',
  'message_templates.manage',
  'document_templates.manage',
  'system_health.view',
  'ip_allowlist.manage',
  'reports.view',
]

const sales: StaffAbility[] = [
  ...EVERYONE,
  ...FIELD_TEAM,
  'schools.view',
  'users.view',
  'trials.extend',
  'early_access.view',
  'early_access.decide',
  'early_access.invite',
  'payments.record',
  'announcements.write',
  ...GENERAL_KINDS,
  'help_requests.view',
  'reports.view',
]

export const POWERS: Record<StaffRole, readonly StaffAbility[]> = {
  owner: STAFF_ABILITIES.filter((ability) => !OWNER_EXCLUDED.includes(ability)),
  admin,
  validator: [
    ...EVERYONE,
    ...RESEARCH_TEAM,
    'layers.approve',
    'templates.view',
    'templates.signoff',
    'catalogs.view',
    'catalogs.signoff',
    'embeds.view',
    'embeds.signoff',
    'curriculum.view',
    'curriculum.signoff',
    'data_review.view',
    'data_review.decide',
    'reports.view',
  ],
  content: [
    ...EVERYONE,
    ...RESEARCH_TEAM,
    'templates.view',
    'templates.prepare',
    'catalogs.view',
    'catalogs.prepare',
    'embeds.view',
    'embeds.prepare',
    'curriculum.view',
    'curriculum.draft',
    'data_review.view',
    'help_requests.view',
    'reports.view',
  ],
  curriculum: [
    ...EVERYONE,
    ...RESEARCH_TEAM,
    'curriculum.view',
    'curriculum.publish',
    'data_review.view',
    'announcements.write',
    'announcements.kind_curriculum',
    'reports.view',
  ],
  support: [
    ...EVERYONE,
    ...FIELD_TEAM,
    'schools.view',
    'users.view',
    'subscriptions.view',
    'regions.review',
    'announcements.write',
    ...GENERAL_KINDS,
    'help_requests.view',
    'help_requests.manage',
    'support_sessions.start',
    'supervisor_requests.manage',
    'ip_allowlist.manage',
    'reports.view',
  ],
  marketing: [
    ...EVERYONE,
    ...FIELD_TEAM,
    'announcements.write',
    'announcements.public',
    ...GENERAL_KINDS,
    'events.manage',
    'stories.manage',
    'reports.view',
  ],
  sales,
  // D-504: Koordinator wilayah keeps the WhatsApp groups of their regions.
  regional_lead: [
    ...sales,
    'layers.approve',
    'subscriptions.view',
    'payments.view',
    'community_links.manage',
  ],
  finance: [
    ...EVERYONE,
    'schools.view',
    'subscriptions.view',
    'subscriptions.manage',
    'trials.manage',
    'payments.view',
    'payments.confirm',
    'invoices.manage',
    'prices.view',
    'ai_models.view',
    'help_requests.view',
    'reports.view',
  ],
  engineer: [
    ...EVERYONE,
    ...TEAMS,
    'problems.deliver',
    'audit.view',
    'prices.view',
    'ai_models.view',
    'integrations.view',
    'embeds.view',
    'announcements.write',
    'announcements.kind_maintenance',
    'help_requests.view',
    'system_health.view',
    'system_health.manage',
    'ip_allowlist.manage',
    'reports.view',
  ],
  researcher: [...EVERYONE, ...RESEARCH_TEAM, 'curriculum.view'],
}

/** One stored cell of the Peran matrix (`role_powers`, D-578). */
export type PowerCell = { role: StaffRole; ability: StaffAbility; granted: boolean }

/**
 * The stored cells: every row of `role_powers` whose role and ability
 * code still knows, keyed `<role>:<ability>`. Empty means
 * the code matrix. Loaded by app/staff/power_matrix.ts; the owner column
 * is never stored (D-340, D-578).
 */
let stored = new Map<string, boolean>()

/** Replaces the stored cells (app/staff/power_matrix.ts; tests). */
export function setPowerCells(cells: readonly PowerCell[]) {
  const next = new Map<string, boolean>()
  for (const found of cells) {
    if (found.role === 'owner') continue
    next.set(`${found.role}:${found.ability}`, found.granted)
  }
  stored = next
}

/** The code default of one cell (`POWERS`, the matrix's "Bawaan"). */
export function defaultHas(role: StaffRole, ability: StaffAbility) {
  return POWERS[role].includes(ability)
}

/** The stored value of one cell, or undefined when it takes its code default. */
export function storedCell(role: StaffRole, ability: StaffAbility) {
  return role === 'owner' ? undefined : stored.get(`${role}:${ability}`)
}

/** Whether a role holds a power now: the stored cell, else the code default. */
export function roleHas(role: StaffRole, ability: StaffAbility) {
  return storedCell(role, ability) ?? defaultHas(role, ability)
}

/** Every power a role holds now. Pemilik's column is always `POWERS.owner`. */
export function powersOfRole(role: StaffRole): readonly StaffAbility[] {
  if (role === 'owner' || stored.size === 0) return POWERS[role]
  return STAFF_ABILITIES.filter((ability) => roleHas(role, ability))
}
