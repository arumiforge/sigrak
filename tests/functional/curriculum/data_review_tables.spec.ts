import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import db from '@adonisjs/lucid/services/db'
import { STAFF_READ_ROLE, TENANT_CONNECTION } from '#tenancy/database_roles'
import { SchoolContext } from '#tenancy/school_context'
import { staffTransaction } from '#tenancy/tenant_transaction'
import { createStaff } from '#tests/helpers'
import { createPackage, layerFixtures } from '#tests/layers'
import { asSchool, createTwoSchools } from '#tests/tenancy'

/**
 * The data review tables (RS-62 part a, D-700…D-703;
 * docs/drafts/data-validation-flow.md §5.3, §10, §18 test 40): who may
 * read and write them, the checks, the generated `usable` column and the
 * log subject `data_review`.
 */

const HASH = 'a'.repeat(64)
const TABLES = ['data_review_units', 'data_reviews', 'data_review_remarks'] as const
type Row = Record<string, unknown>

/** The refusal message of `work`, or '' when it ran. */
async function refusal(work: () => Promise<unknown>) {
  try {
    await work()
    return ''
  } catch (error) {
    return (error as Error).message
  }
}

function curriculumUnit(fields: Row = {}): Row {
  return {
    key: 'curriculum:SIGRAK-SD-2026-R1:MTK:A',
    kind: 'curriculum',
    version_code: 'SIGRAK-SD-2026-R1',
    subject_code: 'MTK',
    phase: 'A',
    level: 'sd',
    used_by_levels: ['mi'],
    version_codes: ['SIGRAK-SD-2026-R1', 'CP-UMUM-SD-BSKAP-046-2025'],
    title: 'Matematika, SD Fase A',
    fingerprint: HASH,
    content_changed_at: new Date(),
    created_at: new Date(),
    updated_at: new Date(),
    ...fields,
  }
}

function fileUnit(fields: Row = {}): Row {
  return {
    key: 'file:calendar/national-holidays-2026-2027.json',
    kind: 'calendar',
    source_path: 'calendar/national-holidays-2026-2027.json',
    title: 'Hari libur nasional 2026/2027',
    fingerprint: HASH,
    content_changed_at: new Date(),
    created_at: new Date(),
    updated_at: new Date(),
    ...fields,
  }
}

function review(unitId: number, fields: Row = {}): Row {
  return {
    unit_id: unitId,
    round: 1,
    fingerprint: HASH,
    party: 'validator',
    verdict: 'approved',
    source: 'console',
    staff_user_id: 1,
    decided_on: '2026-12-25',
    checklist: JSON.stringify({ version: 1, items: { cp: 'ok', jp: 'na' } }),
    created_at: new Date(),
    ...fields,
  }
}

function remark(reviewId: number, fields: Row = {}): Row {
  return {
    review_id: reviewId,
    position: 1,
    part_key: '*',
    part_label: 'Seluruh bagian',
    reason: 'JP semester 1 tidak sama dengan struktur.',
    ...fields,
  }
}

/** Inserts on the owner connection and returns the id. */
async function insert(table: (typeof TABLES)[number], row: Row): Promise<number> {
  const [created] = (await db.connection('owner').table(table).insert(row).returning('id')) as {
    id: number
  }[]
  return Number(created.id)
}

const update = (id: number, fields: Row) =>
  db.connection('owner').from('data_review_units').where('id', id).update(fields)

async function usable(id: number) {
  const row = (await db
    .connection('owner')
    .from('data_review_units')
    .where('id', id)
    .select('usable')
    .firstOrFail()) as { usable: boolean }
  return row.usable
}

/** One portion with one verdict and one remark. */
async function filled() {
  const unitId = await insert('data_review_units', curriculumUnit())
  const reviewId = await insert(
    'data_reviews',
    review(unitId, { verdict: 'changes_requested', checklist: null })
  )
  await insert('data_review_remarks', remark(reviewId))
  return { unitId, reviewId }
}

test.group('Curriculum | data review tables: rights', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())

  test('school requests neither read nor write the three tables', async ({ assert }) => {
    const { a } = await createTwoSchools()
    await filled()
    const asA = (sql: string) =>
      refusal(() =>
        asSchool(a.school, async () => {
          await SchoolContext.current()!.trx!.rawQuery(sql)
        })
      )

    for (const table of TABLES) {
      for (const sql of [
        `SELECT id FROM ${table}`,
        `INSERT INTO ${table} DEFAULT VALUES`,
        `UPDATE ${table} SET id = id`,
        `DELETE FROM ${table}`,
        `TRUNCATE ${table} CASCADE`,
        `SELECT nextval('${table}_id_seq')`,
      ]) {
        assert.match(await asA(sql), /permission denied/, sql)
      }
      // Nor without a school.
      assert.match(
        await refusal(() =>
          db
            .connection(TENANT_CONNECTION)
            .transaction((trx) => trx.rawQuery(`SELECT id FROM ${table}`))
        ),
        /permission denied/,
        table
      )
    }
  })

  test('staff change portions, but only read and add verdicts and remarks', async ({ assert }) => {
    const { unitId, reviewId } = await staffTransaction(async (trx) => {
      const [unit] = await trx.table('data_review_units').insert(curriculumUnit()).returning('id')
      // Every console change locks the portion first (§13).
      await trx.from('data_review_units').where('id', unit.id).forUpdate().select('id')
      await trx
        .from('data_review_units')
        .where('id', unit.id)
        .update({ claimed_by_id: 1, claimed_at: new Date() })
      const [verdict] = await trx
        .table('data_reviews')
        .insert(review(unit.id, { verdict: 'rejected', checklist: null }))
        .returning('id')
      await trx.table('data_review_remarks').insert(remark(verdict.id))
      return { unitId: unit.id, reviewId: verdict.id }
    })
    const seen = await staffTransaction(async (trx) => {
      const found = await trx.rawQuery(
        `SELECT u.claimed_by_id::int AS holder, r.verdict, m.part_key
           FROM data_review_units u
           JOIN data_reviews r ON r.unit_id = u.id
           JOIN data_review_remarks m ON m.review_id = r.id
          WHERE u.id = ? AND r.id = ?`,
        [unitId, reviewId]
      )
      return found.rows
    })
    assert.deepEqual(seen, [{ holder: 1, verdict: 'rejected', part_key: '*' }])

    for (const sql of [
      `UPDATE data_reviews SET verdict = 'approved'`,
      `UPDATE data_review_remarks SET reason = 'lain'`,
      ...TABLES.map((table) => `DELETE FROM ${table}`),
      ...TABLES.map((table) => `TRUNCATE ${table} CASCADE`),
    ]) {
      assert.match(
        await refusal(() => staffTransaction((trx) => trx.rawQuery(sql))),
        /permission denied/,
        sql
      )
    }
  })

  test('the read-only staff role reads all three and writes none', async ({ assert }) => {
    await filled()
    // Without the READ ONLY mode of staffReadTransaction, so the grants alone refuse.
    const asReadOnly = (sql: string) =>
      db.connection(TENANT_CONNECTION).transaction(async (trx) => {
        await trx.rawQuery(`SET LOCAL ROLE ${STAFF_READ_ROLE}`)
        return trx.rawQuery(sql)
      })

    for (const table of TABLES) {
      const seen = await asReadOnly(`SELECT count(*)::int AS count FROM ${table}`)
      assert.equal(seen.rows[0].count, 1, table)
      for (const sql of [
        `INSERT INTO ${table} DEFAULT VALUES`,
        `UPDATE ${table} SET id = id`,
        `DELETE FROM ${table}`,
      ]) {
        assert.match(await refusal(() => asReadOnly(sql)), /permission denied/, sql)
      }
    }
  })

  test('verdicts keep their portion, and emptying staff keeps the history', async ({ assert }) => {
    const { unitId, reviewId } = await filled()
    const owner = db.connection('owner')
    assert.match(
      await refusal(() => owner.from('data_review_units').where('id', unitId).delete()),
      /data_reviews_unit_id_foreign/
    )
    assert.match(
      await refusal(() => owner.from('data_reviews').where('id', reviewId).delete()),
      /data_review_remarks_review_id_foreign/
    )
    await createStaff(['validator'])
    await owner.rawQuery('TRUNCATE staff_users CASCADE')
    for (const table of TABLES) {
      const left = await owner.from(table).count('* as total').first()
      assert.equal(Number(left.total), 1, table)
    }
  })

  test('the activity log takes data_review and keeps the older subjects', async ({ assert }) => {
    const staff = await createStaff(['validator'])
    const log = (subject: string) =>
      refusal(() =>
        staffTransaction((trx) =>
          trx.table('staff_activity_logs').insert({
            staff_user_id: staff.id,
            action: 'data_review.claim',
            subject_type: subject,
            subject_id: '1',
            changes: JSON.stringify({}),
            created_at: new Date(),
          })
        )
      )
    for (const subject of ['data_review', 'curriculum_version', 'setting', 'text', 'template']) {
      assert.equal(await log(subject), '', subject)
    }
    assert.match(await log('unknown'), /staff_activity_logs_subject_type_check/)
  })
})

test.group('Curriculum | data review tables: usable', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())

  test('usable follows the approvals, the stop and the missing mark', async ({ assert }) => {
    const now = new Date()
    const id = await insert('data_review_units', curriculumUnit())
    assert.isFalse(await usable(id), 'no approval')

    await update(id, { owner_approved_at: now })
    assert.isTrue(await usable(id), 'Pemilik alone')
    await update(id, { owner_approved_at: null, validator_approved_at: now })
    assert.isTrue(await usable(id), 'Tim Validasi alone')
    await update(id, { rejection_open: true })
    assert.isTrue(await usable(id), 'a rejection does not stop use (D-702)')

    await update(id, { stopped_at: now, stopped_by_id: 1, stop_reason: 'CP salah' })
    assert.isFalse(await usable(id), 'stopped')
    await update(id, { owner_approved_at: now })
    assert.isFalse(await usable(id), 'a stop survives a new approval')
    await update(id, { stopped_at: null, stopped_by_id: null, stop_reason: null })
    assert.isTrue(await usable(id), 'resumed')

    await update(id, { missing_since: now })
    assert.isFalse(await usable(id), 'gone from the files')
    await update(id, { missing_since: null, owner_approved_at: null, validator_approved_at: null })
    assert.isFalse(await usable(id), 'new round')
  })

  test('nobody writes usable, not even the owner connection', async ({ assert }) => {
    const id = await insert('data_review_units', curriculumUnit())
    assert.match(await refusal(() => update(id, { usable: true })), /"usable"/)
    assert.match(
      await refusal(() => insert('data_review_units', fileUnit({ usable: true }))),
      /"usable"/
    )
  })
})

test.group('Curriculum | data review tables: checks', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())

  test('a portion is one curriculum subject and phase, or one file', async ({ assert }) => {
    const id = await insert('data_review_units', curriculumUnit())
    await insert('data_review_units', fileUnit())
    const now = new Date()

    const refusedRows: [string, Row, RegExp][] = [
      ['same key', curriculumUnit(), /data_review_units_key_unique/],
      ['unknown kind', fileUnit({ kind: 'tka' }), /data_review_units_kind_check/],
      ['no phase', curriculumUnit({ phase: null }), /data_review_units_subject_check/],
      ['no level', curriculumUnit({ level: null }), /data_review_units_subject_check/],
      ['curriculum with a file', curriculumUnit({ source_path: 'x' }), /_subject_check/],
      ['file without a path', fileUnit({ source_path: null }), /_subject_check/],
      ['file with a subject', fileUnit({ subject_code: 'MTK' }), /_subject_check/],
      ['file with versions', fileUnit({ version_codes: ['X'] }), /_subject_check/],
      ['key of another phase', curriculumUnit({ phase: 'B' }), /data_review_units_key_check/],
      ['key of another file', fileUnit({ source_path: 'calendar/x.json' }), /_key_check/],
      ['fingerprint', fileUnit({ key: 'file:a', source_path: 'a', fingerprint: 'A' }), /_finger/],
      ['round 0', fileUnit({ key: 'file:a', source_path: 'a', round: 0 }), /_round_check/],
    ]
    for (const [name, row, expected] of refusedRows) {
      assert.match(await refusal(() => insert('data_review_units', row)), expected, name)
    }

    const refusedChanges: [string, Row, RegExp][] = [
      ['unknown level', { level: 'xx' }, /data_review_units_level_foreign/],
      ['unknown borrowing level', { used_by_levels: ['xx'] }, /used_by_levels_known/],
      ['claim without a time', { claimed_by_id: 1 }, /data_review_units_claim_check/],
      ['claim without a person', { claimed_at: now }, /data_review_units_claim_check/],
      ['stop without a reason', { stopped_at: now, stopped_by_id: 1 }, /_stop_check/],
      ['package without a stop', { stopped_package: 'KAL' }, /_stop_check/],
      ['change without a stop', { changed_since_stop: true }, /_changed_since_stop_check/],
      ['empty reason', { stopped_at: now, stopped_by_id: 1, stop_reason: '' }, /_stop_reason_/],
      [
        'long reason',
        { stopped_at: now, stopped_by_id: 1, stop_reason: 'x'.repeat(2001) },
        /_stop_reason_/,
      ],
    ]
    for (const [name, fields, expected] of refusedChanges) {
      assert.match(await refusal(() => update(id, fields)), expected, name)
    }
    await update(id, { stopped_at: now, stopped_by_id: 1, stop_reason: 'x'.repeat(2000) })
  })

  test('verdicts match their party, source and checklist', async ({ assert }) => {
    const unitId = await insert('data_review_units', curriculumUnit())
    const fromFile = { party: 'owner', source: 'file', staff_user_id: null, checklist: null }
    const accepted: [string, Row][] = [
      ['validator approves', {}],
      ['validator asks for a fix', { verdict: 'changes_requested', checklist: null }],
      ['validator rejects', { verdict: 'rejected', checklist: null }],
      ['owner in the console', { party: 'owner', checklist: null }],
      ['owner from the file', fromFile],
    ]
    for (const [name, fields] of accepted) {
      assert.equal(await refusal(() => insert('data_reviews', review(unitId, fields))), '', name)
    }

    const refused: [string, Row, RegExp][] = [
      ['party', { party: 'admin' }, /data_reviews_party_check/],
      ['verdict', { verdict: 'wait' }, /data_reviews_verdict_check/],
      ['owner rejects', { party: 'owner', verdict: 'rejected' }, /data_reviews_verdict_check/],
      ['source', { source: 'api' }, /data_reviews_source_check/],
      ['validator from a file', { ...fromFile, party: 'validator' }, /_check/],
      ['console without a person', { staff_user_id: null }, /data_reviews_person_check/],
      ['file with a person', { ...fromFile, staff_user_id: 1 }, /data_reviews_person_check/],
      ['no checklist', { checklist: null }, /data_reviews_checklist_required_check/],
      ['JSON null checklist', { checklist: 'null' }, /data_reviews_checklist_check/],
      ['checklist without items', { checklist: '{"version":1}' }, /data_reviews_checklist_check/],
      ['checklist without version', { checklist: '{"items":{}}' }, /data_reviews_checklist_check/],
      ['long note', { note: 'x'.repeat(2001) }, /data_reviews_note_check/],
      ['round 0', { round: 0 }, /data_reviews_round_check/],
      ['fingerprint', { fingerprint: 'g'.repeat(64) }, /data_reviews_fingerprint_check/],
    ]
    for (const [name, fields, expected] of refused) {
      assert.match(
        await refusal(() => insert('data_reviews', review(unitId, fields))),
        expected,
        name
      )
    }
  })

  test('remarks have a part, a reason and their own position', async ({ assert }) => {
    const { reviewId } = await filled()
    const add = (fields: Row) =>
      refusal(() => insert('data_review_remarks', remark(reviewId, { position: 2, ...fields })))

    assert.match(await add({ position: 1 }), /data_review_remarks_review_id_position_unique/)
    assert.match(await add({ position: 0 }), /data_review_remarks_position_check/)
    assert.match(await add({ part_key: '' }), /data_review_remarks_part_key_check/)
    assert.match(await add({ reason: '' }), /data_review_remarks_reason_check/)
    assert.match(await add({ reason: 'x'.repeat(2001) }), /data_review_remarks_reason_check/)
    assert.match(
      await add({ proposed_text: 'x'.repeat(5001) }),
      /data_review_remarks_proposed_text_check/
    )
    assert.equal(await add({ reason: 'x'.repeat(2000), proposed_text: 'x'.repeat(5000) }), '')
  })

  test('staff take an active official package back to draft and activate it again', async ({
    assert,
  }) => {
    // Stopping a calendar or the extracurricular catalog does this (§7.4).
    await layerFixtures()
    const fields = { layer: 'province', kind: 'official', regionCode: '33' } as const
    const pkg = await createPackage({ ...fields, status: 'active' })
    const setStatus = (id: number, status: string) =>
      refusal(() =>
        staffTransaction((trx) => trx.from('layer_packages').where('id', id).update({ status }))
      )

    assert.equal(await setStatus(pkg.id, 'draft'), '')
    assert.equal(await setStatus(pkg.id, 'active'), '')
    assert.equal(await setStatus(pkg.id, 'draft'), '')

    // Another package took the area and year meanwhile: `package_conflict`.
    await createPackage({ ...fields, status: 'active' })
    assert.match(await setStatus(pkg.id, 'active'), /another active official package/)
  })
})
