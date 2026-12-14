import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import type StaffUser from '#models/staff_user'
import { hasRole, staffCan } from '#staff/access'
import { cleanScope, StaffChangeRefusedException, type ScopeInput } from '#staff/staff_accounts'
import {
  HIGH_ROLES,
  isStaffRole,
  SCOPE_FIELDS,
  type ScopeField,
  type StaffRole,
} from '#staff/roles'
import { SCHOOL_LEVELS, type SchoolLevel } from '#levels/school_levels'

/**
 * Staff scopes in the change flow (RS-74 part d, D-580;
 * docs/drafts/configuration-model.md §13).
 *
 * The scope of one role a staff member holds is a change item with
 * `subject_kind = staff_scope` and `subject_key = '<staffId>:<role>'`
 * at Global level; its value is the whole cleaned scope
 * (`{ regionIds, schoolIds, levels, fields }`). Applying it writes the
 * assignment and its `scope_version`, and logs `staff.scope_change`.
 *
 * Structure (checked on propose and again on apply): a known role and a
 * positive staff id in the key, matching the input; a scope of id lists,
 * known levels and known fields (`unknown_setting`, `invalid_value`).
 *
 * Guards (D-580, D-579; checked on propose, apply and schedule):
 * nobody changes their own assignments (`own_account`); only Pemilik
 * changes a Pemilik's (`owner_account`); an account holding a high role
 * needs `staff.manage_high` (`high_account`); the role must still be
 * held (`role_gone`). Rights (changes.ts): Pemilik, or `access.manage`
 * reaching every school; anyone but Pemilik always waits for Pemilik.
 *
 * Versions: an assignment's version is the larger of its row's
 * `scope_version` and the last history version of its key, so a role
 * removed and granted again never starts below its history. A waiting
 * item is also stale when the assignment's scope is no longer the one it
 * was proposed against (a role removed and granted again meanwhile).
 */

/** A scope as stored on a change item and a version row. */
export interface StaffScopeValue {
  regionIds: number[]
  schoolIds: number[]
  levels: SchoolLevel[]
  fields: ScopeField[]
}

export interface StaffScopeChangeInput {
  subject: 'staff_scope'
  /** `<staffId>:<role>`, the item's subject key. */
  key: string
  staffId: number
  role: StaffRole
  /** The scope asked for; cleaned per role, settings and existing places before it is stored. */
  scope: ScopeInput
  /** The assignment's version when the change was drafted (see `ChangeInput.baseVersion`). */
  baseVersion?: number
}

export function isStaffScopeInput(input: unknown): input is StaffScopeChangeInput {
  return (
    typeof input === 'object' &&
    input !== null &&
    (input as { subject?: unknown }).subject === 'staff_scope'
  )
}

export function staffScopeKey(staffId: number, role: string) {
  return `${staffId}:${role}`
}

/** The staff id and role of a `<staffId>:<role>` key, or null when it names neither. */
export function parseStaffScopeKey(key: string): { staffId: number; role: StaffRole } | null {
  const match = /^([1-9]\d{0,15}):([a-z_]+)$/.exec(key)
  if (!match) return null
  const staffId = Number(match[1])
  const role = match[2]
  return Number.isSafeInteger(staffId) && isStaffRole(role) ? { staffId, role } : null
}

/** A change input for one assignment. */
export function staffScopeInput(
  staffId: number,
  role: StaffRole,
  scope: ScopeInput
): StaffScopeChangeInput {
  return { subject: 'staff_scope', key: staffScopeKey(staffId, role), staffId, role, scope }
}

const MAX_IDS = 500

function isIdList(value: unknown) {
  return (
    Array.isArray(value) &&
    value.length <= MAX_IDS &&
    value.every((id) => typeof id === 'number' && Number.isSafeInteger(id) && id > 0)
  )
}

function isListOf(value: unknown, known: readonly string[]) {
  return (
    Array.isArray(value) &&
    value.length <= known.length &&
    value.every((item) => typeof item === 'string' && known.includes(item))
  )
}

/** Whether `value` is a scope: id lists, known levels and known fields (each part optional on input). */
export function isScopeShape(value: unknown, partsRequired = false): value is ScopeInput {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false
  const scope = value as Record<string, unknown>
  const allowed = new Set(['regionIds', 'schoolIds', 'levels', 'fields'])
  if (Object.keys(scope).some((key) => !allowed.has(key))) return false
  const part = (name: string, check: (part: unknown) => boolean) =>
    scope[name] === undefined ? !partsRequired : check(scope[name])
  return (
    part('regionIds', isIdList) &&
    part('schoolIds', isIdList) &&
    part('levels', (levels) => isListOf(levels, SCHOOL_LEVELS)) &&
    part('fields', (fields) => isListOf(fields, SCOPE_FIELDS))
  )
}

export type StaffScopeRefusal = 'unknown_setting' | 'invalid_value'

/** What code refuses about a scope change, whoever proposes it; null when it may be proposed. */
export function staffScopeStructuralRefusal(input: {
  key: string
  staffId?: unknown
  role?: unknown
  scope?: unknown
}): StaffScopeRefusal | null {
  const parsed = parseStaffScopeKey(input.key)
  if (!parsed || parsed.staffId !== input.staffId || parsed.role !== input.role) {
    return 'unknown_setting'
  }
  return isScopeShape(input.scope) ? null : 'invalid_value'
}

/** The structure check of a stored item or version: key and a full scope value. */
export function storedScopeRefusal(key: string, value: unknown): StaffScopeRefusal | null {
  const parsed = parseStaffScopeKey(key)
  if (!parsed) return 'unknown_setting'
  return isScopeShape(value, true) ? null : 'invalid_value'
}

/** The Global columns every staff scope item and version row has. */
export const STAFF_SCOPE_COLUMNS = {
  level: 'global',
  region_id: null,
  school_id: null,
  user_id: null,
  staff_user_id: null,
} as const

/* ----------------------------------------------------------------------
 * Guards
 * -------------------------------------------------------------------- */

export type StaffScopeGuard = 'own_account' | 'owner_account' | 'high_account' | 'role_gone'

/**
 * Why `proposer` (with its roles loaded) may not change the scope of
 * `role` on the account `staffId` holding `targetRoles`; null when the
 * guards of D-580 pass. The right itself (Pemilik or `access.manage`
 * reaching every school) is changes.ts's.
 */
export function staffScopeGuard(
  proposer: StaffUser,
  staffId: number,
  targetRoles: readonly string[],
  role: StaffRole
): StaffScopeGuard | null {
  if (proposer.id === staffId) return 'own_account'
  if (targetRoles.includes('owner') && !hasRole(proposer, 'owner')) return 'owner_account'
  if (
    targetRoles.some((held) => (HIGH_ROLES as readonly string[]).includes(held)) &&
    !staffCan(proposer, 'staff.manage_high')
  ) {
    return 'high_account'
  }
  if (!targetRoles.includes(role)) return 'role_gone'
  return null
}

/** The roles each of `staffIds` holds now, by staff id. */
export async function rolesHeldBy(client: QueryClientContract, staffIds: number[]) {
  const out = new Map<number, string[]>()
  const ids = [...new Set(staffIds)]
  if (ids.length === 0) return out
  const rows = (await client
    .from('staff_role_assignments')
    .whereIn('staff_user_id', ids)
    .select('staff_user_id', 'role')) as { staff_user_id: number; role: string }[]
  for (const id of ids) out.set(id, [])
  for (const row of rows) out.get(Number(row.staff_user_id))?.push(row.role)
  return out
}

/* ----------------------------------------------------------------------
 * Values and versions
 * -------------------------------------------------------------------- */

interface AssignmentRow {
  region_ids: (number | string)[] | null
  school_ids: (number | string)[] | null
  levels: string[] | null
  fields: string[] | null
  scope_version: number
}

const sortedIds = (values: (number | string)[] | null) =>
  (values ?? []).map(Number).sort((a, b) => a - b)

/** An assignment row's scope in the item's shape, parts in a stable order. */
export function scopeOfRow(row: AssignmentRow): StaffScopeValue {
  return {
    regionIds: sortedIds(row.region_ids),
    schoolIds: sortedIds(row.school_ids),
    levels: SCHOOL_LEVELS.filter((level) => row.levels?.includes(level)),
    fields: SCOPE_FIELDS.filter((field) => row.fields?.includes(field)),
  }
}

/** A stored or given scope in the same shape and order (for comparisons). */
export function normalScope(scope: ScopeInput | null | undefined): StaffScopeValue {
  return {
    regionIds: [...new Set(scope?.regionIds ?? [])].sort((a, b) => a - b),
    schoolIds: [...new Set(scope?.schoolIds ?? [])].sort((a, b) => a - b),
    levels: SCHOOL_LEVELS.filter((level) => scope?.levels?.includes(level)),
    fields: SCOPE_FIELDS.filter((field) => scope?.fields?.includes(field)),
  }
}

export function sameScope(a: ScopeInput | null | undefined, b: ScopeInput | null | undefined) {
  return JSON.stringify(normalScope(a)) === JSON.stringify(normalScope(b))
}

export interface AssignmentState {
  version: number
  /** The assignment's scope now; null when the role is not held. */
  scope: StaffScopeValue | null
}

const ASSIGNMENT_COLUMNS = ['region_ids', 'school_ids', 'levels', 'fields', 'scope_version']

/**
 * The version of an assignment's scope: the larger of its row's
 * `scope_version` and the last history version of its key (0 when
 * neither); the row locked for the write when `forUpdate`.
 */
export async function staffScopeVersionOf(
  client: QueryClientContract,
  staffId: number,
  role: StaffRole,
  forUpdate = false
): Promise<AssignmentState> {
  const query = client
    .from('staff_role_assignments')
    .where({ staff_user_id: staffId, role })
    .select(ASSIGNMENT_COLUMNS)
  if (forUpdate) query.forUpdate()
  const row = (await query.first()) as AssignmentRow | undefined
  const history = (await client
    .from('config_versions')
    .where({ subject_kind: 'staff_scope', subject_key: staffScopeKey(staffId, role) })
    .where('level', 'global')
    .max('version as version')
    .first()) as { version: number | null } | undefined
  const fromHistory = Number(history?.version ?? 0)
  return {
    version: Math.max(row ? Number(row.scope_version) : 0, fromHistory),
    scope: row ? scopeOfRow(row) : null,
  }
}

/**
 * `staffScopeVersionOf` for many assignments at once (Ringkasan,
 * Persetujuan, the Staf page): one query for the rows and one for the
 * history maxima, keyed by `<staffId>:<role>`. Not locked.
 */
export async function staffScopeVersionsOf(
  client: QueryClientContract,
  assignments: { staffId: number; role: StaffRole }[]
): Promise<Map<string, AssignmentState>> {
  const out = new Map<string, AssignmentState>()
  const keys = [...new Set(assignments.map((one) => staffScopeKey(one.staffId, one.role)))]
  if (keys.length === 0) return out
  const rows = (await client
    .from('staff_role_assignments')
    .whereIn('staff_user_id', [...new Set(assignments.map((one) => one.staffId))])
    .select('staff_user_id', 'role', ...ASSIGNMENT_COLUMNS)) as (AssignmentRow & {
    staff_user_id: number
    role: string
  })[]
  const byKey = new Map(
    rows.map((row) => [staffScopeKey(Number(row.staff_user_id), row.role), row])
  )
  const history = (await client
    .from('config_versions')
    .where('subject_kind', 'staff_scope')
    .whereIn('subject_key', keys)
    .where('level', 'global')
    .groupBy('subject_key')
    .select('subject_key')
    .max('version as version')) as { subject_key: string; version: number | null }[]
  const maxima = new Map(history.map((row) => [row.subject_key, Number(row.version ?? 0)]))
  for (const key of keys) {
    const row = byKey.get(key)
    out.set(key, {
      version: Math.max(row ? Number(row.scope_version) : 0, maxima.get(key) ?? 0),
      scope: row ? scopeOfRow(row) : null,
    })
  }
  return out
}

/**
 * The scope to store for an assignment: `cleanScope` with the settings
 * of D-580, keeping the levels and fields the assignment already holds.
 * Null when it names a level or field neither offered nor held, a
 * missing or village region or a missing school (the change flow
 * refuses it as `scope_value`, or closes a waiting one as stale).
 */
export async function cleanedScopeFor(
  client: QueryClientContract,
  role: StaffRole,
  scope: ScopeInput,
  held: StaffScopeValue | null
): Promise<StaffScopeValue | null> {
  try {
    return normalScope(await cleanScope(role, scope, client, held ?? undefined))
  } catch (error) {
    if (error instanceof StaffChangeRefusedException) return null
    throw error
  }
}

/**
 * Writes one assignment's scope and version (the change flow's apply)
 * and logs `staff.scope_change` for the staff member who proposed it.
 * Returns false when the assignment is gone.
 */
export async function writeStaffScope(
  client: QueryClientContract,
  staffId: number,
  role: StaffRole,
  write: {
    scope: StaffScopeValue
    from: StaffScopeValue
    version: number
    actor: StaffUser | null
    requestId: number
  }
) {
  const updated = await client
    .from('staff_role_assignments')
    .where({ staff_user_id: staffId, role })
    .update({
      region_ids: write.scope.regionIds,
      school_ids: write.scope.schoolIds,
      levels: write.scope.levels,
      fields: write.scope.fields,
      scope_version: write.version,
      updated_at: new Date(),
    })
  if (Number(Array.isArray(updated) ? updated[0] : updated) !== 1) return false
  const logged = {
    role,
    from: snakeScope(write.from),
    to: snakeScope(write.scope),
    change_request: write.requestId,
  }
  await client.table('staff_activity_logs').insert({
    staff_user_id: write.actor?.id ?? null,
    action: 'staff.scope_change',
    subject_type: 'staff',
    subject_id: String(staffId),
    changes: JSON.stringify(logged),
    created_at: new Date(),
  })
  return true
}

/** The log's scope shape (as `staff.role_grant` and the earlier `staff.scope_change` rows). */
function snakeScope(scope: StaffScopeValue) {
  return {
    region_ids: scope.regionIds,
    school_ids: scope.schoolIds,
    levels: scope.levels,
    fields: scope.fields,
  }
}

/* ----------------------------------------------------------------------
 * Names for pages
 * -------------------------------------------------------------------- */

export interface NamedRef {
  id: number
  name: string
}

/** A region with what its label needs ("Kabupaten Kudus, Jawa Tengah"), as the scope picker's. */
export interface NamedRegion extends NamedRef {
  /** `province`, `kabupaten`, `kota` or `district`; null for a region deleted since. */
  kind: string | null
  parentName: string | null
}

export interface NamedScope {
  regions: NamedRegion[]
  schools: NamedRef[]
  levels: string[]
  fields: string[]
}

/** `staffScope` of a change item or a version: who, which role, and the scope with names. */
export interface StaffScopeView {
  staffId: number
  staffName: string
  role: StaffRole
  /** The scope the item sets (the version's value). */
  scope: NamedScope
  /** The scope before it (the item's or version's old value); null when unknown. */
  previous: NamedScope | null
}

/**
 * Names for many scope items in one batch: the staff members, regions
 * (with kind and parent, for "Kabupaten Kudus, Jawa Tengah") and schools
 * they name, three queries per list. Returns a function
 * that builds each item's `staffScope`.
 */
export async function staffScopeNamer(
  client: QueryClientContract,
  items: { key: string; scope: unknown; previous?: unknown }[]
) {
  const parsed = items.flatMap((item) => {
    const key = parseStaffScopeKey(item.key)
    return key ? [key] : []
  })
  const scopes = items.flatMap((item) => [item.scope, item.previous])
  const idsOf = (part: 'regionIds' | 'schoolIds') => [
    ...new Set(
      scopes.flatMap((scope) => {
        const list = (scope as Partial<StaffScopeValue> | null | undefined)?.[part]
        return Array.isArray(list) ? list.filter((id) => Number.isSafeInteger(id)) : []
      })
    ),
  ]
  const staffIds = [...new Set(parsed.map((key) => key.staffId))]
  const regionIds = idsOf('regionIds')
  const schoolIds = idsOf('schoolIds')
  const [staff, regions, schools] = await Promise.all([
    staffIds.length > 0
      ? (client.from('staff_users').whereIn('id', staffIds).select('id', 'name') as Promise<
          { id: number; name: string }[]
        >)
      : Promise.resolve([]),
    regionIds.length > 0
      ? (client
          .from('regions as r')
          .leftJoin('regions as p', 'p.id', 'r.parent_id')
          .whereIn('r.id', regionIds)
          .select(
            'r.id',
            'r.name',
            'r.level',
            'r.regency_kind',
            'p.name as parent_name'
          ) as Promise<
          {
            id: number
            name: string
            level: string
            regency_kind: string | null
            parent_name: string | null
          }[]
        >)
      : Promise.resolve([]),
    schoolIds.length > 0
      ? (client.from('schools').whereIn('id', schoolIds).select('id', 'name') as Promise<
          { id: number; name: string }[]
        >)
      : Promise.resolve([]),
  ])
  const staffNames = new Map(staff.map((row) => [Number(row.id), row.name]))
  const regionViews = new Map(
    regions.map((row) => [
      Number(row.id),
      {
        name: row.name,
        // A regency is a kabupaten or a kota (as the scope picker's `regionView`).
        kind: row.level === 'regency' ? (row.regency_kind ?? 'kabupaten') : row.level,
        parentName: row.parent_name,
      },
    ])
  )
  const schoolNames = new Map(schools.map((row) => [Number(row.id), row.name]))
  const named = (value: unknown): NamedScope | null => {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) return null
    const scope = normalScope(value as ScopeInput)
    // A place deleted since keeps its id, named "#<id>".
    return {
      regions: scope.regionIds.map((id) => {
        const region = regionViews.get(id)
        return region ? { id, ...region } : { id, name: `#${id}`, kind: null, parentName: null }
      }),
      schools: scope.schoolIds.map((id) => ({ id, name: schoolNames.get(id) ?? `#${id}` })),
      levels: scope.levels,
      fields: scope.fields,
    }
  }
  return (item: { key: string; scope: unknown; previous?: unknown }): StaffScopeView | null => {
    const key = parseStaffScopeKey(item.key)
    if (!key) return null
    return {
      staffId: key.staffId,
      staffName: staffNames.get(key.staffId) ?? `#${key.staffId}`,
      role: key.role,
      scope: named(item.scope) ?? { regions: [], schools: [], levels: [], fields: [] },
      previous: named(item.previous),
    }
  }
}
