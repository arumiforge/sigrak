import { test } from '@japa/runner'
import { createHash } from 'node:crypto'
import testUtils from '@adonisjs/core/services/test_utils'
import db from '@adonisjs/lucid/services/db'
import type School from '#models/school'
import { asSchool, createMember, createTwoSchools } from '#tests/tenancy'
import { STAFF_READ_ROLE, TENANT_CONNECTION } from '#tenancy/database_roles'
import { SchoolContext } from '#tenancy/school_context'
import { staffTransaction } from '#tenancy/tenant_transaction'

/**
 * The `text_overrides` table (RS-75 part a, D-581, configuration-model
 * §14, §16, §17): one override per lang key and scope, the `texts` and
 * `texts:school:<id>` stamps, and the RLS wall (a school reads Global
 * rows and its own, writes only its own term rows; staff write Global
 * rows), plus `text` items and versions in the school's change tables.
 */

const TERM = 'common.terms.homeroom_teacher.sd'
const OTHER_TERM = 'common.terms.homeroom_teacher.mi'
const TEXT = 'auth.login.title'
const HASH = createHash('sha256').update('Wali Kelas').digest('hex')

type Override = {
  lang_key?: string
  school_id?: number | null
  value?: string
  default_hash?: string
  version?: number
}

function row(override: Override = {}) {
  return {
    lang_key: TERM,
    school_id: null,
    value: 'Guru Kelas',
    default_hash: HASH,
    ...override,
    created_at: new Date(),
    updated_at: new Date(),
  }
}

/** Writes an override on the owner connection (it bypasses RLS). */
async function writeRaw(override: Override = {}) {
  await db.connection('owner').table('text_overrides').insert(row(override))
}

/** Every `texts…` stamp, by scope key. */
async function stamps() {
  const rows = (await db
    .connection('owner')
    .from('config_stamps')
    .where('scope_key', 'like', 'texts%')
    .select('scope_key', 'stamp')) as { scope_key: string; stamp: string }[]
  return Object.fromEntries(rows.map((found) => [found.scope_key, Number(found.stamp)]))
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

/** Runs `sql` as `school` (app role, its tenant transaction); returns the rows. */
async function asSchoolQuery(school: School, sql: string, bindings: unknown[] = []) {
  return asSchool(school, async () => {
    const result = await SchoolContext.current()!.trx!.rawQuery(sql, bindings as never)
    return { rows: result.rows as Record<string, unknown>[], count: result.rowCount as number }
  })
}

const INSERT = `INSERT INTO text_overrides (lang_key, school_id, value, default_hash, created_at, updated_at)
  VALUES (?, ?, ?, ?, now(), now())`

test.group('Configuration | text overrides table', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())

  test('keeps one override per key and scope, with a valid key, text and hash', async ({
    assert,
  }) => {
    const { a, b } = await createTwoSchools()
    for (const valid of [
      {},
      { school_id: a.school.id },
      { school_id: b.school.id },
      { lang_key: TEXT },
      { lang_key: 'validation.messages.minLength' },
    ]) {
      assert.equal(await refusal(() => writeRaw(valid)), '', JSON.stringify(valid))
    }

    for (const invalid of [
      { lang_key: 'Auth.login', value: 'x' },
      { lang_key: 'auth', value: 'x' },
      { lang_key: 'auth..title', value: 'x' },
      { lang_key: OTHER_TERM, value: '' },
      { lang_key: OTHER_TERM, value: '   ' },
      { lang_key: OTHER_TERM, default_hash: 'abc' },
      { lang_key: OTHER_TERM, default_hash: HASH.toUpperCase() },
      { lang_key: OTHER_TERM, version: 0 },
    ]) {
      assert.match(
        await refusal(() => writeRaw(invalid)),
        /violates check constraint/,
        JSON.stringify(invalid)
      )
    }

    // One Global row per key (nulls not distinct) and one row per key and school.
    for (const duplicate of [{}, { school_id: a.school.id }]) {
      assert.match(
        await refusal(() => writeRaw(duplicate)),
        /text_overrides_unique_scope/,
        JSON.stringify(duplicate)
      )
    }
    assert.match(await refusal(() => writeRaw({ school_id: 999999999 })), /foreign key/)

    // A school's terms go with the school.
    await db.connection('owner').from('schools').where('id', a.school.id).delete()
    const left = await db
      .connection('owner')
      .from('text_overrides')
      .where('lang_key', TERM)
      .orderBy('id')
      .select('school_id')
    assert.deepEqual(
      left.map((found) => found.school_id),
      [null, b.school.id]
    )
  })

  test('stamps: Global rows bump `texts`, school rows their school’s stamp', async ({ assert }) => {
    const { a, b } = await createTwoSchools()

    await writeRaw()
    const afterGlobal = await stamps()
    assert.isAbove(afterGlobal.texts, 0)
    assert.notProperty(afterGlobal, `texts:school:${a.school.id}`)

    await writeRaw({ school_id: a.school.id })
    const afterA = await stamps()
    assert.equal(afterA.texts, afterGlobal.texts, 'a school row leaves the Global stamp')
    assert.isAbove(afterA[`texts:school:${a.school.id}`], afterGlobal.texts)
    assert.notProperty(afterA, `texts:school:${b.school.id}`)

    // One statement over two schools bumps both, once each.
    await db
      .connection('owner')
      .table('text_overrides')
      .insert([
        row({ lang_key: OTHER_TERM, school_id: a.school.id }),
        row({ lang_key: OTHER_TERM, school_id: b.school.id }),
      ])
    const afterBoth = await stamps()
    assert.isAbove(afterBoth[`texts:school:${a.school.id}`], afterA[`texts:school:${a.school.id}`])
    assert.isAbove(afterBoth[`texts:school:${b.school.id}`], 0)
    assert.equal(afterBoth.texts, afterGlobal.texts)

    // An update bumps the old and the new scope.
    await db
      .connection('owner')
      .from('text_overrides')
      .where({ lang_key: OTHER_TERM, school_id: b.school.id })
      .update({ school_id: null })
    const afterMove = await stamps()
    assert.isAbove(afterMove.texts, afterBoth.texts)
    assert.isAbove(
      afterMove[`texts:school:${b.school.id}`],
      afterBoth[`texts:school:${b.school.id}`]
    )
    assert.equal(afterMove[`texts:school:${a.school.id}`], afterBoth[`texts:school:${a.school.id}`])

    // A delete bumps its scope; a statement that touches no row bumps nothing.
    await db
      .connection('owner')
      .from('text_overrides')
      .where({ lang_key: TERM, school_id: a.school.id })
      .delete()
    const afterDelete = await stamps()
    assert.isAbove(
      afterDelete[`texts:school:${a.school.id}`],
      afterMove[`texts:school:${a.school.id}`]
    )
    assert.equal(afterDelete.texts, afterMove.texts)
    await db.connection('owner').from('text_overrides').where('lang_key', 'nothing.here').delete()
    assert.deepEqual(await stamps(), afterDelete)

    // A truncate bumps `texts`, which every reader checks.
    await db.connection('owner').rawQuery('TRUNCATE text_overrides')
    const afterTruncate = await stamps()
    assert.isAbove(afterTruncate.texts, afterDelete.texts)
  })

  test('RLS: a school reads the Global rows and its own, never another school’s', async ({
    assert,
  }) => {
    const { a, b } = await createTwoSchools()
    await writeRaw()
    await writeRaw({ lang_key: TEXT, value: 'Masuk ke SIGRAK' })
    await writeRaw({ school_id: a.school.id, value: 'Guru Kelas A' })
    await writeRaw({ school_id: b.school.id, value: 'Guru Kelas B' })

    const select = `SELECT lang_key, school_id FROM text_overrides ORDER BY lang_key, school_id NULLS FIRST`
    const seenByA = await asSchoolQuery(a.school, select)
    assert.deepEqual(
      seenByA.rows.map((found) => [found.lang_key, found.school_id]),
      [
        [TEXT, null],
        [TERM, null],
        [TERM, a.school.id],
      ]
    )

    // Without a school (a teacher before choosing one): the Global rows only.
    const seenWithout = await db.connection(TENANT_CONNECTION).transaction(async (trx) => {
      const result = await trx.rawQuery(select)
      return result.rows.map((found: { lang_key: string }) => found.lang_key)
    })
    assert.deepEqual(seenWithout, [TEXT, TERM])
  })

  test('RLS: a school writes only its own term rows; staff write Global rows', async ({
    assert,
  }) => {
    const { a, b } = await createTwoSchools()
    await writeRaw()
    await writeRaw({ school_id: b.school.id, value: 'Guru Kelas B' })

    // Its own term: insert, update, delete, as the principal's apply does.
    await asSchoolQuery(a.school, INSERT, [TERM, a.school.id, 'Guru Kelas A', HASH])
    const updated = await asSchoolQuery(
      a.school,
      `UPDATE text_overrides SET value = 'Wali Rombel', version = version + 1 WHERE school_id = ?`,
      [a.school.id]
    )
    assert.equal(updated.count, 1)
    const own = await db
      .connection('owner')
      .from('text_overrides')
      .where('school_id', a.school.id)
      .first()
    assert.deepInclude(own, { value: 'Wali Rombel', version: 2 })

    // Refused: a Global row, another school's row, a key that is not a term, moving its row out.
    for (const [sql, bindings] of [
      [INSERT, [OTHER_TERM, null, 'Guru', HASH]],
      [INSERT, [OTHER_TERM, b.school.id, 'Guru', HASH]],
      [INSERT, [TEXT, a.school.id, 'Masuk', HASH]],
      [`UPDATE text_overrides SET school_id = NULL WHERE school_id = ?`, [a.school.id]],
      [`UPDATE text_overrides SET lang_key = ? WHERE school_id = ?`, [TEXT, a.school.id]],
      [`UPDATE text_overrides SET school_id = ? WHERE school_id = ?`, [b.school.id, a.school.id]],
    ] as const) {
      assert.match(
        await refusal(() => asSchoolQuery(a.school, sql, [...bindings])),
        /row-level security/,
        `${sql} ${JSON.stringify(bindings)}`
      )
    }
    // Rows it cannot see are untouched by its UPDATE and DELETE.
    for (const sql of [
      `UPDATE text_overrides SET value = 'Diubah' WHERE school_id IS NULL OR school_id = ${b.school.id}`,
      `DELETE FROM text_overrides WHERE school_id IS NULL OR school_id = ${b.school.id}`,
    ]) {
      const touched = await asSchoolQuery(a.school, sql)
      assert.equal(touched.count, 0, sql)
    }
    for (const sql of [`TRUNCATE text_overrides`, `UPDATE config_stamps SET stamp = 0`]) {
      assert.match(await refusal(() => asSchoolQuery(a.school, sql)), /permission denied/, sql)
    }
    const others = await db
      .connection('owner')
      .from('text_overrides')
      .whereNot('school_id', a.school.id)
      .orWhereNull('school_id')
      .orderBy('id')
      .select('value')
    assert.deepEqual(
      others.map((found) => found.value),
      ['Guru Kelas', 'Guru Kelas B']
    )

    const deleted = await asSchoolQuery(a.school, `DELETE FROM text_overrides`)
    assert.equal(deleted.count, 1, 'a school deletes only its own row (a reset)')

    // Staff write any row through staffTransaction.
    const before = await stamps()
    await staffTransaction(async (trx) => {
      await trx.rawQuery(INSERT, [TEXT, null, 'Masuk ke SIGRAK', HASH] as never)
      await trx.rawQuery(INSERT, [OTHER_TERM, a.school.id, 'Guru Kelas', HASH])
      await trx.rawQuery(`UPDATE text_overrides SET version = version + 1 WHERE lang_key = ?`, [
        TERM,
      ])
    })
    const after = await stamps()
    assert.isAbove(after.texts, before.texts)
    assert.isAbove(after[`texts:school:${a.school.id}`], before[`texts:school:${a.school.id}`])
    const count = await db.connection('owner').from('text_overrides').count('* as total')
    assert.equal(Number(count[0].total), 4)
  })

  test('the read-only staff role reads every override and writes none', async ({ assert }) => {
    const { a, b } = await createTwoSchools()
    await writeRaw()
    await writeRaw({ school_id: a.school.id })
    await writeRaw({ school_id: b.school.id })
    const asReadOnly = (sql: string) =>
      db.connection(TENANT_CONNECTION).transaction(async (trx) => {
        await trx.rawQuery(`SET LOCAL ROLE ${STAFF_READ_ROLE}`)
        return trx.rawQuery(sql)
      })

    const seen = await asReadOnly(`SELECT count(*)::int AS count FROM text_overrides`)
    assert.equal(seen.rows[0].count, 3)
    for (const sql of [
      `UPDATE text_overrides SET value = 'Diubah'`,
      `DELETE FROM text_overrides`,
      `INSERT INTO text_overrides (lang_key, value, default_hash, created_at, updated_at)
         VALUES ('${TEXT}', 'Masuk', '${HASH}', now(), now())`,
    ]) {
      assert.match(await refusal(() => asReadOnly(sql)), /permission denied/, sql)
    }
  })

  test('RLS: a school writes and reads `text` items and versions of its own school only', async ({
    assert,
  }) => {
    const { a, b } = await createTwoSchools()
    const principal = await createMember(a.school, 'principal')

    const requestId = await asSchool(a.school, async () => {
      const trx = SchoolContext.current()!.trx!
      const result = await trx.rawQuery(
        `INSERT INTO setting_change_requests (status, origin, proposed_by_user_id, school_id,
           created_at, updated_at)
         VALUES ('pending_principal', 'school', ?, ?, now(), now()) RETURNING id`,
        [principal.user.id, a.school.id]
      )
      return Number(result.rows[0].id)
    })

    const insertItem = (kind: string, key: string, schoolId: number | null) =>
      asSchoolQuery(
        a.school,
        `INSERT INTO setting_change_items (change_request_id, subject_kind, subject_key, level,
           school_id, base_version, new_value)
         VALUES (?, ?, ?, ?, ?, 0, ?::jsonb)`,
        [requestId, kind, key, schoolId ? 'school' : 'global', schoolId, JSON.stringify('Guru')]
      )
    assert.equal(await refusal(() => insertItem('text', TERM, a.school.id)), '')
    for (const [kind, key, schoolId] of [
      ['text', OTHER_TERM, b.school.id],
      ['text', OTHER_TERM, null],
      ['role_power', 'admin.texts.manage', a.school.id],
      ['feature', 'features.uji_coba', a.school.id],
    ] as const) {
      assert.match(
        await refusal(() => insertItem(kind, key, schoolId)),
        /row-level security/,
        `${kind} ${key} ${schoolId}`
      )
    }

    const insertVersion = (key: string, schoolId: number | null) =>
      asSchoolQuery(
        a.school,
        `INSERT INTO config_versions (subject_kind, subject_key, level, school_id, version, value,
           actor_user_id, change_request_id, created_at)
         VALUES ('text', ?, ?, ?, 1, ?::jsonb, ?, ?, now())`,
        [
          key,
          schoolId ? 'school' : 'global',
          schoolId,
          JSON.stringify('Guru'),
          principal.user.id,
          requestId,
        ]
      )
    assert.equal(await refusal(() => insertVersion(TERM, a.school.id)), '')
    for (const schoolId of [b.school.id, null]) {
      assert.match(
        await refusal(() => insertVersion(OTHER_TERM, schoolId)),
        /row-level security/,
        String(schoolId)
      )
    }

    // Staff history: a Global text version and school B's term version stay hidden from A.
    await db
      .connection('owner')
      .table('config_versions')
      .insert([
        {
          subject_kind: 'text',
          subject_key: TEXT,
          level: 'global',
          version: 1,
          value: JSON.stringify('Masuk'),
          created_at: new Date(),
        },
        {
          subject_kind: 'text',
          subject_key: TERM,
          level: 'school',
          school_id: b.school.id,
          version: 1,
          value: JSON.stringify('Guru'),
          created_at: new Date(),
        },
      ])
    const seen = await asSchoolQuery(
      a.school,
      `SELECT subject_key, school_id FROM config_versions WHERE subject_kind = 'text'`
    )
    assert.deepEqual(
      seen.rows.map((found) => [found.subject_key, found.school_id]),
      [[TERM, a.school.id]]
    )
    const items = await asSchoolQuery(
      a.school,
      `SELECT subject_kind, subject_key FROM setting_change_items`
    )
    assert.deepEqual(
      items.rows.map((found) => [found.subject_kind, found.subject_key]),
      [['text', TERM]]
    )
  })
})
