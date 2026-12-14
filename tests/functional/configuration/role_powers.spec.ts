import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import db from '@adonisjs/lucid/services/db'
import { asSchool, createTwoSchools } from '#tests/tenancy'
import { STAFF_READ_ROLE, TENANT_CONNECTION } from '#tenancy/database_roles'
import { SchoolContext } from '#tenancy/school_context'
import { staffTransaction } from '#tenancy/tenant_transaction'
import { STAFF_ABILITIES } from '#staff/abilities'
import { STAFF_ROLES } from '#staff/roles'
import {
  MATRIX_ROLES,
  ROLE_POWER_SEED,
  roleSeedSql,
} from '../../../database/migrations/1765700000001_create_role_powers_table.js'

/**
 * The `role_powers` table (RS-74 part c, D-578, configuration-model
 * §13, §16, §17): the starting matrix seeded from a frozen literal
 * snapshot, no owner column, the `powers` stamp, and the walls
 * (schools see nothing, staff write, read-only staff read).
 */

async function powersStamp() {
  const found = (await db
    .connection('owner')
    .from('config_stamps')
    .where('scope_key', 'powers')
    .first()) as { stamp: string } | undefined
  return found ? Number(found.stamp) : 0
}

/** The refusal message of `work`, or '' when it ran. */
async function refusal(work: () => Promise<unknown>) {
  try {
    await work()
    return ''
  } catch (error) {
    return (error as Error).message
  }
}

function cell(role: string, ability: string, granted = true) {
  return { role, ability, granted, created_at: new Date(), updated_at: new Date() }
}

async function writeRaw(role: string, ability: string, granted = true) {
  await db
    .connection('owner')
    .table('role_powers')
    .insert(cell(role, ability, granted))
}

test.group('Configuration | role powers table', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())

  test('the seed snapshot stays a frozen starting matrix without owner', ({ assert }) => {
    // The seed is applied and forward-only (D-085): this test never asks
    // for it to follow POWERS. Later changes to a seeded cell go through a
    // forward migration or an usulan (D-579, app/staff/powers.ts).
    assert.lengthOf(MATRIX_ROLES, 11)
    assert.notInclude(MATRIX_ROLES as readonly string[], 'owner')
    assert.notProperty(ROLE_POWER_SEED.granted, 'owner')
    for (const role of MATRIX_ROLES) {
      assert.include(STAFF_ROLES as readonly string[], role, `${role} is a staff role`)
    }
    assert.equal(new Set(ROLE_POWER_SEED.abilities).size, ROLE_POWER_SEED.abilities.length)
    for (const ability of ROLE_POWER_SEED.abilities) {
      assert.include(STAFF_ABILITIES as readonly string[], ability, `${ability} is known today`)
    }
    for (const role of MATRIX_ROLES) {
      for (const ability of ROLE_POWER_SEED.granted[role]) {
        assert.include(ROLE_POWER_SEED.abilities, ability, `${role}: ${ability} is seeded`)
      }
      // Frozen safety facts of the starting matrix (D-578, D-579).
      assert.include(ROLE_POWER_SEED.granted[role], 'access.view', `${role} sees Peran`)
      assert.notInclude(ROLE_POWER_SEED.granted[role], 'staff.manage_high', `${role}`)
    }
  })

  test('the seed writes one row per role and ability and keeps existing rows', async ({
    assert,
  }) => {
    const owner = db.connection('owner')
    // A row changed before the seed runs again stays as it is.
    await writeRaw('admin', 'access.manage', false)
    await owner.rawQuery(roleSeedSql())

    const rows = (await owner
      .from('role_powers')
      .select(
        'role',
        'ability',
        'granted',
        'version',
        'change_request_id',
        'updated_by_staff_id'
      )) as {
      role: string
      ability: string
      granted: boolean
      version: number
      change_request_id: number | null
      updated_by_staff_id: number | null
    }[]
    assert.lengthOf(rows, MATRIX_ROLES.length * ROLE_POWER_SEED.abilities.length)
    assert.notInclude(
      rows.map((found) => found.role),
      'owner'
    )

    const granted = (role: string, ability: string) =>
      rows.find((found) => found.role === role && found.ability === ability)?.granted
    assert.isFalse(granted('admin', 'access.manage'), 'existing row kept')
    assert.isTrue(granted('admin', 'texts.manage'))
    assert.isTrue(granted('admin', 'announcements.kind_maintenance'))
    assert.isTrue(granted('sales', 'announcements.kind_general'))
    assert.isFalse(granted('sales', 'announcements.kind_curriculum'))
    assert.isTrue(granted('curriculum', 'announcements.kind_curriculum'))
    assert.isFalse(granted('curriculum', 'announcements.kind_event'))
    assert.isTrue(granted('engineer', 'announcements.kind_maintenance'))
    assert.isFalse(granted('engineer', 'announcements.kind_general'))
    assert.isFalse(granted('finance', 'announcements.kind_general'))
    assert.isFalse(granted('admin', 'payments.record'))
    for (const role of MATRIX_ROLES) {
      assert.isTrue(granted(role, 'access.view'), `${role} sees Peran`)
    }
    const fresh = rows.filter(
      (found) => !(found.role === 'admin' && found.ability === 'access.manage')
    )
    assert.isTrue(
      fresh.every(
        (found) =>
          found.version === 1 &&
          found.change_request_id === null &&
          found.updated_by_staff_id === null
      )
    )
  })

  test('no owner column, only known roles, ability keys and positive versions', async ({
    assert,
  }) => {
    assert.equal(await refusal(() => writeRaw('researcher', 'curriculum.view')), '')

    for (const [role, ability] of [
      ['owner', 'access.view'],
      ['pemilik', 'access.view'],
      ['Admin', 'access.view'],
      ['admin', 'access'],
      ['admin', 'Access.View'],
      ['admin', 'access.view.extra'],
      ['admin', ''],
    ]) {
      assert.match(
        await refusal(() => writeRaw(role, ability)),
        /violates check constraint/,
        `${role} ${ability}`
      )
    }
    assert.match(
      await refusal(() =>
        db
          .connection('owner')
          .table('role_powers')
          .insert({ ...cell('admin', 'staff.view'), version: 0 })
      ),
      /role_powers_version/
    )
    assert.match(
      await refusal(() => writeRaw('researcher', 'curriculum.view', false)),
      /role_powers_pkey/
    )
    assert.match(
      await refusal(() =>
        db
          .connection('owner')
          .table('role_powers')
          .insert({ ...cell('admin', 'staff.view'), granted: null })
      ),
      /not-null/
    )
  })

  test('a school neither reads nor writes the matrix', async ({ assert }) => {
    const { a } = await createTwoSchools()
    await writeRaw('admin', 'staff.view')
    const asA = (sql: string) =>
      refusal(() =>
        asSchool(a.school, async () => {
          await SchoolContext.current()!.trx!.rawQuery(sql)
        })
      )

    for (const sql of [
      `SELECT * FROM role_powers`,
      `INSERT INTO role_powers (role, ability, granted, created_at, updated_at)
         VALUES ('admin', 'schools.view', true, now(), now())`,
      `UPDATE role_powers SET granted = false`,
      `DELETE FROM role_powers`,
      `TRUNCATE role_powers`,
    ]) {
      assert.match(await asA(sql), /permission denied/, sql)
    }
    // Nor without a school.
    assert.match(
      await refusal(() =>
        db
          .connection(TENANT_CONNECTION)
          .transaction((trx) => trx.rawQuery(`SELECT * FROM role_powers`))
      ),
      /permission denied/
    )
  })

  test('staff read and write the matrix; every change bumps the powers stamp', async ({
    assert,
  }) => {
    await writeRaw('admin', 'staff.view')
    const before = await powersStamp()
    assert.isAbove(before, 0, 'the owner insert bumped the stamp')

    await staffTransaction(async (trx) => {
      await trx.rawQuery(
        `INSERT INTO role_powers (role, ability, granted, created_at, updated_at)
           VALUES ('support', 'access.manage', true, now(), now())`
      )
    })
    const afterInsert = await powersStamp()
    assert.isAbove(afterInsert, before)

    await staffTransaction(async (trx) => {
      await trx.rawQuery(
        `UPDATE role_powers SET granted = false, version = version + 1, updated_at = now()
          WHERE role = 'admin' AND ability = 'staff.view'`
      )
    })
    const afterUpdate = await powersStamp()
    assert.isAbove(afterUpdate, afterInsert)

    await staffTransaction(async (trx) => {
      await trx.rawQuery(`DELETE FROM role_powers WHERE role = 'support'`)
    })
    const afterDelete = await powersStamp()
    assert.isAbove(afterDelete, afterUpdate)

    const seen = await staffTransaction(async (trx) => {
      const result = await trx.rawQuery(`SELECT role, ability, granted, version FROM role_powers`)
      return result.rows
    })
    assert.deepEqual(seen, [{ role: 'admin', ability: 'staff.view', granted: false, version: 2 }])

    // Staff cannot store the owner column either, and cannot truncate.
    assert.match(
      await refusal(() =>
        staffTransaction((trx) =>
          trx.rawQuery(
            `INSERT INTO role_powers (role, ability, granted, created_at, updated_at)
               VALUES ('owner', 'payments.record', true, now(), now())`
          )
        )
      ),
      /role_powers_not_owner/
    )
    assert.match(
      await refusal(() => staffTransaction((trx) => trx.rawQuery(`TRUNCATE role_powers`))),
      /permission denied/
    )

    // Emptying the table (as the test runner does) moves the stamp too.
    await db.connection('owner').rawQuery(`TRUNCATE role_powers`)
    assert.isAbove(await powersStamp(), afterDelete)
  })

  test('the read-only staff role reads every cell and writes none', async ({ assert }) => {
    await writeRaw('admin', 'staff.view')
    await writeRaw('finance', 'staff.view', false)
    const asReadOnly = (sql: string) =>
      db.connection(TENANT_CONNECTION).transaction(async (trx) => {
        await trx.rawQuery(`SET LOCAL ROLE ${STAFF_READ_ROLE}`)
        return trx.rawQuery(sql)
      })

    const seen = await asReadOnly(`SELECT count(*)::int AS count FROM role_powers`)
    assert.equal(seen.rows[0].count, 2)
    for (const sql of [
      `UPDATE role_powers SET granted = true`,
      `DELETE FROM role_powers`,
      `INSERT INTO role_powers (role, ability, granted, created_at, updated_at)
         VALUES ('admin', 'schools.view', true, now(), now())`,
    ]) {
      assert.match(await refusal(() => asReadOnly(sql)), /permission denied/, sql)
    }
  })
})

test.group('Configuration | role power history and schools', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())

  /** One history row written directly. */
  function versionRow(
    subjectKind: string,
    subjectKey: string,
    scope: { level: string; school_id?: number }
  ) {
    return {
      subject_kind: subjectKind,
      subject_key: subjectKey,
      level: scope.level,
      school_id: scope.school_id ?? null,
      version: 1,
      value: JSON.stringify(true),
      old_value: JSON.stringify(false),
      created_at: new Date(),
    }
  }

  test('a school reads only setting history, never role power or switch versions', async ({
    assert,
  }) => {
    const { a, b } = await createTwoSchools()
    const owner = db.connection('owner')
    await owner
      .table('config_versions')
      .multiInsert([
        versionRow('setting', 'trial.default_days', { level: 'global' }),
        versionRow('role_power', 'admin:staff.view', { level: 'global' }),
        versionRow('feature', 'features.map_trial', { level: 'global' }),
        versionRow('feature', 'features.map_trial:plan:guru', { level: 'global' }),
        versionRow('setting', 'trial.default_days', { level: 'school', school_id: a.school.id }),
        versionRow('feature', 'features.map_trial', { level: 'school', school_id: a.school.id }),
        versionRow('setting', 'trial.default_days', { level: 'school', school_id: b.school.id }),
      ])

    const seenBy = (school: typeof a.school) =>
      asSchool(school, async () => {
        const result = await SchoolContext.current()!.trx!.rawQuery(
          `SELECT subject_kind, level, school_id FROM config_versions ORDER BY id`
        )
        return result.rows.map(
          (row: { subject_kind: string; level: string; school_id: string | null }) =>
            `${row.subject_kind}:${row.level}:${row.school_id ?? '-'}`
        )
      })

    assert.deepEqual(await seenBy(a.school), ['setting:global:-', `setting:school:${a.school.id}`])
    assert.deepEqual(await seenBy(b.school), ['setting:global:-', `setting:school:${b.school.id}`])
    // Nor without a school.
    const bare = await db
      .connection(TENANT_CONNECTION)
      .transaction((trx) =>
        trx.rawQuery(
          `SELECT count(*)::int AS count FROM config_versions WHERE subject_kind <> 'setting'`
        )
      )
    assert.equal(bare.rows[0].count, 0)

    // Staff and read-only staff still read every subject.
    const staffSeen = await staffTransaction(async (trx) => {
      const result = await trx.rawQuery(`SELECT count(*)::int AS count FROM config_versions`)
      return result.rows[0].count
    })
    assert.equal(staffSeen, 7)
    const readOnlySeen = await db.connection(TENANT_CONNECTION).transaction(async (trx) => {
      await trx.rawQuery(`SET LOCAL ROLE ${STAFF_READ_ROLE}`)
      const result = await trx.rawQuery(
        `SELECT count(*)::int AS count FROM config_versions WHERE subject_kind = 'role_power'`
      )
      return result.rows[0].count
    })
    assert.equal(readOnlySeen, 1)

    // A school still writes its own setting versions, never another subject.
    const writeAsA = (subjectKind: string) =>
      refusal(() =>
        asSchool(a.school, async () => {
          await SchoolContext.current()!.trx!.rawQuery(
            `INSERT INTO config_versions (subject_kind, subject_key, level, school_id, version, value, created_at)
               VALUES (?, 'trial.default_days', 'school', ?, 2, '14'::jsonb, now())`,
            [subjectKind, a.school.id]
          )
        })
      )
    assert.equal(await writeAsA('setting'), '')
    assert.match(await writeAsA('feature'), /row-level security/)
    assert.match(await writeAsA('role_power'), /row-level security/)
  })

  test('a school sees only the setting items of its own requests and adds no other subject', async ({
    assert,
  }) => {
    const { a } = await createTwoSchools()
    const owner = db.connection('owner')
    const [request] = (await owner
      .table('setting_change_requests')
      .insert({
        status: 'pending_principal',
        origin: 'school',
        school_id: a.school.id,
        created_at: new Date(),
        updated_at: new Date(),
      })
      .returning('id')) as { id: number }[]
    const item = (subjectKind: string, subjectKey: string) => ({
      change_request_id: request.id,
      subject_kind: subjectKind,
      subject_key: subjectKey,
      level: 'school',
      school_id: a.school.id,
      base_version: 0,
      new_value: JSON.stringify(true),
    })
    await owner
      .table('setting_change_items')
      .multiInsert([item('setting', 'trial.default_days'), item('feature', 'features.map_trial')])

    const seen = await asSchool(a.school, async () => {
      const result = await SchoolContext.current()!.trx!.rawQuery(
        `SELECT subject_kind FROM setting_change_items`
      )
      return result.rows.map((row: { subject_kind: string }) => row.subject_kind)
    })
    assert.deepEqual(seen, ['setting'])

    const addAsA = (subjectKind: string, subjectKey: string) =>
      refusal(() =>
        asSchool(a.school, async () => {
          await SchoolContext.current()!.trx!.rawQuery(
            `INSERT INTO setting_change_items
               (change_request_id, subject_kind, subject_key, level, school_id, base_version, new_value)
             VALUES (?, ?, ?, 'school', ?, 0, 'true'::jsonb)`,
            [request.id, subjectKind, subjectKey, a.school.id]
          )
        })
      )
    assert.match(await addAsA('feature', 'features.help_requests'), /row-level security/)
    assert.match(
      await addAsA('role_power', 'admin:staff.view'),
      /row-level security|check constraint/
    )
  })
})
