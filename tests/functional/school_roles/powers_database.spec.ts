import { test } from '@japa/runner'
import type { Assert } from '@japa/assert'
import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import db from '@adonisjs/lucid/services/db'
import testUtils from '@adonisjs/core/services/test_utils'
import type School from '#models/school'
import StaffUser from '#models/staff_user'
import { PASSWORD } from '#tests/helpers'
import { asSchool, createTwoSchools } from '#tests/tenancy'
import { SchoolContext } from '#tenancy/school_context'
import { staffReadTransaction, staffTransaction } from '#tenancy/tenant_transaction'
import { POWERS, SCOPES } from '../../../app/school_roles/powers.js'
import { EDITABLE_ROLES } from '../../../app/school_roles/roles.js'

/**
 * Database walls of the editable school power matrix (RS-92 part b2;
 * D-690): `school_role_powers` holds only editable cells and stays
 * inside its school, every change bumps the stamp of its school, and
 * the change tables take a `school_role_power` only as a school-level
 * cell. Rows are written on the owner connection unless the test is
 * about a role.
 */

const CHECK = '23514'
const PRIVILEGE = '42501'
const CELL = 'teacher:attendance.recap'

const owner = () => db.connection('owner')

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

/** Runs one raw statement as the app role inside `school`'s tenant transaction. */
function asApp(school: School, sql: string, bindings: unknown[] = []) {
  return asSchool(school, async () => {
    const result = await SchoolContext.current()!.trx!.rawQuery(sql, bindings as never[])
    return result as { rows: Record<string, unknown>[]; rowCount: number }
  })
}

function cellRow(schoolId: number, values: Record<string, unknown> = {}) {
  return {
    school_id: schoolId,
    role: 'teacher',
    power: 'attendance.recap',
    scope: 'own_class',
    created_at: new Date(),
    updated_at: new Date(),
    ...values,
  }
}

function insertCell(
  schoolId: number,
  values: Record<string, unknown> = {},
  client: QueryClientContract = owner()
) {
  return client.table('school_role_powers').insert(cellRow(schoolId, values))
}

/** The app's insert, through the tenant transaction. */
function appInsert(school: School, schoolId: number, values: Record<string, unknown> = {}) {
  return asSchool(school, () => insertCell(schoolId, values, SchoolContext.current()!.trx!))
}

async function stampOf(school: School) {
  const row = await owner()
    .from('config_stamps')
    .where('scope_key', `powers:school:${school.id}`)
    .first()
  return row ? Number(row.stamp) : 0
}

async function createRequest(schoolId: number | null) {
  const [row] = await owner()
    .table('setting_change_requests')
    .insert({
      status: schoolId === null ? 'pending_owner' : 'pending_principal',
      origin: schoolId === null ? 'console' : 'school',
      school_id: schoolId,
      created_at: new Date(),
      updated_at: new Date(),
    })
    .returning('id')
  return row.id as number
}

function itemRow(requestId: number, schoolId: number | null, values: Record<string, unknown> = {}) {
  return {
    change_request_id: requestId,
    subject_kind: 'school_role_power',
    subject_key: CELL,
    level: 'school',
    school_id: schoolId,
    base_version: 0,
    new_value: JSON.stringify('own_class'),
    ...values,
  }
}

function versionRow(schoolId: number | null, values: Record<string, unknown> = {}) {
  return {
    subject_kind: 'school_role_power',
    subject_key: CELL,
    level: 'school',
    school_id: schoolId,
    version: 1,
    value: JSON.stringify('own_class'),
    created_at: new Date(),
    ...values,
  }
}

function createStaff() {
  return StaffUser.create({
    name: 'Staf Uji',
    email: `staf-${Date.now().toString(36)}@uji.test`,
    password: PASSWORD,
  })
}

test.group('School role powers | cells', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())

  test('every editable cell and scope of the catalogue fits, no locked power does', async ({
    assert,
  }) => {
    const { a } = await createTwoSchools()
    const open = POWERS.filter((power) => !power.locked)
    for (const role of EDITABLE_ROLES) {
      await owner()
        .table('school_role_powers')
        .multiInsert(open.map((power) => cellRow(a.school.id, { role, power: power.key })))
    }
    for (const scope of SCOPES) {
      await owner().from('school_role_powers').where('school_id', a.school.id).update({ scope })
    }

    const locked = POWERS.filter((power) => power.locked)
    assert.isNotEmpty(locked)
    for (const power of [...locked.map(({ key }) => key), 'accounts.later', 'counselling.later']) {
      await assertDbError(
        assert,
        insertCell(a.school.id, { power }),
        CHECK,
        'school_role_powers_locked_check'
      )
    }
  })

  test('locked columns, unknown scopes, bad keys, versions and two authors are refused', async ({
    assert,
  }) => {
    const { a } = await createTwoSchools()
    const staff = await createStaff()
    const refused: [Record<string, unknown>, string][] = [
      [{ role: 'principal' }, 'role'],
      [{ role: 'operator' }, 'role'],
      [{ scope: 'everything' }, 'scope'],
      [{ power: 'attendance' }, 'power'],
      [{ power: 'Attendance.recap' }, 'power'],
      [{ version: 0 }, 'version'],
      [{ updated_by_user_id: a.user.id, updated_by_staff_id: staff.id }, 'one_author'],
    ]
    for (const [values, name] of refused) {
      await assertDbError(
        assert,
        insertCell(a.school.id, values),
        CHECK,
        `school_role_powers_${name}_check`
      )
    }
    await insertCell(a.school.id)
    await assertDbError(assert, insertCell(a.school.id), '23505', 'school_role_powers_pkey')
  })
})

test.group('School role powers | roles and RLS', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())

  test('a school reads, writes and clears only its own cells', async ({ assert }) => {
    const { a, b } = await createTwoSchools()
    await insertCell(b.school.id)
    await appInsert(a.school, a.school.id, { updated_by_user_id: a.user.id })

    const seen = await asApp(a.school, 'SELECT school_id FROM school_role_powers')
    assert.deepEqual(seen.rows, [{ school_id: a.school.id }])
    await assertDbError(assert, appInsert(a.school, b.school.id, { role: 'guru_bk' }), PRIVILEGE)

    const changed = await asApp(
      a.school,
      `UPDATE school_role_powers SET scope = 'none', version = version + 1, updated_at = now()`
    )
    assert.equal(changed.rowCount, 1)
    const cleared = await asApp(a.school, 'DELETE FROM school_role_powers')
    assert.equal(cleared.rowCount, 1)
    const left = await owner().from('school_role_powers').select('school_id', 'scope')
    assert.deepEqual(left, [{ school_id: b.school.id, scope: 'own_class' }])
  })

  test('the app role cannot move a row or write as Tim SIGRAK, but may replace a staff change', async ({
    assert,
  }) => {
    const { a } = await createTwoSchools()
    const staff = await createStaff()
    await assertDbError(
      assert,
      appInsert(a.school, a.school.id, { updated_by_staff_id: staff.id }),
      PRIVILEGE
    )
    await staffTransaction((trx) => insertCell(a.school.id, { updated_by_staff_id: staff.id }, trx))
    for (const change of [`role = 'guru_bk'`, `power = 'attendance.log'`]) {
      await assertDbError(
        assert,
        asApp(a.school, `UPDATE school_role_powers SET ${change}`),
        PRIVILEGE
      )
    }

    // The upsert of the change flow.
    await asApp(
      a.school,
      `INSERT INTO school_role_powers
         (school_id, role, power, scope, version, updated_by_user_id, created_at, updated_at)
       VALUES (?, 'teacher', 'attendance.recap', 'none', 1, ?, now(), now())
       ON CONFLICT (school_id, role, power) DO UPDATE
         SET scope = EXCLUDED.scope, version = school_role_powers.version + 1,
             updated_by_staff_id = EXCLUDED.updated_by_staff_id,
             updated_by_user_id = EXCLUDED.updated_by_user_id, updated_at = now()`,
      [a.school.id, a.user.id]
    )
    const rows = await owner()
      .from('school_role_powers')
      .select('scope', 'version', 'updated_by_user_id', 'updated_by_staff_id')
    assert.deepEqual(rows, [
      { scope: 'none', version: 2, updated_by_user_id: a.user.id, updated_by_staff_id: null },
    ])
  })

  test('staff writes every school; read-only staff only reads', async ({ assert }) => {
    const { a, b } = await createTwoSchools()
    await staffTransaction(async (trx) => {
      await insertCell(a.school.id, {}, trx)
      await insertCell(b.school.id, {}, trx)
      await trx.from('school_role_powers').where('school_id', a.school.id).update({ scope: 'none' })
    })
    const seen = await staffReadTransaction((trx) =>
      trx.from('school_role_powers').orderBy('school_id').select('school_id', 'scope')
    )
    assert.deepEqual(seen, [
      { school_id: a.school.id, scope: 'none' },
      { school_id: b.school.id, scope: 'own_class' },
    ])
    const grants = await owner().rawQuery(
      `SELECT has_table_privilege('sigrak_staff_readonly', 'school_role_powers',
                'INSERT, UPDATE, DELETE, TRUNCATE') AS readonly_writes,
              has_table_privilege('sigrak_app', 'school_role_powers', 'TRUNCATE') AS app_truncates`
    )
    assert.deepEqual(grants.rows, [{ readonly_writes: false, app_truncates: false }])
  })
})

test.group('School role powers | stamps', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())

  test('insert, update, delete and truncate bump the stamp of every school touched', async ({
    assert,
  }) => {
    const { a, b } = await createTwoSchools()
    const both = async () => [await stampOf(a.school), await stampOf(b.school)]
    assert.deepEqual(await both(), [0, 0])

    await appInsert(a.school, a.school.id)
    let [stampA, stampB] = await both()
    assert.isAbove(stampA, 0)
    assert.equal(stampB, 0)

    const steps: [string, boolean, boolean][] = [
      [
        `INSERT INTO school_role_powers (school_id, role, power, scope, created_at, updated_at)
         SELECT id, 'guru_bk', 'attendance.log', 'none', now(), now() FROM schools`,
        true,
        true,
      ],
      [`UPDATE school_role_powers SET scope = 'today'`, true, true],
      [
        `UPDATE school_role_powers SET scope = 'none' WHERE school_id = ${b.school.id}`,
        false,
        true,
      ],
      [`DELETE FROM school_role_powers WHERE school_id = ${a.school.id}`, true, false],
      ['TRUNCATE school_role_powers', true, true],
    ]
    for (const [sql, bumpsA, bumpsB] of steps) {
      await owner().rawQuery(sql)
      const [nextA, nextB] = await both()
      assert.equal(nextA > stampA, bumpsA, `school A: ${sql}`)
      assert.equal(nextB > stampB, bumpsB, `school B: ${sql}`)
      ;[stampA, stampB] = [nextA, nextB]
    }
  })

  test('a rolled-back change leaves the stamp alone', async ({ assert }) => {
    const { a } = await createTwoSchools()
    await insertCell(a.school.id)
    const before = await stampOf(a.school)
    const trx = await owner().transaction()
    await trx.from('school_role_powers').delete()
    await trx.rollback()
    assert.equal(await stampOf(a.school), before)
  })

  test('deleting a school removes its cells, requests and history without an error', async ({
    assert,
  }) => {
    const { a, b } = await createTwoSchools()
    const requestId = await createRequest(a.school.id)
    await owner().table('setting_change_items').insert(itemRow(requestId, a.school.id))
    await owner()
      .table('config_versions')
      .insert(versionRow(a.school.id, { change_request_id: requestId }))
    await insertCell(a.school.id, { change_request_id: requestId, updated_by_user_id: a.user.id })
    await insertCell(b.school.id)

    await owner().from('schools').where('id', a.school.id).delete()

    const left = await owner().from('school_role_powers').select('school_id')
    assert.deepEqual(left, [{ school_id: b.school.id }])
    assert.lengthOf(await owner().from('setting_change_items').select('id'), 0)
    assert.lengthOf(await owner().from('config_versions').select('id'), 0)
  })
})

test.group('School role powers | change tables', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())

  test('a school_role_power is a school-level editable cell on both tables', async ({ assert }) => {
    const { a } = await createTwoSchools()
    const requestId = await createRequest(null)
    const insertInto = {
      setting_change_items: (values: Record<string, unknown> = {}) =>
        owner()
          .table('setting_change_items')
          .insert(itemRow(requestId, a.school.id, values)),
      config_versions: (values: Record<string, unknown> = {}) =>
        owner().table('config_versions').insert(versionRow(a.school.id, values)),
    }
    const refused = [
      { level: 'global', school_id: null },
      { level: 'user', school_id: null, user_id: a.user.id },
      { subject_key: 'attendance.recap' },
      { subject_key: 'principal:attendance.recap' },
      { subject_key: 'operator:attendance.recap' },
      { subject_key: 'teacher:accounts.manage' },
      { subject_key: 'guru_bk:counselling.records' },
    ]
    for (const [table, insert] of Object.entries(insertInto)) {
      for (const values of refused) {
        await assertDbError(assert, insert(values), CHECK, `${table}_school_role_power_check`)
      }
      await insert()
    }
    // Other subjects are untouched by the new check.
    await insertInto.setting_change_items({
      subject_kind: 'role_power',
      subject_key: 'support:schools.view',
      level: 'global',
      school_id: null,
    })
    await assertDbError(
      assert,
      insertInto.setting_change_items({ subject_kind: 'school_power' }),
      CHECK,
      'setting_change_items_kind'
    )
  })

  test('a school writes and reads these items and versions for itself only', async ({ assert }) => {
    const { a, b } = await createTwoSchools()
    const own = await createRequest(a.school.id)
    const foreign = await createRequest(b.school.id)
    const staffRequest = await createRequest(null)
    const write = (table: string, row: Record<string, unknown>) =>
      asSchool(a.school, () => SchoolContext.current()!.trx!.table(table).insert(row))

    await write('setting_change_items', itemRow(own, a.school.id))
    await write('config_versions', versionRow(a.school.id))
    await owner().table('config_versions').insert(versionRow(b.school.id))
    await owner().table('setting_change_items').insert(itemRow(foreign, b.school.id))
    // Tim SIGRAK's own proposal for school A stays out of the school's sight.
    await owner()
      .table('setting_change_items')
      .insert(itemRow(staffRequest, a.school.id, { subject_key: 'guru_bk:attendance.recap' }))

    await assertDbError(
      assert,
      write(
        'setting_change_items',
        itemRow(own, b.school.id, { subject_key: 'guru_bk:attendance.log' })
      ),
      PRIVILEGE
    )
    await assertDbError(
      assert,
      write(
        'setting_change_items',
        itemRow(foreign, a.school.id, { subject_key: 'guru_bk:attendance.log' })
      ),
      PRIVILEGE
    )
    await assertDbError(assert, write('config_versions', versionRow(b.school.id)), PRIVILEGE)

    const items = await asApp(a.school, 'SELECT change_request_id FROM setting_change_items')
    assert.deepEqual(items.rows, [{ change_request_id: own }])
    const versions = await asApp(a.school, 'SELECT school_id FROM config_versions')
    assert.deepEqual(versions.rows, [{ school_id: a.school.id }])
  })
})
