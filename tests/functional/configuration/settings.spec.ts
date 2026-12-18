import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import db from '@adonisjs/lucid/services/db'
import { displaySettingsOf } from '#accounts/display_settings'
import { settings } from '#configuration/settings'
import { createStaff, testRegions } from '#tests/helpers'
import { setGlobalSetting } from '#tests/settings'
import { asSchool, createTwoSchools } from '#tests/tenancy'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import { SchoolContext } from '#tenancy/school_context'
import { tenantTransaction } from '#tenancy/tenant_transaction'

/**
 * The settings service on the database (RS-73 part a): the stamp cache
 * (§16), the region walk, the staff write path and the RLS wall of
 * `setting_values` (§17).
 */

/** Writes a row on the owner connection without touching the process cache. */
async function writeRaw(row: Record<string, unknown>) {
  await db
    .connection('owner')
    .table('setting_values')
    .insert({
      ...row,
      value: JSON.stringify(row.value),
      created_at: new Date(),
      updated_at: new Date(),
    })
}

async function stampOf(scope: string) {
  const row = (await db
    .connection('owner')
    .from('config_stamps')
    .where('scope_key', scope)
    .first()) as { stamp: string } | undefined
  return row ? Number(row.stamp) : 0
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

test.group('Configuration | settings service', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())

  test('a write bumps the scope stamp and the next read sees it without a cache clear', async ({
    assert,
  }) => {
    const { a } = await createTwoSchools()
    const motion = () => displaySettingsOf(a.user).then((display) => display.motion)
    assert.equal(await motion(), 'device')

    const before = await stampOf(`user:${a.user.id}`)
    await writeRaw({ key: 'display.motion', level: 'user', user_id: a.user.id, value: 'reduce' })
    assert.isAbove(await stampOf(`user:${a.user.id}`), before)
    // display.motion has cacheTtl 0: the stamp check finds the change.
    assert.equal(await motion(), 'reduce')
  })

  test('getMany reads the stamps of several keys with one query (display settings)', async ({
    assert,
  }) => {
    const { a } = await createTwoSchools()
    await writeRaw({ key: 'display.motion', level: 'user', user_id: a.user.id, value: 'full' })
    await writeRaw({ key: 'display.keyboard_shortcuts', level: 'global', value: false })
    const keys = ['display.motion', 'display.keyboard_shortcuts', 'display.sidebar_collapsed']

    await SchoolContext.run({ schoolId: null, userId: a.user.id }, () =>
      tenantTransaction(async (trx) => {
        const tables: string[] = []
        const counting = new Proxy(trx, {
          get(target, property) {
            if (property === 'from') {
              return (table: string) => {
                tables.push(table)
                return target.from(table)
              }
            }
            const value = Reflect.get(target, property, target)
            return typeof value === 'function' ? value.bind(target) : value
          },
        }) as TransactionClientContract
        const count = (table: string) => tables.filter((name) => name === table).length

        const values = await settings.getMany(keys, { userId: a.user.id, client: counting })
        assert.deepEqual(values, {
          'display.motion': 'full',
          'display.keyboard_shortcuts': false,
          'display.sidebar_collapsed': false,
        })
        assert.equal(count('config_stamps'), 1, 'one stamps query for three keys')
        assert.equal(count('setting_values'), 1, 'one rows query for three keys')

        // Warm: the stamps are compared once more (cacheTtl 0), no rows are read.
        tables.length = 0
        await settings.getMany(keys, { userId: a.user.id, client: counting })
        assert.equal(count('config_stamps'), 1)
        assert.equal(count('setting_values'), 0)
      })
    )

    // The display settings reader asks for the three keys in one call.
    const getMany = settings.getMany
    let calls = 0
    settings.getMany = function (this: typeof settings, ...args: Parameters<typeof getMany>) {
      calls += 1
      return getMany.apply(this, args)
    } as typeof getMany
    try {
      const display = await displaySettingsOf(a.user)
      assert.deepEqual(display, {
        motion: 'full',
        keyboardShortcuts: false,
        sidebarCollapsed: false,
      })
      assert.equal(calls, 1)
    } finally {
      settings.getMany = getMany
    }
  })

  test('within the cache time a value is reused; after it the stamps bring the change', async ({
    assert,
  }) => {
    await setGlobalSetting('trial.default_days', 9)
    assert.equal(await settings.get('trial.default_days'), 9)
    await writeRaw({ key: 'trial.extend_max_days', level: 'global', value: 20 })
    await db
      .connection('owner')
      .from('setting_values')
      .where({ key: 'trial.default_days', level: 'global' })
      .update({ value: JSON.stringify(11) })
    assert.equal(await settings.get('trial.default_days'), 9, 'reused inside the 30 s cache time')

    const now = Date.now
    Date.now = () => now() + 31_000
    try {
      assert.equal(await settings.get('trial.default_days'), 11)
    } finally {
      Date.now = now
    }
  })

  test('a failed read falls back to the last value, or the default', async ({ assert }) => {
    await setGlobalSetting('trial.default_days', 9)
    assert.equal(await settings.get('trial.default_days'), 9)
    const broken = {
      isTransaction: false,
      from() {
        throw new Error('database down')
      },
    } as never
    const now = Date.now
    Date.now = () => now() + 31_000
    try {
      assert.equal(await settings.get('trial.default_days', { client: broken }), 9)
      settings.clearCache()
      assert.equal(await settings.get('trial.default_days', { client: broken }), 30)
    } finally {
      Date.now = now
    }
  })

  test('a region value applies to the schools below it, and a locked global value wins', async ({
    assert,
  }) => {
    const { a } = await createTwoSchools()
    const { province } = await testRegions()
    await writeRaw({
      key: 'early_access.quota.school',
      level: 'province',
      region_id: province.id,
      value: 42,
    })
    assert.equal(await settings.get('early_access.quota.school', { schoolId: a.school.id }), 42)
    assert.equal(await settings.get('early_access.quota.school'), 20, 'no school: the default')

    await writeRaw({ key: 'early_access.quota.school', level: 'global', value: 30, locked: true })
    settings.clearCache()
    const resolved = await settings.resolve('early_access.quota.school', { schoolId: a.school.id })
    assert.equal(resolved.value, 30)
    assert.equal(resolved.lockedAt, 'global')
    assert.lengthOf(resolved.inert, 1)
  })

  test('RLS: a school reads global and its own rows only, and writes its own rows only', async ({
    assert,
  }) => {
    const { a, b } = await createTwoSchools()
    await writeRaw({ key: 'test.global', level: 'global', value: 1 })
    await writeRaw({ key: 'test.school', level: 'school', school_id: a.school.id, value: 2 })
    await writeRaw({ key: 'test.school', level: 'school', school_id: b.school.id, value: 3 })

    const seen = await asSchool(a.school, async () => {
      const trx = SchoolContext.current()!.trx!
      const result = await trx.rawQuery(`SELECT key, value FROM setting_values ORDER BY key`)
      return result.rows as { key: string; value: number }[]
    })
    assert.deepEqual(seen, [
      { key: 'test.global', value: 1 },
      { key: 'test.school', value: 2 },
    ])

    /** Inserts a row as school A; `scope` is the scope column and its id, none for global. */
    const insert = (level: string, scope?: [string, number]) =>
      refusal(() =>
        asSchool(a.school, async () => {
          const trx = SchoolContext.current()!.trx!
          const columns = scope ? `key, level, ${scope[0]}` : 'key, level'
          const values = scope ? `'test.write', ?, ?` : `'test.write', ?`
          await trx.rawQuery(
            `INSERT INTO setting_values (${columns}, value, created_at, updated_at)
             VALUES (${values}, '1'::jsonb, now(), now())`,
            scope ? [level, scope[1]] : [level]
          )
        })
      )
    assert.equal(await insert('school', ['school_id', a.school.id]), '')
    assert.match(await insert('school', ['school_id', b.school.id]), /row-level security/)
    assert.match(await insert('global'), /row-level security/)
    const { province } = await testRegions()
    assert.match(await insert('province', ['region_id', province.id]), /row-level security/)

    const stampWrite = await refusal(() =>
      asSchool(a.school, async () => {
        await SchoolContext.current()!.trx!.rawQuery(`UPDATE config_stamps SET stamp = 0`)
      })
    )
    assert.match(stampWrite, /permission denied/)
  })

  test('RLS: a person reads and writes only their own rows; staff rows stay with staff', async ({
    assert,
  }) => {
    const { a, b } = await createTwoSchools()
    const staff = await createStaff(['support'])
    await writeRaw({ key: 'display.motion', level: 'user', user_id: b.user.id, value: 'full' })
    await writeRaw({ key: 'display.motion', level: 'user', staff_user_id: staff.id, value: 'full' })

    const asPerson = <T>(work: (trx: TransactionClientContract) => Promise<T>) =>
      SchoolContext.run({ schoolId: null, userId: a.user.id }, () =>
        tenantTransaction((trx) => work(trx))
      )
    const seen = await asPerson(async (trx) => {
      const result = await trx.rawQuery(`SELECT key FROM setting_values WHERE level = 'user'`)
      return result.rows as unknown[]
    })
    assert.deepEqual(seen, [], 'another person’s or a staff member’s rows are visible')

    const writeFor = (column: string, id: number) =>
      refusal(() =>
        asPerson(async (trx) => {
          await trx.rawQuery(
            `INSERT INTO setting_values (key, level, ${column}, value, created_at, updated_at)
             VALUES ('display.keyboard_shortcuts', 'user', ?, 'false'::jsonb, now(), now())`,
            [id]
          )
        })
      )
    assert.equal(await writeFor('user_id', a.user.id), '')
    assert.match(await writeFor('user_id', b.user.id), /row-level security/)
    assert.match(await writeFor('staff_user_id', staff.id), /row-level security/)
  })

  test('a school request cannot ask for another school’s or person’s settings', async ({
    assert,
  }) => {
    const { a, b } = await createTwoSchools()
    const message = await refusal(() =>
      asSchool(
        a.school,
        () => settings.get('early_access.quota.school', { schoolId: b.school.id }),
        a.user.id
      )
    )
    assert.match(message, /another school/)
    const person = await refusal(() =>
      asSchool(a.school, () => settings.get('display.motion', { userId: b.user.id }), a.user.id)
    )
    assert.match(person, /another person/)
  })
})
