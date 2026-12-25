import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import {
  allowsScope,
  defaultScopeOf,
  findPower,
  isEditableCell,
  isEditableRole,
  type EditableRole,
  type Scope,
} from '../school_roles/powers.js'
import { isAddedRole } from '../school_roles/roles.js'
import { cellKey } from '../school_roles/school_cells.js'

/**
 * A school's own role powers in the change flow (RS-92 part b2, D-690;
 * docs/drafts/school-role-powers.md §3.3, §3.4).
 *
 * One cell of Peran sekolah is a change item with `subject_kind =
 * school_role_power` and `subject_key = '<role>:<power>'` at the school
 * level, its value a scope; a clear deletes the row, so the cell follows
 * the code default again. A scope equal to the default is kept as a
 * clear: only changed cells are stored. Applying it writes
 * `school_role_powers`, whose trigger bumps `powers:school:<id>`, so
 * every process reads that school's cells again on its next request
 * (app/school_roles/school_cells.ts).
 *
 * Structure (checked on propose and again on apply; the database knows
 * neither the catalogue nor a power's scopes):
 * - the role and the power must be known to code (`unknown_setting`);
 * - the principal and operator columns and the locked rows are never
 *   changed (`school_power_locked`, §3.2);
 * - the scope must be one the power allows (`school_power_scope`);
 * - the target is one school (`level_not_allowed`).
 *
 * Rights (changes.ts): the school's operator (waits for the principal)
 * and principal (applies at once), or Tim SIGRAK with `access.manage`
 * reaching the school (waits for Pemilik). The operator never changes
 * the column of an added role they hold here (`school_power_own_role`).
 */

export interface SchoolRolePowerChangeInput {
  subject: 'school_role_power'
  /** `<role>:<power>`, the item's subject key. */
  key: string
  target: { level: 'school'; schoolId: number }
  role: EditableRole
  power: string
  /** The new scope; left out when `clear` is set. */
  scope?: Scope
  /** Remove the school's own scope, so the code default applies again. */
  clear?: boolean
  /** The cell's version when the change was drafted (see `ChangeInput.baseVersion`). */
  baseVersion?: number
}

export function isSchoolRolePowerInput(input: unknown): input is SchoolRolePowerChangeInput {
  return (
    typeof input === 'object' &&
    input !== null &&
    (input as { subject?: unknown }).subject === 'school_role_power'
  )
}

/** The role and power a key names, or null; the power may be one the catalogue no longer has. */
export function parseSchoolRolePowerKey(key: string): { role: EditableRole; power: string } | null {
  const at = key.indexOf(':')
  if (at <= 0) return null
  const role = key.slice(0, at)
  const power = key.slice(at + 1)
  return isEditableRole(role) && power !== '' ? { role, power } : null
}

/** A change input for one cell of a school; `scope` null (or the default) goes back to the default. */
export function schoolRolePowerInput(
  schoolId: number,
  role: string,
  power: string,
  scope: string | null,
  baseVersion?: number
): SchoolRolePowerChangeInput {
  const clears = scope === null || scope === schoolRolePowerDefaultOf(role, power)
  // The names and the scope are checked by `schoolRolePowerStructuralRefusal`, not trusted here.
  return {
    subject: 'school_role_power',
    key: cellKey(role, power),
    target: { level: 'school', schoolId },
    role: role as EditableRole,
    power,
    ...(clears ? { clear: true } : { scope: scope as Scope }),
    ...(baseVersion === undefined ? {} : { baseVersion }),
  }
}

export type SchoolRolePowerRefusal =
  'unknown_setting' | 'level_not_allowed' | 'school_power_locked' | 'school_power_scope'

/** What code refuses about a cell change, whoever proposes it; null when it may be proposed. */
export function schoolRolePowerStructuralRefusal(input: {
  key: string
  target?: unknown
  scope?: unknown
  clear?: boolean
}): SchoolRolePowerRefusal | null {
  const target = input.target as { level?: unknown; schoolId?: unknown } | undefined
  if (target?.level !== 'school' || !Number.isInteger(target.schoolId)) return 'level_not_allowed'
  const at = input.key.indexOf(':')
  const role = input.key.slice(0, Math.max(at, 0))
  const power = findPower(input.key.slice(at + 1))
  if (!power) return 'unknown_setting'
  if (role === 'principal' || role === 'operator') return 'school_power_locked'
  if (!isEditableRole(role)) return 'unknown_setting'
  if (!isEditableCell(power, role)) return 'school_power_locked'
  if (!input.clear && !allowsScope(power, input.scope)) return 'school_power_scope'
  return null
}

/** The code default of a cell, or null when the catalogue does not know it. */
export function schoolRolePowerDefaultOf(role: string, power: string): Scope | null {
  const entry = findPower(power)
  return entry && isEditableRole(role) ? defaultScopeOf(entry, role) : null
}

/** The code default of the cell a key names (`defaultScope` of an item, a log entry or a version). */
export function defaultScopeOfKey(key: string): Scope | null {
  const cell = parseSchoolRolePowerKey(key)
  return cell ? schoolRolePowerDefaultOf(cell.role, cell.power) : null
}

/** The item columns of a school's cell. */
export function schoolRolePowerColumnsOf(schoolId: number) {
  return {
    level: 'school',
    region_id: null,
    school_id: schoolId,
    user_id: null,
    staff_user_id: null,
  } as const
}

/** A cell's state: its version, whether a row exists, and the school's own scope when it counts. */
export interface SchoolCellState {
  version: number
  exists: boolean
  /** The stored scope; null without one, or when the catalogue no longer allows it. */
  scope: Scope | null
}

function stateOf(
  role: string,
  power: string,
  row: { scope: string; version: number }
): SchoolCellState {
  const entry = findPower(power)
  const counts = entry !== null && isEditableRole(role) && isEditableCell(entry, role)
  return {
    version: Number(row.version),
    exists: true,
    scope: counts && allowsScope(entry, row.scope) ? row.scope : null,
  }
}

/** One cell of one school, its key as an item stores it. */
export interface SchoolCellRef {
  schoolId: number
  key: string
}

/** The map key of a cell among several schools. */
export function schoolCellRef(ref: SchoolCellRef) {
  return `${ref.schoolId}|${ref.key}`
}

/**
 * The version of a cell: its row's version, else the last history
 * version, else 0 (kept rising over a clear, as for settings); locked
 * for the write when `forUpdate`.
 */
export async function schoolRolePowerVersionOf(
  client: QueryClientContract,
  schoolId: number,
  key: string,
  forUpdate = false
): Promise<SchoolCellState> {
  const cell = parseSchoolRolePowerKey(key)
  if (cell && forUpdate) {
    const row = (await client
      .from('school_role_powers')
      .where({ school_id: schoolId, role: cell.role, power: cell.power })
      .select('scope', 'version')
      .forUpdate()
      .first()) as { scope: string; version: number } | undefined
    if (row) return stateOf(cell.role, cell.power, row)
  }
  const found = await schoolRolePowerVersionsOf(client, [{ schoolId, key }])
  return found.get(schoolCellRef({ schoolId, key })) ?? { version: 0, exists: false, scope: null }
}

/**
 * `schoolRolePowerVersionOf` for many cells at once (Peran sekolah,
 * Ringkasan, Persetujuan), keyed by `schoolCellRef`: one query for the
 * rows and one for the history maxima of the cells without a row. Not
 * locked.
 */
export async function schoolRolePowerVersionsOf(
  client: QueryClientContract,
  refs: SchoolCellRef[]
): Promise<Map<string, SchoolCellState>> {
  const out = new Map<string, SchoolCellState>()
  if (refs.length === 0) return out
  const wanted = new Map(refs.map((ref) => [schoolCellRef(ref), ref]))
  const rows = (await client
    .from('school_role_powers')
    .whereIn('school_id', [...new Set(refs.map((ref) => ref.schoolId))])
    .select('school_id', 'role', 'power', 'scope', 'version')) as {
    school_id: number | string
    role: string
    power: string
    scope: string
    version: number
  }[]
  for (const row of rows) {
    const ref = schoolCellRef({
      schoolId: Number(row.school_id),
      key: cellKey(row.role, row.power),
    })
    if (wanted.has(ref)) out.set(ref, stateOf(row.role, row.power, row))
  }
  const missing = [...wanted.values()].filter((ref) => !out.has(schoolCellRef(ref)))
  if (missing.length === 0) return out
  const history = (await client
    .from('config_versions')
    .where({ subject_kind: 'school_role_power', level: 'school' })
    .whereIn('school_id', [...new Set(missing.map((ref) => ref.schoolId))])
    .whereIn('subject_key', [...new Set(missing.map((ref) => ref.key))])
    .groupBy('school_id', 'subject_key')
    .select('school_id', 'subject_key')
    .max('version as version')) as {
    school_id: number | string
    subject_key: string
    version: number | null
  }[]
  const maxima = new Map(
    history.map((row) => [
      schoolCellRef({ schoolId: Number(row.school_id), key: row.subject_key }),
      Number(row.version ?? 0),
    ])
  )
  for (const ref of missing) {
    const key = schoolCellRef(ref)
    out.set(key, { version: maxima.get(key) ?? 0, exists: false, scope: null })
  }
  return out
}

/** The added roles an account holds in a school now, switch on or off. */
export async function addedRolesHeldBy(
  client: QueryClientContract,
  schoolId: number,
  userId: number
): Promise<Set<string>> {
  const rows = (await client
    .from('school_memberships')
    .where({ school_id: schoolId, user_id: userId, status: 'active' })
    .select('role')) as { role: string }[]
  return new Set(rows.map((row) => row.role).filter((role) => isAddedRole(role)))
}

/** Writes one cell (the change flow's apply). */
export async function writeSchoolRolePower(
  client: QueryClientContract,
  schoolId: number,
  cell: { role: string; power: string },
  write: {
    scope: string
    version: number
    staffId: number | null
    userId: number | null
    requestId: number
  }
) {
  // Only the columns the app role may update are set on a conflict (column grants).
  await client.rawQuery(
    `INSERT INTO school_role_powers (school_id, role, power, scope, version, change_request_id,
       updated_by_staff_id, updated_by_user_id, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, now(), now())
     ON CONFLICT (school_id, role, power) DO UPDATE
       SET scope = EXCLUDED.scope, version = EXCLUDED.version,
         change_request_id = EXCLUDED.change_request_id,
         updated_by_staff_id = EXCLUDED.updated_by_staff_id,
         updated_by_user_id = EXCLUDED.updated_by_user_id, updated_at = now()`,
    [
      schoolId,
      cell.role,
      cell.power,
      write.scope,
      write.version,
      write.requestId,
      write.staffId,
      write.userId,
      // Lucid's binding type leaves out null, which Postgres takes as NULL.
    ] as (string | number)[]
  )
}

/** Removes a school's own scope of a cell: the code default applies again. */
export async function deleteSchoolRolePower(
  client: QueryClientContract,
  schoolId: number,
  cell: { role: string; power: string }
) {
  await client
    .from('school_role_powers')
    .where({ school_id: schoolId, role: cell.role, power: cell.power })
    .delete()
}

/** A cell's open change as Peran sekolah marks it: a waiting proposal or a scheduled change. */
export interface WaitingCell {
  /** The proposed scope; null goes back to the default. */
  scope: string | null
  /** When an approved change applies; null while the proposal waits for a decision. */
  scheduledFor: string | null
}

/**
 * The open changes of a school's cells, by key. Read in the school's
 * tenant context: a proposal of Tim SIGRAK that waits for Pemilik is
 * hidden from the school by row-level security.
 */
export async function waitingSchoolCells(
  client: QueryClientContract,
  schoolId: number
): Promise<Map<string, WaitingCell>> {
  const rows = (await client
    .from('setting_change_items as i')
    .join('setting_change_requests as r', 'r.id', 'i.change_request_id')
    .where({ 'i.subject_kind': 'school_role_power', 'i.school_id': schoolId, 'i.is_open': true })
    .select('i.subject_key', 'i.new_value', 'i.clears', 'r.status', 'r.starts_at')) as {
    subject_key: string
    new_value: unknown
    clears: boolean
    status: string
    starts_at: Date | string | null
  }[]
  return new Map(
    rows.map((row) => [
      row.subject_key,
      {
        scope: row.clears || typeof row.new_value !== 'string' ? null : row.new_value,
        scheduledFor:
          row.status === 'scheduled' && row.starts_at
            ? new Date(row.starts_at).toISOString()
            : null,
      },
    ])
  )
}
