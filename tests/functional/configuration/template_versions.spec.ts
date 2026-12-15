import { test } from '@japa/runner'
import { createHash } from 'node:crypto'
import testUtils from '@adonisjs/core/services/test_utils'
import db from '@adonisjs/lucid/services/db'
import type School from '#models/school'
import { createStaff } from '#tests/helpers'
import { asSchool, createTwoSchools } from '#tests/tenancy'
import { APP_ROLE, STAFF_READ_ROLE, STAFF_ROLE, TENANT_CONNECTION } from '#tenancy/database_roles'
import { SchoolContext } from '#tenancy/school_context'
import { staffTransaction } from '#tenancy/tenant_transaction'

/**
 * The `template_versions` table (RS-76 part a, D-564, D-585,
 * configuration-model §15, §16, §17): immutable versions with at most one
 * active row per template, part and scope, the `templates` and
 * `templates:school:<id>` stamps, and the RLS wall (a school reads the
 * Nasional and Wilayah message and document rows and its own, never an
 * AI content prompt nor who on the team saved a version or its request;
 * writes only its own letterhead and signers rows, 1766300000001; staff
 * write the rest; nobody but the owner deletes), plus the
 * `template` subject on the change tables and the activity log.
 */

const MAIL = 'mail.password_reset'
const OTHER_MAIL = 'mail.invitation'
const LETTER = 'document.letter'
const LETTERHEAD = 'school_letterhead'
const PROMPT = 'lesson_plan'
const HASH = createHash('sha256').update('bawaan').digest('hex')
const BODY = { subject: 'Atur ulang kata sandi', paragraphs: ['Halo {nama}.'] }

type Version = {
  template_kind?: string
  template_key?: string
  part?: string | null
  school_id?: number | null
  region_id?: number | null
  version?: number
  body?: unknown
  status?: string
  default_hash?: string
  change_request_id?: number | null
  created_by_staff_id?: number | null
  created_by_user_id?: number | null
}

function row(version: Version = {}) {
  const { body, ...rest } = { template_kind: 'message', template_key: MAIL, version: 1, ...version }
  return {
    part: null,
    school_id: null,
    region_id: null,
    status: 'active',
    default_hash: HASH,
    ...rest,
    body: JSON.stringify(body === undefined ? BODY : body),
    created_at: new Date(),
    updated_at: new Date(),
  }
}

/** Writes a version on the owner connection (it bypasses RLS); returns its id. */
async function writeRaw(version: Version = {}) {
  const [inserted] = await db
    .connection('owner')
    .table('template_versions')
    .insert(row(version))
    .returning('id')
  return Number(inserted.id)
}

/** Every `templates…` stamp, by scope key. */
async function stamps() {
  const rows = (await db
    .connection('owner')
    .from('config_stamps')
    .where('scope_key', 'like', 'templates%')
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

const INSERT = `INSERT INTO template_versions (template_kind, template_key, part, school_id,
    region_id, version, body, default_hash, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, 1, '{"text": "Kop"}'::jsonb, ?, now(), now())`

test.group('Configuration | template versions table', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())

  test('takes a valid kind, key, part, scope, body, status and hash', async ({ assert }) => {
    const { a } = await createTwoSchools()
    const regionId = a.school.regionId!
    for (const valid of [
      {},
      { version: 2, status: 'retired' },
      { region_id: regionId },
      { template_key: 'whatsapp.contact_reply', body: { text: 'Halo' } },
      { template_kind: 'document', template_key: LETTER, part: 'letterhead' },
      {
        template_kind: 'document',
        template_key: LETTER,
        part: 'letterhead',
        school_id: a.school.id,
      },
      { template_kind: 'document', template_key: 'document.report', part: 'closing.note' },
      { template_kind: 'ai_content', template_key: 'lesson_plan' },
    ]) {
      assert.equal(await refusal(() => writeRaw(valid)), '', JSON.stringify(valid))
    }

    for (const invalid of [
      { template_kind: 'kabar' },
      { template_key: 'Mail.reset' },
      { template_key: 'mail..reset' },
      { template_key: '' },
      { part: 'body' },
      { school_id: a.school.id },
      { school_id: a.school.id, region_id: regionId },
      { template_kind: 'document', template_key: LETTER, part: 'Letterhead' },
      { template_kind: 'document', template_key: LETTER, region_id: regionId },
      { template_kind: 'ai_content', template_key: 'quiz', region_id: regionId },
      { template_kind: 'ai_content', template_key: 'quiz', school_id: a.school.id },
      { version: 0 },
      { body: ['Halo'] },
      { body: 'Halo' },
      { body: { text: 'x'.repeat(70_000) } },
      { status: 'draft' },
      { default_hash: 'abc' },
      { default_hash: HASH.toUpperCase() },
    ]) {
      assert.match(
        await refusal(() => writeRaw({ template_key: OTHER_MAIL, version: 9, ...invalid })),
        /violates check constraint/,
        JSON.stringify(invalid).slice(0, 120)
      )
    }

    const staff = await createStaff(['owner'])
    assert.match(
      await refusal(() =>
        writeRaw({
          template_key: OTHER_MAIL,
          created_by_staff_id: staff.id,
          created_by_user_id: a.user.id,
        })
      ),
      /template_versions_creator/
    )
    assert.match(await refusal(() => writeRaw({ region_id: 999999999 })), /foreign key/)
  })

  test('one version number per template and scope, at most one active row', async ({ assert }) => {
    const { a } = await createTwoSchools()
    const regionId = a.school.regionId!
    await writeRaw()
    await writeRaw({ region_id: regionId })
    await writeRaw({ template_kind: 'document', template_key: LETTER, part: 'letterhead' })

    // The same version number again (nulls not distinct): refused.
    for (const duplicate of [
      { status: 'retired' },
      { region_id: regionId, status: 'retired' },
      { template_kind: 'document', template_key: LETTER, part: 'letterhead', status: 'retired' },
    ]) {
      assert.match(
        await refusal(() => writeRaw(duplicate)),
        /template_versions_unique_version/,
        JSON.stringify(duplicate)
      )
    }
    // A second active row in the same scope: refused; retired ones and other scopes are fine.
    for (const duplicate of [
      { version: 2 },
      { version: 2, region_id: regionId },
      { version: 2, template_kind: 'document', template_key: LETTER, part: 'letterhead' },
    ]) {
      assert.match(
        await refusal(() => writeRaw(duplicate)),
        /template_versions_one_active/,
        JSON.stringify(duplicate)
      )
    }
    for (const fine of [
      { version: 2, status: 'retired' },
      { template_kind: 'document', template_key: LETTER, part: 'signature' },
      {
        template_kind: 'document',
        template_key: LETTER,
        part: 'letterhead',
        school_id: a.school.id,
      },
      { template_key: OTHER_MAIL },
    ]) {
      assert.equal(await refusal(() => writeRaw(fine)), '', JSON.stringify(fine))
    }
  })

  test('versions are immutable: only an active row may be retired', async ({ assert }) => {
    const { a } = await createTwoSchools()
    const staff = await createStaff(['owner'])
    const [request] = await db
      .connection('owner')
      .table('setting_change_requests')
      .insert({
        status: 'applied',
        origin: 'console',
        proposed_by_staff_id: staff.id,
        created_at: new Date(),
        updated_at: new Date(),
      })
      .returning('id')
    const id = await writeRaw({
      change_request_id: Number(request.id),
      created_by_staff_id: staff.id,
    })
    const owner = () => db.connection('owner').from('template_versions').where('id', id)
    const other = await createStaff(['admin'])

    for (const change of [
      { body: JSON.stringify({ subject: 'Lain' }) },
      { version: 5 },
      { template_key: OTHER_MAIL },
      { region_id: a.school.regionId },
      { default_hash: 'f'.repeat(64) },
      { created_at: new Date('2020-01-01') },
      { created_by_staff_id: other.id },
    ]) {
      assert.match(await refusal(() => owner().update(change)), /immutable/, Object.keys(change)[0])
    }

    assert.equal(
      await refusal(() => owner().update({ status: 'retired', updated_at: new Date() })),
      ''
    )
    // A retired row never comes back (a restore saves a new version).
    assert.match(await refusal(() => owner().update({ status: 'active' })), /immutable/)

    // Foreign keys the database clears stay clearable; the school or region takes its rows.
    await db.connection('owner').from('setting_change_requests').where('id', request.id).delete()
    await db.connection('owner').from('staff_users').where('id', staff.id).delete()
    const kept = await owner().firstOrFail()
    assert.deepInclude(kept, {
      change_request_id: null,
      created_by_staff_id: null,
      status: 'retired',
    })
    await writeRaw({
      template_kind: 'document',
      template_key: LETTER,
      part: 'letterhead',
      school_id: a.school.id,
    })
    await writeRaw({ template_key: OTHER_MAIL, region_id: a.school.regionId })
    await db.connection('owner').from('schools').where('id', a.school.id).delete()
    const left = await db
      .connection('owner')
      .from('template_versions')
      .orderBy('id')
      .select('template_key', 'school_id', 'region_id')
    assert.deepEqual(
      left.map((found) => [found.template_key, found.school_id, found.region_id]),
      [
        [MAIL, null, null],
        [OTHER_MAIL, null, a.school.regionId],
      ]
    )
  })

  test('stamps: Nasional and Wilayah rows bump `templates`, school rows their school’s stamp', async ({
    assert,
  }) => {
    const { a, b } = await createTwoSchools()

    await writeRaw()
    const afterNasional = await stamps()
    assert.isAbove(afterNasional.templates, 0)

    await writeRaw({ region_id: a.school.regionId })
    const afterWilayah = await stamps()
    assert.isAbove(afterWilayah.templates, afterNasional.templates)
    assert.notProperty(afterWilayah, `templates:school:${a.school.id}`)

    const letter = { template_kind: 'document', template_key: LETTER, part: 'letterhead' }
    await db
      .connection('owner')
      .table('template_versions')
      .insert([
        row({ ...letter, school_id: a.school.id }),
        row({ ...letter, school_id: b.school.id }),
      ])
    const afterSchools = await stamps()
    assert.equal(afterSchools.templates, afterWilayah.templates, 'school rows leave `templates`')
    assert.isAbove(afterSchools[`templates:school:${a.school.id}`], afterWilayah.templates)
    assert.isAbove(afterSchools[`templates:school:${b.school.id}`], afterWilayah.templates)

    // Retiring a school row bumps that school only; a statement that touches no row bumps nothing.
    await db
      .connection('owner')
      .from('template_versions')
      .where('school_id', a.school.id)
      .update({ status: 'retired' })
    const afterRetire = await stamps()
    assert.isAbove(
      afterRetire[`templates:school:${a.school.id}`],
      afterSchools[`templates:school:${a.school.id}`]
    )
    assert.equal(
      afterRetire[`templates:school:${b.school.id}`],
      afterSchools[`templates:school:${b.school.id}`]
    )
    assert.equal(afterRetire.templates, afterSchools.templates)
    await db
      .connection('owner')
      .from('template_versions')
      .where('template_key', 'nothing.here')
      .update({ status: 'retired' })
    assert.deepEqual(await stamps(), afterRetire)

    // A delete (owner only) bumps its scope; a truncate bumps `templates`.
    await db.connection('owner').from('template_versions').whereNull('school_id').delete()
    const afterDelete = await stamps()
    assert.isAbove(afterDelete.templates, afterRetire.templates)
    await db.connection('owner').rawQuery('TRUNCATE template_versions')
    const afterTruncate = await stamps()
    assert.isAbove(afterTruncate.templates, afterDelete.templates)
  })

  test('RLS: a school reads Nasional, Wilayah and its own rows, never another school’s', async ({
    assert,
  }) => {
    const { a, b } = await createTwoSchools()
    await writeRaw()
    await writeRaw({ region_id: a.school.regionId })
    const letter = { template_kind: 'document', template_key: LETTER, part: 'letterhead' }
    const letterhead = { template_kind: 'document', template_key: LETTERHEAD, part: null }
    await writeRaw(letter)
    await writeRaw({ ...letterhead, school_id: a.school.id })
    await writeRaw({ ...letterhead, school_id: b.school.id })
    // AI content prompts (D-013) are staff-only, active or retired.
    await writeRaw({ template_kind: 'ai_content', template_key: PROMPT })
    await writeRaw({
      template_kind: 'ai_content',
      template_key: PROMPT,
      version: 2,
      status: 'retired',
    })

    const select = `SELECT template_key, school_id, region_id FROM template_versions
      ORDER BY template_key, school_id NULLS FIRST, region_id NULLS FIRST`
    const seenByA = await asSchoolQuery(a.school, select)
    assert.deepEqual(
      seenByA.rows.map((found) => [found.template_key, found.school_id, found.region_id]),
      [
        [LETTER, null, null],
        [MAIL, null, null],
        [MAIL, null, a.school.regionId],
        [LETTERHEAD, a.school.id, null],
      ]
    )
    const prompts = await asSchoolQuery(
      a.school,
      `SELECT count(*)::int AS count FROM template_versions WHERE template_kind = 'ai_content'`
    )
    assert.equal(prompts.rows[0].count, 0)

    // Without a school: the Nasional and Wilayah message and document rows only.
    const seenWithout = await db.connection(TENANT_CONNECTION).transaction(async (trx) => {
      const result = await trx.rawQuery(select)
      return result.rows.map((found: { template_key: string; school_id: number | null }) => [
        found.template_key,
        found.school_id,
      ])
    })
    assert.deepEqual(seenWithout, [
      [LETTER, null],
      [MAIL, null],
      [MAIL, null],
    ])

    // Staff and the read-only staff role still see the prompts.
    const seenByStaff = await staffTransaction(async (trx) => {
      const result = await trx.rawQuery(
        `SELECT count(*)::int AS count FROM template_versions WHERE template_kind = 'ai_content'`
      )
      return result.rows[0].count as number
    })
    assert.equal(seenByStaff, 2)
  })

  test('the app role cannot read who on the team saved a version or its request', async ({
    assert,
  }) => {
    const { a } = await createTwoSchools()
    const staff = await createStaff(['owner'])
    const [request] = await db
      .connection('owner')
      .table('setting_change_requests')
      .insert({
        status: 'applied',
        origin: 'console',
        proposed_by_staff_id: staff.id,
        created_at: new Date(),
        updated_at: new Date(),
      })
      .returning('id')
    await writeRaw({ change_request_id: Number(request.id), created_by_staff_id: staff.id })

    // Exactly these columns, by name: a later column stays hidden until granted.
    const granted = async (role: string) => {
      const result = await db.connection('owner').rawQuery(
        `SELECT column_name FROM information_schema.column_privileges
          WHERE table_schema = 'public' AND table_name = 'template_versions' AND grantee = ?
            AND privilege_type = 'SELECT'
          ORDER BY column_name`,
        [role]
      )
      return result.rows.map((found: { column_name: string }) => found.column_name)
    }
    const columns = await db.connection('owner').rawQuery(
      `SELECT column_name FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = 'template_versions'
        ORDER BY column_name`
    )
    const every = columns.rows.map((found: { column_name: string }) => found.column_name)
    const hidden = ['change_request_id', 'created_by_staff_id']
    assert.deepEqual(
      await granted(APP_ROLE),
      every.filter((name: string) => !hidden.includes(name))
    )
    // Table-wide SELECT shows up per column: the staff and read-only roles keep every column.
    assert.deepEqual(await granted(STAFF_ROLE), every)
    assert.deepEqual(await granted(STAFF_READ_ROLE), every)

    // A school, or the app role without one: the creator columns and `select *` are refused.
    for (const sql of [
      `SELECT created_by_staff_id FROM template_versions`,
      `SELECT change_request_id FROM template_versions`,
      `SELECT * FROM template_versions`,
      `SELECT id FROM template_versions WHERE created_by_staff_id IS NOT NULL`,
    ]) {
      assert.match(await refusal(() => asSchoolQuery(a.school, sql)), /permission denied/, sql)
      assert.match(
        await refusal(() =>
          db.connection(TENANT_CONNECTION).transaction((trx) => trx.rawQuery(sql))
        ),
        /permission denied/,
        sql
      )
    }
    // The columns it may read still come back.
    const seen = await asSchoolQuery(
      a.school,
      `SELECT id, template_key, version, body, status, default_hash, created_by_user_id
         FROM template_versions`
    )
    assert.equal(seen.rows.length, 1)
    assert.equal(seen.rows[0].template_key, MAIL)

    // Staff read both columns.
    const byStaff = await staffTransaction(async (trx) => {
      const result = await trx.rawQuery(
        `SELECT created_by_staff_id, change_request_id FROM template_versions`
      )
      return result.rows[0] as { created_by_staff_id: string; change_request_id: string }
    })
    assert.equal(Number(byStaff.created_by_staff_id), staff.id)
    assert.equal(Number(byStaff.change_request_id), Number(request.id))
  })

  test('RLS: a school writes only its own document rows; staff write the rest; nobody deletes', async ({
    assert,
  }) => {
    const { a, b } = await createTwoSchools()
    await writeRaw()
    await writeRaw({
      template_kind: 'document',
      template_key: LETTERHEAD,
      school_id: b.school.id,
    })

    // Its own letterhead, as the principal's apply in part b does, then retired.
    await asSchoolQuery(a.school, INSERT, ['document', LETTERHEAD, null, a.school.id, null, HASH])
    const retired = await asSchoolQuery(
      a.school,
      `UPDATE template_versions SET status = 'retired', updated_at = now() WHERE school_id = ?`,
      [a.school.id]
    )
    assert.equal(retired.count, 1)

    // Refused: a Nasional or Wilayah row, another school's row.
    for (const bindings of [
      ['message', OTHER_MAIL, null, null, null, HASH],
      ['message', OTHER_MAIL, null, null, a.school.regionId, HASH],
      ['document', LETTER, 'signature', null, null, HASH],
      ['document', LETTER, 'signature', b.school.id, null, HASH],
      ['document', LETTERHEAD, null, b.school.id, null, HASH],
    ]) {
      assert.match(
        await refusal(() => asSchoolQuery(a.school, INSERT, bindings)),
        /row-level security/,
        JSON.stringify(bindings)
      )
    }
    // Rows it cannot write are untouched by its UPDATE; DELETE and TRUNCATE are not granted.
    const touched = await asSchoolQuery(
      a.school,
      `UPDATE template_versions SET status = 'retired' WHERE school_id IS NULL OR school_id = ?`,
      [b.school.id]
    )
    assert.equal(touched.count, 0)
    for (const sql of [`DELETE FROM template_versions`, `TRUNCATE template_versions`]) {
      assert.match(await refusal(() => asSchoolQuery(a.school, sql)), /permission denied/, sql)
    }
    const active = await db
      .connection('owner')
      .from('template_versions')
      .where('status', 'active')
      .count('* as total')
    assert.equal(Number(active[0].total), 2)

    // Staff write Nasional and Wilayah rows through staffTransaction and retire them.
    const before = await stamps()
    await staffTransaction(async (trx) => {
      await trx.rawQuery(INSERT, [
        'message',
        OTHER_MAIL,
        null,
        null,
        a.school.regionId,
        HASH,
      ] as never)
      await trx.rawQuery(`UPDATE template_versions SET status = 'retired' WHERE template_key = ?`, [
        MAIL,
      ])
    })
    const after = await stamps()
    assert.isAbove(after.templates, before.templates)
    for (const sql of [`DELETE FROM template_versions`, `TRUNCATE template_versions`]) {
      assert.match(
        await refusal(() => staffTransaction((trx) => trx.rawQuery(sql))),
        /permission denied/,
        sql
      )
    }
    const count = await db.connection('owner').from('template_versions').count('* as total')
    assert.equal(Number(count[0].total), 4)
  })

  test('the read-only staff role reads every version and writes none', async ({ assert }) => {
    const { a, b } = await createTwoSchools()
    const letter = { template_kind: 'document', template_key: LETTER, part: 'letterhead' }
    await writeRaw()
    await writeRaw({ ...letter, school_id: a.school.id })
    await writeRaw({ ...letter, school_id: b.school.id })
    await writeRaw({ template_kind: 'ai_content', template_key: PROMPT })
    const asReadOnly = (sql: string) =>
      db.connection(TENANT_CONNECTION).transaction(async (trx) => {
        await trx.rawQuery(`SET LOCAL ROLE ${STAFF_READ_ROLE}`)
        return trx.rawQuery(sql)
      })

    const seen = await asReadOnly(
      `SELECT count(*)::int AS count, count(created_by_staff_id)::int AS by_staff,
         count(change_request_id)::int AS by_request FROM template_versions`
    )
    assert.deepEqual(seen.rows[0], { count: 4, by_staff: 0, by_request: 0 })
    for (const sql of [
      `UPDATE template_versions SET status = 'retired'`,
      `DELETE FROM template_versions`,
      `INSERT INTO template_versions (template_kind, template_key, version, body, default_hash,
         created_at, updated_at)
         VALUES ('message', '${OTHER_MAIL}', 1, '{}'::jsonb, '${HASH}', now(), now())`,
    ]) {
      assert.match(await refusal(() => asReadOnly(sql)), /permission denied/, sql)
    }
  })

  test('the change tables and the activity log take the `template` subject', async ({ assert }) => {
    const staff = await createStaff(['owner'])
    const [request] = await db
      .connection('owner')
      .table('setting_change_requests')
      .insert({
        status: 'pending_owner',
        origin: 'console',
        proposed_by_staff_id: staff.id,
        created_at: new Date(),
        updated_at: new Date(),
      })
      .returning('id')
    const item = (kind: string, key: string, defaultHash: string | null) =>
      db
        .connection('owner')
        .table('setting_change_items')
        .insert({
          change_request_id: request.id,
          subject_kind: kind,
          subject_key: key,
          level: 'global',
          base_version: 0,
          new_value: JSON.stringify(BODY),
          default_hash: defaultHash,
        })

    assert.equal(await refusal(() => item('template', MAIL, HASH)), '')
    for (const [kind, key, hash] of [
      ['template', OTHER_MAIL, 'not-a-hash'],
      ['setting', 'trial.default_days', HASH],
    ] as const) {
      assert.match(
        await refusal(() => item(kind, key, hash)),
        /setting_change_items_default_hash_check/,
        `${kind} ${hash}`
      )
    }

    assert.equal(
      await refusal(() =>
        db
          .connection('owner')
          .table('config_versions')
          .insert({
            subject_kind: 'template',
            subject_key: MAIL,
            level: 'global',
            version: 1,
            value: JSON.stringify(BODY),
            actor_staff_id: staff.id,
            change_request_id: request.id,
            created_at: new Date(),
          })
      ),
      ''
    )

    assert.equal(
      await refusal(() =>
        db
          .connection('owner')
          .table('staff_activity_logs')
          .insert({
            staff_user_id: staff.id,
            action: 'template.preview',
            subject_type: 'template',
            subject_id: MAIL,
            changes: JSON.stringify({}),
            created_at: new Date(),
          })
      ),
      ''
    )
    const check = await db.connection('owner').rawQuery(
      `SELECT pg_get_constraintdef(oid) AS definition FROM pg_constraint
        WHERE conname = 'staff_activity_logs_subject_type_check'`
    )
    for (const subject of ['setting', 'feature', 'text', 'template']) {
      assert.include(check.rows[0].definition, `'${subject}'`, subject)
    }
  })
})
