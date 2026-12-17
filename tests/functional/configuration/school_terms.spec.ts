import { test } from '@japa/runner'
import type { ApiClient } from '@japa/api-client'
import db from '@adonisjs/lucid/services/db'
import i18nManager from '@adonisjs/i18n/services/main'
import { hosts } from '#config/hosts'
import { sessionCookieNames } from '#config/session'
import { propose, type Proposer } from '#configuration/changes'
import { consoleHistory } from '#configuration/history'
import { registerTestEntry } from '#configuration/registry'
import { settings } from '#configuration/settings'
import type { SettingEntry } from '#configuration/types'
import {
  SCHOOL_PREVIEW_SESSION_KEY,
  schoolPreviewOf,
  termKeysForLevel,
} from '#configuration/school_terms'
import { UnknownLevelError } from '../../../app/curriculum/policy/policy_profile_resolver.js'
import { ClassSubjects, levelTermsOf } from '#school_year/class_subjects'
import { defaultTextOf, hashOf, texts, withTermDrafts } from '#configuration/texts'
import { cookieOf, inertiaPage, postForm, signIn, type Session } from '#tests/accounts'
import { createSchool, createStaff, visit } from '#tests/helpers'
import { powerMatrix } from '#staff/power_matrix'
import { createMember } from '#tests/tenancy'
import { createYear, useCurriculum } from '../school_year/fixtures.js'

/**
 * Istilah in Pengaturan sekolah (RS-75 part c, D-581, D-584): the
 * operator and the principal see every term with its texts, check a
 * draft, preview it on their own app pages for 15 minutes, and propose
 * it (or a reset) through the school's change flow; the operator's term
 * waits for the principal. Other roles and other schools see nothing of
 * it.
 */

const TERM = 'common.terms.homeroom_teacher.sd'
const TERM_DEFAULT = 'Guru kelas'
const PAGE = '/pengaturan-sekolah'

const t = (key: string, values?: Record<string, unknown>) => i18nManager.locale('id').t(key, values)

function currentStartYear() {
  const today = new Date()
  return today.getMonth() >= 6 ? today.getFullYear() : today.getFullYear() - 1
}

async function writeOverride(value: string, schoolId: number | null, key = TERM) {
  await db
    .connection('owner')
    .table('text_overrides')
    .insert({
      lang_key: key,
      school_id: schoolId,
      value,
      default_hash: hashOf(defaultTextOf(key)!),
      created_at: new Date(),
      updated_at: new Date(),
    })
  texts.clearCache()
}

async function overrideAt(schoolId: number) {
  return db
    .connection('owner')
    .from('text_overrides')
    .where({ lang_key: TERM, school_id: schoolId })
    .first()
}

/** A JSON POST as the page sends it, with the CSRF token of a GET in the same session. */
async function postJson(
  client: ApiClient,
  session: Session,
  path: string,
  data: Record<string, unknown>
) {
  const page = await visit(client, session.area, PAGE, cookieOf(session))
  const token = page.cookie('XSRF-TOKEN')?.value as string
  const name = sessionCookieNames[session.area]
  const sessionId = (page.cookie(name)?.value as string) ?? session.sessionId
  const response = await client
    .post(path)
    .header('host', hosts[session.area])
    .header('x-csrf-token', token)
    .header('accept', 'application/json')
    .withCookie(name, sessionId)
    .json(data)
    .redirects(0)
  const next = (response.cookie(name)?.value as string) ?? sessionId
  return { response, session: { area: session.area, sessionId: next } as Session }
}

async function setup() {
  const school = await createSchool('SD Istilah')
  const other = await createSchool('SD Istilah Lain')
  const operator = await createMember(school, 'operator')
  const principal = await createMember(school, 'principal')
  const teacher = await createMember(school, 'teacher')
  const otherOperator = await createMember(other, 'operator')
  return { school, other, operator, principal, teacher, otherOperator }
}

type TermRowProp = {
  key: string
  defaultText: string
  nationalText: string | null
  schoolText: string | null
  inForce: { text: string; source: string }
  status: string | null
  placeholders: string[]
  pendingRequestId: number | null
}

async function termsOf(client: ApiClient, session: Session) {
  const page = await inertiaPage(client, session, PAGE)
  return page.inertiaProps as {
    terms: TermRowProp[]
    can: { proposeTerms: boolean; previewTerms: boolean }
    termsNeedPrincipal: boolean
    open: { id: number; items: { key: string; subject: string; label: string }[] }[]
  }
}

function rowOf(rows: TermRowProp[], key = TERM) {
  const row = rows.find((candidate) => candidate.key === key)
  if (!row) throw new Error(`No row for ${key}`)
  return row
}

test.group('Configuration | school terms (RS-75 part c)', (group) => {
  useCurriculum(group)
  group.each.setup(async () => {
    texts.clearCache()
    return async () => {
      await db.connection('owner').from('text_overrides').delete()
      await db.connection('owner').from('setting_change_requests').delete()
      texts.clearCache()
    }
  })

  test('the operator and the principal see the terms of their level with texts and sources', async ({
    client,
    assert,
  }) => {
    const { school, operator, principal } = await setup()
    await writeOverride('Wali kelas', null)
    await writeOverride('Wali rombel', null, 'common.terms.homeroom_teacher.smp')
    await writeOverride('Guru wali', school.id, 'common.terms.homeroom_teacher.mi')

    // An SD school reads the SD term only.
    const asOperator = await termsOf(client, await signIn(client, 'app', operator.user.email))
    assert.deepEqual(
      asOperator.terms.map((row) => row.key),
      [TERM]
    )
    assert.notInclude(JSON.stringify(asOperator.terms), 'Wali rombel')
    assert.notInclude(JSON.stringify(asOperator.terms), 'Guru wali')
    // The school's own level: the Profil Jenjang term is the default; Nasional is in force.
    assert.deepEqual(rowOf(asOperator.terms), {
      key: TERM,
      defaultText: TERM_DEFAULT,
      nationalText: 'Wali kelas',
      schoolText: null,
      inForce: { text: 'Wali kelas', source: 'national' },
      status: null,
      placeholders: [],
      pendingRequestId: null,
    })
    assert.isTrue(asOperator.can.proposeTerms)
    assert.isTrue(asOperator.can.previewTerms)
    assert.isTrue(asOperator.termsNeedPrincipal)

    const asPrincipal = await termsOf(client, await signIn(client, 'app', principal.user.email))
    assert.isTrue(asPrincipal.can.proposeTerms)
    assert.isFalse(asPrincipal.can.previewTerms)
    assert.isFalse(asPrincipal.termsNeedPrincipal)

    // Without a Nasional term, the Profil Jenjang term of the school's level is in force.
    await db.connection('owner').from('text_overrides').whereNull('school_id').delete()
    texts.clearCache()
    const again = await termsOf(client, await signIn(client, 'app', principal.user.email))
    assert.deepEqual(rowOf(again.terms).inForce, { text: TERM_DEFAULT, source: 'profile' })

    // An MI school reads the MI term only, its own override in force.
    await db.connection('owner').from('schools').where('id', school.id).update({ level: 'mi' })
    const asMi = await termsOf(client, await signIn(client, 'app', principal.user.email))
    assert.deepEqual(
      asMi.terms.map((row) => row.key),
      ['common.terms.homeroom_teacher.mi']
    )
    assert.deepEqual(rowOf(asMi.terms, 'common.terms.homeroom_teacher.mi').inForce, {
      text: 'Guru wali',
      source: 'school',
    })
  })

  test('a school whose level has no Profil Jenjang sees every term', async ({ client, assert }) => {
    const { operator } = await setup()
    await writeOverride('Wali rombel', null, 'common.terms.homeroom_teacher.smp')
    const policy = ClassSubjects.prototype.policy
    ClassSubjects.prototype.policy = async () => {
      throw new UnknownLevelError('No Profil Jenjang for this level')
    }
    try {
      const { terms } = await termsOf(client, await signIn(client, 'app', operator.user.email))
      assert.deepEqual(
        terms.map((row) => row.key),
        [
          'common.terms.homeroom_teacher.mi',
          'common.terms.homeroom_teacher.mts',
          'common.terms.homeroom_teacher.sd',
          'common.terms.homeroom_teacher.smp',
        ]
      )
      // No profile term: the lang file is the default.
      assert.deepEqual(rowOf(terms).inForce, { text: TERM_DEFAULT, source: 'default' })
      assert.deepEqual(rowOf(terms, 'common.terms.homeroom_teacher.smp').inForce, {
        text: 'Wali rombel',
        source: 'national',
      })
    } finally {
      ClassSubjects.prototype.policy = policy
    }
    assert.deepEqual(termKeysForLevel(['common.terms.x', TERM], 'mi'), ['common.terms.x'])
  })

  test("another school's term and pages stay out of reach; other roles are refused", async ({
    client,
    assert,
  }) => {
    const { school, teacher, otherOperator } = await setup()
    await writeOverride('Guru pendamping', school.id)

    const theirs = await termsOf(client, await signIn(client, 'app', otherOperator.user.email))
    assert.isNull(rowOf(theirs.terms).schoolText)
    assert.notInclude(JSON.stringify(theirs), 'Guru pendamping')

    const session = await signIn(client, 'app', teacher.user.email)
    const refusedPage = await inertiaPage(client, session, PAGE)
    assert.equal(refusedPage.status(), 403)
    for (const path of [`${PAGE}/istilah/periksa`, `${PAGE}/istilah/pratinjau`]) {
      const { response } = await postJson(client, session, path, {
        key: TERM,
        value: 'Wali kelas',
      })
      assert.equal(response.status(), 403, path)
    }
    const drafted = await postJson(client, session, `${PAGE}/ubah`, {
      items: [{ subject: 'text', key: TERM, value: 'Wali kelas' }],
    })
    assert.equal(drafted.response.status(), 403)
    assert.lengthOf(await db.connection('owner').from('setting_change_requests'), 0)
  })

  test('the inline check answers the rule messages; a key that is no term is refused', async ({
    client,
    assert,
  }) => {
    const { operator } = await setup()
    const session = await signIn(client, 'app', operator.user.email)
    const check = async (key: string, value: string) => {
      const { response } = await postJson(client, session, `${PAGE}/istilah/periksa`, {
        key,
        value,
      })
      assert.equal(response.status(), 200)
      return response.body().problems
    }
    assert.deepEqual(await check(TERM, 'Wali kelas'), [])
    assert.deepEqual(await check(TERM, 'Wali siswa'), [
      {
        rule: 'banned_word',
        message: t('configuration.copy_checks.banned_word', { word: 'siswa' }),
      },
    ])
    assert.deepEqual(await check('auth.titles.login', 'Masuk'), [
      { rule: 'not_term', message: t('configuration.refused.not_term') },
    ])
    assert.deepEqual(await check('common.terms.nothing_here', 'Apa'), [
      { rule: 'unknown_text', message: t('configuration.refused.unknown_text') },
    ])
  })

  test('a preview shows the draft term on the member’s own app pages only, until it ends', async ({
    client,
    assert,
  }) => {
    const { school, operator, principal, otherOperator } = await setup()
    await createYear(school, currentStartYear())
    const session = await signIn(client, 'app', operator.user.email)

    const refused = await postJson(client, session, `${PAGE}/istilah/pratinjau`, {
      key: TERM,
      value: 'Wali siswa',
    })
    assert.equal(refused.response.status(), 422)
    assert.deepEqual(
      refused.response.body().problems.map((problem: { rule: string }) => problem.rule),
      ['banned_word']
    )
    const empty = await postJson(client, refused.session, `${PAGE}/istilah/pratinjau`, {
      key: TERM,
      value: '   ',
    })
    assert.equal(empty.response.status(), 422)

    const previewed = await postJson(client, empty.session, `${PAGE}/istilah/pratinjau`, {
      key: TERM,
      value: '  Wali kelas  ',
    })
    assert.equal(previewed.response.status(), 200)
    assert.equal(previewed.response.body().previewUrl, '/kelas')
    assert.deepEqual(previewed.response.body().textPreview.keys, [TERM])

    // Kelas: the messages and the term the server puts in props.
    const page = await inertiaPage(client, previewed.session, '/kelas')
    assert.equal(page.status(), 200)
    const props = page.inertiaProps as any
    assert.equal(props.messages[TERM], 'Wali kelas')
    assert.equal(props.levelTerms.homeroomTeacherTerm, 'Wali kelas')
    assert.deepEqual(props.textPreview.keys, [TERM])
    const expiresAt = Date.parse(props.textPreview.expiresAt)
    assert.isAbove(expiresAt, Date.now() + 14 * 60_000)
    assert.isAtMost(expiresAt, Date.now() + 15 * 60_000)
    // Nothing is stored; nobody else sees it.
    assert.lengthOf(await db.connection('owner').from('text_overrides'), 0)
    for (const member of [principal, otherOperator]) {
      const theirs = await inertiaPage(client, await signIn(client, 'app', member.user.email), PAGE)
      assert.equal((theirs.inertiaProps as any).messages[TERM], TERM_DEFAULT)
      assert.isNull((theirs.inertiaProps as any).textPreview)
    }

    const ended = await postJson(client, previewed.session, `${PAGE}/istilah/pratinjau/akhiri`, {})
    assert.deepEqual(ended.response.body(), { ok: true })
    const after = await inertiaPage(client, ended.session, '/kelas')
    assert.equal((after.inertiaProps as any).messages[TERM], TERM_DEFAULT)
    assert.equal((after.inertiaProps as any).levelTerms.homeroomTeacherTerm, TERM_DEFAULT)
    assert.isNull((after.inertiaProps as any).textPreview)
  })

  test('the principal, whose pages show no term, gets no preview', async ({ client, assert }) => {
    const { principal } = await setup()
    const session = await signIn(client, 'app', principal.user.email)
    const { response, session: after } = await postJson(
      client,
      session,
      `${PAGE}/istilah/pratinjau`,
      { key: TERM, value: 'Wali kelas' }
    )
    assert.equal(response.status(), 403)
    assert.deepEqual(response.body().problems, [
      { rule: 'no_preview_page', message: t('configuration.texts.preview_no_page') },
    ])
    const page = await inertiaPage(client, after, PAGE)
    assert.equal((page.inertiaProps as any).messages[TERM], TERM_DEFAULT)
    assert.isNull((page.inertiaProps as any).textPreview)
  })

  test('a preview ends after 15 minutes', async ({ client, assert }) => {
    const { operator } = await setup()
    const session = await signIn(client, 'app', operator.user.email)
    const now = Date.now
    let previewed: Awaited<ReturnType<typeof postJson>>
    Date.now = () => now() - 16 * 60_000
    try {
      previewed = await postJson(client, session, `${PAGE}/istilah/pratinjau`, {
        key: TERM,
        value: 'Wali kelas',
      })
    } finally {
      Date.now = now
    }
    assert.equal(previewed.response.status(), 200)
    assert.equal(previewed.response.body().previewUrl, '/kelas')
    const page = await inertiaPage(client, previewed.session, PAGE)
    assert.equal((page.inertiaProps as any).messages[TERM], TERM_DEFAULT)
    assert.isNull((page.inertiaProps as any).textPreview)
  })

  test('only page props opt in to a draft term; other termFor reads see approved terms', async ({
    assert,
  }) => {
    const { school } = await setup()
    await writeOverride('Wali kelas', school.id)
    const policy = { level: 'sd', profile: { data: { homeroom_teacher_term: TERM_DEFAULT } } }
    const drafts = async (schoolId: number) =>
      schoolId === school.id ? { [TERM]: 'Guru pendamping' } : null

    await withTermDrafts(drafts, async () => {
      // Exports, PDFs, writes and mail: no opt-in, the approved term.
      assert.equal(await texts.termFor(school.id, TERM, TERM_DEFAULT), 'Wali kelas')
      assert.deepEqual(await levelTermsOf(policy as never, school.id), {
        homeroomTeacherTerm: 'Wali kelas',
      })
      const translate = await texts.translatorFor(school.id)
      assert.equal(translate(TERM), 'Wali kelas')
      // Page props opt in and show the member's draft.
      assert.equal(
        await texts.termFor(school.id, TERM, TERM_DEFAULT, { preview: true }),
        'Guru pendamping'
      )
      assert.deepEqual(await levelTermsOf(policy as never, school.id, { preview: true }), {
        homeroomTeacherTerm: 'Guru pendamping',
      })
    })
  })

  test('a stored preview counts only for its user, school, area and while the right holds', async ({
    assert,
  }) => {
    const { school, other, operator, teacher } = await setup()
    const stored = (expiresAt: number, userId = operator.user.id, schoolId = school.id) => ({
      schoolId,
      userId,
      texts: { [TERM]: 'Wali kelas', 'auth.titles.login': 'Masuk', 'common.terms.x': 'Apa' },
      expiresAt,
    })
    const ctx = (
      value: unknown,
      membership: { schoolId: number; userId: number; role: string } = {
        schoolId: school.id,
        userId: operator.user.id,
        role: 'operator',
      },
      host = hosts.app
    ) =>
      ({
        session: { get: (key: string) => (key === SCHOOL_PREVIEW_SESSION_KEY ? value : undefined) },
        request: { hostname: () => host },
        membership,
      }) as never
    const later = Date.now() + 60_000
    const running = await schoolPreviewOf(ctx(stored(later)))
    // Only checked term drafts are kept.
    assert.deepEqual(running?.texts, { [TERM]: 'Wali kelas' })
    assert.isNull(await schoolPreviewOf(ctx(stored(Date.now() - 1))))
    assert.isNull(await schoolPreviewOf(ctx(stored(later, teacher.user.id))))
    assert.isNull(await schoolPreviewOf(ctx(stored(later, operator.user.id, other.id))))
    assert.isNull(await schoolPreviewOf(ctx(stored(later), undefined, hosts.admin)))
    assert.isNull(await schoolPreviewOf(ctx('nonsense')))
    // After a role switch to teacher at the same school, the preview still shows ...
    const switched = { schoolId: school.id, userId: operator.user.id, role: 'teacher' }
    const afterSwitch = await schoolPreviewOf(ctx(stored(later), switched))
    assert.deepEqual(afterSwitch?.texts, {
      [TERM]: 'Wali kelas',
    })
    // ... but not once the operator membership is gone.
    await db
      .connection('owner')
      .from('school_memberships')
      .where({ user_id: operator.user.id, school_id: school.id })
      .update({ status: 'ended', ended_on: new Date() })
    assert.isNull(await schoolPreviewOf(ctx(stored(later), switched)))
  })

  test('the operator’s term waits for the principal, who approves it', async ({
    client,
    assert,
  }) => {
    const { school, operator, principal } = await setup()
    let session = await signIn(client, 'app', operator.user.email)

    const drafted = await postJson(client, session, `${PAGE}/ubah`, {
      items: [{ subject: 'text', key: TERM, value: ' Wali kelas ' }],
    })
    assert.equal(drafted.response.header('location'), `${PAGE}/ringkasan`)
    session = drafted.session

    const summary = await inertiaPage(client, session, `${PAGE}/ringkasan`)
    const summaryProps = summary.inertiaProps as any
    assert.equal(summaryProps.route, 'pending_principal')
    assert.deepEqual(summaryProps.items, [
      {
        key: TERM,
        label: t('configuration.texts.term_label', { term: TERM_DEFAULT }),
        subject: 'text',
        featureTarget: null,
        text: { defaultText: TERM_DEFAULT, status: null },
        current: TERM_DEFAULT,
        next: 'Wali kelas',
        source: null,
        clears: false,
        envWins: false,
        unchanged: false,
      },
    ])

    const confirmed = await postForm(client, session, `${PAGE}/ringkasan`, {}, `${PAGE}/ringkasan`)
    assert.equal(confirmed.response.header('location'), PAGE)
    const request = await db
      .connection('owner')
      .from('setting_change_requests')
      .where('school_id', school.id)
      .firstOrFail()
    assert.equal(request.status, 'pending_principal')
    assert.notExists(await overrideAt(school.id))

    const listed = await termsOf(client, confirmed.session)
    assert.equal(rowOf(listed.terms).pendingRequestId, Number(request.id))
    const open = listed.open.find((candidate) => candidate.id === Number(request.id))
    assert.deepEqual(
      open?.items.map((item) => [item.subject, item.key, item.label]),
      [['text', TERM, t('configuration.texts.term_label', { term: TERM_DEFAULT })]]
    )

    const principalSession = await signIn(client, 'app', principal.user.email)
    const approvals = await inertiaPage(client, principalSession, '/persetujuan')
    assert.include(
      (approvals.inertiaProps as any).waiting.map((waiting: { id: number }) => waiting.id),
      Number(request.id)
    )
    const approved = await postForm(
      client,
      principalSession,
      `/persetujuan/${request.id}/setujui`,
      {},
      '/persetujuan'
    )
    assert.equal(approved.response.status(), 302)
    const written = await overrideAt(school.id)
    assert.equal(written?.value, 'Wali kelas')

    const after = await termsOf(client, confirmed.session)
    assert.deepEqual(rowOf(after.terms).inForce, { text: 'Wali kelas', source: 'school' })
    assert.isNull(rowOf(after.terms).pendingRequestId)
  })

  test('a draft that mixes a setting and a term is one request for the principal', async ({
    client,
    assert,
    cleanup,
  }) => {
    // The operator changes it at once on its own; with a term next to it, the whole draft waits.
    const PLAIN: SettingEntry = {
      key: 'test_only.school_terms_plain',
      type: { kind: 'boolean' },
      default: false,
      levels: ['global', 'region', 'school'],
      lockable: true,
      changeBy: { staff: 'settings.manage', school: 'operator' },
      ownerOnly: false,
      schoolApproval: 'none',
      preview: 'none',
      group: 'settings',
    }
    const unregister = registerTestEntry(PLAIN)
    cleanup(() => {
      unregister()
    })
    settings.clearCache()
    const { school, operator } = await setup()
    let session = await signIn(client, 'app', operator.user.email)

    // As the term dialog sends it: the setting edits first, the term last.
    const drafted = await postJson(client, session, `${PAGE}/ubah`, {
      items: [
        { key: PLAIN.key, value: true },
        { subject: 'text', key: TERM, value: 'Wali kelas' },
      ],
    })
    assert.equal(drafted.response.header('location'), `${PAGE}/ringkasan`)
    session = drafted.session

    // The draft holds both, and the Ringkasan lists both in that order.
    const summary = await inertiaPage(client, session, `${PAGE}/ringkasan`)
    const summaryProps = summary.inertiaProps as {
      route: string
      items: { subject: string; key: string; current: unknown; next: unknown }[]
    }
    assert.equal(summaryProps.route, 'pending_principal')
    assert.deepEqual(
      summaryProps.items.map((item) => [item.subject, item.key, item.current, item.next]),
      [
        ['setting', PLAIN.key, false, true],
        ['text', TERM, TERM_DEFAULT, 'Wali kelas'],
      ]
    )

    const confirmed = await postForm(client, session, `${PAGE}/ringkasan`, {}, `${PAGE}/ringkasan`)
    assert.equal(confirmed.response.header('location'), PAGE)

    // One request with both items, waiting for the principal; nothing is written yet.
    const requests = await db
      .connection('owner')
      .from('setting_change_requests')
      .where('school_id', school.id)
    assert.lengthOf(requests, 1)
    assert.equal(requests[0].status, 'pending_principal')
    const items = await db
      .connection('owner')
      .from('setting_change_items')
      .where('change_request_id', requests[0].id)
      .orderBy('id')
    assert.deepEqual(
      items.map((item) => [item.subject_kind, item.subject_key]),
      [
        ['setting', PLAIN.key],
        ['text', TERM],
      ]
    )
    assert.notExists(await overrideAt(school.id))
    const written = await db
      .connection('owner')
      .from('setting_values')
      .where({ key: PLAIN.key, school_id: school.id })
      .first()
    assert.notExists(written)

    const listed = await termsOf(client, confirmed.session)
    const open = listed.open.find((candidate) => candidate.id === Number(requests[0].id))
    assert.deepEqual(
      open?.items.map((item) => [item.subject, item.key]),
      [
        ['setting', PLAIN.key],
        ['text', TERM],
      ]
    )
  })

  test('the principal resets the school’s term to the one above at once', async ({
    client,
    assert,
  }) => {
    const { school, principal } = await setup()
    await writeOverride('Wali kelas', null)
    await writeOverride('Guru pendamping', school.id)
    let session = await signIn(client, 'app', principal.user.email)

    const drafted = await postJson(client, session, `${PAGE}/ubah`, {
      items: [{ subject: 'text', key: TERM, clear: true }],
    })
    assert.equal(drafted.response.header('location'), `${PAGE}/ringkasan`)
    session = drafted.session
    const summary = await inertiaPage(client, session, `${PAGE}/ringkasan`)
    const [item] = (summary.inertiaProps as any).items
    assert.equal((summary.inertiaProps as any).route, 'apply')
    assert.deepInclude(item, {
      subject: 'text',
      current: 'Guru pendamping',
      next: 'Wali kelas',
      clears: true,
    })

    const confirmed = await postForm(client, session, `${PAGE}/ringkasan`, {}, `${PAGE}/ringkasan`)
    assert.equal(confirmed.response.header('location'), PAGE)
    assert.notExists(await overrideAt(school.id))
    const after = await termsOf(client, confirmed.session)
    assert.deepEqual(rowOf(after.terms).inForce, { text: 'Wali kelas', source: 'national' })
  })

  test('the principal clears the school’s own orphaned term; another school cannot clear it', async ({
    client,
    assert,
  }) => {
    const { school, other, principal, otherOperator } = await setup()
    const GONE = 'common.terms.homeroom_teacher.gone_level'
    assert.isNull(defaultTextOf(GONE))
    const insert = async (schoolId: number) => {
      await db
        .connection('owner')
        .table('text_overrides')
        .insert({
          lang_key: GONE,
          school_id: schoolId,
          value: 'Wali kelas lama',
          default_hash: hashOf('Apa saja'),
          created_at: new Date(),
          updated_at: new Date(),
        })
      texts.clearCache()
    }
    const rowsOf = (schoolId: number) =>
      db.connection('owner').from('text_overrides').where({ lang_key: GONE, school_id: schoolId })
    await insert(school.id)

    // Another school's operator: a reset targets its own school, which holds none.
    const otherSession = await signIn(client, 'app', otherOperator.user.email)
    const foreign = await postJson(client, otherSession, `${PAGE}/ubah`, {
      items: [{ subject: 'text', key: GONE, clear: true }],
    })
    assert.equal(foreign.response.header('location'), PAGE)
    const foreignPage = await inertiaPage(client, foreign.session, PAGE)
    assert.equal(foreignPage.body().flash?.error, t('configuration.refused.no_change'))
    assert.lengthOf(await rowsOf(school.id), 1)
    assert.lengthOf(await db.connection('owner').from('setting_change_requests'), 0)

    // The principal: a new text on the gone key stays refused; a reset goes through the change flow.
    await insert(other.id)
    let session = await signIn(client, 'app', principal.user.email)
    const refused = await postJson(client, session, `${PAGE}/ubah`, {
      items: [{ subject: 'text', key: GONE, value: 'Wali kelas baru' }],
    })
    const refusedPage = await inertiaPage(client, refused.session, PAGE)
    assert.deepEqual((refusedPage.inertiaProps as any).errors, {
      'items.0.key': t('configuration.refused.unknown_text'),
    })
    const drafted = await postJson(client, refused.session, `${PAGE}/ubah`, {
      items: [{ subject: 'text', key: GONE, clear: true }],
    })
    assert.equal(drafted.response.header('location'), `${PAGE}/ringkasan`)
    session = drafted.session
    const summary = await inertiaPage(client, session, `${PAGE}/ringkasan`)
    assert.equal((summary.inertiaProps as any).route, 'apply')
    assert.deepInclude((summary.inertiaProps as any).items[0], {
      subject: 'text',
      key: GONE,
      clears: true,
    })
    const confirmed = await postForm(client, session, `${PAGE}/ringkasan`, {}, `${PAGE}/ringkasan`)
    assert.equal(confirmed.response.header('location'), PAGE)
    assert.lengthOf(await rowsOf(school.id), 0)
    assert.lengthOf(await rowsOf(other.id), 1)
  })

  test('a reset takes the keys the console takes: an active term of another level is refused', async ({
    client,
    assert,
  }) => {
    const { school, other, principal } = await setup()
    const SMP = 'common.terms.homeroom_teacher.smp'
    // Active elsewhere (Nasional, another school), but this SD school holds none of it.
    await writeOverride('Wali rombel', null, SMP)
    await writeOverride('Wali rombel', other.id, SMP)
    const session = await signIn(client, 'app', principal.user.email)

    const otherLevel = await postJson(client, session, `${PAGE}/ubah`, {
      items: [{ subject: 'text', key: SMP, clear: true }],
    })
    assert.equal(otherLevel.response.header('location'), PAGE)
    const page = await inertiaPage(client, otherLevel.session, PAGE)
    assert.deepEqual((page.inertiaProps as any).errors, {
      'items.0.key': t('configuration.refused.text_other_level'),
    })

    const notTerm = await postJson(client, otherLevel.session, `${PAGE}/ubah`, {
      items: [{ subject: 'text', key: 'auth.titles.login', clear: true }],
    })
    const again = await inertiaPage(client, notTerm.session, PAGE)
    assert.deepEqual((again.inertiaProps as any).errors, {
      'items.0.key': t('configuration.refused.not_term'),
    })
    assert.lengthOf(await db.connection('owner').from('setting_change_requests'), 0)

    // The school's own override of that term no longer applies here: a reset goes through.
    await writeOverride('Wali rombel lama', school.id, SMP)
    const orphan = await postJson(client, notTerm.session, `${PAGE}/ubah`, {
      items: [{ subject: 'text', key: SMP, clear: true }],
    })
    assert.equal(orphan.response.header('location'), `${PAGE}/ringkasan`)
  })

  test('a refused term comes back as a field error with the rule messages', async ({
    client,
    assert,
  }) => {
    const { operator } = await setup()
    const session = await signIn(client, 'app', operator.user.email)

    const banned = await postJson(client, session, `${PAGE}/ubah`, {
      items: [{ subject: 'text', key: TERM, value: 'Wali siswa' }],
    })
    assert.equal(banned.response.header('location'), PAGE)
    const page = await inertiaPage(client, banned.session, PAGE)
    assert.deepEqual((page.inertiaProps as any).errors, {
      'items.0.value': t('configuration.copy_checks.banned_word', { word: 'siswa' }),
    })

    const notTerm = await postJson(client, banned.session, `${PAGE}/ubah`, {
      items: [{ subject: 'text', key: 'auth.titles.login', value: 'Masuk' }],
    })
    const again = await inertiaPage(client, notTerm.session, PAGE)
    assert.deepEqual((again.inertiaProps as any).errors, {
      'items.0.key': t('configuration.refused.not_term'),
    })
    assert.lengthOf(await db.connection('owner').from('setting_change_requests'), 0)
  })

  test('Riwayat versi of texts reads over the wider of the settings.view and texts.manage scopes', async ({
    assert,
    cleanup,
  }) => {
    const { school, other, principal } = await setup()
    const otherPrincipal = await createMember(other, 'principal')
    const asPrincipal = (member: typeof principal, at: { id: number }) =>
      ({
        kind: 'school',
        schoolId: at.id,
        userId: member.user.id,
        role: 'principal',
      }) as Proposer
    for (const [member, at, value] of [
      [principal, school, 'Wali kelas'],
      [otherPrincipal, other, 'Guru wali'],
    ] as const) {
      const sent = await propose(asPrincipal(member, at), [
        { subject: 'text', key: TERM, target: { level: 'school', schoolId: at.id }, value },
      ])
      assert.equal(sent.status, 'applied')
    }

    // Sales holds texts.manage for one school; Teknis holds settings.view everywhere.
    const cells = [
      { role: 'sales', ability: 'texts.manage' },
      { role: 'engineer', ability: 'settings.view' },
    ]
    const before = await db
      .connection('owner')
      .from('role_powers')
      .whereIn(
        ['role', 'ability'],
        cells.map((cell) => [cell.role, cell.ability])
      )
    for (const cell of cells) {
      await db
        .connection('owner')
        .table('role_powers')
        .insert({
          ...cell,
          granted: true,
          version: 1,
          created_at: new Date(),
          updated_at: new Date(),
        })
        .onConflict(['role', 'ability'])
        .merge(['granted'])
    }
    cleanup(async () => {
      for (const cell of cells) {
        const kept = before.find((row) => row.role === cell.role && row.ability === cell.ability)
        const query = db.connection('owner').from('role_powers').where(cell)
        await (kept ? query.update({ granted: kept.granted }) : query.delete())
      }
      powerMatrix.reset()
    })
    await powerMatrix.check()

    const narrow = await createStaff(['sales'], {
      schoolIds: [school.id],
    })
    const schoolsOf = async (staff: typeof narrow) => {
      const history = await consoleHistory(staff, { subject: 'text', key: TERM })
      return history.versions.map((version) => version.value).sort()
    }
    assert.deepEqual(await schoolsOf(narrow), ['Wali kelas'])

    const wide = await createStaff(['sales', 'engineer'], {
      schoolIds: [school.id],
    })
    assert.deepEqual(await schoolsOf(wide), ['Guru wali', 'Wali kelas'])
  })
})
