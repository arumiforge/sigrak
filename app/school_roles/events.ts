import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import type { AddedRole } from '#models/school_membership'
import { tenantTransaction } from '#tenancy/tenant_transaction'

/**
 * The log of added school roles (RS-92 part b1; D-691; design §4):
 * `school_role_events` rows for giving and removing a role, its ending
 * with the teacher row (written by the database trigger) and the
 * operator's password reset of a Guru BK. The principal reads them on
 * Persetujuan as "Perubahan peran"; unread rows count in the principal's
 * header badge until "Tandai sudah dibaca" sets `principal_seen_at`, the
 * only column the app may change. No email (owner).
 *
 * Every read and write runs in a tenant transaction of the school: the
 * table has row-level security by school (D-398).
 */

export type RoleEventAction = 'grant' | 'remove' | 'ended_with_teacher' | 'bk_password_reset'

/** Who did it: a school user, a Tim SIGRAK staff member, or nobody known. */
export type RoleEventActor = { userId: number } | { staffId: number } | null

/** How many rows the Persetujuan list shows; unread ones count in full. */
const LIST_LIMIT = 100

export async function recordRoleEvent(
  trx: QueryClientContract,
  input: {
    schoolId: number
    userId: number
    role: AddedRole
    action: RoleEventAction
    actor: RoleEventActor
  }
) {
  await trx.table('school_role_events').insert({
    school_id: input.schoolId,
    user_id: input.userId,
    role: input.role,
    action: input.action,
    by_user_id: input.actor && 'userId' in input.actor ? input.actor.userId : null,
    by_staff_id: input.actor && 'staffId' in input.actor ? input.actor.staffId : null,
  })
}

/** One row of "Perubahan peran". Tim SIGRAK shows as such, never by name (D-568). */
export interface RoleChangeView {
  publicId: string
  role: AddedRole
  action: RoleEventAction
  /** The account the role belongs to; null for a person no longer visible to the school. */
  memberName: string | null
  actor: { kind: 'user'; name: string | null } | { kind: 'staff' } | { kind: 'system' }
  createdAt: string
  seen: boolean
}

interface EventRow {
  public_id: string
  role: AddedRole
  action: RoleEventAction
  member_name: string | null
  by_user_id: number | string | null
  by_staff_id: number | string | null
  actor_name: string | null
  created_at: Date | string
  principal_seen_at: Date | string | null
}

function iso(value: Date | string) {
  return (value instanceof Date ? value : new Date(value)).toISOString()
}

/** The school's role changes, unread first, then newest first (at most `LIST_LIMIT`). */
export async function roleChangesFor(trx: QueryClientContract, schoolId: number) {
  const rows = (await trx
    .from('school_role_events as e')
    .leftJoin('users as u', 'u.id', 'e.user_id')
    .leftJoin('users as a', 'a.id', 'e.by_user_id')
    .where('e.school_id', schoolId)
    .orderByRaw('(e.principal_seen_at IS NULL) DESC')
    .orderBy('e.created_at', 'desc')
    .orderBy('e.id', 'desc')
    .limit(LIST_LIMIT)
    .select(
      'e.public_id',
      'e.role',
      'e.action',
      'u.name as member_name',
      'e.by_user_id',
      'e.by_staff_id',
      'a.name as actor_name',
      'e.created_at',
      'e.principal_seen_at'
    )) as EventRow[]
  return rows.map((row): RoleChangeView => ({
    publicId: row.public_id,
    role: row.role,
    action: row.action,
    memberName: row.member_name,
    actor:
      row.by_user_id !== null
        ? { kind: 'user', name: row.actor_name }
        : row.by_staff_id !== null
          ? { kind: 'staff' }
          : { kind: 'system' },
    createdAt: iso(row.created_at),
    seen: row.principal_seen_at !== null,
  }))
}

export async function unseenRoleChangeCountIn(trx: QueryClientContract, schoolId: number) {
  const row = (await trx
    .from('school_role_events')
    .where('school_id', schoolId)
    .whereNull('principal_seen_at')
    .count('* as total')
    .first()) as { total: number | string } | undefined
  return Number(row?.total ?? 0)
}

/** The principal's unread count (header badge), in its own tenant transaction. */
export async function unseenRoleChangeCount(schoolId: number, userId: number) {
  return tenantTransaction((trx) => unseenRoleChangeCountIn(trx, schoolId), { schoolId, userId })
}

/**
 * "Tandai sudah dibaca": marks the school's unread rows read, up to and
 * including `throughPublicId` (the newest row the page showed) in the
 * list's order (`created_at`, then `id`), so a change listed after it
 * stays unread. The database compares the stored times, because a
 * JavaScript date drops the microseconds. An unknown row marks nothing;
 * without `throughPublicId`, every unread row is marked. Returns how
 * many rows were marked.
 */
export async function markRoleChangesSeen(
  trx: QueryClientContract,
  schoolId: number,
  throughPublicId?: string
) {
  const query = trx
    .from('school_role_events')
    .where('school_id', schoolId)
    .whereNull('principal_seen_at')
  if (throughPublicId) {
    query.whereRaw(
      `(created_at, id) <= (
        SELECT shown.created_at, shown.id FROM school_role_events AS shown
         WHERE shown.school_id = ? AND shown.public_id = ?)`,
      [schoolId, throughPublicId]
    )
  }
  return Number(await query.update({ principal_seen_at: trx.raw('now()') }))
}
