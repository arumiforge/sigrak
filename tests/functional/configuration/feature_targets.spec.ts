import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import db from '@adonisjs/lucid/services/db'
import { testRegions } from '#tests/helpers'
import { asSchool, createTwoSchools } from '#tests/tenancy'
import { STAFF_READ_ROLE, TENANT_CONNECTION } from '#tenancy/database_roles'
import { SchoolContext } from '#tenancy/school_context'
import { staffTransaction } from '#tenancy/tenant_transaction'

/**
 * The `feature_targets` table (RS-74 part a, configuration-model §6, §16,
 * §17): one row per feature and target with a CHECK per kind, the
 * `features` stamp, and the RLS wall (a school reads every target but
 * other schools' school targets and writes none; staff write).
 */

const KEY = 'features.uji_coba'

type Target = {
  target_kind: string
  target_ref?: string | null
  state?: string | null
  percent?: number | null
  feature_key?: string
}

function row(target: Target) {
  return {
    feature_key: KEY,
    target_ref: null,
    state: null,
    percent: null,
    ...target,
    created_at: new Date(),
    updated_at: new Date(),
  }
}

/** Writes a target on the owner connection (it bypasses RLS). */
async function writeRaw(target: Target) {
  await db.connection('owner').table('feature_targets').insert(row(target))
}

async function featuresStamp() {
  const found = (await db
    .connection('owner')
    .from('config_stamps')
    .where('scope_key', 'features')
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

/** Every visible target as `kind:ref`, sorted. */
function labels(rows: { target_kind: string; target_ref: string | null }[]) {
  return rows.map((found) => `${found.target_kind}:${found.target_ref ?? ''}`).sort()
}

const SELECT_TARGETS = `SELECT target_kind, target_ref FROM feature_targets WHERE feature_key = ?`

test.group('Configuration | feature targets table', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())

  test('each kind keeps exactly its own columns', async ({ assert }) => {
    const { a } = await createTwoSchools()
    const { regency } = await testRegions()

    for (const valid of [
      { target_kind: 'global', state: 'on' },
      { target_kind: 'rollout', percent: 25 },
      { target_kind: 'plan', target_ref: 'sekolah', state: 'off' },
      { target_kind: 'level', target_ref: 'mi', state: 'on' },
      { target_kind: 'region', target_ref: String(regency.id), state: 'on' },
      { target_kind: 'school', target_ref: String(a.school.id), state: 'off' },
    ]) {
      assert.equal(await refusal(() => writeRaw(valid)), '', JSON.stringify(valid))
    }

    const stored = await db
      .connection('owner')
      .from('feature_targets')
      .whereIn('target_kind', ['region', 'school'])
      .select('target_kind', 'region_id', 'school_id')
      .orderBy('target_kind')
    assert.deepEqual(
      stored.map((found) => [found.target_kind, found.region_id, found.school_id]),
      [
        ['region', regency.id, null],
        ['school', null, a.school.id],
      ]
    )

    for (const invalid of [
      { target_kind: 'global', state: 'on', target_ref: 'sekolah', feature_key: 'features.b' },
      { target_kind: 'global', feature_key: 'features.b' },
      { target_kind: 'global', state: 'on', percent: 10, feature_key: 'features.b' },
      { target_kind: 'rollout', percent: 10, state: 'on', feature_key: 'features.b' },
      { target_kind: 'rollout', percent: 101, feature_key: 'features.b' },
      { target_kind: 'rollout', percent: -1, feature_key: 'features.b' },
      { target_kind: 'rollout', feature_key: 'features.b' },
      { target_kind: 'plan', target_ref: 'Sekolah Besar', state: 'on' },
      { target_kind: 'plan', state: 'on' },
      { target_kind: 'level', target_ref: 'smp', state: 'no' },
      { target_kind: 'region', target_ref: 'jawa', state: 'on' },
      { target_kind: 'school', target_ref: '0', state: 'on' },
      { target_kind: 'school', target_ref: String(a.school.id), state: 'on', percent: 5 },
      { target_kind: 'cluster', target_ref: 'x', state: 'on' },
      { target_kind: 'global', state: 'on', feature_key: 'Features Uji' },
    ]) {
      assert.match(
        await refusal(() => writeRaw(invalid)),
        /violates check constraint/,
        JSON.stringify(invalid)
      )
    }

    // A ref that names no school or region is refused by the foreign key.
    assert.match(
      await refusal(() =>
        writeRaw({ target_kind: 'school', target_ref: '999999999', state: 'on' })
      ),
      /foreign key/
    )
    // One row per feature, kind and ref; one global and one rollout row per feature.
    for (const duplicate of [
      { target_kind: 'global', state: 'off' },
      { target_kind: 'rollout', percent: 50 },
      { target_kind: 'level', target_ref: 'mi', state: 'off' },
    ]) {
      assert.match(await refusal(() => writeRaw(duplicate)), /feature_targets_unique_target/)
    }
    // Nobody writes the generated columns.
    assert.match(
      await refusal(() =>
        db
          .connection('owner')
          .table('feature_targets')
          .insert({
            ...row({ target_kind: 'plan', target_ref: 'guru', state: 'on' }),
            school_id: 1,
          })
      ),
      /non-DEFAULT value into column "school_id"/
    )
  })

  test('a school target goes with its school', async ({ assert }) => {
    const { a, b } = await createTwoSchools()
    await writeRaw({ target_kind: 'school', target_ref: String(a.school.id), state: 'on' })
    await writeRaw({ target_kind: 'school', target_ref: String(b.school.id), state: 'on' })
    await db.connection('owner').from('schools').where('id', a.school.id).delete()
    const left = await db.connection('owner').from('feature_targets').select('school_id')
    assert.deepEqual(
      left.map((found) => found.school_id),
      [b.school.id]
    )
  })

  test('RLS: a school reads every target except other schools’ school targets', async ({
    assert,
  }) => {
    const { a, b } = await createTwoSchools()
    const { district } = await testRegions()
    await writeRaw({ target_kind: 'global', state: 'on' })
    await writeRaw({ target_kind: 'rollout', percent: 30 })
    await writeRaw({ target_kind: 'plan', target_ref: 'guru', state: 'on' })
    await writeRaw({ target_kind: 'level', target_ref: 'sd', state: 'off' })
    await writeRaw({ target_kind: 'region', target_ref: String(district.id), state: 'on' })
    await writeRaw({ target_kind: 'school', target_ref: String(a.school.id), state: 'on' })
    await writeRaw({ target_kind: 'school', target_ref: String(b.school.id), state: 'off' })

    const shared = ['global:', 'level:sd', 'plan:guru', `region:${district.id}`, 'rollout:']
    const seenByA = await asSchool(a.school, async () => {
      const result = await SchoolContext.current()!.trx!.rawQuery(SELECT_TARGETS, [KEY])
      return labels(result.rows)
    })
    assert.deepEqual(seenByA, [...shared, `school:${a.school.id}`].sort())

    // Without a school (a teacher before choosing one): the shared targets only.
    const seenWithout = await db.connection(TENANT_CONNECTION).transaction(async (trx) => {
      const result = await trx.rawQuery(SELECT_TARGETS, [KEY])
      return labels(result.rows)
    })
    assert.deepEqual(seenWithout, shared)
  })

  test('RLS: a school writes no target, not even its own; staff write and bump the stamp', async ({
    assert,
  }) => {
    const { a } = await createTwoSchools()
    await writeRaw({ target_kind: 'global', state: 'on' })
    const asA = (sql: string, bindings: (string | number)[] = []) =>
      refusal(() =>
        asSchool(a.school, async () => {
          await SchoolContext.current()!.trx!.rawQuery(sql, bindings)
        })
      )

    for (const sql of [
      `INSERT INTO feature_targets (feature_key, target_kind, target_ref, state, created_at, updated_at)
         VALUES ('${KEY}', 'school', '${a.school.id}', 'on', now(), now())`,
      `UPDATE feature_targets SET state = 'off'`,
      `DELETE FROM feature_targets`,
      `TRUNCATE feature_targets`,
      `UPDATE config_stamps SET stamp = 0`,
    ]) {
      assert.match(await asA(sql), /permission denied/, sql)
    }

    const before = await featuresStamp()
    assert.isAbove(before, 0, 'the owner insert bumped the stamp')
    await staffTransaction(async (trx) => {
      await trx.rawQuery(
        `INSERT INTO feature_targets (feature_key, target_kind, target_ref, state, created_at, updated_at)
           VALUES (?, 'school', ?, 'off', now(), now())`,
        [KEY, String(a.school.id)]
      )
    })
    const afterInsert = await featuresStamp()
    assert.isAbove(afterInsert, before)

    await staffTransaction(async (trx) => {
      await trx.rawQuery(
        `UPDATE feature_targets SET state = 'off', locked = true, version = version + 1
          WHERE feature_key = ? AND target_kind = 'global'`,
        [KEY]
      )
    })
    const afterUpdate = await featuresStamp()
    assert.isAbove(afterUpdate, afterInsert)

    await staffTransaction(async (trx) => {
      await trx.rawQuery(`DELETE FROM feature_targets WHERE target_kind = 'school'`)
    })
    assert.isAbove(await featuresStamp(), afterUpdate)

    const left = await db.connection('owner').from('feature_targets').select('state', 'version')
    assert.deepEqual(
      left.map((found) => [found.state, found.version]),
      [['off', 2]]
    )
  })

  test('the read-only staff role reads every target and writes none', async ({ assert }) => {
    const { a, b } = await createTwoSchools()
    await writeRaw({ target_kind: 'school', target_ref: String(a.school.id), state: 'on' })
    await writeRaw({ target_kind: 'school', target_ref: String(b.school.id), state: 'on' })
    const asReadOnly = (sql: string) =>
      db.connection(TENANT_CONNECTION).transaction(async (trx) => {
        await trx.rawQuery(`SET LOCAL ROLE ${STAFF_READ_ROLE}`)
        return trx.rawQuery(sql)
      })

    const seen = await asReadOnly(`SELECT count(*)::int AS count FROM feature_targets`)
    assert.equal(seen.rows[0].count, 2)
    assert.match(
      await refusal(() => asReadOnly(`UPDATE feature_targets SET state = 'off'`)),
      /permission denied/
    )
  })
})
