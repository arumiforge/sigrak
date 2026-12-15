import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import db from '@adonisjs/lucid/services/db'
import { roleSeedSql } from '../../../database/migrations/1765700000001_create_role_powers_table.js'
import { adminAccessManageSql } from '../../../database/migrations/1766400000001_remove_admin_access_manage.js'

/**
 * Migration 1766400000001 (RS-104, D-578, D-579): the stored Admin
 * `access.manage` cell turns to not granted; down restores it. Other
 * cells stay; the `powers` stamp moves.
 */

type Row = { role: string; ability: string; granted: boolean; version: number }

async function rows() {
  return (await db
    .connection('owner')
    .from('role_powers')
    .select('role', 'ability', 'granted', 'version')) as Row[]
}

function find(all: Row[], role: string, ability: string) {
  return all.find((found) => found.role === role && found.ability === ability)
}

async function powersStamp() {
  const found = (await db
    .connection('owner')
    .from('config_stamps')
    .where('scope_key', 'powers')
    .first()) as { stamp: string } | undefined
  return found ? Number(found.stamp) : 0
}

test.group('Configuration | remove Admin access.manage migration', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())

  test('up un-grants only the Admin access.manage cell and down restores it', async ({
    assert,
  }) => {
    const owner = db.connection('owner')
    await owner.rawQuery('TRUNCATE role_powers')
    await owner.rawQuery(roleSeedSql())
    const seeded = await rows()
    assert.isTrue(find(seeded, 'admin', 'access.manage')?.granted)
    const stamp = await powersStamp()

    await owner.rawQuery(adminAccessManageSql(false))
    const after = await rows()
    assert.deepInclude(find(after, 'admin', 'access.manage'), { granted: false, version: 2 })
    assert.isAbove(await powersStamp(), stamp, 'the powers stamp moved')
    const others = (all: Row[]) =>
      all
        .filter((found) => !(found.role === 'admin' && found.ability === 'access.manage'))
        .map((found) => `${found.role}|${found.ability}|${found.granted}|${found.version}`)
        .sort()
    assert.deepEqual(others(after), others(seeded))

    // Running up again changes nothing (the cell is already not granted).
    await owner.rawQuery(adminAccessManageSql(false))
    assert.deepInclude(find(await rows(), 'admin', 'access.manage'), {
      granted: false,
      version: 2,
    })

    await owner.rawQuery(adminAccessManageSql(true))
    assert.deepInclude(find(await rows(), 'admin', 'access.manage'), {
      granted: true,
      version: 3,
    })
  })

  test('up keeps an Admin grant applied through the change flow', async ({ assert }) => {
    const owner = db.connection('owner')
    await owner.rawQuery('TRUNCATE role_powers')
    const request = await owner.rawQuery(
      `INSERT INTO setting_change_requests (status, origin, created_at, updated_at)
         VALUES ('approved', 'console', now(), now()) RETURNING id`
    )
    const requestId = Number(request.rows[0].id)
    await owner.table('role_powers').insert({
      role: 'admin',
      ability: 'access.manage',
      granted: true,
      version: 4,
      change_request_id: requestId,
      created_at: new Date(),
      updated_at: new Date(),
    })

    await owner.rawQuery(adminAccessManageSql(false))
    assert.deepInclude(find(await rows(), 'admin', 'access.manage'), {
      granted: true,
      version: 4,
    })
  })

  test('an emptied matrix stays empty', async ({ assert }) => {
    await db.connection('owner').rawQuery('TRUNCATE role_powers')
    await db.connection('owner').rawQuery(adminAccessManageSql(false))
    assert.lengthOf(await rows(), 0)
  })
})
