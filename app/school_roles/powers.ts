import type { SchoolRole } from './roles.js'
import { EDITABLE_ROLES, LOCKED_ROLES } from './roles.js'

/**
 * The school power catalogue (RS-92 part b1; D-690; design
 * `docs/drafts/school-role-powers.md` §3): one entry per power, its
 * feature switch, the scopes a cell may hold and the defaults per role,
 * from `docs/drafts/attendance-design.md` §11.1 (D-610). Wakil kepala
 * holds exactly its §11.1 column (owner).
 *
 * - A cell holds a scope (pack §5): `none`; `numbers` (counts only);
 *   `today`; `own_class` (the Wali kelas's classes, within the
 *   backdating limit); `handled_pupils` (only pupils this person is the
 *   one responsible for, any date; the check must say so); `all` (within the backdating limit);
 *   `all_any_date` (no limit); `yes` (an action without pupil data).
 * - `today`, `own_class` and `all` are refused when a check names no
 *   date, unless the power is marked `undated`.
 * - The editable columns are `teacher`, `wali_kelas`, `guru_piket`,
 *   `wakil_kepala` and `guru_bk`; a role missing from `defaults` is
 *   `none`. A school's changed cells are in `school_role_powers`; every
 *   other cell follows the default (`scopeOf`).
 * - The `principal` and `operator` columns are locked (as the Pemilik
 *   column, D-578), and so are whole rows marked `locked`: giving roles
 *   and managing accounts (D-182, D-691), editing the matrix (operator
 *   proposes, principal approves) and counselling content (D-522). No
 *   school change touches them.
 * - Powers ship before their screens: a power whose feature is not a
 *   registered switch yet is "Belum tersedia" and `schoolCan` refuses it.
 *
 * Labels: `school_roles.powers.<key with _ for .>` and
 * `school_roles.scopes.<scope>` in `resources/lang/id/school_roles.json`.
 */

export const SCOPES = [
  'none',
  'numbers',
  'today',
  'own_class',
  'handled_pupils',
  'all',
  'all_any_date',
  'yes',
] as const

export type Scope = (typeof SCOPES)[number]

export type EditableRole = (typeof EDITABLE_ROLES)[number]
export type LockedRole = (typeof LOCKED_ROLES)[number]

export type PowerGroup = 'attendance' | 'accounts' | 'counselling'

export interface PowerEntry {
  /** `<group>.<name>`, dotted snake_case. */
  key: string
  group: PowerGroup
  /** The feature switch the power belongs to (`features.<name>`); null: always on. */
  feature: string | null
  /** The scopes a cell may hold, `none` first. */
  scopes: readonly Scope[]
  /** The code default per role (§11.1); a role left out is `none`. */
  defaults: Partial<Record<EditableRole | LockedRole, Scope>>
  /**
   * The power is not about one date and §11.1 gives it no date limit, so
   * a check may leave the date out. Left out, `today`, `own_class` and
   * `all` refuse a check without a date (fail closed): only the
   * catalogue says so, never the caller.
   */
  undated?: boolean
  /** The whole row is fixed in code: no school change, every column read-only (§3.2). */
  locked?: boolean
}

/** Attendance is not built yet (RS-93…): its powers show as "Belum tersedia". */
const ATTENDANCE = 'features.attendance'
/** Counselling records come with the BK module (D-522). */
const COUNSELLING = 'features.counselling'

export const POWERS: readonly PowerEntry[] = [
  {
    key: 'attendance.board_totals',
    group: 'attendance',
    feature: ATTENDANCE,
    scopes: ['none', 'numbers'],
    defaults: {
      wali_kelas: 'numbers',
      guru_piket: 'numbers',
      guru_bk: 'numbers',
      wakil_kepala: 'numbers',
      principal: 'numbers',
      operator: 'numbers',
    },
  },
  {
    // Today's board only; another date is the class list or the recap.
    key: 'attendance.board_names',
    group: 'attendance',
    feature: ATTENDANCE,
    scopes: ['none', 'today', 'own_class'],
    defaults: {
      wali_kelas: 'own_class',
      guru_piket: 'today',
      guru_bk: 'today',
      wakil_kepala: 'today',
      principal: 'today',
      operator: 'today',
    },
  },
  {
    key: 'attendance.class_list',
    group: 'attendance',
    feature: ATTENDANCE,
    scopes: ['none', 'today', 'own_class', 'all', 'all_any_date'],
    defaults: {
      wali_kelas: 'own_class',
      guru_piket: 'today',
      guru_bk: 'all',
      wakil_kepala: 'all_any_date',
      principal: 'all_any_date',
      operator: 'all_any_date',
    },
  },
  {
    // A period or a pupil's history; how far back a Wali kelas sees is a school setting (D-614).
    key: 'attendance.recap',
    group: 'attendance',
    feature: ATTENDANCE,
    undated: true,
    scopes: ['none', 'own_class', 'all_any_date'],
    defaults: {
      wali_kelas: 'own_class',
      guru_bk: 'all_any_date',
      wakil_kepala: 'all_any_date',
      principal: 'all_any_date',
      operator: 'all_any_date',
    },
  },
  {
    key: 'attendance.homeroom_record',
    group: 'attendance',
    feature: ATTENDANCE,
    scopes: ['none', 'own_class', 'all_any_date'],
    defaults: { wali_kelas: 'own_class', operator: 'all_any_date' },
  },
  {
    key: 'attendance.manual_entry',
    group: 'attendance',
    feature: ATTENDANCE,
    scopes: ['none', 'today', 'own_class', 'all', 'all_any_date'],
    defaults: {
      wali_kelas: 'own_class',
      guru_piket: 'today',
      guru_bk: 'all',
      operator: 'all_any_date',
    },
  },
  {
    key: 'attendance.correction',
    group: 'attendance',
    feature: ATTENDANCE,
    scopes: ['none', 'today', 'own_class', 'all', 'all_any_date'],
    defaults: {
      wali_kelas: 'own_class',
      guru_piket: 'today',
      guru_bk: 'all',
      operator: 'all_any_date',
    },
  },
  {
    key: 'attendance.leave',
    group: 'attendance',
    feature: ATTENDANCE,
    scopes: ['none', 'own_class', 'all', 'all_any_date'],
    defaults: {
      wali_kelas: 'own_class',
      guru_piket: 'all',
      guru_bk: 'all',
      operator: 'all_any_date',
    },
  },
  {
    key: 'attendance.leave_view',
    group: 'attendance',
    feature: ATTENDANCE,
    scopes: ['none', 'own_class', 'all_any_date'],
    defaults: {
      wali_kelas: 'own_class',
      guru_piket: 'all_any_date',
      guru_bk: 'all_any_date',
      wakil_kepala: 'all_any_date',
      principal: 'all_any_date',
      operator: 'all_any_date',
    },
  },
  {
    key: 'attendance.leave_verify',
    group: 'attendance',
    feature: ATTENDANCE,
    scopes: ['none', 'all'],
    defaults: { guru_bk: 'all' },
  },
  {
    // "If the school adds it" (D-607): off by default for Guru piket and Wakil kepala.
    key: 'attendance.leave_attachments',
    group: 'attendance',
    feature: ATTENDANCE,
    undated: true,
    scopes: ['none', 'own_class', 'all_any_date'],
    defaults: {
      wali_kelas: 'own_class',
      guru_bk: 'all_any_date',
      principal: 'all_any_date',
      operator: 'all_any_date',
    },
  },
  {
    key: 'attendance.schedule_change',
    group: 'attendance',
    feature: ATTENDANCE,
    scopes: ['none', 'yes'],
    defaults: { guru_piket: 'yes', operator: 'yes' },
  },
  {
    key: 'attendance.emergency_mode',
    group: 'attendance',
    feature: ATTENDANCE,
    scopes: ['none', 'yes'],
    defaults: { guru_piket: 'yes', operator: 'yes' },
  },
  {
    key: 'attendance.emergency_ticking',
    group: 'attendance',
    feature: ATTENDANCE,
    scopes: ['none', 'own_class', 'today'],
    defaults: { wali_kelas: 'own_class', guru_piket: 'today', operator: 'today' },
  },
  {
    key: 'attendance.scan_review',
    group: 'attendance',
    feature: ATTENDANCE,
    scopes: ['none', 'today', 'all_any_date'],
    defaults: { guru_piket: 'today', operator: 'all_any_date' },
  },
  {
    key: 'attendance.log',
    group: 'attendance',
    feature: ATTENDANCE,
    undated: true,
    scopes: ['none', 'own_class', 'all_any_date'],
    defaults: {
      wali_kelas: 'own_class',
      guru_piket: 'all_any_date',
      guru_bk: 'all_any_date',
      wakil_kepala: 'all_any_date',
      principal: 'all_any_date',
      operator: 'all_any_date',
    },
  },
  {
    key: 'attendance.station_status',
    group: 'attendance',
    feature: ATTENDANCE,
    scopes: ['none', 'yes'],
    defaults: { guru_piket: 'yes', operator: 'yes' },
  },
  {
    key: 'attendance.stations_manage',
    group: 'attendance',
    feature: ATTENDANCE,
    scopes: ['none', 'yes'],
    defaults: { operator: 'yes' },
  },
  {
    // A lost card blocked at the gate.
    key: 'attendance.cards_block',
    group: 'attendance',
    feature: ATTENDANCE,
    scopes: ['none', 'yes'],
    defaults: { guru_piket: 'yes', operator: 'yes' },
  },
  {
    key: 'attendance.cards_manage',
    group: 'attendance',
    feature: ATTENDANCE,
    scopes: ['none', 'yes'],
    defaults: { operator: 'yes' },
  },
  {
    // The principal approves important changes through the change flow (D-558).
    key: 'attendance.settings',
    group: 'attendance',
    feature: ATTENDANCE,
    scopes: ['none', 'yes'],
    defaults: { operator: 'yes' },
  },
  {
    // D-182, D-688: accounts, invitations and resets.
    key: 'accounts.manage',
    group: 'accounts',
    feature: null,
    scopes: ['none', 'yes'],
    defaults: { operator: 'yes' },
    locked: true,
  },
  {
    // D-691: the operator gives and removes added roles, never on their own account.
    key: 'accounts.school_roles',
    group: 'accounts',
    feature: null,
    scopes: ['none', 'yes'],
    defaults: { operator: 'yes' },
    locked: true,
  },
  {
    // D-690: the operator proposes a matrix change, the principal approves it (b2).
    key: 'accounts.matrix_propose',
    group: 'accounts',
    feature: null,
    scopes: ['none', 'yes'],
    defaults: { operator: 'yes' },
    locked: true,
  },
  {
    key: 'accounts.matrix_approve',
    group: 'accounts',
    feature: null,
    scopes: ['none', 'yes'],
    defaults: { principal: 'yes' },
    locked: true,
  },
  {
    // D-522: only the responsible Guru BK and the principal; pengawas and Tim SIGRAK never.
    // The Guru BK's scope is refused unless the target says they are the one responsible.
    key: 'counselling.records',
    group: 'counselling',
    feature: COUNSELLING,
    scopes: ['none', 'handled_pupils', 'all_any_date'],
    defaults: { guru_bk: 'handled_pupils', principal: 'all_any_date' },
    locked: true,
  },
]

const BY_KEY = new Map(POWERS.map((entry) => [entry.key, entry]))

export class UnknownPowerError extends Error {}

export function powerEntry(key: string): PowerEntry {
  const entry = BY_KEY.get(key)
  if (!entry) throw new UnknownPowerError(`Unknown school power "${key}"`)
  return entry
}

/** Every matrix column: the editable ones, then the locked ones. */
export const MATRIX_ROLES: readonly (EditableRole | LockedRole)[] = [
  ...EDITABLE_ROLES,
  ...LOCKED_ROLES,
]

/** The code default of `role` for `power`; a role outside the matrix (none today) is `none`. */
export function defaultScopeOf(power: PowerEntry, role: SchoolRole): Scope {
  return (power.defaults as Partial<Record<SchoolRole, Scope>>)[role] ?? 'none'
}

/** Whether the cell of `role` can be changed by a school: an editable column of an open row. */
export function isEditableCell(power: PowerEntry, role: SchoolRole) {
  return !power.locked && isEditableRole(role)
}

/** Whether `role` is a column a school may change (§3.2). */
export function isEditableRole(role: string): role is EditableRole {
  return (EDITABLE_ROLES as readonly string[]).includes(role)
}

/** The catalogue entry of a power, or null when code does not know it. */
export function findPower(key: string): PowerEntry | null {
  return BY_KEY.get(key) ?? null
}

/** Whether a cell of `power` may hold `scope`. */
export function allowsScope(power: PowerEntry, scope: unknown): scope is Scope {
  return (power.scopes as readonly unknown[]).includes(scope)
}

/**
 * The scope in force for a cell: the school's stored scope, else the
 * code default. A stored scope counts only in an editable cell and only
 * while the catalogue still allows it; anything else (a locked cell, a
 * scope the power dropped) reads as the default.
 */
export function scopeOf(power: PowerEntry, role: SchoolRole, stored: string | null | undefined) {
  return isEditableCell(power, role) && allowsScope(power, stored)
    ? stored
    : defaultScopeOf(power, role)
}

/** The language key of a power's label (`attendance.board_names` → `school_roles.powers.attendance_board_names`). */
export function powerLabelKey(key: string) {
  return `school_roles.powers.${key.replaceAll('.', '_')}.label`
}
