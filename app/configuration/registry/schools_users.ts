import { SCOPE_FIELDS, STAFF_ROLES } from '#staff/roles'
import { SCHOOL_LEVELS } from '#levels/school_levels'
import { ACCOUNT_CREATION_METHODS } from '#accounts/creation_methods'
import type { SettingEntry, SettingType } from '../types.js'

/**
 * Schools and users (group `schools_users`): accounts and sign-up,
 * sign-in and request limits, sessions and two-step sign-in, staff
 * access, help sessions, maps and privacy (settings-inventory.md).
 * Labels:
 * `resources/lang/id/setting_labels/schools_users.json`.
 *
 * `limits.*` counts are requests per window; a plain count is per
 * minute (the one-minute window stays in code), an object names its
 * window in minutes.
 */

/** A Tim SIGRAK setting on the console (Pemilik approves, D-561). */
const staffSetting = {
  levels: ['global'],
  lockable: false,
  changeBy: { staff: 'settings.manage' },
  ownerOnly: false,
  schoolApproval: 'none',
  preview: 'none',
  group: 'schools_users',
} as const

/** A security safeguard only Pemilik proposes and applies, lockable (R4). */
const ownerSafeguard = {
  levels: ['global'],
  lockable: true,
  changeBy: {},
  ownerOnly: true,
  schoolApproval: 'none',
  preview: 'none',
  group: 'schools_users',
} as const

/** Requests in a window of minutes. */
const perWindow: SettingType = {
  kind: 'object',
  fields: { requests: { kind: 'positive_count' }, window: { kind: 'duration_minutes' } },
}

/** Failures in a window, then a block, both in minutes. */
const failuresThenBlock: SettingType = {
  kind: 'object',
  fields: {
    failures: { kind: 'positive_count' },
    window: { kind: 'duration_minutes' },
    block: { kind: 'duration_minutes' },
  },
}

export const schoolsUsersEntries: SettingEntry[] = [
  /* Accounts and sign-up ------------------------------------------------ */
  {
    ...staffSetting,
    key: 'accounts.email_confirmation_valid_hours',
    type: { kind: 'duration_hours' },
    // D-469: a confirmation link works for 3 days.
    default: 72,
  },
  {
    ...staffSetting,
    key: 'accounts.invitation_valid_days',
    type: { kind: 'duration_days' },
    // D-182: a school invitation link is valid for 7 days.
    default: 7,
    levels: ['global', 'school'],
    changeBy: { staff: 'settings.manage', school: 'operator' },
  },
  {
    ...staffSetting,
    key: 'accounts.creation_methods',
    type: { kind: 'non_empty_list', of: { kind: 'enum', values: ACCOUNT_CREATION_METHODS } },
    // D-611, D-688: the ways a school account may be made, on the Guru page and the console.
    default: () => [...ACCOUNT_CREATION_METHODS],
    levels: ['global', 'school'],
    changeBy: { staff: 'settings.manage', school: 'operator' },
  },
  {
    ...ownerSafeguard,
    key: 'accounts.whatsapp_invitation_retention_days',
    type: { kind: 'duration_days' },
    // D-688 (UU PDP): a WhatsApp invitation never used is deleted 7 days after it expired.
    default: 7,
  },
  {
    ...ownerSafeguard,
    key: 'accounts.password_reset_valid_minutes',
    type: { kind: 'duration_minutes' },
    // D-183: a reset link works once, for 60 minutes.
    default: 60,
  },
  {
    ...ownerSafeguard,
    key: 'security.password.min_length.user',
    type: { kind: 'positive_count' },
    // D-183: school accounts, at least 8 characters.
    default: 8,
  },
  {
    ...ownerSafeguard,
    key: 'security.password.min_length.staff',
    type: { kind: 'positive_count' },
    // D-183: console accounts reach every school, at least 12 characters.
    default: 12,
  },
  {
    ...ownerSafeguard,
    key: 'security.password.require_letter_and_digit',
    type: { kind: 'boolean' },
    // D-183, D-612: letters and numbers in every new console password; school accounts have no composition rule.
    default: true,
  },
  {
    ...ownerSafeguard,
    key: 'security.password.block_common',
    type: { kind: 'boolean' },
    // D-612: new passwords of both audiences are checked against a list of common passwords.
    default: true,
  },
  {
    ...ownerSafeguard,
    key: 'staff.setup_link_valid_days',
    type: { kind: 'duration_days' },
    // The staff "atur kata sandi" link, 7 days (R2-01).
    default: 7,
  },
  {
    ...ownerSafeguard,
    key: 'staff.scope_levels',
    type: { kind: 'non_empty_list', of: { kind: 'enum', values: SCHOOL_LEVELS } },
    // D-580: the levels a staff scope may name; SMP and MTs join with the launch (D-619 review).
    default: ['sd', 'mi'],
  },
  {
    ...staffSetting,
    key: 'staff.scope_fields',
    type: { kind: 'non_empty_list', of: { kind: 'enum', values: SCOPE_FIELDS } },
    // D-580: the fields a staff scope may name, a subset of the code list; waits for Pemilik.
    changeBy: { staff: 'access.manage' },
    default: () => [...SCOPE_FIELDS],
  },
  {
    ...staffSetting,
    key: 'console.school.invite_default_role',
    type: { kind: 'enum', values: ['operator', 'principal', 'teacher'] },
    // The console's first invitation is usually the operator (D-182).
    default: 'operator',
  },

  /* Sign-in and request limits (D-479: IP limits are loose flood brakes) - */
  {
    ...staffSetting,
    key: 'limits.exam_unknown_card_per_ip',
    type: { kind: 'positive_count' },
    // D-479: cards of no open session, per IP, loosely (pupils mistype).
    default: 300,
  },
  {
    ...ownerSafeguard,
    key: 'limits.sign_in_failures',
    type: failuresThenBlock,
    // Web baseline §1: five failures in a minute block for five minutes.
    default: { failures: 5, window: 1, block: 5 },
  },
  {
    ...ownerSafeguard,
    key: 'limits.staff_two_factor_failures',
    type: failuresThenBlock,
    // D-343: five wrong codes in five minutes block codes for fifteen.
    default: { failures: 5, window: 5, block: 15 },
  },
  {
    ...staffSetting,
    key: 'limits.reset_link_per_ip',
    type: { kind: 'positive_count' },
    // D-183 had 5; raised for a shared school IP by D-479.
    default: 30,
  },
  {
    ...staffSetting,
    key: 'limits.reset_password_per_ip',
    type: { kind: 'positive_count' },
    // D-479.
    default: 60,
  },
  {
    ...ownerSafeguard,
    key: 'limits.reset_mails_per_account',
    type: perWindow,
    // Mailbox flood safeguard: 3 reset mails per 15 minutes (D-479).
    default: { requests: 3, window: 15 },
  },
  {
    ...staffSetting,
    key: 'limits.sign_up_per_ip',
    type: { kind: 'positive_count' },
    // D-479: a training where every teacher signs up at once; also early-access apply.
    default: 120,
  },
  {
    ...staffSetting,
    key: 'limits.invitation_accept_per_ip',
    type: { kind: 'positive_count' },
    // D-479: the operator invites the whole school at once.
    default: 120,
  },
  {
    ...ownerSafeguard,
    key: 'limits.invitation_username_per_ip',
    type: { kind: 'positive_count' },
    // RS-92, D-479: username checks on WhatsApp links, typed by a whole school behind one IP.
    default: 600,
  },
  {
    ...staffSetting,
    key: 'limits.npsn_lookup_per_ip',
    type: { kind: 'positive_count' },
    // RS-32.
    default: 120,
  },
  {
    ...staffSetting,
    key: 'limits.early_access_invitation_per_ip',
    type: { kind: 'positive_count' },
    // RS-32.
    default: 120,
  },
  {
    ...staffSetting,
    key: 'limits.confirm_email_per_ip',
    type: { kind: 'positive_count' },
    // D-469.
    default: 120,
  },
  {
    ...staffSetting,
    key: 'limits.resend_confirmation_per_account',
    type: perWindow,
    // D-469: 3 per 10 minutes, so a mailbox is not flooded.
    default: { requests: 3, window: 10 },
  },
  {
    ...staffSetting,
    key: 'limits.early_access_applications_per_email',
    type: perWindow,
    // Anti-enumeration brake, 3 per hour (D-479).
    default: { requests: 3, window: 60 },
  },
  {
    ...staffSetting,
    key: 'limits.palette_search_per_account',
    type: { kind: 'positive_count' },
    // UX-04, D-506: far above a person typing with the palette's debounce.
    default: 120,
  },
  {
    ...staffSetting,
    key: 'limits.recent_items_per_account',
    type: { kind: 'positive_count' },
    // UX-04, D-506.
    default: 120,
  },
  {
    ...staffSetting,
    key: 'limits.table_views_per_account',
    type: { kind: 'positive_count' },
    // UX-04, D-506.
    default: 60,
  },
  {
    ...staffSetting,
    key: 'limits.feature_count_per_account',
    type: { kind: 'positive_count' },
    // RS-74 review, D-479: the live count of Sakelar fitur; the page debounces its calls.
    default: 60,
  },
  {
    ...staffSetting,
    key: 'limits.text_checks_per_account',
    type: { kind: 'positive_count' },
    // RS-75 review, D-479: Teks dan istilah checks a text on blur and previews on demand.
    default: 120,
  },
  {
    ...staffSetting,
    key: 'limits.username_check_per_account',
    type: { kind: 'positive_count' },
    // RS-92, D-479: username suggestions and availability checks as the operator types.
    default: 60,
  },
  {
    ...staffSetting,
    key: 'limits.account_changes_per_account',
    type: perWindow,
    // RS-92, D-479: making accounts, sending invitations again and password resets.
    default: { requests: 60, window: 10 },
  },
  {
    ...ownerSafeguard,
    key: 'limits.first_password_per_account',
    type: perWindow,
    // RS-92: the first-sign-in password change, 10 tries in 10 minutes.
    default: { requests: 10, window: 10 },
  },
  {
    ...staffSetting,
    key: 'limits.error_relay_per_ip',
    type: { kind: 'positive_count' },
    // The browser error relay (D-479 flood brake).
    default: 120,
  },

  /* Sessions and two-step sign-in (R4; read at server start) ------------ */
  {
    ...ownerSafeguard,
    key: 'security.session_minutes.app',
    type: { kind: 'duration_minutes' },
    // D-612: school staff are signed out after 8 hours without activity.
    default: 480,
    appliesOn: 'restart',
  },
  {
    ...ownerSafeguard,
    key: 'security.session_max_days.app',
    type: { kind: 'duration_days' },
    // D-612: a school session ends 7 days after its sign-in, however active.
    default: 7,
  },
  {
    ...ownerSafeguard,
    key: 'security.session_minutes.admin',
    type: { kind: 'duration_minutes' },
    // Web baseline §1: staff sessions end after 60 minutes.
    default: 60,
    appliesOn: 'restart',
  },
  {
    ...ownerSafeguard,
    key: 'security.session_minutes.exam',
    type: { kind: 'duration_minutes' },
    // Must exceed the longest exam session (D-027, D-046): 3 hours.
    default: 180,
    appliesOn: 'restart',
  },
  {
    ...ownerSafeguard,
    key: 'security.two_factor_roles',
    type: { kind: 'list', of: { kind: 'enum', values: STAFF_ROLES } },
    // D-343: Admin; Pemilik always has 2FA, a code rule (D-568).
    default: ['admin'],
  },
  {
    ...ownerSafeguard,
    key: 'security.two_factor_pending_minutes',
    type: { kind: 'duration_minutes' },
    // R2-02: password passed, code pending, 5 minutes.
    default: 5,
  },

  /* Staff access -------------------------------------------------------- */
  {
    ...ownerSafeguard,
    key: 'ip_allowlist.min_prefix',
    type: {
      kind: 'object',
      fields: { v4: { kind: 'positive_count' }, v6: { kind: 'positive_count' } },
    },
    // D-479: /24 and /48 at the widest; a /16 would cover a whole provider.
    default: { v4: 24, v6: 48 },
  },
  {
    ...ownerSafeguard,
    key: 'ip_allowlist.max_days',
    type: { kind: 'duration_days' },
    // D-482: entries must expire, at most a year; a safeguard like the prefix.
    default: 366,
  },

  /* Help and support sessions ------------------------------------------- */
  {
    ...ownerSafeguard,
    key: 'support_session.duration_hours',
    type: { kind: 'duration_hours' },
    // D-341 safeguard: a support session closes by itself after 2 hours (R2-06).
    default: 2,
  },

  /* Maps and privacy ---------------------------------------------------- */
  {
    ...ownerSafeguard,
    key: 'privacy.small_count_limit',
    type: { kind: 'positive_count' },
    // D-437: counts below 5 are shown as "<5" outside the own view.
    default: 5,
  },
  {
    ...staffSetting,
    key: 'maps.provinces_shown',
    type: { kind: 'non_empty_list', of: { kind: 'ref', to: 'region' } },
    // D-492, D-493: Jawa Tengah only for now; a province also needs its tile archive.
    default: ['33'],
  },
  {
    ...staffSetting,
    key: 'maps.basemap_by_default',
    type: { kind: 'boolean' },
    // D-493: the OpenStreetMap basemap starts switched off.
    default: false,
    levels: ['global', 'user'],
  },
  {
    ...staffSetting,
    key: 'maps.count_breaks',
    type: {
      kind: 'object',
      fields: {
        village: { kind: 'non_empty_list', of: { kind: 'positive_count' } },
        district: { kind: 'non_empty_list', of: { kind: 'positive_count' } },
        regency: { kind: 'non_empty_list', of: { kind: 'positive_count' } },
      },
    },
    // D-437, D-493: lower bounds of the colour steps after the first, per level.
    default: {
      village: [5, 10, 25, 50],
      district: [5, 100, 200, 300],
      regency: [5, 1000, 2000, 4000],
    },
  },
]
