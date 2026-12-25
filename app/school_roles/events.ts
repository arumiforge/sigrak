import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import type { AddedRole } from '#models/school_membership'
import { tenantTransaction } from '#tenancy/tenant_transaction'

/**
 * The log of added school roles and password resets (RS-92 part b;
 * D-691, D-693; design §4): `school_role_events` rows for giving and
 * removing a role, its ending with the teacher row (written by the
 * database trigger), every password reset the operator does, and Tim
 * SIGRAK's reset of an account that holds or once held Guru BK. The
 * principal reads them on Persetujuan; unread rows count in the
 * principal's header badge until "Tandai sudah dibaca" sets
 * `principal_seen_at`, the only column the app may change. Operator and
 * principal read them in Log pengaturan (D-562). No email (owner).
 *
 * A row says who, what and when: never the password, the link or the
 * WhatsApp number, and nothing here logs them. A row is deleted 30 days
 * after it was written, read or unread (`event_retention.ts`).
 *
 * Every read and write runs in a tenant transaction of the school: the
 * table has row-level security by school (D-398).
 */

/**
 * `bk_password_reset` is the reset of an account with a Guru BK row in
 * the school, active or ended (role `guru_bk`); `password_reset` is any
 * other reset and has no role.
 */
export type RoleEventAction =
  'grant' | 'remove' | 'ended_with_teacher' | 'bk_password_reset' | 'password_reset'

/** What happened, with the role it needs; the table's checks require the same. */
type RoleEventKind =
  | { action: 'grant' | 'remove'; role: AddedRole }
  | { action: 'bk_password_reset'; role: 'guru_bk' }
  | { action: 'password_reset'; role: null }

/** Who did it: a school user, a Tim SIGRAK staff member, or nobody known. */
export type RoleEventActor = { userId: number } | { staffId: number } | null

/** How many rows a list shows, and one request marks read; unread ones count in full. */
export const LIST_LIMIT = 100

export async function recordRoleEvent(
  trx: QueryClientContract,
  input: {
    schoolId: number
    userId: number
    actor: RoleEventActor
  } & RoleEventKind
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

const BK_RESET = { action: 'bk_password_reset', role: 'guru_bk' } as const
const PLAIN_RESET = { action: 'password_reset', role: null } as const

/**
 * The operator's password reset of an account in their school (D-693):
 * one event for every reset, whatever the account's roles or the
 * method. An ended Guru BK row counts too, so removing the role,
 * resetting and giving it back still shows as a Guru BK reset. Call in
 * the tenant transaction that resets the password.
 */
export async function recordOperatorReset(
  trx: QueryClientContract,
  input: { schoolId: number; userId: number; operatorId: number }
) {
  const guruBk = await trx
    .from('school_memberships')
    .where({ school_id: input.schoolId, user_id: input.userId, role: 'guru_bk' })
    .select('id')
    .first()
  await recordRoleEvent(trx, {
    schoolId: input.schoolId,
    userId: input.userId,
    actor: { userId: input.operatorId },
    ...(guruBk ? BK_RESET : PLAIN_RESET),
  })
}

/**
 * Tim SIGRAK's password reset from the console (D-693): one event in
 * each school where the account holds or once held Guru BK, shown there
 * as "Tim SIGRAK" (D-568); none in its other schools, and none at all
 * for an account that never held it. Call in the staff transaction that
 * resets the password. Returns how many schools got one.
 */
export async function recordStaffReset(
  trx: QueryClientContract,
  input: { userId: number; staffId: number }
) {
  // One row per school and role: giving the role again reopens the ended row.
  const schools = (await trx
    .from('school_memberships')
    .where({ user_id: input.userId, role: 'guru_bk' })
    .select('school_id')
    .orderBy('school_id')) as { school_id: number | string }[]
  for (const school of schools) {
    await recordRoleEvent(trx, {
      schoolId: Number(school.school_id),
      userId: input.userId,
      actor: { staffId: input.staffId },
      ...BK_RESET,
    })
  }
  return schools.length
}

/** One role change or password reset. Tim SIGRAK shows as such, never by name (D-568). */
export interface RoleChangeView {
  publicId: string
  /** Null for `password_reset`: that reset is about no added role. */
  role: AddedRole | null
  action: RoleEventAction
  /** The account the row is about; null for a person no longer visible to the school. */
  memberName: string | null
  actor: { kind: 'user'; name: string | null } | { kind: 'staff' } | { kind: 'system' }
  createdAt: string
  seen: boolean
}

/** A row of Log pengaturan: without `seen`, so the operator never learns what the principal has read. */
export type RoleChangeLogView = Omit<RoleChangeView, 'seen'>

interface EventRow {
  public_id: string
  role: AddedRole | null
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

/**
 * The school's role changes and password resets, newest first (at most `LIST_LIMIT`);
 * `unreadFirst` lists the unread ones before the others (Persetujuan).
 */
export async function roleChangesFor(
  trx: QueryClientContract,
  schoolId: number,
  { unreadFirst = false }: { unreadFirst?: boolean } = {}
) {
  const query = trx
    .from('school_role_events as e')
    .leftJoin('users as u', 'u.id', 'e.user_id')
    .leftJoin('users as a', 'a.id', 'e.by_user_id')
    .where('e.school_id', schoolId)
  if (unreadFirst) query.orderByRaw('(e.principal_seen_at IS NULL) DESC')
  const rows = (await query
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

/** The rows of Log pengaturan (operator and principal), newest first, without the read state. */
export async function roleChangeLogFor(
  trx: QueryClientContract,
  schoolId: number
): Promise<RoleChangeLogView[]> {
  const changes = await roleChangesFor(trx, schoolId)
  return changes.map(({ seen: _seen, ...change }) => change)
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
 * "Tandai sudah dibaca": marks the rows the page showed (`publicIds`)
 * read. Only unread rows of this school change, so a change the list
 * never showed (beyond `LIST_LIMIT`, or made after the page loaded)
 * stays unread, and an unknown id or another school's marks nothing.
 * Returns how many rows were marked.
 */
export async function markRoleChangesSeen(
  trx: QueryClientContract,
  schoolId: number,
  publicIds: readonly string[]
) {
  return Number(
    await trx
      .from('school_role_events')
      .where('school_id', schoolId)
      .whereNull('principal_seen_at')
      .whereIn('public_id', [...publicIds])
      .update({ principal_seen_at: trx.raw('now()') })
  )
}
