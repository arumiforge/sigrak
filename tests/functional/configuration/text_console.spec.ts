import { test } from '@japa/runner'
import type { Group } from '@japa/runner/core'
import { createHash } from 'node:crypto'
import testUtils from '@adonisjs/core/services/test_utils'
import i18nManager from '@adonisjs/i18n/services/main'
import limiter from '@adonisjs/limiter/services/main'
import db from '@adonisjs/lucid/services/db'
import type { ApiClient } from '@japa/api-client'
import env from '#start/env'
import { hosts, publicHost } from '#config/hosts'
import { sessionCookieNames } from '#config/session'
import {
  ChangeRefusedException,
  decideAsOwner,
  decideAsPrincipal,
  propose,
  type Proposer,
} from '#configuration/changes'
import { schoolLog } from '#configuration/history'
import {
  exportableValues,
  exportPackage,
  importPackage,
  PackageRefusedException,
  signPackage,
  type AnyPackageItem,
} from '#configuration/packages'
import { consolePathFor, sitePathFor, TEXTS_PER_PAGE } from '#configuration/text_console'
import {
  MAX_PREVIEW_KEYS,
  PREVIEW_QUERY,
  PREVIEW_SESSION_KEY,
  consolePreviewOf,
  putConsolePreview,
  sitePreviewOf,
  sitePreviewUrl,
} from '#configuration/text_preview'
import { defaultTextOf, hashOf, texts, type TextChangeInput } from '#configuration/texts'
import School from '#models/school'
import Region from '#models/region'
import StaffRoleAssignment from '#models/staff_role_assignment'
import { seedRegionList } from '#regions/region_list'
import { ClassSubjects } from '#school_year/class_subjects'
import { UnknownLevelError } from '../../../app/curriculum/policy/policy_profile_resolver.js'
import StaffUser from '#models/staff_user'
import { powerMatrix } from '#staff/power_matrix'
import type { StaffAbility } from '#staff/abilities'
import type { StaffRole } from '#staff/roles'
import { tenantTransaction } from '#tenancy/tenant_transaction'
import { cookieOf, inertiaPage, signIn, type Session } from '#tests/accounts'
import { createSchool, createStaff, setStaffRoles, testRegions, visit } from '#tests/helpers'
import { freshOwnerCode, setGlobalSetting } from '#tests/settings'
import { createMember } from '#tests/tenancy'

/**
 * Konsol › Teks dan istilah (RS-75 part b, D-581, D-583): the list with
 * its areas, filters and pages; the inline checks; a proposal through
 * the Ringkasan with refusals as field errors; "Lihat di layar asli"
 * (the staff member's own console preview, the signed public-page
 * link); the rights; and the part-a follow-ups (the default's hash at
 * apply, texts in the school log, Riwayat versi and Ringkasan, texts in
 * packages).
 */

const LIST = '/teks-istilah'
const SUMMARY = '/pengaturan/ringkasan'
const TEXT = 'auth.titles.login'
const CONSOLE_KEY = 'console.home.attention_title'
const SITE_KEY = 'marketing.pricing.headline'
const APP_KEY = 'timetable.weekdays.monday'
const TERM = 'common.terms.homeroom_teacher.sd'
const PACKAGE_KEY = `fake-package-key-${'0'.repeat(32)}`

const sha = (text: string) => createHash('sha256').update(text).digest('hex')
const t = (key: string, values?: Record<string, unknown>) => i18nManager.locale('id').t(key, values)

/** A JSON POST as the page sends it, with the CSRF token of a console GET in the same session. */
async function postJson(
  client: ApiClient,
  session: Session,
  path: string,
  data: Record<string, unknown>
) {
  const page = await visit(client, session.area, '/', cookieOf(session))
  const token = page.cookie('XSRF-TOKEN')?.value as string | undefined
  if (!token) throw new Error('No CSRF cookie')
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

/** Grants (or takes) powers of a role in the Peran matrix. */
async function setPowers(role: StaffRole, powers: Partial<Record<StaffAbility, boolean>>) {
  for (const [ability, granted] of Object.entries(powers)) {
    await db.connection('owner').table('role_powers').insert({
      role,
      ability,
      granted,
      version: 1,
      created_at: new Date(),
      updated_at: new Date(),
    })
  }
  await powerMatrix.check()
}

async function writeOverride(
  key: string,
  value: string,
  schoolId: number | null,
  writtenFor: string
) {
  const [row] = await db
    .connection('owner')
    .table('text_overrides')
    .insert({
      lang_key: key,
      school_id: schoolId,
      value,
      default_hash: sha(writtenFor),
      created_at: new Date(),
      updated_at: new Date(),
    })
    .returning('id')
  return Number((row as { id: number }).id)
}

/** A public page as an Inertia visit, optionally with a preview token. */
function publicPage(client: ApiClient, url: string) {
  const parsed = new URL(url, `http://${publicHost}`)
  return client
    .get(`${parsed.pathname}${parsed.search}`)
    .header('host', publicHost)
    .redirects(0)
    .withInertia()
}

function setup(group: Group) {
  group.each.setup(async () => {
    powerMatrix.reset()
    texts.clearCache()
    texts.setTtl(0)
    await limiter.clear(['memory'])
    const truncate = await testUtils.db('owner').truncate()
    await db.connection('owner').from('role_powers').delete()
    return async () => {
      powerMatrix.reset()
      texts.clearCache()
      texts.setTtl()
      await truncate()
    }
  })
}

test.group('Configuration | Teks dan istilah console', (group) => {
  setup(group)

  test('reading needs settings.view or texts.manage; changing needs texts.manage for every school', async ({
    client,
    assert,
  }) => {
    // No power at all.
    const support = await createStaff(['support'])
    const supportSession = await signIn(client, 'admin', support.email)
    const supportPage = await visit(client, 'admin', LIST, cookieOf(supportSession))
    assert.equal(supportPage.status(), 403)
    for (const path of [LIST, `${LIST}/periksa`, `${LIST}/pratinjau`]) {
      const { response } = await postJson(client, supportSession, path, {
        key: TEXT,
        value: 'Masuk',
      })
      assert.equal(response.status(), 403, path)
    }

    // settings.view only: reads, cannot check, preview or propose.
    await setPowers('sales', { 'settings.view': true })
    const sales = await createStaff(['sales'])
    const salesSession = await signIn(client, 'admin', sales.email)
    const read = await inertiaPage(client, salesSession, LIST)
    assert.equal(read.status(), 200)
    assert.deepEqual((read.inertiaProps as any).can, { manage: false, owner: false })
    for (const path of [LIST, `${LIST}/periksa`, `${LIST}/pratinjau`]) {
      const { response } = await postJson(client, salesSession, path, { key: TEXT, value: 'Masuk' })
      assert.equal(response.status(), 403, path)
    }

    // Admin manages; an Admin limited to one regency only reads (Global needs every school).
    const admin = await createStaff(['admin'])
    const adminPage = await inertiaPage(client, await signIn(client, 'admin', admin.email), LIST)
    assert.deepEqual((adminPage.inertiaProps as any).can, { manage: true, owner: false })
    const { regency } = await testRegions()
    const regional = await createStaff(['admin'], { regionIds: [regency.id] })
    const regionalSession = await signIn(client, 'admin', regional.email)
    const regionalPage = await inertiaPage(client, regionalSession, LIST)
    assert.deepEqual((regionalPage.inertiaProps as any).can, { manage: false, owner: false })
    const { response } = await postJson(client, regionalSession, `${LIST}/periksa`, {
      key: TEXT,
      value: 'Masuk',
    })
    assert.equal(response.status(), 403)

    // Without a session: the sign-in page.
    const anonymous = await visit(client, 'admin', LIST)
    assert.equal(anonymous.status(), 302)
  })

  test('the list: areas, defaults, overrides with their flags, orphaned keys, filters and pages', async ({
    client,
    assert,
  }) => {
    await writeOverride(TEXT, 'Masuk ke ruang kendali', null, 'Masuk')
    await writeOverride(CONSOLE_KEY, 'Perlu dicek', null, 'Teks lama')
    await writeOverride('auth.titles.gone_away', 'Teks yatim', null, 'Apa saja')
    const owner = await createStaff(['owner'])
    const session = await signIn(client, 'admin', owner.email)

    const page = await inertiaPage(client, session, LIST)
    const props = page.inertiaProps as any
    assert.deepEqual(props.areas, ['app', 'admin', 'site', 'shared'])
    assert.include(props.namespaces, 'auth')
    assert.notInclude(props.namespaces, 'validation')
    assert.equal(props.page, 1)
    assert.lengthOf(props.rows, TEXTS_PER_PAGE)
    assert.equal(props.lastPage, Math.ceil(props.total / TEXTS_PER_PAGE))
    assert.deepEqual(props.filters, {
      q: '',
      area: null,
      namespace: '',
      overridden: false,
      flagged: false,
      terms: false,
    })
    assert.deepEqual(props.can, { manage: true, owner: true })
    // The page gets the console words and the configuration words.
    assert.isString(props.messages['texts.title'])
    assert.isString(props.messages['configuration.refused.copy_check'])

    const overridden = await inertiaPage(client, session, `${LIST}?overridden=1`)
    const rows = (overridden.inertiaProps as any).rows
    assert.deepEqual(
      rows.map((row: any) => [row.key, row.globalText, row.status, row.defaultText]),
      [
        ['auth.titles.gone_away', 'Teks yatim', 'orphaned', null],
        [TEXT, 'Masuk ke ruang kendali', 'active', 'Masuk'],
        [CONSOLE_KEY, 'Perlu dicek', 'default_changed', defaultTextOf(CONSOLE_KEY)],
      ].sort((a, b) => String(a[0]).localeCompare(String(b[0])))
    )
    const login = rows.find((row: any) => row.key === TEXT)
    assert.equal(login.namespace, 'auth')
    assert.isFalse(login.isTerm)
    assert.deepEqual(login.placeholders, [])

    const flagged = await inertiaPage(client, session, `${LIST}?flagged=1`)
    assert.sameMembers(
      (flagged.inertiaProps as any).rows.map((row: any) => row.key),
      ['auth.titles.gone_away', CONSOLE_KEY]
    )

    // Search reads keys and texts, case-insensitive; area and namespace narrow it.
    const searched = await inertiaPage(client, session, `${LIST}?q=MASUK%20KE&namespace=auth`)
    const found = (searched.inertiaProps as any).rows
    assert.include(
      found.map((row: any) => row.key),
      TEXT
    )
    assert.isTrue(found.every((row: any) => row.namespace === 'auth'))
    const byText = await inertiaPage(client, session, `${LIST}?q=RUANG%20KENDALI`)
    assert.deepEqual(
      (byText.inertiaProps as any).rows.map((row: any) => row.key),
      [TEXT]
    )
    const terms = await inertiaPage(client, session, `${LIST}?q=homeroom_teacher`)
    const term = (terms.inertiaProps as any).rows.find((row: any) => row.key === TERM)
    assert.isTrue(term.isTerm)
    assert.equal(term.area, 'shared')

    const site = await inertiaPage(client, session, `${LIST}?area=site&q=pricing.headline`)
    assert.deepEqual(
      (site.inertiaProps as any).rows.map((row: any) => [row.key, row.area]),
      [[SITE_KEY, 'site']]
    )
    const admin = await inertiaPage(client, session, `${LIST}?q=${CONSOLE_KEY}`)
    assert.equal((admin.inertiaProps as any).rows[0].area, 'admin')
    const app = await inertiaPage(client, session, `${LIST}?q=${APP_KEY}`)
    assert.equal((app.inertiaProps as any).rows[0].area, 'app')

    // Placeholders in order of first use.
    const throttle = await inertiaPage(client, session, `${LIST}?q=auth.throttle`)
    const throttleRow = (throttle.inertiaProps as any).rows.find(
      (row: any) => row.key === 'auth.throttle'
    )
    assert.deepEqual(throttleRow.placeholders, ['minutes'])

    // A page past the end shows the last page.
    const far = await inertiaPage(client, session, `${LIST}?page=9999`)
    assert.equal((far.inertiaProps as any).page, (far.inertiaProps as any).lastPage)
    const bad = await visit(client, 'admin', `${LIST}?area=elsewhere`, cookieOf(session))
    assert.notEqual(bad.status(), 200)
  })

  test('the inline check returns each problem with its message; the cap comes first', async ({
    client,
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const session = await signIn(client, 'admin', owner.email)
    const check = async (key: string, value: string) => {
      const { response } = await postJson(client, session, `${LIST}/periksa`, { key, value })
      assert.equal(response.status(), 200)
      return response.body().problems as { rule: string; message: string }[]
    }
    const rules = async (key: string, value: string) => {
      const problems = await check(key, value)
      return problems.map((problem) => problem.rule)
    }
    assert.deepEqual(await check(TEXT, 'Masuk ke akun'), [])
    assert.deepEqual(await check(TEXT, 'Data siswa'), [
      {
        rule: 'banned_word',
        message: t('configuration.copy_checks.banned_word', { word: 'siswa' }),
      },
    ])
    assert.deepEqual(await rules(TEXT, `siswa  ${'a'.repeat(2001)}`), ['too_long'])
    assert.deepEqual(await rules('auth.throttle', 'Coba lagi nanti.'), ['placeholders'])
    assert.deepEqual(await rules(TEXT, 'Masuk\u2800akun'), ['hidden_characters'])
    assert.deepEqual(await check('auth.not_a_key', 'Apa saja'), [
      { rule: 'unknown_text', message: t('configuration.refused.unknown_text') },
    ])
    assert.deepEqual(await check('validation.required', 'Wajib diisi.'), [
      { rule: 'unknown_text', message: t('configuration.refused.unknown_text') },
    ])
  })

  test('a proposal opens the Ringkasan; refusals come back as field errors', async ({
    client,
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    let session = await signIn(client, 'admin', owner.email)

    const refused = await postJson(client, session, LIST, { key: TEXT, value: 'Data siswa' })
    assert.equal(refused.response.status(), 302)
    assert.equal(refused.response.header('location'), LIST)
    const shown = await inertiaPage(client, refused.session, LIST)
    assert.equal(
      (shown.inertiaProps as any).errors.value,
      t('configuration.copy_checks.banned_word', { word: 'siswa' })
    )

    const unknown = await postJson(client, session, LIST, { key: 'auth.nope', value: 'Masuk' })
    const unknownPage = await inertiaPage(client, unknown.session, LIST)
    assert.equal(
      (unknownPage.inertiaProps as any).errors.key,
      t('configuration.refused.unknown_text')
    )

    const past = await postJson(client, session, LIST, {
      key: TEXT,
      value: 'Masuk akun',
      starts_at: '2020-01-01T08:00',
    })
    const pastPage = await inertiaPage(client, past.session, LIST)
    assert.equal(
      (pastPage.inertiaProps as any).errors.starts_at,
      t('configuration.refused.not_scheduled_time')
    )

    // Unchanged (no override to reset): the refusal message on the text field.
    const nothing = await postJson(client, session, LIST, { key: TEXT, value: null })
    const nothingPage = await inertiaPage(client, nothing.session, LIST)
    assert.equal(
      (nothingPage.inertiaProps as any).errors.value,
      t('configuration.refused.no_change')
    )

    const sent = await postJson(client, session, LIST, { key: TEXT, value: 'Masuk akun' })
    assert.equal(sent.response.header('location'), SUMMARY)
    session = sent.session
    const summary = await inertiaPage(client, session, SUMMARY)
    const props = summary.inertiaProps as any
    assert.equal(props.returnTo, LIST)
    assert.deepEqual(
      props.items.map((item: any) => [item.subject, item.type, item.key, item.next]),
      [['text', 'text', TEXT, 'Masuk akun']]
    )
    assert.deepEqual(props.items[0].text, { defaultText: 'Masuk', status: null })
    // The Ringkasan gets the text words too.
    assert.isString(props.messages['texts.title'])
    assert.isNull(props.startsAt)
    const confirmed = await postJson(client, session, SUMMARY, {
      code: await freshOwnerCode(owner),
    })
    assert.equal(confirmed.response.status(), 302)
    texts.clearCache()
    const overrides = await texts.overridesFor(null)
    assert.equal(overrides.get(TEXT), 'Masuk akun')

    // A reset (value null) is a clearing item.
    const reset = await postJson(client, confirmed.session, LIST, { key: TEXT, value: null })
    assert.equal(reset.response.header('location'), SUMMARY)
    const resetSummary = await inertiaPage(client, reset.session, SUMMARY)
    assert.isTrue((resetSummary.inertiaProps as any).items[0].clears)
  })

  test('a start time typed with the text holds when the Ringkasan sends none', async ({
    client,
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const session = await signIn(client, 'admin', owner.email)
    const start = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)
    const wib = new Date(start.getTime() + 7 * 60 * 60 * 1000).toISOString().slice(0, 16)
    const sent = await postJson(client, session, LIST, {
      key: TEXT,
      value: 'Masuk akun',
      starts_at: wib,
    })
    assert.equal(sent.response.header('location'), SUMMARY)
    const offered = await inertiaPage(client, sent.session, SUMMARY)
    assert.equal((offered.inertiaProps as any).startsAt, wib)
    const confirmed = await postJson(client, sent.session, SUMMARY, {
      code: await freshOwnerCode(owner),
    })
    assert.equal(confirmed.response.status(), 302)
    const [request] = await db.connection('owner').from('setting_change_requests')
    assert.equal(request.status, 'scheduled')
  })
})

test.group('Configuration | Teks dan istilah preview', (group) => {
  setup(group)

  test('a console draft shows on the staff member’s own console pages until it ends', async ({
    client,
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const other = await createStaff(['admin'])
    const session = await signIn(client, 'admin', owner.email)
    const otherSession = await signIn(client, 'admin', other.email)
    const path = consolePathFor(CONSOLE_KEY)
    assert.match(path, /^\//)

    const refused = await postJson(client, session, `${LIST}/pratinjau`, {
      key: CONSOLE_KEY,
      value: 'Data siswa',
    })
    assert.equal(refused.response.status(), 422)
    assert.deepEqual(
      refused.response.body().problems.map((problem: any) => problem.rule),
      ['banned_word']
    )

    const previewed = await postJson(client, refused.session, `${LIST}/pratinjau`, {
      key: CONSOLE_KEY,
      value: 'Perlu dikerjakan',
    })
    assert.equal(previewed.response.status(), 200)
    assert.equal(previewed.response.body().previewUrl, path)
    assert.deepEqual(previewed.response.body().textPreview.keys, [CONSOLE_KEY])

    const page = await inertiaPage(client, previewed.session, path)
    const props = page.inertiaProps as any
    assert.equal(props.messages[CONSOLE_KEY], 'Perlu dikerjakan')
    assert.deepEqual(props.textPreview.keys, [CONSOLE_KEY])
    const expiresAt = Date.parse(props.textPreview.expiresAt)
    assert.isAbove(expiresAt, Date.now() + 14 * 60_000)
    assert.isAtMost(expiresAt, Date.now() + 15 * 60_000)
    // Nothing stored, nobody else sees it.
    assert.lengthOf(await db.connection('owner').from('text_overrides'), 0)
    const theirs = await inertiaPage(client, otherSession, path)
    assert.equal((theirs.inertiaProps as any).messages[CONSOLE_KEY], defaultTextOf(CONSOLE_KEY))
    assert.isNull((theirs.inertiaProps as any).textPreview)

    // An app key previews only in the editor.
    const app = await postJson(client, previewed.session, `${LIST}/pratinjau`, {
      key: APP_KEY,
      value: 'Hari Senin',
    })
    assert.equal(app.response.status(), 200)
    assert.isNull(app.response.body().previewUrl)

    const ended = await postJson(client, app.session, `${LIST}/pratinjau/akhiri`, {})
    assert.deepEqual(ended.response.body(), { ok: true })
    const after = await inertiaPage(client, ended.session, path)
    assert.equal((after.inertiaProps as any).messages[CONSOLE_KEY], defaultTextOf(CONSOLE_KEY))
    assert.isNull((after.inertiaProps as any).textPreview)
  })

  test('a stored console preview is ignored once expired, for another staff member or another host', async ({
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const other = await createStaff(['owner'])
    const stored = (expiresAt: number, staffId = owner.id) => ({
      staffId,
      texts: { [CONSOLE_KEY]: 'Perlu dikerjakan', [TEXT]: 'Data siswa' },
      expiresAt,
    })
    const ctx = (value: unknown, user: StaffUser = owner, host = hosts.admin) =>
      ({
        session: { get: (key: string) => (key === PREVIEW_SESSION_KEY ? value : undefined) },
        request: { hostname: () => host },
        auth: { user },
      }) as never
    const running = await consolePreviewOf(ctx(stored(Date.now() + 60_000)))
    // A draft that no longer passes the checks is dropped.
    assert.deepEqual(running?.texts, { [CONSOLE_KEY]: 'Perlu dikerjakan' })
    assert.isNull(await consolePreviewOf(ctx(stored(Date.now() - 1))))
    assert.isNull(await consolePreviewOf(ctx(stored(Date.now() + 60_000), other)))
    assert.isNull(await consolePreviewOf(ctx(stored(Date.now() + 60_000, other.id))))
    assert.isNull(await consolePreviewOf(ctx(stored(Date.now() + 60_000), owner, hosts.app)))
    assert.isNull(await consolePreviewOf(ctx('nonsense')))
    // A staff member who lost the right sees the saved texts again.
    await setStaffRoles(owner, ['support'])
    const demoted = await StaffUser.findOrFail(owner.id)
    assert.isNull(await consolePreviewOf(ctx(stored(Date.now() + 60_000), demoted)))
  })

  test('a console preview holds at most 50 texts', async ({ assert }) => {
    const values = new Map<string, unknown>()
    const ctx = {
      session: {
        get: (key: string) => values.get(key),
        put: (key: string, value: unknown) => values.set(key, value),
      },
    } as never
    for (let index = 0; index < MAX_PREVIEW_KEYS; index += 1) {
      assert.isNotNull(putConsolePreview(ctx, 7, `console.k${index}`, 'Teks'))
    }
    // The same key again replaces its draft; one more key is refused and nothing changes.
    assert.isNotNull(putConsolePreview(ctx, 7, 'console.k0', 'Teks baru'))
    assert.isNull(putConsolePreview(ctx, 7, 'console.one_more', 'Teks'))
    const stored = values.get(PREVIEW_SESSION_KEY) as { texts: Record<string, string> }
    assert.lengthOf(Object.keys(stored.texts), MAX_PREVIEW_KEYS)
    assert.equal(stored.texts['console.k0'], 'Teks baru')
    assert.isString(t('configuration.texts.preview_too_many', { count: MAX_PREVIEW_KEYS }))
  })

  test('checks and previews are limited per account', async ({ client, assert }) => {
    await setGlobalSetting('limits.text_checks_per_account', 2)
    const owner = await createStaff(['owner'])
    let session = await signIn(client, 'admin', owner.email)
    const statuses: number[] = []
    for (const path of ['periksa', 'pratinjau', 'periksa', 'pratinjau']) {
      const sent = await postJson(client, session, `${LIST}/${path}`, {
        key: CONSOLE_KEY,
        value: 'Perlu dikerjakan',
      })
      statuses.push(sent.response.status())
      session = sent.session
    }
    assert.deepEqual(statuses, [200, 200, 429, 429])
    // Proposing is not counted.
    const sent = await postJson(client, session, LIST, { key: TEXT, value: 'Masuk akun' })
    assert.equal(sent.response.header('location'), SUMMARY)
  })

  test('a site draft opens its public page through a signed link; noindex and never cached', async ({
    client,
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const session = await signIn(client, 'admin', owner.email)
    const { response } = await postJson(client, session, `${LIST}/pratinjau`, {
      key: SITE_KEY,
      value: 'Harga satu tahun ajaran',
    })
    assert.equal(response.status(), 200)
    const url = new URL(response.body().previewUrl)
    assert.equal(url.host, publicHost)
    assert.equal(url.pathname, sitePathFor(SITE_KEY))
    assert.equal(url.pathname, '/harga')
    assert.isNull(response.body().textPreview)
    const token = url.searchParams.get(PREVIEW_QUERY)!

    const shown = await publicPage(client, url.toString())
    assert.equal(shown.status(), 200)
    assert.equal((shown.inertiaProps as any).messages[SITE_KEY], 'Harga satu tahun ajaran')
    assert.equal(shown.header('cache-control'), 'no-store')
    assert.equal(shown.header('x-robots-tag'), 'noindex, nofollow')
    assert.lengthOf(await db.connection('owner').from('text_overrides'), 0)

    // Without the token: the normal text, cached as usual.
    const plain = await publicPage(client, '/harga')
    assert.equal((plain.inertiaProps as any).messages[SITE_KEY], defaultTextOf(SITE_KEY))
    assert.notEqual(plain.header('cache-control'), 'no-store')

    // A changed token, or the token on another page: the normal text, still not cached.
    const tampered = `${token.slice(0, -4)}${token.slice(-4) === 'AAAA' ? 'BBBB' : 'AAAA'}`
    for (const other of [
      `/harga?${PREVIEW_QUERY}=${encodeURIComponent(tampered)}`,
      `/?${PREVIEW_QUERY}=${encodeURIComponent(token)}`,
    ]) {
      const page = await publicPage(client, other)
      assert.equal(page.status(), 200, other)
      assert.notEqual((page.inertiaProps as any).messages[SITE_KEY], 'Harga satu tahun ajaran')
      assert.equal(page.header('cache-control'), 'no-store', other)
      assert.equal(page.header('x-robots-tag'), 'noindex, nofollow', other)
    }

    // The staff member lost the right: the link stops working.
    await setStaffRoles(owner, ['support'])
    const revoked = await publicPage(client, url.toString())
    assert.equal((revoked.inertiaProps as any).messages[SITE_KEY], defaultTextOf(SITE_KEY))
  })

  test('a site preview link is logged without its text; the page marks itself textPreviewSite', async ({
    client,
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const session = await signIn(client, 'admin', owner.email)
    const draft = 'Harga satu tahun ajaran'
    const { response, session: next } = await postJson(client, session, `${LIST}/pratinjau`, {
      key: SITE_KEY,
      value: draft,
    })
    assert.equal(response.status(), 200)
    const url = new URL(response.body().previewUrl)

    const logged = await db
      .connection('owner')
      .from('staff_activity_logs')
      .where('action', 'text.preview_link')
    assert.lengthOf(logged, 1)
    assert.equal(Number(logged[0].staff_user_id), owner.id)
    assert.equal(logged[0].subject_type, 'text')
    assert.equal(logged[0].subject_id, SITE_KEY)
    assert.deepEqual(logged[0].changes, {
      keys: [SITE_KEY],
      path: '/harga',
      expires_in_minutes: 15,
    })
    assert.notInclude(JSON.stringify(logged[0].changes), draft)
    assert.notInclude(JSON.stringify(logged[0].changes), url.searchParams.get(PREVIEW_QUERY)!)

    // A console preview and a refused site draft make no link, so nothing is logged.
    const consoleDraft = await postJson(client, next, `${LIST}/pratinjau`, {
      key: CONSOLE_KEY,
      value: 'Perlu dicek',
    })
    assert.equal(consoleDraft.response.status(), 200)
    const refused = await postJson(client, consoleDraft.session, `${LIST}/pratinjau`, {
      key: SITE_KEY,
      value: 'Harga siswa',
    })
    assert.equal(refused.response.status(), 422)
    assert.lengthOf(
      await db.connection('owner').from('staff_activity_logs').where('action', 'text.preview_link'),
      1
    )

    // The prop: true only on the public page with a valid link.
    const shown = await publicPage(client, url.toString())
    assert.isTrue((shown.inertiaProps as any).textPreviewSite)
    const plain = await publicPage(client, '/harga')
    assert.isFalse((plain.inertiaProps as any).textPreviewSite)
    const token = url.searchParams.get(PREVIEW_QUERY)!
    const elsewhere = await publicPage(client, `/?${PREVIEW_QUERY}=${encodeURIComponent(token)}`)
    assert.isFalse((elsewhere.inertiaProps as any).textPreviewSite)
    const tampered = `${token.slice(0, -4)}${token.slice(-4) === 'AAAA' ? 'BBBB' : 'AAAA'}`
    const changed = await publicPage(
      client,
      `/harga?${PREVIEW_QUERY}=${encodeURIComponent(tampered)}`
    )
    assert.isFalse((changed.inertiaProps as any).textPreviewSite)
    // The console with a running console preview is no site preview.
    const consolePage = await inertiaPage(client, refused.session, LIST)
    assert.isFalse((consolePage.inertiaProps as any).textPreviewSite)
    assert.isNotNull((consolePage.inertiaProps as any).textPreview)
  })

  test('a site token expires after 15 minutes and names one staff member, key and page', async ({
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const ctx = (url: string) => {
      const parsed = new URL(url)
      return {
        request: {
          hostname: () => publicHost,
          url: () => parsed.pathname,
          input: (name: string) => parsed.searchParams.get(name) ?? undefined,
        },
      } as never
    }
    const url = sitePreviewUrl(owner.id, SITE_KEY, 'Harga satu tahun ajaran')
    assert.deepEqual(await sitePreviewOf(ctx(url)), { [SITE_KEY]: 'Harga satu tahun ajaran' })

    // A link made 16 minutes ago (the expiry is written into the token).
    const now = Date.now
    Date.now = () => now() - 16 * 60_000
    let old: string
    try {
      old = sitePreviewUrl(owner.id, SITE_KEY, 'Harga satu tahun ajaran')
    } finally {
      Date.now = now
    }
    assert.isNull(await sitePreviewOf(ctx(old)))
    // A staff member who is gone, a key that is not a site key, a draft failing a check.
    assert.isNull(await sitePreviewOf(ctx(sitePreviewUrl(owner.id + 999, SITE_KEY, 'Harga'))))
    assert.isNull(await sitePreviewOf(ctx(sitePreviewUrl(owner.id, CONSOLE_KEY, 'Perlu dicek'))))
    assert.isNull(await sitePreviewOf(ctx(sitePreviewUrl(owner.id, SITE_KEY, 'Harga siswa'))))
    // Not on the public host.
    const onApp = { request: { ...(ctx(url) as any).request, hostname: () => hosts.app } }
    assert.isNull(await sitePreviewOf(onApp as never))
  })
})

test.group('Configuration | Teks dan istilah follow-ups', (group) => {
  setup(group)
  group.each.setup(() => {
    const previous = { key: env.get('CONFIG_PACKAGE_KEY'), appEnv: env.get('APP_ENV') }
    env.set('CONFIG_PACKAGE_KEY', PACKAGE_KEY as never)
    env.set('APP_ENV', 'staging' as never)
    return () => {
      env.set('CONFIG_PACKAGE_KEY', previous.key as never)
      env.set('APP_ENV', previous.appEnv as never)
    }
  })

  const staffOf = (staff: StaffUser): Proposer => ({ kind: 'staff', staff })
  const change = (key: string, value: string): TextChangeInput => ({
    subject: 'text',
    key,
    target: { level: 'global' },
    value,
  })

  test('the item keeps the default’s hash; a default changed while waiting fails at apply', async ({
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const sent = await propose(staffOf(admin), [change(TEXT, 'Masuk akun')], {})
    assert.equal(sent.status, 'pending_owner')
    const item = await db
      .connection('owner')
      .from('setting_change_items')
      .where('change_request_id', sent.requestId)
      .firstOrFail()
    assert.equal(item.default_hash, sha('Masuk'))

    // As if the lang file changed after the item was written.
    await db
      .connection('owner')
      .from('setting_change_items')
      .where('change_request_id', sent.requestId)
      .update({ default_hash: sha('Masuk lama') })
    const [decided] = await decideAsOwner(owner, [sent.requestId], {
      approve: true,
      code: await freshOwnerCode(owner),
    })
    assert.equal(decided.status, 'failed')
    const request = await db
      .connection('owner')
      .from('setting_change_requests')
      .where('id', sent.requestId)
      .firstOrFail()
    assert.equal(request.status, 'failed')
    assert.equal(request.decision_note, t('configuration.failed_note.default_changed'))
    assert.lengthOf(await db.connection('owner').from('text_overrides'), 0)

    // The column takes only a text item's hex hash.
    await assert.rejects(
      () =>
        db
          .connection('owner')
          .from('setting_change_items')
          .where('change_request_id', sent.requestId)
          .update({ default_hash: 'not-a-hash' }),
      /setting_change_items_default_hash_check/
    )
  })

  test('Riwayat versi takes subject=text; a restored text opens the Ringkasan as a text item', async ({
    client,
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    await propose(staffOf(owner), [change(TEXT, 'Masuk ke SIGRAK')], {
      code: await freshOwnerCode(owner),
    })
    await propose(staffOf(owner), [change(TEXT, 'Masuk akun')], {
      code: await freshOwnerCode(owner),
    })
    const session = await signIn(client, 'admin', owner.email)
    const history = await inertiaPage(
      client,
      session,
      `/pengaturan/riwayat?subject=text&key=${TEXT}`
    )
    assert.equal(history.status(), 200)
    const props = history.inertiaProps as any
    assert.deepEqual(
      props.versions.map((version: any) => version.value),
      ['Masuk akun', 'Masuk ke SIGRAK']
    )
    assert.isTrue(props.can.restore)
    const restored = await postJson(
      client,
      session,
      `/pengaturan/riwayat/${props.versions[1].id}/pulihkan`,
      {}
    )
    assert.equal(restored.response.header('location'), SUMMARY)
    const summary = await inertiaPage(client, restored.session, SUMMARY)
    const items = (summary.inertiaProps as any).items
    assert.deepEqual(
      items.map((item: any) => [item.subject, item.type, item.next]),
      [['text', 'text', 'Masuk ke SIGRAK']]
    )
    assert.isTrue((summary.inertiaProps as any).restore)

    // texts.manage alone opens the text history; settings.view alone too, without Pulihkan.
    await setPowers('sales', { 'texts.manage': true })
    const manager = await createStaff(['sales'])
    const managerPage = await inertiaPage(
      client,
      await signIn(client, 'admin', manager.email),
      `/pengaturan/riwayat?subject=text&key=${TEXT}`
    )
    assert.equal(managerPage.status(), 200)
    assert.isTrue((managerPage.inertiaProps as any).can.restore)
    await setPowers('finance', { 'settings.view': true })
    const reader = await createStaff(['finance'])
    const readerPage = await inertiaPage(
      client,
      await signIn(client, 'admin', reader.email),
      `/pengaturan/riwayat?subject=text&key=${TEXT}`
    )
    assert.equal(readerPage.status(), 200)
    assert.isFalse((readerPage.inertiaProps as any).can.restore)
  })

  test('the school log lists the school’s own term changes and rejections, nobody else’s', async ({
    assert,
  }) => {
    const schoolA = await createSchool('SD Log Istilah A')
    const schoolB = await createSchool('SD Log Istilah B')
    const operatorA = await createMember(schoolA, 'operator')
    const principalA = await createMember(schoolA, 'principal')
    const principalB = await createMember(schoolB, 'principal')
    const operatorOf = (school: School, userId: number): Proposer => ({
      kind: 'school',
      schoolId: school.id,
      userId,
      role: 'operator',
    })
    const principalOf = (school: School, userId: number) =>
      ({ kind: 'school', schoolId: school.id, userId, role: 'principal' }) as const
    const term = (school: School, value: string): TextChangeInput => ({
      subject: 'text',
      key: TERM,
      target: { level: 'school', schoolId: school.id },
      value,
    })

    const first = await propose(operatorOf(schoolA, operatorA.user.id), [
      term(schoolA, 'Guru wali'),
    ])
    await decideAsPrincipal(principalOf(schoolA, principalA.user.id), first.requestId, {
      approve: false,
      note: 'Belum perlu',
    })
    const second = await propose(operatorOf(schoolA, operatorA.user.id), [
      term(schoolA, 'Wali kelas'),
    ])
    await decideAsPrincipal(principalOf(schoolA, principalA.user.id), second.requestId, {
      approve: true,
    })
    const applied = await propose(principalOf(schoolB, principalB.user.id), [
      term(schoolB, 'Guru pendamping'),
    ])
    assert.equal(applied.status, 'applied')

    const entries = await schoolLog(schoolA.id, operatorA.user.id)
    const textEntries = entries.filter((entry) => entry.subject === 'text')
    assert.sameDeepMembers(
      textEntries.map((entry) => [entry.kind, entry.key, entry.scope, entry.next]),
      [
        ['rejected', TERM, 'school', 'Guru wali'],
        ['applied', TERM, 'school', 'Wali kelas'],
      ]
    )
    assert.equal(textEntries.find((entry) => entry.kind === 'rejected')?.note, 'Belum perlu')
    assert.notInclude(JSON.stringify(entries), 'Guru pendamping')
    const entriesB = await schoolLog(schoolB.id, principalB.user.id)
    assert.deepEqual(
      entriesB.filter((entry) => entry.subject === 'text').map((entry) => entry.next),
      ['Guru pendamping']
    )
  })

  test('termFor refuses inside another school’s transaction', async ({ assert }) => {
    const schoolA = await createSchool('SD Istilah Dinding A')
    const schoolB = await createSchool('SD Istilah Dinding B')
    await writeOverride(TERM, 'Guru wali', schoolB.id, 'Guru kelas')
    texts.clearCache()
    await assert.rejects(
      () =>
        tenantTransaction(() => texts.termFor(schoolB.id, TERM, null), {
          schoolId: schoolA.id,
          userId: null,
        }),
      /another school/
    )
    // Its own school's transaction, or none, reads it.
    assert.equal(
      await tenantTransaction(() => texts.termFor(schoolB.id, TERM, null), {
        schoolId: schoolB.id,
        userId: null,
      }),
      'Guru wali'
    )
    assert.equal(await texts.termFor(schoolA.id, TERM, null), 'Guru kelas')
  })

  test('Global texts travel in packages with their default’s hash; school terms never do', async ({
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const school = await createSchool('SD Paket Istilah')
    const globalId = await writeOverride(TEXT, 'Masuk ke SIGRAK', null, 'Masuk')
    await writeOverride(TERM, 'Guru wali', school.id, 'Guru kelas')
    const flaggedId = await writeOverride(CONSOLE_KEY, 'Perlu dicek', null, 'Teks lama')

    const ownerValues = await exportableValues(owner)
    const exportable = ownerValues.filter((row) => row.subject === 'text')
    assert.deepEqual(
      exportable.map((row) => [row.id, row.key, row.scopeLevel, row.valuePreview]),
      [[`t${globalId}`, TEXT, 'global', 'Masuk ke SIGRAK']]
    )
    // A support member who reads no texts sees none.
    const support = await createStaff(['support'])
    const supportValues = await exportableValues(support)
    assert.isEmpty(supportValues.filter((row) => row.subject === 'text'))

    const { file } = await exportPackage(owner, [`t${globalId}`, `t${flaggedId}`])
    assert.deepEqual(file.items, [
      {
        subject: 'text',
        key: TEXT,
        value: 'Masuk ke SIGRAK',
        default_hash: hashOf('Masuk'),
        base_version: 1,
      },
    ])

    // On the other server: nothing stored yet.
    await db.connection('owner').from('text_overrides').delete()
    texts.clearCache()
    const items: AnyPackageItem[] = [
      ...file.items,
      {
        subject: 'text',
        key: 'auth.titles.staff_login',
        value: 'Daftar akun',
        default_hash: sha('Daftar lama'),
        base_version: 1,
      },
      {
        subject: 'text',
        key: 'auth.titles.gone_away',
        value: 'Apa saja',
        default_hash: sha('Apa saja'),
        base_version: 1,
      },
      {
        subject: 'text',
        key: CONSOLE_KEY,
        value: 'Data siswa',
        default_hash: hashOf(defaultTextOf(CONSOLE_KEY)!),
        base_version: 1,
      },
    ]
    const imported = await importPackage(
      owner,
      Buffer.from(JSON.stringify(signPackage(items, PACKAGE_KEY)))
    )
    assert.deepEqual(imported.inputs, [
      { subject: 'text', key: TEXT, target: { level: 'global' }, value: 'Masuk ke SIGRAK' },
    ])
    assert.sameDeepMembers(
      imported.skipped.map((item) => [item.key, item.reason, item.subject, item.scopeLevel]),
      [
        ['auth.titles.staff_login', 'default_changed', 'text', 'global'],
        ['auth.titles.gone_away', 'unknown_key', 'text', 'global'],
        [CONSOLE_KEY, 'invalid_value', 'text', 'global'],
      ]
    )
    const stored = await db
      .connection('owner')
      .from('setting_packages')
      .where('direction', 'import')
      .firstOrFail()
    assert.notInclude(JSON.stringify(stored.items), 'gone_away')

    // Already in place: skipped as no change; only text skipped items left: nothing to import.
    await writeOverride(TEXT, 'Masuk ke SIGRAK', null, 'Masuk')
    texts.clearCache()
    try {
      await importPackage(owner, Buffer.from(JSON.stringify(signPackage(file.items, PACKAGE_KEY))))
      assert.fail('expected a refusal')
    } catch (error) {
      assert.instanceOf(error, PackageRefusedException)
      assert.equal((error as PackageRefusedException).reason, 'nothing_to_import')
    }

    // A text item of another shape refuses the whole file.
    const bad = signPackage(
      [{ subject: 'text', key: TEXT, value: 'Masuk', base_version: 1 } as never],
      PACKAGE_KEY
    )
    try {
      await importPackage(owner, Buffer.from(JSON.stringify(bad)))
      assert.fail('expected a refusal')
    } catch (error) {
      assert.equal((error as PackageRefusedException).reason, 'bad_file')
    }
  })
  test('an orphaned override is reset through the Ringkasan; nothing else takes a gone key', async ({
    client,
    assert,
  }) => {
    const ORPHAN = 'auth.titles.gone_away'
    const owner = await createStaff(['owner'])
    await writeOverride(ORPHAN, 'Teks yatim', null, 'Apa saja')
    texts.clearCache()
    const session = await signIn(client, 'admin', owner.email)

    // A new text for a gone key is refused; a reset is a clearing item.
    const refused = await postJson(client, session, LIST, { key: ORPHAN, value: 'Teks baru' })
    const refusedPage = await inertiaPage(client, refused.session, LIST)
    assert.equal(
      (refusedPage.inertiaProps as any).errors.key,
      t('configuration.refused.unknown_text')
    )
    const reset = await postJson(client, refused.session, LIST, { key: ORPHAN, value: null })
    assert.equal(reset.response.header('location'), SUMMARY)
    const summary = await inertiaPage(client, reset.session, SUMMARY)
    const items = (summary.inertiaProps as any).items
    assert.deepEqual(
      items.map((item: any) => [item.subject, item.key, item.clears]),
      [['text', ORPHAN, true]]
    )
    const confirmed = await postJson(client, reset.session, SUMMARY, {
      code: await freshOwnerCode(owner),
    })
    assert.equal(confirmed.response.status(), 302)
    assert.lengthOf(
      await db.connection('owner').from('text_overrides').where('lang_key', ORPHAN),
      0
    )

    // Once gone, a second reset changes nothing.
    texts.clearCache()
    const again = await postJson(client, confirmed.session, LIST, { key: ORPHAN, value: null })
    const againPage = await inertiaPage(client, again.session, LIST)
    assert.equal((againPage.inertiaProps as any).errors.value, t('configuration.refused.no_change'))

    // Through Pemilik's approval: an Admin's reset waits, then applies.
    await writeOverride(ORPHAN, 'Teks yatim', null, 'Apa saja')
    texts.clearCache()
    const admin = await createStaff(['admin'])
    const sent = await propose(staffOf(admin), [
      { subject: 'text', key: ORPHAN, target: { level: 'global' }, clear: true },
    ])
    assert.equal(sent.status, 'pending_owner')
    const item = await db
      .connection('owner')
      .from('setting_change_items')
      .where('change_request_id', sent.requestId)
      .firstOrFail()
    assert.isNull(item.default_hash)
    const [decided] = await decideAsOwner(owner, [sent.requestId], {
      approve: true,
      code: await freshOwnerCode(owner),
    })
    assert.equal(decided.status, 'applied')
    assert.lengthOf(
      await db.connection('owner').from('text_overrides').where('lang_key', ORPHAN),
      0
    )

    // A school's clear of a gone key with no term of its own changes nothing (D-583).
    const school = await createSchool('SD Kunci Hilang')
    await assert.rejects(() =>
      propose(staffOf(owner), [
        {
          subject: 'text',
          key: ORPHAN,
          target: { level: 'school', schoolId: school.id },
          clear: true,
        },
      ])
    )
  })

  test('validation messages take no overrides, on any path', async ({ client, assert }) => {
    const KEY = 'validation.fields.email'
    assert.isString(defaultTextOf(KEY))
    const owner = await createStaff(['owner'])
    try {
      await propose(staffOf(owner), [change(KEY, 'Surel')], {
        code: await freshOwnerCode(owner),
      })
      assert.fail('expected a refusal')
    } catch (error) {
      assert.instanceOf(error, ChangeRefusedException)
      assert.equal((error as ChangeRefusedException).reason, 'unknown_text')
    }
    const session = await signIn(client, 'admin', owner.email)
    const stored = await postJson(client, session, LIST, { key: KEY, value: null })
    const page = await inertiaPage(client, stored.session, LIST)
    assert.equal((page.inertiaProps as any).errors.key, t('configuration.refused.unknown_text'))

    const items: AnyPackageItem[] = [
      {
        subject: 'text',
        key: KEY,
        value: 'Surel',
        default_hash: hashOf(defaultTextOf(KEY)!),
        base_version: 1,
      },
      {
        subject: 'text',
        key: TEXT,
        value: 'Masuk akun',
        default_hash: hashOf('Masuk'),
        base_version: 1,
      },
    ]
    const imported = await importPackage(
      owner,
      Buffer.from(JSON.stringify(signPackage(items, PACKAGE_KEY)))
    )
    assert.deepEqual(
      imported.inputs.map((input: any) => input.key),
      [TEXT]
    )
    assert.deepEqual(
      imported.skipped.map((item) => [item.key, item.reason]),
      [[KEY, 'unknown_key']]
    )
    assert.lengthOf(await db.connection('owner').from('text_overrides'), 0)
  })
})

test.group('Configuration | Teks dan istilah per console context (RS-83 part b)', (group) => {
  setup(group)

  const OTHER_TERM = 'common.terms.homeroom_teacher.smp'
  const rowOf = (props: any, key: string) => props.rows.find((row: any) => row.key === key)
  const propsAt = async (client: ApiClient, session: Session, path: string) => {
    const page = await inertiaPage(client, session, path)
    return page.inertiaProps as any
  }
  const listAt = (client: ApiClient, session: Session, konteks: string, query = '') =>
    propsAt(client, session, `${LIST}?konteks=${konteks}${query}`)
  const keyError = async (client: ApiClient, session: Session, path: string) => {
    const props = await propsAt(client, session, path)
    return props.errors?.key as string | undefined
  }
  const noDraft = async (client: ApiClient, session: Session) => {
    const response = await visit(client, 'admin', SUMMARY, cookieOf(session))
    return response.status() === 302
  }

  /** An Admin limited to the test regency, with a school there (SD). */
  async function regionalAdmin(client: ApiClient) {
    const { regency } = await testRegions()
    const school = await createSchool('SD Istilah')
    const admin = await createStaff(['admin'], { regionIds: [regency.id] })
    const session = await signIn(client, 'admin', admin.email)
    return { regency, school, admin, session }
  }

  /** A school in another province, outside the test regency. */
  async function elsewhere() {
    await seedRegionList(db.connection('owner'), {
      kemendagriCode: '34',
      dapodikCode: '040000',
      name: 'Provinsi Lain',
      children: [{ kemendagriCode: '34.98', name: 'Seberang', regencyKind: 'kota', children: [] }],
    })
    const region = await Region.findByOrFail('kemendagriCode', '34.98')
    const school = await School.create({
      name: 'SD Seberang',
      level: 'sd',
      regionId: region.id,
      districtId: null,
      district: null,
      address: 'Jalan Uji',
    } as never)
    return { region, school }
  }

  test('rows at a Sekolah: own level’s terms editable, others read-only with a reason', async ({
    client,
    assert,
  }) => {
    const { school, session } = await regionalAdmin(client)
    await writeOverride(TERM, 'Wali kelas nasional', null, defaultTextOf(TERM)!)
    await writeOverride(TERM, 'Wali kelas sekolah', school.id, defaultTextOf(TERM)!)
    texts.clearCache()

    const props = await listAt(client, session, `sekolah-${school.id}`, '&terms=1')
    assert.deepEqual(props.context, { level: 'school', param: `sekolah-${school.id}` })
    assert.isFalse(props.contextEditable)
    assert.isTrue(props.filters.terms)
    assert.isTrue(props.rows.every((row: any) => row.isTerm))
    const own = rowOf(props, TERM)
    assert.include(own, {
      contextEditable: true,
      contextReason: null,
      contextText: 'Wali kelas sekolah',
      schoolText: 'Wali kelas sekolah',
      schoolStatus: 'active',
      parentText: 'Wali kelas nasional',
      parentLevel: 'national',
      pendingRequestId: null,
    })
    assert.include(own.contextSource, { level: 'school', here: true })
    assert.include(own.parentSource, { level: 'global', here: false })
    assert.include(rowOf(props, OTHER_TERM), {
      contextEditable: false,
      contextReason: 'other_level',
      schoolText: null,
    })

    const all = await listAt(client, session, `sekolah-${school.id}`, `&q=${TEXT}`)
    assert.include(rowOf(all, TEXT), { contextEditable: false, contextReason: 'national_only' })

    // A Wilayah: every text read-only, the text Nasional gives.
    const { regency } = await testRegions()
    const region = await listAt(client, session, `wilayah-${regency.id}`, '&terms=1')
    assert.deepEqual(region.context, { level: 'region', param: `wilayah-${regency.id}` })
    assert.isTrue(
      region.rows.every(
        (row: any) => !row.contextEditable && row.contextReason === 'no_region_level'
      )
    )
    assert.include(rowOf(region, TERM), { contextText: 'Wali kelas nasional', schoolText: null })
  })

  test('after a reset at a Sekolah the Profil Jenjang term, else the default applies', async ({
    client,
    assert,
  }) => {
    const { school, session } = await regionalAdmin(client)
    const policy = ClassSubjects.prototype.policy
    ClassSubjects.prototype.policy = async () =>
      ({ level: 'sd', profile: { data: { homeroom_teacher_term: 'Guru kelas profil' } } }) as any
    try {
      const props = await listAt(client, session, `sekolah-${school.id}`, '&terms=1')
      assert.include(rowOf(props, TERM), {
        contextText: 'Guru kelas profil',
        parentText: 'Guru kelas profil',
        parentLevel: 'profile',
      })
      assert.include(rowOf(props, TERM).parentSource, {
        kind: 'default',
        label: 'Ikut Profil Jenjang',
      })
    } finally {
      ClassSubjects.prototype.policy = policy
    }
    // A level without a Profil Jenjang: the lang file, and every term is the school's.
    ClassSubjects.prototype.policy = async () => {
      throw new UnknownLevelError('No Profil Jenjang for this level')
    }
    try {
      const plain = await listAt(client, session, `sekolah-${school.id}`, '&terms=1')
      assert.include(rowOf(plain, TERM), {
        parentLevel: 'default',
        parentText: defaultTextOf(TERM),
      })
      assert.include(rowOf(plain, OTHER_TERM), { contextEditable: true, contextReason: null })
    } finally {
      ClassSubjects.prototype.policy = policy
    }
  })

  test('rights at a Sekolah follow the change flow: no power, out of scope', async ({
    client,
    assert,
  }) => {
    const { regency } = await testRegions()
    const school = await createSchool('SD Istilah')
    const far = await elsewhere()
    await setPowers('sales', { 'settings.view': true })

    // settings.view only: reads, may not change.
    const sales = await createStaff(['sales'], { regionIds: [regency.id] })
    const salesSession = await signIn(client, 'admin', sales.email)
    const read = await listAt(client, salesSession, `sekolah-${school.id}`, '&terms=1')
    assert.include(rowOf(read, TERM), { contextEditable: false, contextReason: 'no_power' })

    // texts.manage only elsewhere: the context reaches the school, the power does not.
    const both = await createStaff(['admin'], { regionIds: [far.region.id] })
    await StaffRoleAssignment.create({
      staffUserId: both.id,
      role: 'sales',
      regionIds: [regency.id],
      schoolIds: [],
      levels: [],
      fields: [],
    })
    const bothSession = await signIn(client, 'admin', both.email)
    const scoped = await listAt(client, bothSession, `sekolah-${school.id}`, '&terms=1')
    assert.include(rowOf(scoped, TERM), { contextEditable: false, contextReason: 'out_of_scope' })
    const refused = await postJson(client, bothSession, LIST, {
      key: TERM,
      value: 'Wali kelas',
      konteks: `sekolah-${school.id}`,
    })
    assert.equal(refused.response.header('location'), `${LIST}?konteks=sekolah-${school.id}`)
    assert.equal(
      await keyError(client, refused.session, `${LIST}?konteks=sekolah-${school.id}`),
      t('configuration.refused.out_of_scope')
    )
  })

  test('a school term from a Sekolah becomes a draft with the school target and waits for Pemilik', async ({
    client,
    assert,
  }) => {
    const { school, session } = await regionalAdmin(client)
    const back = `${LIST}?konteks=sekolah-${school.id}`
    const sent = await postJson(client, session, LIST, {
      key: TERM,
      value: 'Wali kelas',
      konteks: `sekolah-${school.id}`,
    })
    assert.equal(sent.response.header('location'), SUMMARY)
    const summary = await propsAt(client, sent.session, SUMMARY)
    assert.equal(summary.returnTo, back)
    assert.lengthOf(summary.items, 1)
    assert.include(summary.items[0], { subject: 'text', key: TERM, next: 'Wali kelas' })
    assert.deepEqual(summary.items[0].target, { level: 'school', schoolId: school.id })
    const confirmed = await postJson(client, sent.session, SUMMARY, {})
    assert.equal(confirmed.response.status(), 302)
    const [request] = await db.connection('owner').from('setting_change_requests')
    assert.equal(request.status, 'pending_owner')
    const [item] = await db.connection('owner').from('setting_change_items')
    assert.include(item, { subject_kind: 'text', level: 'school', school_id: school.id })

    // The open request holds the term at the school for staff …
    const held = await listAt(client, confirmed.session, `sekolah-${school.id}`, '&terms=1')
    assert.include(rowOf(held, TERM), {
      contextEditable: false,
      contextReason: 'pending',
      pendingRequestId: Number(request.id),
    })
    const again = await postJson(client, confirmed.session, LIST, {
      key: TERM,
      value: 'Wali rombel',
      konteks: `sekolah-${school.id}`,
    })
    assert.equal(
      await keyError(client, again.session, back),
      t('configuration.refused.text_already_open')
    )
    assert.isTrue(await noDraft(client, again.session))

    // … but not for Pemilik, whose change replaces it; a reset is a clearing item.
    const owner = await createStaff(['owner'])
    const ownerSession = await signIn(client, 'admin', owner.email)
    const ownerRows = await listAt(client, ownerSession, `sekolah-${school.id}`, '&terms=1')
    assert.include(rowOf(ownerRows, TERM), { contextEditable: true, contextReason: null })
    await writeOverride(TERM, 'Guru wali', school.id, defaultTextOf(TERM)!)
    const reset = await postJson(client, ownerSession, LIST, {
      key: TERM,
      value: null,
      konteks: `sekolah-${school.id}`,
    })
    assert.equal(reset.response.header('location'), SUMMARY)
    const resetSummary = await propsAt(client, reset.session, SUMMARY)
    assert.include(resetSummary.items[0], { key: TERM, clears: true })
    assert.deepEqual(resetSummary.items[0].target, { level: 'school', schoolId: school.id })
  })

  test('a posted konteks is taken exactly: malformed, out of scope, Wilayah and non-terms refused', async ({
    client,
    assert,
  }) => {
    const { regency, school, session } = await regionalAdmin(client)
    const { school: foreign } = await elsewhere()
    const cases: [string, string, string, string][] = [
      ['nasional', TERM, LIST, 'console_context.errors.format'],
      [
        `sekolah-${foreign.id}`,
        TERM,
        `${LIST}?konteks=sekolah-${foreign.id}`,
        'console_context.errors.scope',
      ],
      [
        `wilayah-${regency.id}`,
        TERM,
        `${LIST}?konteks=wilayah-${regency.id}`,
        'configuration.refused.text_no_region_level',
      ],
      [
        `sekolah-${school.id}`,
        TEXT,
        `${LIST}?konteks=sekolah-${school.id}`,
        'configuration.refused.not_term',
      ],
      [
        `sekolah-${school.id}`,
        OTHER_TERM,
        `${LIST}?konteks=sekolah-${school.id}`,
        'configuration.refused.text_other_level',
      ],
    ]
    for (const [konteks, key, back, message] of cases) {
      const sent = await postJson(client, session, LIST, { key, value: 'Wali kelas', konteks })
      assert.equal(sent.response.header('location'), back, konteks)
      // The page reads the flashed error wherever its context falls back to.
      const shown = await inertiaPage(client, sent.session, LIST)
      assert.equal((shown.inertiaProps as any).errors?.key, t(message), `${konteks} ${key}`)
      assert.isTrue(await noDraft(client, sent.session), konteks)
    }
    // Without konteks the item stays Nasional, which this Admin may not change.
    const national = await postJson(client, session, LIST, { key: TERM, value: 'Wali kelas' })
    assert.equal(national.response.status(), 403)
    assert.lengthOf(await db.connection('owner').from('setting_change_requests'), 0)
  })

  test('check takes the school’s key rule; preview refuses any context but Nasional', async ({
    client,
    assert,
  }) => {
    const { school, session } = await regionalAdmin(client)
    const konteks = `sekolah-${school.id}`
    const ok = await postJson(client, session, `${LIST}/periksa`, {
      key: TERM,
      value: 'Wali kelas',
      konteks,
    })
    assert.deepEqual(ok.response.body(), { problems: [] })
    const other = await postJson(client, session, `${LIST}/periksa`, {
      key: OTHER_TERM,
      value: 'Wali kelas',
      konteks,
    })
    assert.deepEqual(other.response.body().problems, [
      { rule: 'text_other_level', message: t('configuration.refused.text_other_level') },
    ])
    const preview = await postJson(client, session, `${LIST}/pratinjau`, {
      key: TERM,
      value: 'Wali kelas',
      konteks,
    })
    assert.equal(preview.response.status(), 422)
    assert.deepEqual(preview.response.body(), {
      problems: [{ rule: 'no_preview', message: t('configuration.refused.no_preview') }],
    })
    // Nasional still needs texts.manage over every school.
    const national = await postJson(client, session, `${LIST}/pratinjau`, {
      key: TERM,
      value: 'Wali kelas',
    })
    assert.equal(national.response.status(), 403)
  })

  test('a padded konteks is the value the gate and the target read: " global" is Nasional', async ({
    client,
    assert,
  }) => {
    const { school, session } = await regionalAdmin(client)
    let current = session
    for (const path of [LIST, `${LIST}/periksa`, `${LIST}/pratinjau`]) {
      const sent = await postJson(client, current, path, {
        key: TERM,
        value: 'Wali kelas',
        konteks: ' global',
      })
      // Refused by the Nasional gate (texts.manage over every school), as without konteks.
      assert.equal(sent.response.status(), 403, path)
      current = sent.session
    }
    assert.lengthOf(await db.connection('owner').from('setting_change_requests'), 0)
    assert.isTrue(await noDraft(client, current))

    // A padded Sekolah context is still that school.
    const padded = await postJson(client, current, LIST, {
      key: TERM,
      value: 'Wali kelas',
      konteks: ` sekolah-${school.id} `,
    })
    assert.equal(padded.response.header('location'), SUMMARY)
    const summary = await propsAt(client, padded.session, SUMMARY)
    assert.deepEqual(summary.items[0].target, { level: 'school', schoolId: school.id })
    assert.equal(summary.returnTo, `${LIST}?konteks=sekolah-${school.id}`)
  })

  test('a school term whose key is gone is listed at its Sekolah and only takes a reset', async ({
    client,
    assert,
  }) => {
    const GONE = 'common.terms.homeroom_teacher.gone_level'
    assert.isNull(defaultTextOf(GONE))
    const { school, session } = await regionalAdmin(client)
    const konteks = `sekolah-${school.id}`
    const back = `${LIST}?konteks=${konteks}`
    await writeOverride(GONE, 'Wali kelas lama', school.id, 'Apa saja')
    await writeOverride(TERM, 'Wali kelas sekolah', school.id, defaultTextOf(TERM)!)
    texts.clearCache()

    // Listed at the Sekolah (also under "Hanya istilah" and the flagged filter), never at Nasional.
    for (const query of ['&terms=1', '&flagged=1', `&q=${GONE}`]) {
      const props = await listAt(client, session, konteks, query)
      assert.include(
        rowOf(props, GONE),
        {
          defaultText: null,
          schoolText: 'Wali kelas lama',
          schoolStatus: 'orphaned',
          contextText: null,
          contextEditable: true,
          contextReason: null,
          parentLevel: 'default',
          pendingRequestId: null,
        },
        query
      )
    }
    // The right is read once, each key's own rule per row: the term next to it keeps its state.
    const both = await listAt(client, session, konteks, '&terms=1')
    assert.include(rowOf(both, TERM), { contextEditable: true, contextReason: null })
    const owner = await createStaff(['owner'])
    const ownerSession = await signIn(client, 'admin', owner.email)
    const national = await listAt(client, ownerSession, 'global', `&q=${GONE}`)
    assert.isUndefined(rowOf(national, GONE))

    // Without the power: listed, read-only.
    await setPowers('sales', { 'settings.view': true })
    const { regency } = await testRegions()
    const sales = await createStaff(['sales'], { regionIds: [regency.id] })
    const salesSession = await signIn(client, 'admin', sales.email)
    const read = await listAt(client, salesSession, konteks, `&q=${GONE}`)
    assert.include(rowOf(read, GONE), { contextEditable: false, contextReason: 'no_power' })

    // A new text is refused on the key; a reset becomes a clearing item at the school.
    const refused = await postJson(client, session, LIST, {
      key: GONE,
      value: 'Wali kelas baru',
      konteks,
    })
    assert.equal(refused.response.header('location'), back)
    assert.equal(
      await keyError(client, refused.session, back),
      t('configuration.refused.unknown_text')
    )
    assert.isTrue(await noDraft(client, refused.session))
    const reset = await postJson(client, refused.session, LIST, {
      key: GONE,
      value: null,
      konteks,
    })
    assert.equal(reset.response.header('location'), SUMMARY)
    const summary = await propsAt(client, reset.session, SUMMARY)
    assert.lengthOf(summary.items, 1)
    assert.include(summary.items[0], { subject: 'text', key: GONE, clears: true })
    assert.deepEqual(summary.items[0].target, { level: 'school', schoolId: school.id })
    const confirmed = await postJson(client, reset.session, SUMMARY, {})
    assert.equal(confirmed.response.status(), 302)
    const [request] = await db.connection('owner').from('setting_change_requests')
    assert.equal(request.status, 'pending_owner')

    // Held for staff while it waits; Pemilik's approval clears the school's term.
    const held = await listAt(client, confirmed.session, konteks, `&q=${GONE}`)
    assert.include(rowOf(held, GONE), {
      contextEditable: false,
      contextReason: 'pending',
      pendingRequestId: Number(request.id),
    })
    const [decided] = await decideAsOwner(owner, [Number(request.id)], {
      approve: true,
      code: await freshOwnerCode(owner),
    })
    assert.equal(decided.status, 'applied')
    assert.lengthOf(
      await db
        .connection('owner')
        .from('text_overrides')
        .where({ lang_key: GONE, school_id: school.id }),
      0
    )
    texts.clearCache()
    const after = await listAt(client, ownerSession, konteks, `&q=${GONE}`)
    assert.isUndefined(rowOf(after, GONE))

    // Once gone, a second reset changes nothing.
    const again = await postJson(client, ownerSession, LIST, { key: GONE, value: null, konteks })
    const againPage = await inertiaPage(client, again.session, LIST)
    assert.equal((againPage.inertiaProps as any).errors.value, t('configuration.refused.no_change'))
  })

  test('a school override that is no term, or another level’s term, is orphaned there: reset only', async ({
    client,
    assert,
  }) => {
    const { school, session } = await regionalAdmin(client)
    const konteks = `sekolah-${school.id}`
    const back = `${LIST}?konteks=${konteks}`
    // A key that exists but is no term (the registry dropped it), and a term of another level
    // (the school's level changed): both no longer apply at this SD school.
    await writeOverride(TEXT, 'Masuk sekolah', school.id, defaultTextOf(TEXT)!)
    await writeOverride(OTHER_TERM, 'Wali kelas lama', school.id, defaultTextOf(OTHER_TERM)!)
    await writeOverride(TERM, 'Wali kelas sekolah', school.id, defaultTextOf(TERM)!)
    texts.clearCache()

    for (const [key, query] of [
      [TEXT, `&q=${TEXT}`],
      [TEXT, '&terms=1'],
      [TEXT, '&flagged=1'],
      [OTHER_TERM, '&terms=1'],
      [OTHER_TERM, '&flagged=1'],
    ] as const) {
      const props = await listAt(client, session, konteks, query)
      const row = rowOf(props, key)
      assert.include(
        row,
        {
          defaultText: defaultTextOf(key),
          schoolText: key === TEXT ? 'Masuk sekolah' : 'Wali kelas lama',
          schoolStatus: 'orphaned',
          contextText: defaultTextOf(key),
          contextEditable: true,
          contextReason: null,
          parentText: defaultTextOf(key),
          parentLevel: 'default',
          pendingRequestId: null,
        },
        `${key} ${query}`
      )
      assert.include(row.contextSource, { kind: 'default' }, key)
      assert.lengthOf(
        props.rows.filter((other: any) => other.key === key),
        1,
        `${key} listed once`
      )
    }
    const own = await listAt(client, session, konteks, '&terms=1')
    assert.include(rowOf(own, TERM), {
      schoolStatus: 'active',
      contextEditable: true,
      contextReason: null,
    })

    // Without the power: still orphaned, read-only.
    await setPowers('sales', { 'settings.view': true })
    const { regency } = await testRegions()
    const sales = await createStaff(['sales'], { regionIds: [regency.id] })
    const salesSession = await signIn(client, 'admin', sales.email)
    const read = await listAt(client, salesSession, konteks, '&terms=1')
    assert.include(rowOf(read, OTHER_TERM), {
      schoolStatus: 'orphaned',
      contextEditable: false,
      contextReason: 'no_power',
    })

    // A set value keeps today's refusals; nothing is drafted.
    let current = session
    for (const [key, refusal] of [
      [TEXT, 'configuration.refused.not_term'],
      [OTHER_TERM, 'configuration.refused.text_other_level'],
    ] as const) {
      const refused = await postJson(client, current, LIST, { key, value: 'Teks baru', konteks })
      assert.equal(refused.response.header('location'), back, key)
      assert.equal(await keyError(client, refused.session, back), t(refusal), key)
      assert.isTrue(await noDraft(client, refused.session), key)
      const checked = await postJson(client, refused.session, `${LIST}/periksa`, {
        key,
        value: 'Teks baru',
        konteks,
      })
      assert.equal(checked.response.body().problems[0].rule, refusal.split('.').at(-1), key)
      current = checked.session
    }

    // A reset drafts a clearing item at the school, for each.
    for (const key of [TEXT, OTHER_TERM]) {
      const reset = await postJson(client, current, LIST, { key, value: null, konteks })
      assert.equal(reset.response.header('location'), SUMMARY, key)
      const summary = await propsAt(client, reset.session, SUMMARY)
      assert.lengthOf(summary.items, 1, key)
      assert.include(summary.items[0], { subject: 'text', key, clears: true })
      assert.deepEqual(summary.items[0].target, { level: 'school', schoolId: school.id })
      assert.equal(summary.returnTo, back)
      current = reset.session
    }
    // Pemilik's approval of the reset (apply re-runs the structure) clears the school's row.
    const confirmed = await postJson(client, current, SUMMARY, {})
    assert.equal(confirmed.response.status(), 302)
    const [request] = await db.connection('owner').from('setting_change_requests')
    assert.equal(request.status, 'pending_owner')
    const owner = await createStaff(['owner'])
    const [decided] = await decideAsOwner(owner, [Number(request.id)], {
      approve: true,
      code: await freshOwnerCode(owner),
    })
    assert.equal(decided.status, 'applied')
    assert.lengthOf(
      await db
        .connection('owner')
        .from('text_overrides')
        .where({ lang_key: OTHER_TERM, school_id: school.id }),
      0
    )
    assert.lengthOf(
      await db
        .connection('owner')
        .from('text_overrides')
        .where({ lang_key: TEXT, school_id: school.id }),
      1
    )
    // The no-term key's reset in a request of its own: applying it clears that row too.
    const textReset = await postJson(client, confirmed.session, LIST, {
      key: TEXT,
      value: null,
      konteks,
    })
    assert.equal(textReset.response.header('location'), SUMMARY)
    const textConfirmed = await postJson(client, textReset.session, SUMMARY, {})
    assert.equal(textConfirmed.response.status(), 302)
    const textRequest = await db
      .connection('owner')
      .from('setting_change_requests')
      .where('status', 'pending_owner')
      .first()
    const [textDecided] = await decideAsOwner(owner, [Number(textRequest.id)], {
      approve: true,
      code: await freshOwnerCode(owner),
    })
    assert.equal(textDecided.status, 'applied')
    assert.lengthOf(
      await db
        .connection('owner')
        .from('text_overrides')
        .where({ lang_key: TEXT, school_id: school.id }),
      0
    )
    // A reset of a key the school holds no orphaned override of keeps the refusal.
    const none = await postJson(client, textConfirmed.session, LIST, {
      key: OTHER_TERM,
      value: null,
      konteks,
    })
    assert.equal(
      await keyError(client, none.session, back),
      t('configuration.refused.text_other_level')
    )
  })

  test('at Nasional another staff member’s open request refuses a second one; Pemilik supersedes it', async ({
    client,
    assert,
  }) => {
    const first = await createStaff(['admin'])
    const sent = await propose({ kind: 'staff', staff: first }, [
      { subject: 'text', key: TEXT, target: { level: 'global' }, value: 'Masuk ke SIGRAK' },
    ])
    assert.equal(sent.status, 'pending_owner')

    const second = await createStaff(['admin'])
    const session = await signIn(client, 'admin', second.email)
    const drafted = await postJson(client, session, LIST, { key: TEXT, value: 'Masuk ke akun' })
    assert.equal(drafted.response.header('location'), SUMMARY)
    const refused = await postJson(client, drafted.session, SUMMARY, {})
    assert.equal(refused.response.status(), 302)
    const after = await inertiaPage(client, refused.session, `${LIST}?konteks=global`)
    assert.equal(after.body().flash?.error, t('configuration.refused.already_open'))
    const requests = await db.connection('owner').from('setting_change_requests').orderBy('id')
    assert.deepEqual(
      requests.map((request) => [Number(request.id), request.status]),
      [[sent.requestId, 'pending_owner']]
    )

    const owner = await createStaff(['owner'])
    const ownerSession = await signIn(client, 'admin', owner.email)
    const ownerDraft = await postJson(client, ownerSession, LIST, {
      key: TEXT,
      value: 'Masuk ke akun',
    })
    assert.equal(ownerDraft.response.header('location'), SUMMARY)
    const applied = await postJson(client, ownerDraft.session, SUMMARY, {
      code: await freshOwnerCode(owner),
    })
    assert.equal(applied.response.status(), 302)
    const closed = await db.connection('owner').from('setting_change_requests').orderBy('id')
    assert.deepEqual(
      closed.map((request) => request.status),
      ['superseded', 'applied']
    )
    const stored = await db.connection('owner').from('text_overrides').where({ lang_key: TEXT })
    assert.deepEqual(
      stored.map((row) => row.value),
      ['Masuk ke akun']
    )
  })

  test('at Nasional an open request holds nothing: the page-level right decides (D-590)', async ({
    client,
    assert,
  }) => {
    const admin = await createStaff(['admin'])
    const sent = await propose({ kind: 'staff', staff: admin }, [
      { subject: 'text', key: TEXT, target: { level: 'global' }, value: 'Masuk ke SIGRAK' },
    ])
    assert.equal(sent.status, 'pending_owner')
    const session = await signIn(client, 'admin', admin.email)
    const props = await listAt(client, session, 'global', `&q=${TEXT}`)
    assert.isTrue(props.contextEditable)
    assert.include(rowOf(props, TEXT), {
      contextEditable: true,
      contextReason: null,
      pendingRequestId: sent.requestId,
    })
  })
})
