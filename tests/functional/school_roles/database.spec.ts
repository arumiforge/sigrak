import { test } from '@japa/runner'
import type { Assert } from '@japa/assert'
import { randomUUID } from 'node:crypto'
import db from '@adonisjs/lucid/services/db'
import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import testUtils from '@adonisjs/core/services/test_utils'
import type School from '#models/school'
import User from '#models/user'
import StaffUser from '#models/staff_user'
import { createSchool, PASSWORD } from '#tests/helpers'
import { assertRlsHides, asSchool, createTwoSchools } from '#tests/tenancy'
import { SchoolContext } from '#tenancy/school_context'
import { staffReadTransaction, staffTransaction } from '#tenancy/tenant_transaction'
import { STAFF_ROLE } from '#tenancy/database_roles'

/**
 * Database walls of the added school roles (RS-92 parts b1 and b2;
 * D-690, D-691, D-693): an active `guru_piket`, `wakil_kepala` or `guru_bk` row needs
 * an active `teacher` row of the same user and school (deferred
 * constraint trigger), ending that teacher row ends the added rows with
 * an `ended_with_teacher` event, and `school_role_events` stays inside
 * its school (RLS) and append-only but for `principal_seen_at`, with one
 * function that deletes the rows older than 30 days. Rows are
 * written on the owner connection unless the test is about the app role.
 */

const CHECK = '23514'
const PRIVILEGE = '42501'
const RLS_CHECK = '42501'
const ADDED_ROLE_CHECK = 'school_memberships_added_role_check'

const owner = () => db.connection('owner')

let counter = 0

type MemberIds = { schoolId: number; userId: number }

async function createUser() {
  const user = await User.create({
    name: 'Guru Uji',
    email: `peran-${Date.now().toString(36)}${(counter++).toString(36)}@uji.test`,
    password: PASSWORD,
    nip: null,
  })
  return user.id
}

function membershipRow(schoolId: number, userId: number, role: string, status = 'active') {
  return {
    public_id: randomUUID(),
    school_id: schoolId,
    user_id: userId,
    role,
    status,
    started_on: '2026-07-01',
    ended_on: status === 'ended' ? '2026-12-01' : null,
    created_at: new Date(),
    updated_at: new Date(),
  }
}

async function addMembership(schoolId: number, userId: number, role: string, status = 'active') {
  const [row] = await owner()
    .table('school_memberships')
    .insert(membershipRow(schoolId, userId, role, status))
    .returning('id')
  return row.id as number
}

async function membershipsOf(schoolId: number, userId: number) {
  const rows = await owner()
    .from('school_memberships')
    .where({ school_id: schoolId, user_id: userId })
    .orderBy('role')
    .select('role', 'status', db.raw('ended_on::text AS ended_on'))
  return rows.map((row) => ({
    role: row.role as string,
    status: row.status as string,
    endedOn: (row.ended_on as string | null) ?? null,
  }))
}

async function eventsOf(schoolId: number) {
  return owner()
    .from('school_role_events')
    .where('school_id', schoolId)
    .orderBy('role')
    .select('user_id', 'role', 'action', 'by_user_id', 'by_staff_id')
}

/** `role:status` of a user's rows in a school, by role. */
async function roleStates(schoolId: number, userId: number) {
  const rows = await membershipsOf(schoolId, userId)
  return rows.map((row) => `${row.role}:${row.status}`)
}

/** `role:action` of a school's events, by role. */
async function eventKinds(schoolId: number) {
  const events = await eventsOf(schoolId)
  return events.map((event) => `${event.role}:${event.action}`)
}

/** Runs one raw statement as the app role inside `school`'s tenant transaction. */
function asApp(
  school: School,
  sql: string,
  bindings: unknown[] = [],
  userId: number | null = null
) {
  return asSchool(
    school,
    async () => {
      const result = await SchoolContext.current()!.trx!.rawQuery(sql, bindings as never[])
      return result as { rows: Record<string, unknown>[]; rowCount: number }
    },
    userId
  )
}

async function assertDbError(
  assert: Assert,
  work: Promise<unknown>,
  code: string,
  constraint?: string
) {
  try {
    await work
  } catch (error) {
    const pgError = error as { code?: string; constraint?: string; message?: string }
    assert.equal(pgError.code, code, pgError.message)
    if (constraint) assert.equal(pgError.constraint, constraint, pgError.message)
    return
  }
  assert.fail(`expected database error ${code}${constraint ? ` (${constraint})` : ''}`)
}

test.group('School roles | added roles need a teacher row', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())

  test('an added role is refused without an active teacher row in the same school', async ({
    assert,
  }) => {
    const a = await createSchool('SD Peran A')
    const b = await createSchool('SD Peran B')
    const userId = await createUser()

    // No membership at all, an operator only, a teacher row elsewhere, an ended teacher row.
    for (const role of ['guru_piket', 'wakil_kepala', 'guru_bk']) {
      await assertDbError(assert, addMembership(a.id, userId, role), CHECK, ADDED_ROLE_CHECK)
    }
    await addMembership(a.id, userId, 'operator')
    await addMembership(b.id, userId, 'teacher')
    await assertDbError(assert, addMembership(a.id, userId, 'guru_bk'), CHECK, ADDED_ROLE_CHECK)
    const endedTeacher = await createUser()
    await addMembership(a.id, endedTeacher, 'teacher', 'ended')
    await assertDbError(
      assert,
      addMembership(a.id, endedTeacher, 'guru_piket'),
      CHECK,
      ADDED_ROLE_CHECK
    )

    // An ended added row needs nothing; `wali_kelas` is never stored.
    await addMembership(a.id, endedTeacher, 'guru_piket', 'ended')
    await assertDbError(assert, addMembership(b.id, userId, 'wali_kelas'), CHECK)
  })

  test('an added role is accepted with an active teacher row, written in either order', async ({
    assert,
  }) => {
    const school = await createSchool('SD Peran')
    const userId = await createUser()
    await addMembership(school.id, userId, 'teacher')
    await addMembership(school.id, userId, 'guru_piket')

    // The check runs at commit: the added row may come first in one transaction.
    const other = await createUser()
    await owner().transaction(async (trx) => {
      await trx.table('school_memberships').insert(membershipRow(school.id, other, 'guru_bk'))
      await trx.table('school_memberships').insert(membershipRow(school.id, other, 'teacher'))
    })

    assert.deepEqual(await roleStates(school.id, other), ['guru_bk:active', 'teacher:active'])
  })

  test('an ended added role cannot be made active again while the teacher row is ended', async ({
    assert,
  }) => {
    const school = await createSchool('SD Peran')
    const userId = await createUser()
    await addMembership(school.id, userId, 'teacher', 'ended')
    const added = await addMembership(school.id, userId, 'wakil_kepala', 'ended')

    await assertDbError(
      assert,
      owner()
        .from('school_memberships')
        .where('id', added)
        .update({ status: 'active', ended_on: null }),
      CHECK,
      ADDED_ROLE_CHECK
    )
  })
})

test.group('School roles | ending the teacher row', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())

  test('ending the teacher row ends the added rows with an event naming the actor', async ({
    assert,
  }) => {
    const { a, b } = await createTwoSchools()
    const operatorId = await createUser()
    await addMembership(a.school.id, operatorId, 'operator')
    const teacherId = a.user.id
    await addMembership(a.school.id, teacherId, 'guru_piket')
    await addMembership(a.school.id, teacherId, 'guru_bk')
    await addMembership(a.school.id, teacherId, 'wakil_kepala', 'ended')
    // The same user teaches in school B with an added role there.
    await addMembership(b.school.id, teacherId, 'teacher')
    await addMembership(b.school.id, teacherId, 'guru_piket')

    await asApp(
      a.school,
      `UPDATE school_memberships SET status = 'ended', ended_on = '2026-12-15' WHERE id = ?`,
      [a.membership.id],
      operatorId
    )

    assert.deepEqual(await membershipsOf(a.school.id, teacherId), [
      { role: 'guru_bk', status: 'ended', endedOn: '2026-12-15' },
      { role: 'guru_piket', status: 'ended', endedOn: '2026-12-15' },
      { role: 'teacher', status: 'ended', endedOn: '2026-12-15' },
      { role: 'wakil_kepala', status: 'ended', endedOn: '2026-12-01' },
    ])
    assert.deepEqual(await eventsOf(a.school.id), [
      {
        user_id: teacherId,
        role: 'guru_bk',
        action: 'ended_with_teacher',
        by_user_id: operatorId,
        by_staff_id: null,
      },
      {
        user_id: teacherId,
        role: 'guru_piket',
        action: 'ended_with_teacher',
        by_user_id: operatorId,
        by_staff_id: null,
      },
    ])

    // School B is untouched.
    assert.deepEqual(await roleStates(b.school.id, teacherId), [
      'guru_piket:active',
      'teacher:active',
    ])
    assert.lengthOf(await eventsOf(b.school.id), 0)
  })

  test('Tim SIGRAK ending the teacher row records the staff member when the console names one', async ({
    assert,
  }) => {
    const { a } = await createTwoSchools()
    await addMembership(a.school.id, a.user.id, 'guru_bk')
    const staff = await StaffUser.create({
      name: 'Staf Uji',
      email: `staf-${Date.now().toString(36)}@uji.test`,
      password: PASSWORD,
    })

    await staffTransaction(async (trx) => {
      await trx.rawQuery(`SELECT set_config('app.staff_id', ?, true)`, [String(staff.id)])
      await trx.rawQuery(
        `UPDATE school_memberships SET status = 'ended', ended_on = '2026-12-15' WHERE id = ?`,
        [a.membership.id]
      )
    })

    assert.deepEqual(await eventsOf(a.school.id), [
      {
        user_id: a.user.id,
        role: 'guru_bk',
        action: 'ended_with_teacher',
        by_user_id: null,
        by_staff_id: staff.id,
      },
    ])
  })

  test('deleting the teacher row ends the added rows; deleting the user removes them', async ({
    assert,
  }) => {
    const { a } = await createTwoSchools()
    await addMembership(a.school.id, a.user.id, 'guru_piket')
    await owner().from('school_memberships').where('id', a.membership.id).delete()

    assert.deepEqual(await roleStates(a.school.id, a.user.id), ['guru_piket:ended'])
    assert.deepEqual(await eventKinds(a.school.id), ['guru_piket:ended_with_teacher'])

    const leaving = await createUser()
    await addMembership(a.school.id, leaving, 'teacher')
    await addMembership(a.school.id, leaving, 'guru_bk')
    await owner().from('users').where('id', leaving).delete()
    assert.lengthOf(await membershipsOf(a.school.id, leaving), 0)
    assert.lengthOf(
      await owner().from('school_role_events').where('user_id', leaving).select('id'),
      0
    )
  })
})

test.group('School roles | school_role_events walls', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())

  test('a school sees and writes only its own role events', async ({ assert }) => {
    const { a, b } = await createTwoSchools()
    const inserted = await asApp(
      a.school,
      `INSERT INTO school_role_events (school_id, user_id, role, action, by_user_id)
       VALUES (?, ?, 'guru_piket', 'grant', ?) RETURNING id`,
      [a.school.id, a.user.id, a.user.id]
    )
    const eventA = inserted.rows[0].id as number
    const [eventB] = await owner()
      .table('school_role_events')
      .insert({ school_id: b.school.id, user_id: b.user.id, role: 'guru_bk', action: 'grant' })
      .returning('id')

    await assertRlsHides(assert, a.school, 'school_role_events', [eventB.id])
    await assertRlsHides(assert, b.school, 'school_role_events', [eventA])
    const seen = await asApp(a.school, `SELECT id FROM school_role_events`)
    assert.deepEqual(
      seen.rows.map((row) => row.id),
      [eventA]
    )

    // Writing an event into another school is refused.
    await assertDbError(
      assert,
      asApp(
        a.school,
        `INSERT INTO school_role_events (school_id, user_id, role, action) VALUES (?, ?, 'guru_bk', 'remove')`,
        [b.school.id, b.user.id]
      ),
      RLS_CHECK
    )
    // Marking another school's event seen touches nothing.
    const marked = await asApp(
      a.school,
      `UPDATE school_role_events SET principal_seen_at = now() WHERE id = ?`,
      [eventB.id]
    )
    assert.equal(marked.rowCount, 0)
  })

  test('events are append-only for the app but for principal_seen_at', async ({ assert }) => {
    const { a } = await createTwoSchools()
    const [event] = await owner()
      .table('school_role_events')
      .insert({ school_id: a.school.id, user_id: a.user.id, role: 'guru_bk', action: 'grant' })
      .returning('id')

    const marked = await asApp(
      a.school,
      `UPDATE school_role_events SET principal_seen_at = now() WHERE id = ?`,
      [event.id]
    )
    assert.equal(marked.rowCount, 1)
    await assertDbError(
      assert,
      asApp(a.school, `UPDATE school_role_events SET action = 'remove' WHERE id = ?`, [event.id]),
      PRIVILEGE
    )
    await assertDbError(
      assert,
      asApp(a.school, `DELETE FROM school_role_events WHERE id = ?`, [event.id]),
      PRIVILEGE
    )
  })

  test('the app cannot write an event as Tim SIGRAK, but marks one as read', async ({ assert }) => {
    const { a, b } = await createTwoSchools()
    const staff = await StaffUser.create({
      name: 'Staf Uji',
      email: `staf-${Date.now().toString(36)}@uji.test`,
      password: PASSWORD,
    })
    const insert = `INSERT INTO school_role_events (school_id, user_id, role, action, by_staff_id)
      VALUES (?, ?, 'guru_bk', 'bk_password_reset', ?) RETURNING id`

    await assertDbError(
      assert,
      asApp(a.school, insert, [a.school.id, a.user.id, staff.id]),
      RLS_CHECK
    )
    assert.lengthOf(await eventsOf(a.school.id), 0)

    // The console writes such a row, and the principal marks it as read.
    const written = await staffTransaction((trx) =>
      trx.rawQuery(insert, [a.school.id, a.user.id, staff.id])
    )
    const mark = `UPDATE school_role_events SET principal_seen_at = now() WHERE id = ?`
    const elsewhere = await asApp(b.school, mark, [written.rows[0].id])
    assert.equal(elsewhere.rowCount, 0)
    const marked = await asApp(a.school, mark, [written.rows[0].id])
    assert.equal(marked.rowCount, 1)
    const [row] = await owner()
      .from('school_role_events')
      .where('school_id', a.school.id)
      .select('by_staff_id', db.raw('principal_seen_at IS NOT NULL AS read'))
    assert.deepEqual(row, { by_staff_id: staff.id, read: true })
  })

  test('event kinds, roles and actors are checked', async ({ assert }) => {
    const { a } = await createTwoSchools()
    const staff = await StaffUser.create({
      name: 'Staf Uji',
      email: `staf-${Date.now().toString(36)}@uji.test`,
      password: PASSWORD,
    })
    const insert = (values: Record<string, unknown>) =>
      owner()
        .table('school_role_events')
        .insert({ school_id: a.school.id, user_id: a.user.id, ...values })

    await assertDbError(
      assert,
      insert({ role: 'teacher', action: 'grant' }),
      CHECK,
      'school_role_events_role_check'
    )
    await assertDbError(
      assert,
      insert({ role: 'guru_bk', action: 'promote' }),
      CHECK,
      'school_role_events_action_check'
    )
    await assertDbError(
      assert,
      insert({ role: 'guru_piket', action: 'bk_password_reset' }),
      CHECK,
      'school_role_events_bk_reset_check'
    )
    await assertDbError(
      assert,
      insert({ role: 'guru_bk', action: 'grant', by_user_id: a.user.id, by_staff_id: staff.id }),
      CHECK,
      'school_role_events_one_actor_check'
    )
    await insert({ role: 'guru_bk', action: 'bk_password_reset', by_user_id: a.user.id })
  })

  test('only a plain password reset has no role', async ({ assert }) => {
    const { a } = await createTwoSchools()
    const staff = await StaffUser.create({
      name: 'Staf Uji',
      email: `staf-${Date.now().toString(36)}@uji.test`,
      password: PASSWORD,
    })
    const insert = (values: Record<string, unknown>) =>
      owner()
        .table('school_role_events')
        .insert({ school_id: a.school.id, user_id: a.user.id, ...values })

    for (const action of ['grant', 'remove', 'ended_with_teacher']) {
      await assertDbError(
        assert,
        insert({ role: null, action }),
        CHECK,
        'school_role_events_role_required_check'
      )
    }
    await assertDbError(
      assert,
      insert({ role: null, action: 'bk_password_reset' }),
      CHECK,
      'school_role_events_bk_reset_check'
    )
    await assertDbError(
      assert,
      insert({ role: null, action: 'promote' }),
      CHECK,
      'school_role_events_action_check'
    )
    for (const role of ['guru_piket', 'wakil_kepala', 'guru_bk']) {
      await assertDbError(
        assert,
        insert({ role, action: 'password_reset' }),
        CHECK,
        'school_role_events_role_required_check'
      )
    }
    await assertDbError(
      assert,
      insert({
        role: null,
        action: 'password_reset',
        by_user_id: a.user.id,
        by_staff_id: staff.id,
      }),
      CHECK,
      'school_role_events_one_actor_check'
    )

    await insert({ role: null, action: 'password_reset', by_user_id: a.user.id })
    // Tim SIGRAK's console reset of a Guru BK.
    await insert({ role: 'guru_bk', action: 'bk_password_reset', by_staff_id: staff.id })
    assert.sameMembers(await eventKinds(a.school.id), [
      'null:password_reset',
      'guru_bk:bk_password_reset',
    ])
  })

  test('app and staff cannot set the time or the read mark of a new event', async ({ assert }) => {
    const { a } = await createTwoSchools()
    const values = [a.school.id, a.user.id]
    const insert = `INSERT INTO school_role_events (school_id, user_id, action) VALUES (?, ?, 'password_reset')`

    for (const column of ['created_at', 'principal_seen_at']) {
      const forged = `INSERT INTO school_role_events (school_id, user_id, action, ${column})
        VALUES (?, ?, 'password_reset', now() - interval '31 days')`
      await assertDbError(assert, asApp(a.school, forged, values), PRIVILEGE)
      await assertDbError(
        assert,
        staffTransaction((trx) => trx.rawQuery(forged, values)),
        PRIVILEGE
      )
    }

    await asApp(a.school, insert, values)
    await staffTransaction((trx) => trx.rawQuery(insert, values))
    assert.lengthOf(await eventsOf(a.school.id), 2)
  })
})

test.group('School roles | 30-day retention of role events', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())

  const PRUNE = 'SELECT prune_school_role_events() AS pruned'

  /** One reset event of a given age (an SQL interval), read or unread. */
  function agedEvent(client: QueryClientContract, row: MemberIds, age: string, read = false) {
    return client.rawQuery(
      `INSERT INTO school_role_events (school_id, user_id, action, created_at, principal_seen_at)
       VALUES (?, ?, 'password_reset', now() - ?::interval, ${read ? 'now()' : 'NULL'})`,
      [row.schoolId, row.userId, age]
    )
  }

  test('staff prunes read and unread rows of every school, and only the old ones', async ({
    assert,
  }) => {
    const { a, b } = await createTwoSchools()
    const members = [a, b].map(({ school, user }) => ({ schoolId: school.id, userId: user.id }))
    for (const member of members) {
      for (const read of [false, true]) {
        await agedEvent(owner(), member, '31 days', read)
        await agedEvent(owner(), member, '29 days', read)
      }
    }

    const first = await staffTransaction((trx) => trx.rawQuery(PRUNE))
    assert.equal(Number(first.rows[0].pruned), 4)

    for (const member of members) {
      const left = await owner()
        .from('school_role_events')
        .where('school_id', member.schoolId)
        .select(
          db.raw(`created_at > now() - interval '30 days' AS recent`),
          db.raw('principal_seen_at IS NOT NULL AS read')
        )
      assert.sameDeepMembers(left, [
        { recent: true, read: false },
        { recent: true, read: true },
      ])
    }

    // Running it again deletes nothing.
    const second = await staffTransaction((trx) => trx.rawQuery(PRUNE))
    assert.equal(Number(second.rows[0].pruned), 0)
  })

  test('a row of exactly 30 days stays; one microsecond older goes', async ({ assert }) => {
    const { a } = await createTwoSchools()
    const member = { schoolId: a.school.id, userId: a.user.id }

    // One transaction, so now() is the same moment for the rows and the function.
    await owner().transaction(async (trx) => {
      await agedEvent(trx, member, '30 days')
      await agedEvent(trx, member, '30 days 1 microsecond')
      await trx.rawQuery(`SET LOCAL ROLE ${STAFF_ROLE}`)
      const result = await trx.rawQuery(PRUNE)
      assert.equal(Number(result.rows[0].pruned), 1)
      const left = await trx.rawQuery(
        `SELECT created_at = now() - interval '30 days' AS exact FROM school_role_events`
      )
      assert.deepEqual(left.rows, [{ exact: true }])
    })
  })

  test('no role deletes rows directly, and only staff may run the function', async ({ assert }) => {
    const { a } = await createTwoSchools()
    await agedEvent(owner(), { schoolId: a.school.id, userId: a.user.id }, '31 days')
    const remove = 'DELETE FROM school_role_events'

    await assertDbError(assert, asApp(a.school, remove), PRIVILEGE)
    await assertDbError(
      assert,
      staffTransaction((trx) => trx.rawQuery(remove)),
      PRIVILEGE
    )
    await assertDbError(assert, asApp(a.school, PRUNE), PRIVILEGE)
    await assertDbError(
      assert,
      staffReadTransaction((trx) => trx.rawQuery(PRUNE)),
      PRIVILEGE
    )
    assert.lengthOf(await eventsOf(a.school.id), 1)

    const grants = await owner().rawQuery(
      `SELECT r.role,
              has_function_privilege(r.role, 'prune_school_role_events()', 'EXECUTE') AS execute,
              has_table_privilege(r.role, 'school_role_events', 'DELETE') AS delete
         FROM unnest(ARRAY['sigrak_app', 'sigrak_staff', 'sigrak_staff_readonly']) AS r(role)
        ORDER BY r.role`
    )
    assert.deepEqual(grants.rows, [
      { role: 'sigrak_app', execute: false, delete: false },
      { role: 'sigrak_staff', execute: true, delete: false },
      { role: 'sigrak_staff_readonly', execute: false, delete: false },
    ])
  })
})
