import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import db from '@adonisjs/lucid/services/db'
import type School from '#models/school'
import { asSchool, createMember, createTwoSchools } from '#tests/tenancy'
import { SchoolContext } from '#tenancy/school_context'

/**
 * School document templates in the change tables (RS-76 part b, D-586,
 * migration 1766200000001): a school reads and writes `template` items
 * in its own requests and `template` versions of its own school, only
 * for `school_letterhead` and `school_signers` at its own school level.
 * The Nasional print frame parts, message templates, other schools and
 * Global rows stay out of reach, also when staff wrote them into the
 * school's own request. In `template_versions` (migration 1766300000001)
 * the school's own `document` rows are only those two keys with no part;
 * the Nasional `print_frame` parts stay staff-only.
 */

const LETTERHEAD = 'school_letterhead'
const SIGNERS = 'school_signers'
const FOOTER = 'print_frame.footer'
const SIGNATURE = 'print_frame.signature'
const MAIL = 'mail.password_reset'
const FRAME = 'print_frame'
const HASH = 'a'.repeat(64)
const SIGNERS_BODY = {
  signers: [{ role: 'principal', title: 'Kepala Sekolah', name: 'Siti Aminah', nip: null }],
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

/** A request of `school` written by its principal under the app role; returns its id. */
async function openRequest(school: School, userId: number) {
  return asSchool(school, async () => {
    const result = await SchoolContext.current()!.trx!.rawQuery(
      `INSERT INTO setting_change_requests (status, origin, proposed_by_user_id, school_id,
         created_at, updated_at)
       VALUES ('pending_principal', 'school', ?, ?, now(), now()) RETURNING id`,
      [userId, school.id]
    )
    return Number(result.rows[0].id)
  })
}

const level = (schoolId: number | null) => (schoolId ? 'school' : 'global')

test.group('Configuration | school template changes', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())

  test('RLS: a school writes `template` items and versions only for its own letterhead and signers', async ({
    assert,
  }) => {
    const { a, b } = await createTwoSchools()
    const principal = await createMember(a.school, 'principal')
    const requestId = await openRequest(a.school, principal.user.id)
    const otherPrincipal = await createMember(b.school, 'principal')
    const otherRequestId = await openRequest(b.school, otherPrincipal.user.id)

    const insertItem = (
      key: string,
      schoolId: number | null,
      kind = 'template',
      request = requestId
    ) =>
      asSchoolQuery(
        a.school,
        `INSERT INTO setting_change_items (change_request_id, subject_kind, subject_key, level,
           school_id, base_version, new_value)
         VALUES (?, ?, ?, ?, ?, 0, ?::jsonb)`,
        [request, kind, key, level(schoolId), schoolId, JSON.stringify(SIGNERS_BODY)]
      )
    for (const key of [LETTERHEAD, SIGNERS]) {
      assert.equal(await refusal(() => insertItem(key, a.school.id)), '', key)
    }
    for (const [key, schoolId, kind, request] of [
      [FOOTER, a.school.id, 'template', requestId],
      [SIGNATURE, a.school.id, 'template', requestId],
      [MAIL, a.school.id, 'template', requestId],
      ['document.letter', a.school.id, 'template', requestId],
      [SIGNERS, b.school.id, 'template', requestId],
      [SIGNERS, null, 'template', requestId],
      [FOOTER, null, 'template', requestId],
      [SIGNERS, a.school.id, 'template', otherRequestId],
      [SIGNERS, a.school.id, 'role_power', requestId],
    ] as const) {
      assert.match(
        await refusal(() => insertItem(key, schoolId, kind, request)),
        /row-level security/,
        `${kind} ${key} ${schoolId} ${request}`
      )
    }

    const insertVersion = (key: string, schoolId: number | null) =>
      asSchoolQuery(
        a.school,
        `INSERT INTO config_versions (subject_kind, subject_key, level, school_id, version, value,
           actor_user_id, change_request_id, created_at)
         VALUES ('template', ?, ?, ?, 1, ?::jsonb, ?, ?, now())`,
        [key, level(schoolId), schoolId, JSON.stringify(SIGNERS_BODY), principal.user.id, requestId]
      )
    for (const key of [LETTERHEAD, SIGNERS]) {
      assert.equal(await refusal(() => insertVersion(key, a.school.id)), '', key)
    }
    for (const [key, schoolId] of [
      [FOOTER, a.school.id],
      [SIGNATURE, null],
      [MAIL, a.school.id],
      [LETTERHEAD, b.school.id],
      [SIGNERS, null],
    ] as const) {
      assert.match(
        await refusal(() => insertVersion(key, schoolId)),
        /row-level security/,
        `${key} ${schoolId}`
      )
    }

    // The school may still close its own template items (the apply does).
    const closed = await asSchoolQuery(
      a.school,
      `UPDATE setting_change_items SET is_open = false WHERE subject_kind = 'template'`
    )
    assert.equal(closed.count, 2)
    // But not turn one into a Nasional frame part or move it to another school.
    for (const change of [
      `subject_key = '${FOOTER}'`,
      `subject_key = '${MAIL}'`,
      `school_id = ${b.school.id}`,
    ]) {
      const sql = `UPDATE setting_change_items SET ${change} WHERE subject_key = '${SIGNERS}'`
      assert.match(await refusal(() => asSchoolQuery(a.school, sql)), /row-level security/, sql)
    }
  })

  test('RLS: a school reads only its own school template items and versions', async ({
    assert,
  }) => {
    const { a, b } = await createTwoSchools()
    const principal = await createMember(a.school, 'principal')
    const requestId = await openRequest(a.school, principal.user.id)
    const otherPrincipal = await createMember(b.school, 'principal')
    const otherRequestId = await openRequest(b.school, otherPrincipal.user.id)
    const value = JSON.stringify(SIGNERS_BODY)

    // Written on the owner connection (as staff could): own rows, a Nasional frame part
    // and a message template in A's own request, and school B's rows.
    const item = (request: number, key: string, schoolId: number | null) => ({
      change_request_id: request,
      subject_kind: 'template',
      subject_key: key,
      level: level(schoolId),
      school_id: schoolId,
      base_version: 0,
      new_value: value,
    })
    await db
      .connection('owner')
      .table('setting_change_items')
      .insert([
        item(requestId, LETTERHEAD, a.school.id),
        item(requestId, SIGNERS, a.school.id),
        item(requestId, FOOTER, null),
        item(requestId, SIGNATURE, a.school.id),
        item(requestId, MAIL, null),
        item(otherRequestId, SIGNERS, b.school.id),
      ])
    const version = (key: string, schoolId: number | null) => ({
      subject_kind: 'template',
      subject_key: key,
      level: level(schoolId),
      school_id: schoolId,
      version: 1,
      value,
      created_at: new Date(),
    })
    await db
      .connection('owner')
      .table('config_versions')
      .insert([
        version(LETTERHEAD, a.school.id),
        version(SIGNERS, a.school.id),
        version(FOOTER, null),
        version(SIGNATURE, a.school.id),
        version(MAIL, null),
        version(SIGNERS, b.school.id),
      ])

    const items = await asSchoolQuery(
      a.school,
      `SELECT subject_key, school_id FROM setting_change_items ORDER BY subject_key`
    )
    assert.deepEqual(
      items.rows.map((found) => [found.subject_key, found.school_id]),
      [
        [LETTERHEAD, a.school.id],
        [SIGNERS, a.school.id],
      ]
    )
    const versions = await asSchoolQuery(
      a.school,
      `SELECT subject_key, school_id FROM config_versions WHERE subject_kind = 'template'
        ORDER BY subject_key`
    )
    assert.deepEqual(
      versions.rows.map((found) => [found.subject_key, found.school_id]),
      [
        [LETTERHEAD, a.school.id],
        [SIGNERS, a.school.id],
      ]
    )

    // Hidden rows are untouched by its UPDATE (the staff-written frame part in its request too).
    const touched = await asSchoolQuery(
      a.school,
      `UPDATE setting_change_items SET is_open = false
        WHERE subject_key IN ('${FOOTER}', '${SIGNATURE}', '${MAIL}') OR school_id = ?`,
      [b.school.id]
    )
    assert.equal(touched.count, 0)
    const open = await db
      .connection('owner')
      .from('setting_change_items')
      .where('is_open', true)
      .count('* as total')
    assert.equal(Number(open[0].total), 6)
  })

  test('RLS: a school writes and reads `template_versions` document rows only for its letterhead and signers', async ({
    assert,
  }) => {
    const { a, b } = await createTwoSchools()
    const insert = (key: string, part: string | null, schoolId: number | null) =>
      asSchoolQuery(
        a.school,
        `INSERT INTO template_versions (template_kind, template_key, part, school_id, version,
           body, default_hash, created_at, updated_at)
         VALUES ('document', ?, ?, ?, 1, ?::jsonb, ?, now(), now())`,
        [key, part, schoolId, JSON.stringify(SIGNERS_BODY), HASH]
      )
    for (const key of [LETTERHEAD, SIGNERS]) {
      assert.equal(await refusal(() => insert(key, null, a.school.id)), '', key)
    }
    for (const [key, part, schoolId] of [
      [FRAME, 'footer', a.school.id],
      [FRAME, 'signature', a.school.id],
      [FRAME, null, a.school.id],
      [FRAME, 'footer', null],
      [LETTERHEAD, 'letterhead', a.school.id],
      ['document.letter', null, a.school.id],
      [SIGNERS, null, b.school.id],
    ] as const) {
      assert.match(
        await refusal(() => insert(key, part, schoolId)),
        /row-level security/,
        `${key} ${part} ${schoolId}`
      )
    }

    // Written on the owner connection (as staff could): the Nasional frame part and a frame
    // part under A's id. A reads the Nasional row and its own templates, never the other.
    const row = (key: string, part: string | null, schoolId: number | null) => ({
      template_kind: 'document',
      template_key: key,
      part,
      school_id: schoolId,
      version: 1,
      body: JSON.stringify({ text: 'Halaman {halaman}' }),
      default_hash: HASH,
      created_at: new Date(),
      updated_at: new Date(),
    })
    await db
      .connection('owner')
      .table('template_versions')
      .insert([row(FRAME, 'footer', null), row(FRAME, 'signature', a.school.id)])
    const seen = await asSchoolQuery(
      a.school,
      `SELECT template_key, part, school_id FROM template_versions
        ORDER BY template_key, school_id NULLS FIRST`
    )
    assert.deepEqual(
      seen.rows.map((found) => [found.template_key, found.part, found.school_id]),
      [
        [FRAME, 'footer', null],
        [LETTERHEAD, null, a.school.id],
        [SIGNERS, null, a.school.id],
      ]
    )
    // Its UPDATE leaves the frame parts alone, its own templates it may retire.
    const touched = await asSchoolQuery(
      a.school,
      `UPDATE template_versions SET status = 'retired', updated_at = now()
        WHERE template_key = '${FRAME}'`
    )
    assert.equal(touched.count, 0)
    const retired = await asSchoolQuery(
      a.school,
      `UPDATE template_versions SET status = 'retired', updated_at = now()
        WHERE template_key IN ('${LETTERHEAD}', '${SIGNERS}')`
    )
    assert.equal(retired.count, 2)
  })
})
