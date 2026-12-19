import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import { DateTime } from 'luxon'
import SchoolMembership, { type AddedRole } from '#models/school_membership'
import { features } from '#configuration/features/service'
import { recordRoleEvent, type RoleEventActor } from './events.js'
import { ADDED_ROLES, roleSwitchKey } from './roles.js'

/**
 * Giving and removing the added school roles (RS-92 part b1; D-682,
 * D-690, D-691; design §4). One transaction of the caller: a tenant
 * transaction of the operator's school, or a staff transaction of the
 * console (with `app.staff_id` set, so trigger events name the staff
 * member).
 *
 * - The target is an active `teacher` membership of the school (else
 *   404); the teacher row is locked, so concurrent changes for one
 *   person run one after the other.
 * - The role's availability switch must be on for the school to give
 *   it; removing works whatever the switch.
 * - The operator never gives or removes a role on their own account;
 *   Tim SIGRAK does it from the console (D-691).
 * - Giving a role already held changes nothing; removing one not held
 *   is refused neutrally.
 * - Each change writes a `school_role_events` row (the principal's
 *   "Perubahan peran"); the caller adds the staff audit row.
 *
 * The database trigger is the second wall: an active added row needs an
 * active teacher row, and ends with it (D-398).
 */

const ZONE = 'Asia/Jakarta'

export class SelfRoleChangeError extends Error {}
export class RoleUnavailableError extends Error {}
export class RoleNotHeldError extends Error {}

export type GrantActor = { kind: 'operator'; userId: number } | { kind: 'staff'; staffId: number }

export interface GrantInput {
  schoolId: number
  /** The public id of the person's active teacher membership. */
  teacherMembership: string
  role: AddedRole
  actor: GrantActor
}

export interface GrantResult {
  /** False when nothing changed (the role was already held). */
  changed: boolean
  userId: number
  name: string
}

function eventActor(actor: GrantActor): RoleEventActor {
  return actor.kind === 'operator' ? { userId: actor.userId } : { staffId: actor.staffId }
}

async function lockedTeacher(trx: TransactionClientContract, input: GrantInput) {
  const teacher = await SchoolMembership.query({ client: trx })
    .where('public_id', input.teacherMembership)
    .where('school_id', input.schoolId)
    .where('role', 'teacher')
    .where('status', 'active')
    .forUpdate()
    .preload('user')
    .firstOrFail()
  if (input.actor.kind === 'operator' && teacher.userId === input.actor.userId) {
    throw new SelfRoleChangeError()
  }
  return teacher
}

function addedRow(trx: TransactionClientContract, teacher: SchoolMembership, role: AddedRole) {
  return SchoolMembership.query({ client: trx })
    .where('school_id', teacher.schoolId)
    .where('user_id', teacher.userId)
    .where('role', role)
    .forUpdate()
    .first()
}

/** Whether the role's switch is on for the school (D-690, §3.5). */
export async function roleAvailable(schoolId: number, role: AddedRole) {
  return features.enabled(roleSwitchKey(role), { schoolId })
}

export async function giveRole(
  trx: TransactionClientContract,
  input: GrantInput
): Promise<GrantResult> {
  const teacher = await lockedTeacher(trx, input)
  if (!(await roleAvailable(input.schoolId, input.role))) throw new RoleUnavailableError()

  const today = DateTime.now().setZone(ZONE).startOf('day')
  const existing = await addedRow(trx, teacher, input.role)
  const result = { userId: teacher.userId, name: teacher.user.name }
  if (existing?.status === 'active') return { ...result, changed: false }

  if (existing) {
    // The unique key covers ended rows: the old row starts again.
    existing.useTransaction(trx)
    existing.merge({ status: 'active', startedOn: today, endedOn: null })
    await existing.save()
  } else {
    await SchoolMembership.create(
      {
        schoolId: teacher.schoolId,
        userId: teacher.userId,
        role: input.role,
        status: 'active',
        startedOn: today,
      },
      { client: trx }
    )
  }
  await recordRoleEvent(trx, {
    schoolId: teacher.schoolId,
    userId: teacher.userId,
    role: input.role,
    action: 'grant',
    actor: eventActor(input.actor),
  })
  return { ...result, changed: true }
}

export async function removeRole(
  trx: TransactionClientContract,
  input: GrantInput
): Promise<GrantResult> {
  const teacher = await lockedTeacher(trx, input)
  const existing = await addedRow(trx, teacher, input.role)
  if (existing?.status !== 'active') throw new RoleNotHeldError()

  const today = DateTime.now().setZone(ZONE).startOf('day')
  existing.useTransaction(trx)
  existing.merge({
    status: 'ended',
    endedOn: existing.startedOn > today ? existing.startedOn : today,
  })
  await existing.save()
  await recordRoleEvent(trx, {
    schoolId: teacher.schoolId,
    userId: teacher.userId,
    role: input.role,
    action: 'remove',
    actor: eventActor(input.actor),
  })
  return { userId: teacher.userId, name: teacher.user.name, changed: true }
}

/**
 * The added roles of the school's active teachers, per user (the Guru
 * page and the console member list). Rows of a role whose switch is off
 * come back with `available: false` ("Nonaktif").
 */
export async function addedRolesByUser(
  trx: TransactionClientContract,
  schoolId: number,
  availability: Readonly<Record<AddedRole, boolean>>
) {
  const rows = (await trx
    .from('school_memberships')
    .where('school_id', schoolId)
    .where('status', 'active')
    .whereIn('role', [...ADDED_ROLES])
    .select('user_id', 'role')) as { user_id: number | string; role: AddedRole }[]
  rows.sort((a, b) => ADDED_ROLES.indexOf(a.role) - ADDED_ROLES.indexOf(b.role))
  const out = new Map<number, { role: AddedRole; available: boolean }[]>()
  for (const row of rows) {
    const list = out.get(Number(row.user_id)) ?? []
    list.push({ role: row.role, available: availability[row.role] })
    out.set(Number(row.user_id), list)
  }
  return out
}

/** The availability of every added role for the school, in the fixed order. */
export async function roleAvailabilityFor(schoolId: number) {
  const entries = await Promise.all(
    ADDED_ROLES.map(async (role) => [role, await roleAvailable(schoolId, role)] as const)
  )
  return Object.fromEntries(entries) as Record<AddedRole, boolean>
}
