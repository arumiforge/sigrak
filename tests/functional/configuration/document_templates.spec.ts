import { test } from '@japa/runner'
import type { Group } from '@japa/runner/core'
import { createHash } from 'node:crypto'
import { readFile, rm } from 'node:fs/promises'
import app from '@adonisjs/core/services/app'
import testUtils from '@adonisjs/core/services/test_utils'
import i18nManager from '@adonisjs/i18n/services/main'
import limiter from '@adonisjs/limiter/services/main'
import db from '@adonisjs/lucid/services/db'
import type { ApiClient } from '@japa/api-client'
import { hosts } from '#config/hosts'
import { sessionCookieNames } from '#config/session'
import {
  applyScheduledChanges,
  ChangeRefusedException,
  decideAsOwner,
  decideAsPrincipal,
  propose,
  summarize,
  type Proposer,
} from '#configuration/changes'
import { consoleHistory } from '#configuration/history'
import {
  documentDefaultHashOf,
  documentFileDefaultOf,
  FOOTER_KEY,
  LETTERHEAD_KEY,
  SIGNATURE_KEY,
  SIGNERS_KEY,
  type DocumentBody,
  type LetterheadBody,
  type SignersBody,
} from '#configuration/templates/documents'
import { draftLifetimeMs } from '#configuration/secrets'
import { documentTemplates } from '#configuration/templates/document_resolver'
import type { TemplateChangeInput } from '#configuration/templates/flow'
import { templateNameKey } from '#configuration/templates/registry'
import { texts } from '#configuration/texts'
import type School from '#models/school'
import type StaffUser from '#models/staff_user'
import { compileDocumentSample } from '#services/documents/frame_state'
import {
  checkLetterhead,
  pruneLetterheads,
  storeLetterhead,
  stripImageMetadata,
} from '#services/documents/letterhead'
import { compileTypst, typstQueue } from '#services/documents/typst_compiler'
import { listFiles } from '#services/storage/storage'
import { powerMatrix } from '#staff/power_matrix'
import { cookieOf, inertiaPage, postForm, signIn, type Session } from '#tests/accounts'
import { pngImage, withPngChunks } from '#tests/documents'
import { createSchool, createStaff, visit } from '#tests/helpers'
import { freshOwnerCode } from '#tests/settings'
import { createMember } from '#tests/tenancy'

/**
 * Document templates (RS-76 part b, D-586, D-031): the Typst compiler,
 * the print frame's parts on Nasional and a school's letterhead and
 * signers through the change flow (with the compile check), the
 * resolver with its stamp for a reprint, the daily prune, the Templat
 * console for the frame and the school's "Kop dan tanda tangan" page.
 */

const PAGE = '/pengaturan-sekolah/kop-dan-tanda-tangan'
const SUMMARY = '/pengaturan-sekolah/ringkasan'
const GLOBAL = { level: 'global' } as const
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47])

const at = (school: School) => ({ level: 'school' as const, schoolId: school.id })

function staffOf(staff: StaffUser): Proposer {
  return { kind: 'staff', staff }
}

function memberOf(school: School, userId: number, role: 'operator' | 'principal') {
  return { kind: 'school', schoolId: school.id, userId, role } as const
}

function save(
  key: string,
  target: TemplateChangeInput['target'],
  body: DocumentBody
): TemplateChangeInput {
  return { subject: 'template', key, target, body } as TemplateChangeInput
}

function signers(...names: string[]): SignersBody {
  return {
    signers: names.map((name, index) => ({
      role: index === 0 ? 'principal' : 'other',
      title: index === 0 ? 'Kepala Sekolah' : 'Wali Kelas',
      name,
      nip: null,
    })),
  }
}

async function refusal(work: () => Promise<unknown>) {
  try {
    await work()
  } catch (error) {
    if (error instanceof ChangeRefusedException) return error.reason
    throw error
  }
  return null
}

async function versions(key: string) {
  return (await db
    .connection('owner')
    .from('template_versions')
    .where({ template_kind: 'document', template_key: key.split('.')[0] })
    .orderBy('id')
    .select('id', 'school_id', 'part', 'version', 'status', 'body', 'default_hash')) as {
    id: number
    school_id: number | null
    part: string | null
    version: number
    status: string
    body: DocumentBody
    default_hash: string
  }[]
}

/** A stored letterhead of `school` (2400 × 400 PNG), as a body. */
async function storedLetterhead(school: School, shade = 0xcc): Promise<LetterheadBody> {
  const bytes = pngImage(2400, 400, shade)
  const { facts } = checkLetterhead(bytes)
  return { file: await storeLetterhead(school.id, bytes, facts) }
}

const unknownFont = (warnings: string[]) => warnings.filter((line) => /unknown font/i.test(line))

/** The CSRF token and session cookie of a GET of `from` in the session. */
async function csrf(client: ApiClient, session: Session, from: string) {
  const page = await visit(client, session.area, from, cookieOf(session))
  const token = page.cookie('XSRF-TOKEN')?.value as string | undefined
  if (!token) throw new Error(`No CSRF cookie from ${from}`)
  const name = sessionCookieNames[session.area]
  return { token, name, sessionId: (page.cookie(name)?.value as string) ?? session.sessionId }
}

/** A multipart POST as the page sends it: an optional `letterhead` file and text fields. */
async function postMultipart(
  client: ApiClient,
  session: Session,
  path: string,
  parts: { letterhead?: Buffer; fields?: Record<string, string> }
) {
  const { token, name, sessionId } = await csrf(client, session, PAGE)
  let request = client
    .post(path)
    .header('host', hosts[session.area])
    .header('x-csrf-token', token)
    .header('accept', 'application/json')
    .withCookie(name, sessionId)
    .redirects(0)
  for (const [field, value] of Object.entries(parts.fields ?? {})) {
    request = request.field(field, value)
  }
  if (parts.letterhead) {
    request = request.file('letterhead', parts.letterhead, {
      filename: 'kop.png',
      contentType: 'image/png',
    })
  }
  const response = await request
  const next = (response.cookie(name)?.value as string) ?? sessionId
  return { response, session: { area: session.area, sessionId: next } as Session }
}

/** A JSON POST on the console, with the CSRF token of a console GET. */
async function postConsoleJson(
  client: ApiClient,
  session: Session,
  path: string,
  data: Record<string, unknown>
) {
  const { token, name, sessionId } = await csrf(client, session, '/')
  return client
    .post(path)
    .header('host', hosts[session.area])
    .header('x-csrf-token', token)
    .header('accept', 'application/json')
    .withCookie(name, sessionId)
    .json(data)
    .redirects(0)
}

/** A JSON POST as the Pengaturan sekolah page sends it. */
async function postPageJson(
  client: ApiClient,
  session: Session,
  path: string,
  data: Record<string, unknown>
) {
  const { token, name, sessionId } = await csrf(client, session, PAGE)
  const response = await client
    .post(path)
    .header('host', hosts[session.area])
    .header('x-csrf-token', token)
    .withCookie(name, sessionId)
    .json(data)
    .redirects(0)
  const next = (response.cookie(name)?.value as string) ?? sessionId
  return { response, session: { area: session.area, sessionId: next } as Session }
}

/** The status of a change request. */
async function statusOf(requestId: number) {
  const row = await db
    .connection('owner')
    .from('setting_change_requests')
    .where('id', requestId)
    .firstOrFail()
  return row.status as string
}

/** The note a closed request carries. */
async function noteOf(requestId: number) {
  const row = await db
    .connection('owner')
    .from('setting_change_requests')
    .where('id', requestId)
    .firstOrFail()
  return row.decision_note as string | null
}

const missingNote = () => i18nManager.locale('id').t('configuration.failed_note.letterhead_missing')

/** Two slow compile checks that hold both slots until they are killed after `timeoutMs`. */
function fillSlots(timeoutMs: number) {
  return Array.from({ length: 2 }, () =>
    compileTypst({ main: '#for i in range(1000000000) { }', data: {}, format: 'pdf', timeoutMs })
  )
}

/** Waits until `count` compiles wait in a lane of the queue. */
async function queued(lane: 'checks' | 'previews', count: number) {
  const until = Date.now() + 5000
  while (typstQueue()[lane] < count) {
    if (Date.now() > until) throw new Error(`No ${lane} waiting`)
    await new Promise((resolve) => setTimeout(resolve, 10))
  }
}

/** The stored letterhead files' keys, sorted. */
async function storedKeys() {
  const files = await listFiles('letterhead')
  return files.map((file) => file.key).sort()
}

function setup(group: Group) {
  group.each.setup(async () => {
    powerMatrix.reset()
    texts.clearCache()
    documentTemplates.clearCache()
    documentTemplates.setTtl(0)
    await limiter.clear(['memory'])
    await rm(app.makePath('tmp/test-storage/private/letterheads'), { recursive: true, force: true })
    const truncate = await testUtils.db('owner').truncate()
    await db.connection('owner').from('role_powers').delete()
    return async () => {
      powerMatrix.reset()
      documentTemplates.clearCache()
      documentTemplates.setTtl()
      await truncate()
    }
  })
}

test.group('Document templates | Typst compiler', (group) => {
  setup(group)

  test('the sample page compiles on both papers and fonts, with a letterhead, no unknown font', async ({
    assert,
  }) => {
    const school = await createSchool('SD Uji Cetak')
    const letterhead = await storedLetterhead(school)
    const bodies = {
      footer: documentFileDefaultOf(FOOTER_KEY) as never,
      signature: documentFileDefaultOf(SIGNATURE_KEY) as never,
      letterhead,
      signers: signers('Siti Aminah', 'Budi Santoso'),
    }
    for (const paper of ['a4', 'f4'] as const) {
      for (const font of ['arial', 'times_new_roman'] as const) {
        const result = await compileDocumentSample(
          { schoolId: school.id, bodies, print: { paper, font }, schoolName: 'SD Uji Cetak' },
          { format: 'pdf' }
        )
        assert.isTrue(result.ok, `${paper} ${font}`)
        if (!result.ok) continue
        assert.equal(result.bytes.subarray(0, 5).toString('latin1'), '%PDF-')
        assert.deepEqual(unknownFont(result.warnings), [], `${paper} ${font}`)
      }
    }
    const page = {
      schoolId: null,
      bodies: { ...bodies, letterhead: null, signers: null },
      print: { paper: 'a4', font: 'arial' } as const,
      schoolName: null,
    }
    const png = await compileDocumentSample(page, { format: 'png' })
    // A letterhead is read from the page's own school only.
    const borrowed = await compileDocumentSample(
      { ...page, schoolId: school.id + 1, bodies: { ...page.bodies, letterhead } },
      { format: 'pdf' }
    )
    assert.deepEqual(borrowed, { ok: false, refusal: 'compile_failed' })
    const national = await compileDocumentSample(
      { ...page, bodies: { ...page.bodies, letterhead } },
      { format: 'pdf' }
    )
    assert.deepEqual(national, { ok: false, refusal: 'compile_failed' })
    assert.isTrue(png.ok)
    if (png.ok) {
      assert.isTrue(png.bytes.subarray(0, 4).equals(PNG_SIGNATURE))
      assert.deepEqual(unknownFont(png.warnings), [])
    }
  }).timeout(60_000)

  test('a broken source, a package import, a bad file name and a timeout fail as compile_failed', async ({
    assert,
  }) => {
    const failed = { ok: false, refusal: 'compile_failed' }
    assert.deepEqual(
      await compileTypst({ main: '#let x = (', data: {}, format: 'pdf' }),
      failed as never
    )
    assert.deepEqual(
      await compileTypst({ main: '#import "@preview/x:0.1.0": *', data: {}, format: 'pdf' }),
      failed as never
    )
    assert.deepEqual(
      await compileTypst({
        main: 'Halo',
        files: { '../frame.typ': 'x' },
        data: {},
        format: 'pdf',
      }),
      failed as never
    )
    const started = Date.now()
    assert.deepEqual(
      await compileTypst({
        main: '#for i in range(1000000000) { }',
        data: {},
        format: 'pdf',
        timeoutMs: 300,
      }),
      failed as never
    )
    assert.isBelow(Date.now() - started, 10_000)
    const fine = await compileTypst({ main: 'Halo', data: {}, format: 'pdf' })
    assert.isTrue(fine.ok)
  }).timeout(30_000)

  test('a compile waits for a slot a limited time, and a full queue refuses at once', async ({
    assert,
  }) => {
    const slow = () =>
      compileTypst({
        main: '#for i in range(1000000000) { }',
        data: {},
        format: 'pdf',
        timeoutMs: 1500,
      })
    const running = [slow(), slow()]
    const started = Date.now()
    const tooLong = await compileTypst({ main: 'Halo', data: {}, format: 'pdf', waitMs: 100 })
    assert.deepEqual(tooLong, { ok: false, refusal: 'compile_busy' })
    assert.isBelow(Date.now() - started, 1000)

    const waiting = Array.from({ length: 8 }, () =>
      compileTypst({ main: 'Halo', data: {}, format: 'pdf', waitMs: 10_000 })
    )
    const refusedAt = Date.now()
    const full = await compileTypst({ main: 'Halo', data: {}, format: 'pdf' })
    assert.deepEqual(full, { ok: false, refusal: 'compile_busy' })
    assert.isBelow(Date.now() - refusedAt, 500)

    await Promise.all(running)
    const results = await Promise.all(waiting)
    assert.isTrue(results.every((result) => result.ok))
  }).timeout(30_000)
})

test.group('Document templates | Typst queue', (group) => {
  setup(group)

  test('one preview per account at a time; checks go ahead of waiting previews', async ({
    assert,
  }) => {
    const preview = (account: string, waitMs = 10_000) =>
      compileTypst({ main: 'Halo', data: {}, format: 'pdf', waitMs, account, preview: true })
    const running = fillSlots(1500)
    const first = preview('staff_1')
    await queued('previews', 1)
    assert.deepEqual(await preview('staff_1'), { ok: false, refusal: 'compile_busy' })
    const other = preview('staff_2')
    await queued('previews', 2)
    await Promise.all(running)
    const ended = await Promise.all([first, other])
    assert.isTrue(ended.every((result) => result.ok))
    // Free again once the first ended.
    const again = await preview('staff_1')
    assert.isTrue(again.ok)

    // A check queued after a preview runs before it.
    const order: string[] = []
    const short = compileTypst({
      main: '#for i in range(1000000000) { }',
      data: {},
      format: 'pdf',
      timeoutMs: 800,
    })
    const long = compileTypst({
      main: '#for i in range(1000000000) { }',
      data: {},
      format: 'pdf',
      timeoutMs: 4000,
    })
    const waitingPreview = preview('school_user_1').then((result) => {
      order.push('preview')
      return result
    })
    await queued('previews', 1)
    const waitingCheck = compileTypst({
      main: 'Halo',
      data: {},
      format: 'pdf',
      waitMs: 10_000,
    }).then((result) => {
      order.push('check')
      return result
    })
    await queued('checks', 1)
    const results = await Promise.all([waitingCheck, waitingPreview, short, long])
    assert.isTrue(results[0].ok && results[1].ok)
    assert.deepEqual(order, ['check', 'preview'])
  }).timeout(30_000)

  test('one compile check per account at a time; its preview and other accounts go on', async ({
    assert,
  }) => {
    const compile = (account: string, preview = false) =>
      compileTypst({ main: 'Halo', data: {}, format: 'pdf', waitMs: 10_000, account, preview })
    const running = fillSlots(1500)
    const first = compile('school_user_1')
    await queued('checks', 1)
    assert.deepEqual(await compile('school_user_1'), { ok: false, refusal: 'compile_busy' })
    const preview = compile('school_user_1', true)
    const other = compile('school_user_2')
    await queued('checks', 2)
    await queued('previews', 1)
    await Promise.all(running)
    const results = await Promise.all([first, preview, other])
    assert.isTrue(results.every((result) => result.ok))
  }).timeout(30_000)

  test('previews wait in at most eight places; a check still finds one', async ({ assert }) => {
    const running = fillSlots(2000)
    const previews = Array.from({ length: 8 }, (_, index) =>
      compileTypst({
        main: 'Halo',
        data: {},
        format: 'pdf',
        waitMs: 20_000,
        account: `staff_${index}`,
        preview: true,
      })
    )
    await queued('previews', 8)
    const refused = await compileTypst({
      main: 'Halo',
      data: {},
      format: 'pdf',
      account: 'staff_9',
      preview: true,
    })
    assert.deepEqual(refused, { ok: false, refusal: 'compile_busy' })
    const check = compileTypst({ main: 'Halo', data: {}, format: 'pdf', waitMs: 20_000 })
    await queued('checks', 1)
    await Promise.all(running)
    const results = await Promise.all([check, ...previews])
    assert.isTrue(results.every((result) => result.ok))
  }).timeout(30_000)
})

test.group('Document templates | change flow', (group) => {
  setup(group)

  test('an operator waits for the principal; the principal applies at once; the stamp reprints', async ({
    assert,
  }) => {
    const school = await createSchool('SD Uji Kop')
    const elsewhere = await createSchool('SD Lain')
    const operator = await createMember(school, 'operator')
    const principal = await createMember(school, 'principal')
    const asOperator = memberOf(school, operator.user.id, 'operator')
    const asPrincipal = memberOf(school, principal.user.id, 'principal')

    const summary = await summarize(asOperator, [save(SIGNERS_KEY, at(school), signers('Siti'))])
    assert.equal(summary.items[0].subject, 'template')
    assert.equal(summary.route, 'pending_principal')
    const sent = await propose(asOperator, [save(SIGNERS_KEY, at(school), signers('Siti'))], {})
    assert.equal(sent.status, 'pending_principal')
    assert.lengthOf(await versions(SIGNERS_KEY), 0)
    const decided = await decideAsPrincipal(asPrincipal, sent.requestId!, { approve: true })
    assert.equal(decided.status, 'applied')

    const letterhead = await storedLetterhead(school)
    const own = await propose(asPrincipal, [save(LETTERHEAD_KEY, at(school), letterhead)], {})
    assert.equal(own.status, 'applied')

    const set = await documentTemplates.forSchool(school.id)
    assert.deepEqual(set.signers, signers('Siti'))
    assert.deepEqual(set.letterhead, letterhead)
    assert.deepEqual(set.footer, documentFileDefaultOf(FOOTER_KEY) as never)
    assert.equal(set.stamp[FOOTER_KEY], `default:${documentDefaultHashOf(FOOTER_KEY)}`)
    const stored = await versions(SIGNERS_KEY)
    assert.deepEqual(
      stored.map((row) => [Number(row.school_id), row.version, row.status]),
      [[school.id, 1, 'active']]
    )
    assert.equal(set.stamp[SIGNERS_KEY], Number(stored[0].id))

    // Another school sees none of it.
    const other = await documentTemplates.forSchool(elsewhere.id)
    assert.isNull(other.signers)
    assert.isNull(other.letterhead)
    assert.equal(other.stamp[SIGNERS_KEY], 'none')

    // A new version: the stamp still reprints the old one; another school's stamp gets none.
    await propose(asPrincipal, [save(SIGNERS_KEY, at(school), signers('Siti Aminah'))], {})
    documentTemplates.clearCache()
    const current = await documentTemplates.forSchool(school.id)
    assert.deepEqual(current.signers, signers('Siti Aminah'))
    const reprint = await documentTemplates.forSchool(school.id, { stamp: set.stamp })
    assert.deepEqual(reprint.signers, signers('Siti'))
    assert.deepEqual(reprint.letterhead, letterhead)
    const borrowed = await documentTemplates.forSchool(elsewhere.id, { stamp: set.stamp })
    assert.isNull(borrowed.signers)
    assert.isNull(borrowed.letterhead)

    // Staff never see a school's letterhead or signers in the console's history.
    const owner = await createStaff(['owner'])
    const history = await consoleHistory(owner, { subject: 'template' })
    assert.deepEqual(history.versions, [])
    for (const key of [SIGNERS_KEY, LETTERHEAD_KEY]) {
      const filtered = await consoleHistory(owner, { subject: 'template', key })
      assert.deepEqual(filtered.versions, [])
    }

    // Reset by the principal: no signers again.
    const cleared = await propose(
      asPrincipal,
      [{ subject: 'template', key: SIGNERS_KEY, target: at(school), clear: true }],
      {}
    )
    assert.equal(cleared.status, 'applied')
    documentTemplates.clearCache()
    const none = await documentTemplates.forSchool(school.id)
    assert.isNull(none.signers)
  }).timeout(60_000)

  test('a school changes only its own; staff never a school; rules and compile refuse', async ({
    assert,
  }) => {
    const school = await createSchool('SD Uji Hak')
    const elsewhere = await createSchool('SD Lain')
    const operator = await createMember(school, 'operator')
    const teacher = await createMember(school, 'teacher')
    const asOperator = memberOf(school, operator.user.id, 'operator')
    const owner = await createStaff(['owner'])

    assert.equal(
      await refusal(() =>
        summarize(asOperator, [save(SIGNERS_KEY, at(elsewhere), signers('Siti'))])
      ),
      'out_of_scope'
    )
    assert.equal(
      await refusal(() =>
        summarize(
          {
            kind: 'school',
            schoolId: school.id,
            userId: teacher.user.id,
            role: 'teacher',
          } as never,
          [save(SIGNERS_KEY, at(school), signers('Siti'))]
        )
      ),
      'no_power'
    )
    assert.equal(
      await refusal(() =>
        summarize(asOperator, [save(FOOTER_KEY, GLOBAL, { text: 'Halaman {halaman}' })])
      ),
      'no_power'
    )
    assert.equal(
      await refusal(() =>
        summarize(staffOf(owner), [save(SIGNERS_KEY, at(school), signers('Siti'))])
      ),
      'no_power'
    )
    assert.equal(
      await refusal(() =>
        summarize(staffOf(owner), [save(FOOTER_KEY, at(school), { text: 'Halaman {halaman}' })])
      ),
      'level_not_allowed'
    )
    assert.equal(
      await refusal(() => summarize(asOperator, [save(SIGNERS_KEY, at(school), signers('S'))])),
      'copy_check'
    )

    // A letterhead names a file of its own school only.
    const theirs = await storedLetterhead(elsewhere, 0x44)
    assert.equal(
      await refusal(() => summarize(asOperator, [save(LETTERHEAD_KEY, at(school), theirs)])),
      'invalid_value'
    )

    // A second open item on the same target is refused before anything compiles.
    const first = await propose(asOperator, [save(SIGNERS_KEY, at(school), signers('Siti'))], {})
    assert.equal(first.status, 'pending_principal')
    assert.equal(
      await refusal(() =>
        propose(asOperator, [save(SIGNERS_KEY, at(school), signers('Siti Aminah'))], {})
      ),
      'already_open'
    )

    // A letterhead whose file is gone is refused at propose as missing.
    const gone = await storedLetterhead(school)
    await rm(app.makePath('tmp/test-storage/private', gone.file.path), { force: true })
    assert.equal(
      await refusal(() => propose(asOperator, [save(LETTERHEAD_KEY, at(school), gone)], {})),
      'letterhead_missing'
    )
    assert.lengthOf(await versions(LETTERHEAD_KEY), 0)
  }).timeout(60_000)

  test('a full compile queue refuses with compile_busy and leaves the request open', async ({
    assert,
  }) => {
    const school = await createSchool('SD Uji Antre')
    const operator = await createMember(school, 'operator')
    const principal = await createMember(school, 'principal')
    const asOperator = memberOf(school, operator.user.id, 'operator')
    const asPrincipal = memberOf(school, principal.user.id, 'principal')
    const waiting = await propose(asOperator, [save(SIGNERS_KEY, at(school), signers('Siti'))], {})
    const closed = await propose(
      asOperator,
      [save(LETTERHEAD_KEY, at(school), await storedLetterhead(school))],
      {}
    )
    await decideAsPrincipal(asPrincipal, closed.requestId!, { approve: false })
    const spare = await storedLetterhead(school, 0x55)

    // Two slow compiles hold the slots and eight wait: the queue is full.
    const running = fillSlots(4000)
    const waitingChecks = Array.from({ length: 8 }, () =>
      compileTypst({ main: 'Halo', data: {}, format: 'pdf', waitMs: 20_000 })
    )
    await queued('checks', 8)
    assert.equal(
      await refusal(() => decideAsPrincipal(asPrincipal, waiting.requestId!, { approve: true })),
      'compile_busy'
    )
    assert.equal(
      await refusal(() => propose(asPrincipal, [save(LETTERHEAD_KEY, at(school), spare)], {})),
      'compile_busy'
    )
    // A closed request costs no compile: skipped, not refused.
    const skipped = await decideAsPrincipal(asPrincipal, closed.requestId!, { approve: true })
    assert.equal(skipped.status, 'skipped')
    await Promise.all([...running, ...waitingChecks])

    // Nothing changed: the request still waits and applies once there is room.
    assert.equal(await statusOf(waiting.requestId!), 'pending_principal')
    assert.lengthOf(await versions(SIGNERS_KEY), 0)
    const decided = await decideAsPrincipal(asPrincipal, waiting.requestId!, { approve: true })
    assert.equal(decided.status, 'applied')
  }).timeout(60_000)

  test('a scheduled change applies when due; a full queue leaves it scheduled; a gone file fails', async ({
    assert,
  }) => {
    const school = await createSchool('SD Uji Jadwal')
    const principal = await createMember(school, 'principal')
    const asPrincipal = memberOf(school, principal.user.id, 'principal')
    const startsAt = new Date(Date.now() + 60 * 60 * 1000)
    const due = new Date(startsAt.getTime() + 1000)
    const planned = await propose(asPrincipal, [save(SIGNERS_KEY, at(school), signers('Siti'))], {
      startsAt,
    })
    assert.equal(planned.status, 'scheduled')
    assert.deepEqual(await applyScheduledChanges(new Date()), [])

    // No room to compile when it is due: skipped, still scheduled for the next run.
    const running = fillSlots(4000)
    const waitingChecks = Array.from({ length: 8 }, () =>
      compileTypst({ main: 'Halo', data: {}, format: 'pdf', waitMs: 20_000 })
    )
    await queued('checks', 8)
    assert.deepEqual(await applyScheduledChanges(due), [
      { requestId: planned.requestId!, status: 'skipped' },
    ])
    await Promise.all([...running, ...waitingChecks])
    assert.equal(await statusOf(planned.requestId!), 'scheduled')
    assert.lengthOf(await versions(SIGNERS_KEY), 0)

    // With room it compiles and applies.
    assert.deepEqual(await applyScheduledChanges(due), [
      { requestId: planned.requestId!, status: 'applied' },
    ])
    assert.equal(await statusOf(planned.requestId!), 'applied')
    assert.lengthOf(await versions(SIGNERS_KEY), 1)
    documentTemplates.clearCache()
    const applied = await documentTemplates.forSchool(school.id)
    assert.deepEqual(applied.signers, signers('Siti'))

    // A letterhead whose file is gone by then: the request fails as missing.
    const letterhead = await storedLetterhead(school)
    const later = await propose(asPrincipal, [save(LETTERHEAD_KEY, at(school), letterhead)], {
      startsAt,
    })
    assert.equal(later.status, 'scheduled')
    await rm(app.makePath('tmp/test-storage/private', letterhead.file.path), { force: true })
    assert.deepEqual(await applyScheduledChanges(due), [
      { requestId: later.requestId!, status: 'failed' },
    ])
    assert.equal(await statusOf(later.requestId!), 'failed')
    assert.equal(await noteOf(later.requestId!), missingNote())
    assert.lengthOf(await versions(LETTERHEAD_KEY), 0)
  }).timeout(60_000)

  test('a letterhead whose file is gone by the decision fails as missing', async ({ assert }) => {
    const school = await createSchool('SD Uji Hilang')
    const operator = await createMember(school, 'operator')
    const principal = await createMember(school, 'principal')
    const letterhead = await storedLetterhead(school)
    const asked = await propose(
      memberOf(school, operator.user.id, 'operator'),
      [save(LETTERHEAD_KEY, at(school), letterhead)],
      {}
    )
    assert.equal(asked.status, 'pending_principal')
    await rm(app.makePath('tmp/test-storage/private', letterhead.file.path), { force: true })
    const decided = await decideAsPrincipal(
      memberOf(school, principal.user.id, 'principal'),
      asked.requestId!,
      { approve: true }
    )
    assert.equal(decided.status, 'failed')
    assert.equal(await noteOf(asked.requestId!), missingNote())
    assert.lengthOf(await versions(LETTERHEAD_KEY), 0)
  }).timeout(60_000)

  test('one compile check per account: a second proposal or decision meanwhile is busy', async ({
    assert,
  }) => {
    const school = await createSchool('SD Uji Satu Akun')
    const operator = await createMember(school, 'operator')
    const principal = await createMember(school, 'principal')
    const asPrincipal = memberOf(school, principal.user.id, 'principal')
    const asked = await propose(
      memberOf(school, operator.user.id, 'operator'),
      [save(SIGNERS_KEY, at(school), signers('Siti'))],
      {}
    )
    const spare = await storedLetterhead(school)

    // The principal's decision waits for a slot; the same account's next check is refused.
    const running = fillSlots(3000)
    const first = decideAsPrincipal(asPrincipal, asked.requestId!, { approve: true })
    await queued('checks', 1)
    assert.equal(
      await refusal(() => decideAsPrincipal(asPrincipal, asked.requestId!, { approve: true })),
      'compile_busy'
    )
    assert.equal(
      await refusal(() => propose(asPrincipal, [save(LETTERHEAD_KEY, at(school), spare)], {})),
      'compile_busy'
    )
    // A staff member's proposal meanwhile is not held back by it, but by its own.
    const admin = await createStaff(['admin'])
    const footer = { text: 'Halaman {halaman}' }
    const staffFirst = propose(staffOf(admin), [save(FOOTER_KEY, GLOBAL, footer)], {})
    await queued('checks', 2)
    assert.equal(
      await refusal(() => propose(staffOf(admin), [save(FOOTER_KEY, GLOBAL, footer)], {})),
      'compile_busy'
    )
    await Promise.all(running)
    const decided = await first
    assert.equal(decided.status, 'applied')
    const sent = await staffFirst
    assert.equal(sent.status, 'pending_owner')
    assert.lengthOf(await versions(SIGNERS_KEY), 1)
  }).timeout(60_000)

  test('a frame part from Tim SIGRAK waits for Pemilik; Pemilik applies; history shows it', async ({
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const support = await createStaff(['support'])
    const footer = { text: 'Halaman {halaman} dari {jumlah_halaman}' }

    assert.equal(
      await refusal(() => summarize(staffOf(support), [save(FOOTER_KEY, GLOBAL, footer)])),
      'no_power'
    )
    const sent = await propose(staffOf(admin), [save(FOOTER_KEY, GLOBAL, footer)], {
      reason: 'Uji',
    })
    assert.equal(sent.status, 'pending_owner')
    assert.lengthOf(await versions(FOOTER_KEY), 0)
    const [decided] = await decideAsOwner(owner, [sent.requestId!], {
      approve: true,
      code: await freshOwnerCode(owner),
    })
    assert.equal(decided.status, 'applied')
    const stored = await versions(FOOTER_KEY)
    assert.deepEqual(
      stored.map((row) => [row.school_id, row.part, row.version, row.status, row.default_hash]),
      [[null, 'footer', 1, 'active', documentDefaultHashOf(FOOTER_KEY)]]
    )
    const school = await createSchool('SD Uji Bingkai')
    const atSchool = await documentTemplates.forSchool(school.id)
    const national = await documentTemplates.forSchool(null)
    assert.deepEqual(atSchool.footer, footer)
    assert.deepEqual(national.footer, footer)

    const history = await consoleHistory(owner, { subject: 'template', key: FOOTER_KEY })
    assert.deepEqual(
      history.versions.map((version) => [version.version, version.templateName]),
      [[1, templateNameKey(FOOTER_KEY)]]
    )
  }).timeout(60_000)
})

test.group('Document templates | prune', (group) => {
  setup(group)

  test('removes old letterhead files no version or open request names', async ({ assert }) => {
    const school = await createSchool('SD Uji Rapi')
    const principal = await createMember(school, 'principal')
    const used = await storedLetterhead(school, 0x11)
    const waiting = await storedLetterhead(school, 0x22)
    const unused = await storedLetterhead(school, 0x33)
    await propose(
      memberOf(school, principal.user.id, 'principal'),
      [save(LETTERHEAD_KEY, at(school), used)],
      {}
    )
    const operator = await createMember(school, 'operator')
    const asked = await propose(
      memberOf(school, operator.user.id, 'operator'),
      [save(LETTERHEAD_KEY, at(school), waiting)],
      {}
    )
    assert.equal(asked.status, 'pending_principal')

    // Fresh files stay, whatever names them; under a day old too.
    assert.equal(await pruneLetterheads(), 0)
    const hour = 3600 * 1000
    assert.equal(await pruneLetterheads(new Date(Date.now() + 23 * hour)), 0)
    assert.lengthOf(await listFiles('letterhead'), 3)
    // More than a day old: only the file nothing names goes.
    assert.equal(await pruneLetterheads(new Date(Date.now() + 25 * hour)), 1)
    const files = await listFiles('letterhead')
    const left = files.map((file) => file.key).sort()
    assert.deepEqual(left, [used.file.path, waiting.file.path].sort())
    assert.notInclude(left, unused.file.path)
  }).timeout(60_000)
})

test.group('Document templates | Templat console', (group) => {
  setup(group)

  test('the document kind lists the frame parts; the editor and preview work', async ({
    client,
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const session = await signIn(client, 'admin', owner.email)

    const list = await inertiaPage(client, session, '/templat?kind=document')
    const props = list.inertiaProps as any
    assert.deepEqual(props.filters, { q: '', channel: '', kind: 'document' })
    assert.deepEqual(
      props.rows.map((row: any) => [row.key, row.kind, row.channel, row.source, row.status]),
      [
        [FOOTER_KEY, 'document', null, 'default', null],
        [SIGNATURE_KEY, 'document', null, 'default', null],
      ]
    )
    assert.isTrue(props.kinds.find((kind: any) => kind.kind === 'document').available)

    const editor = await inertiaPage(client, session, `/templat/${FOOTER_KEY}`)
    const detail = editor.inertiaProps as any
    assert.equal(detail.template.kind, 'document')
    assert.isNull(detail.template.channel)
    assert.deepEqual(detail.template.defaultBody, documentFileDefaultOf(FOOTER_KEY))
    assert.deepEqual(
      detail.template.fields.map((field: any) => [field.name, field.required]),
      [
        ['nama_sekolah', false],
        ['tanggal_cetak', false],
        ['halaman', true],
        ['jumlah_halaman', false],
      ]
    )
    assert.deepEqual(detail.previewRecords, [])
    assert.equal(detail.target.level, 'global')

    const preview = await postConsoleJson(client, session, '/templat/pratinjau', {
      key: FOOTER_KEY,
      body: { text: 'Halaman {halaman}' },
    })
    assert.equal(preview.status(), 200)
    assert.match(preview.body().image, /^data:image\/png;base64,/)
    assert.isFalse(preview.body().withRecord)
    const bad = await postConsoleJson(client, session, '/templat/pratinjau', {
      key: FOOTER_KEY,
      body: { text: 'Tanpa halaman' },
    })
    assert.equal(bad.status(), 422)
    assert.equal(bad.body().problems[0].rule, 'required_field')

    // A school's letterhead and signers are never on the console.
    const school = await postConsoleJson(client, session, '/templat/periksa', {
      key: SIGNERS_KEY,
      body: signers('Siti'),
    })
    assert.equal(school.status(), 422)
    assert.isUndefined(school.body().problems)
  }).timeout(60_000)

  test('one preview per account at a time', async ({ client, assert }) => {
    const owner = await createStaff(['owner'])
    const session = await signIn(client, 'admin', owner.email)
    const body = { key: FOOTER_KEY, body: { text: 'Halaman {halaman}' } }
    const running = fillSlots(3000)
    const first = postConsoleJson(client, session, '/templat/pratinjau', body)
    await queued('previews', 1)
    const second = await postConsoleJson(client, session, '/templat/pratinjau', body)
    assert.equal(second.status(), 422)
    assert.deepEqual(
      second.body().problems.map((problem: any) => problem.rule),
      ['compile_busy']
    )
    // Another account is not held back by it.
    const admin = await createStaff(['admin'])
    const other = await signIn(client, 'admin', admin.email)
    const third = postConsoleJson(client, other, '/templat/pratinjau', body)
    await queued('previews', 2)
    const [done, alsoDone] = await Promise.all([first, third])
    assert.equal(done.status(), 200)
    assert.equal(alsoDone.status(), 200)
    await Promise.all(running)
  }).timeout(60_000)
})

test.group('Document templates | Kop dan tanda tangan', (group) => {
  setup(group)

  test('the page, a preview, a letterhead to the Ringkasan and the image route', async ({
    client,
    assert,
  }) => {
    const school = await createSchool('SD Uji Halaman')
    const elsewhere = await createSchool('SD Lain')
    const operator = await createMember(school, 'operator')
    let session = await signIn(client, 'app', operator.user.email)

    const page = await inertiaPage(client, session, PAGE)
    assert.equal(page.status(), 200)
    const props = page.inertiaProps as any
    assert.isNull(props.letterhead)
    assert.deepEqual(props.signers, { signers: [], version: null })
    assert.deepEqual(props.pending, { letterhead: false, signers: false })
    assert.deepEqual(props.rules, {
      minWidth: 2000,
      minRatio: 4,
      maxRatio: 8,
      maxBytes: 2097152,
      maxWidth: 8000,
      types: ['image/png', 'image/jpeg'],
    })
    assert.deepEqual(props.print, { paper: 'a4', font: 'arial' })
    assert.deepEqual(props.can, { propose: true, approve: false })
    assert.equal(props.headTitle, 'Kepala Sekolah')

    const image = pngImage(2400, 400)
    const preview = await postMultipart(client, session, `${PAGE}/pratinjau`, {
      letterhead: image,
      fields: { signers: JSON.stringify(signers('Siti').signers) },
    })
    assert.equal(preview.response.status(), 200)
    assert.match(preview.response.body().image, /^data:image\/png;base64,/)
    session = preview.session
    // A preview stores nothing.
    assert.lengthOf(await listFiles('letterhead'), 0)

    const narrow = await postMultipart(client, session, `${PAGE}/pratinjau`, {
      letterhead: pngImage(1000, 200),
      fields: { signers: JSON.stringify(signers('S').signers) },
    })
    assert.equal(narrow.response.status(), 422)
    assert.deepEqual(
      narrow.response.body().problems.map((problem: any) => [problem.path, problem.rule]),
      [
        ['letterhead', 'image_too_narrow'],
        ['signers.0.name', 'name_too_short'],
      ]
    )

    const refused = await postMultipart(client, session, '/pengaturan-sekolah/kop', {
      letterhead: Buffer.from('bukan gambar'),
    })
    assert.equal(refused.response.header('location'), PAGE)
    const refusedPage = await inertiaPage(client, refused.session, PAGE)
    assert.isString((refusedPage.inertiaProps.errors as any).letterhead)

    const drafted = await postMultipart(client, refused.session, '/pengaturan-sekolah/kop', {
      letterhead: image,
    })
    assert.equal(drafted.response.header('location'), SUMMARY)
    session = drafted.session
    const summary = await inertiaPage(client, session, SUMMARY)
    const item = (summary.inertiaProps as any).items[0]
    assert.equal(item.subject, 'template')
    assert.equal(item.templateName, templateNameKey(LETTERHEAD_KEY))
    assert.isNull(item.current)
    assert.match(item.next.imageUrl, /^\/pengaturan-sekolah\/kop\/[0-9a-f]{64}\/gambar$/)

    // The draft's image is served to its member, never cached.
    const served = await visit(client, 'app', item.next.imageUrl, cookieOf(session))
    assert.equal(served.status(), 200)
    assert.equal(served.header('cache-control'), 'private, no-store')
    assert.equal(served.header('content-type'), 'image/png')
    assert.equal(served.header('content-disposition'), 'inline; filename="kop.png"')

    const confirmed = await postForm(client, session, SUMMARY, {}, SUMMARY)
    assert.equal(confirmed.response.header('location'), '/pengaturan-sekolah')
    session = confirmed.session
    const waiting = await inertiaPage(client, session, PAGE)
    assert.deepEqual((waiting.inertiaProps as any).pending, { letterhead: true, signers: false })
    // The waiting item's image is still served at the school.
    const stillServed = await visit(client, 'app', item.next.imageUrl, cookieOf(session))
    assert.equal(stillServed.status(), 200)
    assert.equal(stillServed.header('content-disposition'), 'inline; filename="kop.png"')

    // Another school's member never gets it.
    const stranger = await createMember(elsewhere, 'principal')
    const strangerSession = await signIn(client, 'app', stranger.user.email)
    const hidden = await visit(client, 'app', item.next.imageUrl, cookieOf(strangerSession))
    assert.equal(hidden.status(), 404)

    // Signers with a field error come back on the field.
    const badSigners = await postForm(
      client,
      session,
      '/pengaturan-sekolah/penanda-tangan',
      { signers: JSON.stringify(signers('Siti', 'B')) },
      PAGE
    )
    assert.equal(badSigners.response.header('location'), PAGE)
    const errorsPage = await inertiaPage(client, badSigners.session, PAGE)
    assert.isString((errorsPage.inertiaProps.errors as any)['signers.1.name'])
    const goodSigners = await postForm(
      client,
      badSigners.session,
      '/pengaturan-sekolah/penanda-tangan',
      { signers: JSON.stringify(signers('Siti Aminah')) },
      PAGE
    )
    assert.equal(goodSigners.response.header('location'), SUMMARY)
  }).timeout(60_000)

  test('an upload is stored without metadata; a new draft keeps the old file; drafts merge', async ({
    client,
    assert,
  }) => {
    const school = await createSchool('SD Uji Unggah')
    const operator = await createMember(school, 'operator')
    let session = await signIn(client, 'app', operator.user.email)

    // A settings draft first; a letterhead joins it on the Ringkasan.
    const setting = await postPageJson(client, session, '/pengaturan-sekolah/ubah', {
      items: [{ key: 'print.paper', value: 'f4' }],
    })
    assert.equal(setting.response.header('location'), SUMMARY)
    session = setting.session

    const plain = pngImage(2400, 400, 0x99)
    const tagged = withPngChunks(plain, [
      ['tEXt', 'Author\0Contoh Penulis'],
      ['eXIf', 'MM\0*GPS contoh'],
    ])
    const first = await postMultipart(client, session, '/pengaturan-sekolah/kop', {
      letterhead: tagged,
    })
    assert.equal(first.response.header('location'), SUMMARY)
    session = first.session
    const [firstKey] = await storedKeys()
    const stored = await readFile(app.makePath('tmp/test-storage/private', firstKey))
    // Stored without its metadata, named by the hash of the stored bytes.
    assert.deepEqual(stored, plain)
    assert.include(firstKey, createHash('sha256').update(plain).digest('hex'))
    assert.deepEqual(stored, stripImageMetadata(tagged, 'image/png'))

    const signersDraft = await postForm(
      client,
      session,
      '/pengaturan-sekolah/penanda-tangan',
      { signers: JSON.stringify(signers('Siti Aminah')) },
      PAGE
    )
    session = signersDraft.session
    const summary = await inertiaPage(client, session, SUMMARY)
    assert.deepEqual(
      (summary.inertiaProps as any).items.map((item: any) => item.key),
      ['print.paper', LETTERHEAD_KEY, SIGNERS_KEY]
    )
    // "Lanjut ke ringkasan" on the Pengaturan tab keeps the letterhead and signers.
    const again = await postPageJson(client, session, '/pengaturan-sekolah/ubah', {
      items: [{ key: 'print.paper', value: 'f4' }],
    })
    session = again.session
    const kept = await inertiaPage(client, session, SUMMARY)
    assert.deepEqual(
      (kept.inertiaProps as any).items.map((item: any) => item.key),
      [LETTERHEAD_KEY, SIGNERS_KEY, 'print.paper']
    )

    // A new upload replaces the letterhead in the draft; the old file stays for the prune.
    const second = await postMultipart(client, session, '/pengaturan-sekolah/kop', {
      letterhead: pngImage(2400, 400, 0x77),
    })
    session = second.session
    const keys = await storedKeys()
    assert.lengthOf(keys, 2)
    assert.include(keys, firstKey)
    const merged = await inertiaPage(client, session, SUMMARY)
    assert.deepEqual(
      (merged.inertiaProps as any).items.map((item: any) => item.key),
      [SIGNERS_KEY, 'print.paper', LETTERHEAD_KEY]
    )
    // A file an open request names stays when the draft moves on, and so does every other.
    const requested = pngImage(2400, 400, 0x66)
    const third = await postMultipart(client, session, '/pengaturan-sekolah/kop', {
      letterhead: requested,
    })
    session = third.session
    const confirmed = await postForm(client, session, SUMMARY, {}, SUMMARY)
    session = confirmed.session
    const fourth = await postMultipart(client, session, '/pengaturan-sekolah/kop', {
      letterhead: pngImage(2400, 400, 0x44),
    })
    session = fourth.session
    const fifth = await postMultipart(client, session, '/pengaturan-sekolah/kop', {
      letterhead: pngImage(2400, 400, 0x33),
    })
    session = fifth.session
    assert.lengthOf(await storedKeys(), 5)
    // A day later the prune keeps only the file the open request names.
    assert.equal(await pruneLetterheads(new Date(Date.now() + 25 * 3600 * 1000)), 4)
    const left = await storedKeys()
    assert.lengthOf(left, 1)
    assert.include(left[0], createHash('sha256').update(requested).digest('hex'))

    // Over 2 MB: refused by its size, before it is read.
    const big = Buffer.concat([pngImage(2400, 400), Buffer.alloc(2 * 1024 * 1024)])
    const tooBig = await postMultipart(client, session, `${PAGE}/pratinjau`, { letterhead: big })
    assert.equal(tooBig.response.status(), 422)
    assert.deepEqual(
      tooBig.response.body().problems.map((problem: any) => [problem.path, problem.rule]),
      [['letterhead', 'image_too_big']]
    )
    session = tooBig.session

    // Ten uploads an hour per account (five sent above): the eleventh is refused.
    for (let sent = 5; sent < 10; sent++) {
      const refused = await postMultipart(client, session, '/pengaturan-sekolah/kop', {
        letterhead: Buffer.from('bukan gambar'),
      })
      assert.equal(refused.response.header('location'), PAGE, `upload ${sent + 1}`)
      session = refused.session
    }
    const limited = await postMultipart(client, session, '/pengaturan-sekolah/kop', {
      letterhead: pngImage(2400, 400, 0x22),
    })
    assert.equal(limited.response.status(), 429)
  }).timeout(60_000)

  test('a rotated image is refused; a preview compiles the stripped bytes; a closed request is not served', async ({
    client,
    assert,
  }) => {
    const school = await createSchool('SD Uji Putar')
    const operator = await createMember(school, 'operator')
    const principal = await createMember(school, 'principal')
    let session = await signIn(client, 'app', operator.user.email)

    // EXIF orientation 3 (upside down): refused, never stored.
    const exif = Buffer.alloc(26)
    exif.write('MM', 0, 'latin1')
    exif.writeUInt16BE(42, 2)
    exif.writeUInt32BE(8, 4)
    exif.writeUInt16BE(1, 8)
    exif.writeUInt16BE(0x0112, 10)
    exif.writeUInt16BE(3, 12)
    exif.writeUInt32BE(1, 14)
    exif.writeUInt16BE(3, 18)
    const rotated = withPngChunks(pngImage(2400, 400), [['eXIf', exif.toString('latin1')]])
    const refused = await postMultipart(client, session, `${PAGE}/pratinjau`, {
      letterhead: rotated,
    })
    assert.equal(refused.response.status(), 422)
    assert.deepEqual(
      refused.response.body().problems.map((problem: any) => [problem.path, problem.rule]),
      [['letterhead', 'image_rotated']]
    )
    session = refused.session
    const notStored = await postMultipart(client, session, '/pengaturan-sekolah/kop', {
      letterhead: rotated,
    })
    assert.equal(notStored.response.header('location'), PAGE)
    session = notStored.session
    assert.deepEqual(await storedKeys(), [])

    // An unknown critical chunk makes Typst refuse the raw bytes; stripped, the page compiles.
    const critical = withPngChunks(pngImage(2400, 400), [['ABCD', 'xyz']])
    const raw = await compileDocumentSample(
      {
        schoolId: school.id,
        bodies: {
          footer: documentFileDefaultOf(FOOTER_KEY) as never,
          signature: documentFileDefaultOf(SIGNATURE_KEY) as never,
          letterhead: {
            file: {
              path: '',
              sha256: '',
              mime: 'image/png',
              width: 2400,
              height: 400,
              bytes: critical.length,
            },
          },
          signers: null,
        },
        print: { paper: 'a4', font: 'arial' },
        schoolName: null,
      },
      { format: 'png', letterheadBytes: critical }
    )
    assert.deepEqual(raw, { ok: false, refusal: 'compile_failed' })
    const preview = await postMultipart(client, session, `${PAGE}/pratinjau`, {
      letterhead: critical,
    })
    assert.equal(preview.response.status(), 200)
    session = preview.session

    // A closed request's image is no longer served.
    const drafted = await postMultipart(client, session, '/pengaturan-sekolah/kop', {
      letterhead: pngImage(2400, 400, 0x88),
    })
    session = drafted.session
    const summary = await inertiaPage(client, session, SUMMARY)
    const imageUrl = (summary.inertiaProps as any).items[0].next.imageUrl as string
    const confirmed = await postForm(client, session, SUMMARY, {}, SUMMARY)
    session = confirmed.session
    const served = await visit(client, 'app', imageUrl, cookieOf(session))
    assert.equal(served.status(), 200)
    const request = await db
      .connection('owner')
      .from('setting_change_requests')
      .where('school_id', school.id)
      .firstOrFail()
    await decideAsPrincipal(memberOf(school, principal.user.id, 'principal'), Number(request.id), {
      approve: false,
    })
    const closed = await visit(client, 'app', imageUrl, cookieOf(session))
    assert.equal(closed.status(), 404)
  }).timeout(60_000)

  test('a replaced draft never deletes a file the draft of another member names', async ({
    client,
    assert,
  }) => {
    const school = await createSchool('SD Uji Bersama')
    const operator = await createMember(school, 'operator')
    const principal = await createMember(school, 'principal')
    const shared = pngImage(2400, 400, 0x5a)

    // The operator's upload creates the file; the principal's same image finds it there.
    const mine = await postMultipart(
      client,
      await signIn(client, 'app', operator.user.email),
      '/pengaturan-sekolah/kop',
      { letterhead: shared }
    )
    assert.equal(mine.response.header('location'), SUMMARY)
    const [sharedKey] = await storedKeys()
    let theirs = await signIn(client, 'app', principal.user.email)
    const same = await postMultipart(client, theirs, '/pengaturan-sekolah/kop', {
      letterhead: shared,
    })
    theirs = same.session
    assert.deepEqual(await storedKeys(), [sharedKey])

    // The principal moves on: the file stays for the operator's draft.
    const next = await postMultipart(client, theirs, '/pengaturan-sekolah/kop', {
      letterhead: pngImage(2400, 400, 0x5b),
    })
    theirs = next.session
    const keys = await storedKeys()
    assert.lengthOf(keys, 2)
    assert.include(keys, sharedKey)
    const served = await visit(
      client,
      'app',
      `/pengaturan-sekolah/kop/${sharedKey.split('/').at(-1)!.split('.')[0]}/gambar`,
      cookieOf(mine.session)
    )
    assert.equal(served.status(), 200)

    // The principal moves on again: no file goes, the principal's own one neither.
    const ownKey = keys.find((key) => key !== sharedKey)!
    await postMultipart(client, theirs, '/pengaturan-sekolah/kop', {
      letterhead: pngImage(2400, 400, 0x5c),
    })
    const after = await storedKeys()
    assert.lengthOf(after, 3)
    assert.include(after, sharedKey)
    assert.include(after, ownKey)
  }).timeout(60_000)

  test('one preview per account at a time', async ({ client, assert }) => {
    const school = await createSchool('SD Uji Satu')
    const operator = await createMember(school, 'operator')
    const session = await signIn(client, 'app', operator.user.email)
    const running = fillSlots(3000)
    const first = postMultipart(client, session, `${PAGE}/pratinjau`, {
      fields: { signers: JSON.stringify(signers('Siti Aminah').signers) },
    })
    await queued('previews', 1)
    const second = await postMultipart(client, session, `${PAGE}/pratinjau`, {
      fields: { signers: JSON.stringify(signers('Siti Aminah').signers) },
    })
    assert.equal(second.response.status(), 422)
    assert.deepEqual(
      second.response.body().problems.map((problem: any) => problem.rule),
      ['compile_busy']
    )
    const done = await first
    assert.equal(done.response.status(), 200)
    await Promise.all(running)
  }).timeout(60_000)

  test('parallel confirms of one draft: one compiles, the others are busy', async ({
    client,
    assert,
  }) => {
    const school = await createSchool('SD Uji Serentak')
    const principal = await createMember(school, 'principal')
    const signedIn = await signIn(client, 'app', principal.user.email)
    const drafted = await postForm(
      client,
      signedIn,
      '/pengaturan-sekolah/penanda-tangan',
      { signers: JSON.stringify(signers('Siti Aminah')) },
      PAGE
    )
    assert.equal(drafted.response.header('location'), SUMMARY)
    const session = drafted.session

    const running = fillSlots(3000)
    const first = postForm(client, session, SUMMARY, {}, SUMMARY)
    await queued('checks', 1)
    const others = await Promise.all([
      postForm(client, session, SUMMARY, {}, SUMMARY),
      postForm(client, session, SUMMARY, {}, SUMMARY),
    ])
    // Refused at once with compile_busy: back to the Ringkasan, the draft kept.
    assert.deepEqual(
      others.map((other) => other.response.header('location')),
      [SUMMARY, SUMMARY]
    )
    await Promise.all(running)
    const done = await first
    assert.equal(done.response.header('location'), '/pengaturan-sekolah')

    const requests = await db
      .connection('owner')
      .from('setting_change_requests')
      .where('school_id', school.id)
      .select('status')
    assert.deepEqual(
      requests.map((row) => row.status),
      ['applied']
    )
    assert.lengthOf(await versions(SIGNERS_KEY), 1)
  }).timeout(60_000)

  test('an expired draft letterhead is not served', async ({ client, assert }) => {
    const school = await createSchool('SD Uji Basi')
    const operator = await createMember(school, 'operator')
    const session = await signIn(client, 'app', operator.user.email)
    const now = Date.now
    Date.now = () => now() - draftLifetimeMs() - 60_000
    let drafted: Awaited<ReturnType<typeof postMultipart>>
    try {
      drafted = await postMultipart(client, session, '/pengaturan-sekolah/kop', {
        letterhead: pngImage(2400, 400, 0x66),
      })
    } finally {
      Date.now = now
    }
    assert.equal(drafted.response.header('location'), SUMMARY)
    const [key] = await storedKeys()
    const sha256 = key.split('/').at(-1)!.split('.')[0]
    const image = await visit(
      client,
      'app',
      `/pengaturan-sekolah/kop/${sha256}/gambar`,
      cookieOf(drafted.session)
    )
    assert.equal(image.status(), 404)
  }).timeout(60_000)

  test('a teacher is refused the page', async ({ client, assert }) => {
    const school = await createSchool('SD Uji Guru')
    const teacher = await createMember(school, 'teacher')
    const session = await signIn(client, 'app', teacher.user.email)
    const response = await visit(client, 'app', PAGE, cookieOf(session))
    assert.equal(response.status(), 403)
  })
})
