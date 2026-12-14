import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import { isStaffAbility, type StaffAbility } from '#staff/abilities'
import { defaultHas } from '#staff/powers'
import { isStaffRole, type StaffRole } from '#staff/roles'

/**
 * Role powers in the change flow (RS-74 part c, D-578;
 * docs/drafts/configuration-model.md §13).
 *
 * One cell of the Peran matrix is a change item with `subject_kind =
 * role_power` and `subject_key = '<role>:<ability>'` at Global level,
 * its value `true` or `false`. Applying it writes `role_powers`, whose
 * trigger bumps the `powers` stamp, so every process reads the matrix
 * again on its next staff request (app/staff/power_matrix.ts).
 *
 * Structure (checked on propose and again on apply):
 * - the role and ability must be known to code (`unknown_setting`);
 * - the Pemilik column is never stored (`owner_column`, D-340);
 * - "Lihat Peran" (`access.view`) stays with every role (`power_floor`).
 *
 * Rights (changes.ts): Pemilik, or `access.manage` for a role the
 * proposer does not hold (`own_role`); anyone but Pemilik always waits
 * for Pemilik, whatever `approvals.staff_changes_need_owner` says.
 */

export interface RolePowerChangeInput {
  subject: 'role_power'
  /** `<role>:<ability>`, the item's subject key. */
  key: string
  role: StaffRole
  ability: StaffAbility
  granted: boolean
  /** The cell's version when the change was drafted (see `ChangeInput.baseVersion`). */
  baseVersion?: number
}

/** The power every role keeps (D-578). */
export const FLOOR_POWER: StaffAbility = 'access.view'

export function isRolePowerInput(input: unknown): input is RolePowerChangeInput {
  return (
    typeof input === 'object' &&
    input !== null &&
    (input as { subject?: unknown }).subject === 'role_power'
  )
}

export function rolePowerKey(role: string, ability: string) {
  return `${role}:${ability}`
}

/** The role and ability of a `<role>:<ability>` key, or null when code does not know them. */
export function parseRolePowerKey(key: string): { role: StaffRole; ability: StaffAbility } | null {
  const at = key.indexOf(':')
  if (at <= 0) return null
  const role = key.slice(0, at)
  const ability = key.slice(at + 1)
  return isStaffRole(role) && isStaffAbility(ability) ? { role, ability } : null
}

/** A change input for one cell. */
export function rolePowerInput(
  role: StaffRole,
  ability: StaffAbility,
  granted: boolean
): RolePowerChangeInput {
  return { subject: 'role_power', key: rolePowerKey(role, ability), role, ability, granted }
}

export type RolePowerRefusal = 'unknown_setting' | 'invalid_value' | 'owner_column' | 'power_floor'

/** What code refuses about a cell change, whoever proposes it; null when it may be proposed. */
export function rolePowerStructuralRefusal(input: {
  key: string
  role?: unknown
  ability?: unknown
  granted?: unknown
}): RolePowerRefusal | null {
  const parsed = parseRolePowerKey(input.key)
  if (!parsed || parsed.role !== input.role || parsed.ability !== input.ability) {
    return input.role === 'owner' && typeof input.ability === 'string'
      ? 'owner_column'
      : 'unknown_setting'
  }
  if (parsed.role === 'owner') return 'owner_column'
  if (typeof input.granted !== 'boolean') return 'invalid_value'
  if (parsed.ability === FLOOR_POWER && !input.granted) return 'power_floor'
  return null
}

/** The Global columns every role power item and version row has. */
export const ROLE_POWER_COLUMNS = {
  level: 'global',
  region_id: null,
  school_id: null,
  user_id: null,
  staff_user_id: null,
} as const

interface StoredCell {
  granted: boolean
  version: number
}

/**
 * The version of a cell: its row's version, else the last history
 * version, else 0 (kept rising, as for settings); locked for the write
 * when `forUpdate`.
 */
export async function rolePowerVersionOf(
  client: QueryClientContract,
  role: StaffRole,
  ability: StaffAbility,
  forUpdate = false
): Promise<{ version: number; row: StoredCell | null }> {
  const query = client.from('role_powers').where({ role, ability }).select('granted', 'version')
  if (forUpdate) query.forUpdate()
  const row = (await query.first()) as StoredCell | undefined
  if (row) return { version: Number(row.version), row }
  const history = (await client
    .from('config_versions')
    .where({ subject_kind: 'role_power', subject_key: rolePowerKey(role, ability) })
    .where('level', 'global')
    .max('version as version')
    .first()) as { version: number | null } | undefined
  return { version: Number(history?.version ?? 0), row: null }
}

/**
 * `rolePowerVersionOf` for many cells at once (Ringkasan, Persetujuan
 * and package checks): one query for the rows and one for the history
 * maxima of the cells without a row, keyed by `<role>:<ability>`. Not
 * locked; the apply path keeps the per-cell `forUpdate` read.
 */
export async function rolePowerVersionsOf(
  client: QueryClientContract,
  cells: { role: StaffRole; ability: StaffAbility }[]
): Promise<Map<string, { version: number; row: StoredCell | null }>> {
  const keys = [...new Set(cells.map((cell) => rolePowerKey(cell.role, cell.ability)))]
  const out = new Map<string, { version: number; row: StoredCell | null }>()
  if (keys.length === 0) return out
  const roles = [...new Set(cells.map((cell) => cell.role))]
  const abilities = [...new Set(cells.map((cell) => cell.ability))]
  const rows = (await client
    .from('role_powers')
    .whereIn('role', roles)
    .whereIn('ability', abilities)
    .select('role', 'ability', 'granted', 'version')) as (StoredCell & {
    role: string
    ability: string
  })[]
  for (const row of rows) {
    const key = rolePowerKey(row.role, row.ability)
    if (!keys.includes(key)) continue
    out.set(key, {
      version: Number(row.version),
      row: { granted: row.granted, version: Number(row.version) },
    })
  }
  const missing = keys.filter((key) => !out.has(key))
  if (missing.length > 0) {
    const history = (await client
      .from('config_versions')
      .where('subject_kind', 'role_power')
      .whereIn('subject_key', missing)
      .where('level', 'global')
      .groupBy('subject_key')
      .select('subject_key')
      .max('version as version')) as { subject_key: string; version: number | null }[]
    const maxima = new Map(history.map((row) => [row.subject_key, Number(row.version ?? 0)]))
    for (const key of missing) out.set(key, { version: maxima.get(key) ?? 0, row: null })
  }
  return out
}

/** Whether a cell is granted: its row, else the code default. */
export function rolePowerValueOf(role: StaffRole, ability: StaffAbility, row: StoredCell | null) {
  return row ? row.granted : defaultHas(role, ability)
}

/** Writes one cell (the change flow's apply). */
export async function writeRolePower(
  client: QueryClientContract,
  role: StaffRole,
  ability: StaffAbility,
  write: { granted: boolean; version: number; staffId: number | null; requestId: number }
) {
  await client.rawQuery(
    `INSERT INTO role_powers (role, ability, granted, version, change_request_id,
       updated_by_staff_id, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, now(), now())
     ON CONFLICT (role, ability) DO UPDATE
       SET granted = EXCLUDED.granted, version = EXCLUDED.version,
         change_request_id = EXCLUDED.change_request_id,
         updated_by_staff_id = EXCLUDED.updated_by_staff_id, updated_at = now()`,
    [
      role,
      ability,
      write.granted,
      write.version,
      write.requestId,
      write.staffId,
      // Lucid's binding type leaves out null, which Postgres takes as NULL.
    ] as (string | number | boolean)[]
  )
}

/** Every stored cell (role, ability, granted, version), for the Peran page and exports. */
export async function storedRolePowers(client: QueryClientContract) {
  const rows = (await client
    .from('role_powers')
    .select('role', 'ability', 'granted', 'version')) as {
    role: string
    ability: string
    granted: boolean
    version: number
  }[]
  return rows.flatMap((row) =>
    isStaffRole(row.role) && row.role !== 'owner' && isStaffAbility(row.ability)
      ? [
          {
            role: row.role,
            ability: row.ability,
            granted: row.granted,
            version: Number(row.version),
          },
        ]
      : []
  )
}
