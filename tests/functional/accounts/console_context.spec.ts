import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import limiter from '@adonisjs/limiter/services/main'
import db from '@adonisjs/lucid/services/db'
import type { ApiClient } from '@japa/api-client'
import { hosts } from '#config/hosts'
import { sessionCookieNames } from '#config/session'
import { settings } from '#configuration/settings'
import { defaultTextOf, hashOf, texts } from '#configuration/texts'
import Region from '#models/region'
import School from '#models/school'
import { seedRegionList } from '#regions/region_list'
import { createSchool, createStaff, setStaffRoles, testRegions, visit } from '#tests/helpers'
import { cookieOf, inertiaPage, signIn, type Session } from '#tests/accounts'
import { getJson, search } from '#tests/functional/palette/helpers'
import { setFeatureTarget, setGlobalSetting } from '#tests/settings'

const CONTEXTS_KEY = 'display.console_contexts'
const TERM = 'common.terms.homeroom_teacher.sd'

/** PUT /akun/konteks-konsol as JSON with the session's CSRF token. */
async function putContext(client: ApiClient, session: Session, body: unknown) {
  const page = await visit(client, session.area, '/akun', cookieOf(session))
  const csrfToken = page.cookie('XSRF-TOKEN')?.value as string
  const sessionId =
    (page.cookie(sessionCookieNames[session.area])?.value as string) ?? session.sessionId
  return client
    .put('/akun/konteks-konsol')
    .header('host', hosts[session.area])
    .header('x-csrf-token', csrfToken)
    .header('accept', 'application/json')
    .withCookie(sessionCookieNames[session.area], sessionId)
    .json(body as Record<string, unknown>)
    .redirects(0)
}

/** The stored recent contexts of a staff member (owner connection, past RLS). */
async function storedContexts(staffId: number) {
  const row = await db
    .connection('owner')
    .from('setting_values')
    .where({ key: CONTEXTS_KEY, level: 'user', staff_user_id: staffId })
    .first()
  return row?.value as string[] | undefined
}

/** A second province with one regency, outside Kabupaten Uji (invented codes). */
async function otherRegency() {
  await seedRegionList(db.connection('owner'), {
    kemendagriCode: '34',
    dapodikCode: '040000',
    name: 'Provinsi Lain',
    children: [
      {
        kemendagriCode: '34.98',
        name: 'Seberang',
        regencyKind: 'kota',
        children: [{ kemendagriCode: '34.98.01', name: 'Seberang Timur' }],
      },
    ],
  })
  return Region.findByOrFail('kemendagriCode', '34.98')
}

async function schoolIn(regency: Region, name: string, npsn: string) {
  return School.create({
    name,
    npsn,
    level: 'sd',
    regionId: regency.id,
    districtId: null,
    district: null,
    address: 'Jalan Uji',
  } as never)
}

/** A value at a region layer (owner connection). */
async function setRegionSetting(key: string, level: string, regionId: number, value: unknown) {
  await db
    .connection('owner')
    .table('setting_values')
    .insert({
      key,
      level,
      region_id: regionId,
      value: JSON.stringify(value),
      created_at: new Date(),
      updated_at: new Date(),
    })
  settings.clearCache()
}

/** A console page's props (loosely typed for assertions). */
async function propsOf(client: ApiClient, session: Session, path: string) {
  const page = await inertiaPage(client, session, path)
  return page.inertiaProps as any
}

/** GET /konteks/cari as the picker sends it. */
async function contextSearch(client: ApiClient, session: Session, path: string) {
  const response = await getJson(client, session, 'admin', path)
  return response.body() as { results: { param: string; group: string; name: string }[] }
}

async function ownerSession(client: ApiClient) {
  const owner = await createStaff(['owner'])
  return { owner, session: await signIn(client, 'admin', owner.email) }
}

function contextOf(page: { inertiaProps: Record<string, unknown> }) {
  return page.inertiaProps.consoleContext as {
    param: string
    kind: string
    id: number | null
    name: string
    regionLevel: string | null
    npsn: string | null
    globalAllowed: boolean
    recent: { param: string; kind: string; name: string; subtitle: string | null; group: string }[]
  }
}

test.group('Console context: resolution and memory (RS-77 part b)', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))
  group.each.setup(() => settings.clearCache())

  test('Pemilik starts at Nasional and may open any Wilayah or Sekolah', async ({
    client,
    assert,
  }) => {
    const { regency } = await testRegions()
    const school = await createSchool('SD Konteks')
    const { session } = await ownerSession(client)

    const home = contextOf(await inertiaPage(client, session, '/'))
    assert.equal(home.param, 'global')
    assert.equal(home.kind, 'global')
    assert.equal(home.name, 'Nasional')
    assert.isTrue(home.globalAllowed)
    assert.deepEqual(home.recent, [])

    const atRegion = contextOf(
      await inertiaPage(client, session, `/?konteks=wilayah-${regency.id}`)
    )
    assert.include(atRegion, {
      param: `wilayah-${regency.id}`,
      kind: 'region',
      id: regency.id,
      name: 'Kabupaten Uji',
      regionLevel: 'regency',
    })

    const atSchool = contextOf(await inertiaPage(client, session, `/?konteks=sekolah-${school.id}`))
    assert.include(atSchool, { kind: 'school', id: school.id, name: 'SD Konteks' })

    // A param that names nothing falls back silently.
    const unknown = contextOf(await inertiaPage(client, session, '/?konteks=wilayah-999999'))
    assert.equal(unknown.param, 'global')
    const malformed = contextOf(await inertiaPage(client, session, '/?konteks=nasional'))
    assert.equal(malformed.param, 'global')
  })

  test('region staff start at their region, never get Nasional, and fall back from outside', async ({
    client,
    assert,
  }) => {
    const { regency } = await testRegions()
    const other = await otherRegency()
    const outside = await schoolIn(other, 'SD Seberang', '99000001')
    const admin = await createStaff(['admin'], { regionIds: [regency.id] })
    const session = await signIn(client, 'admin', admin.email)

    const home = contextOf(await inertiaPage(client, session, '/'))
    assert.equal(home.param, `wilayah-${regency.id}`)
    assert.isFalse(home.globalAllowed)

    for (const param of ['global', `wilayah-${other.id}`, `sekolah-${outside.id}`]) {
      const shown = contextOf(await inertiaPage(client, session, `/?konteks=${param}`))
      assert.equal(shown.param, `wilayah-${regency.id}`, param)
    }

    // Storing an out-of-scope context is refused.
    for (const konteks of ['global', `wilayah-${other.id}`, `sekolah-${outside.id}`]) {
      const response = await putContext(client, session, { konteks })
      assert.equal(response.status(), 422, konteks)
      assert.equal(response.body().errors[0].rule, 'scope')
    }
    assert.isUndefined(await storedContexts(admin.id))
  })

  test('a school-scoped staff member starts at the school', async ({ client, assert }) => {
    await testRegions()
    const school = await createSchool('SD Sasaran')
    const sales = await createStaff(['sales'], { schoolIds: [school.id] })
    const session = await signIn(client, 'admin', sales.email)
    const home = contextOf(await inertiaPage(client, session, '/'))
    assert.equal(home.param, `sekolah-${school.id}`)
    assert.isFalse(home.globalAllowed)
  })

  test('the home is the first usable place of the scope, regions before schools', async ({
    client,
    assert,
  }) => {
    const { regency } = await testRegions()
    const school = await createSchool('SD Kedua')
    // A scope region that no longer exists is skipped for the next one.
    const admin = await createStaff(['admin'], { regionIds: [999999, regency.id] })
    const adminSession = await signIn(client, 'admin', admin.email)
    const adminHome = contextOf(await inertiaPage(client, adminSession, '/'))
    assert.equal(adminHome.param, `wilayah-${regency.id}`)
    assert.isFalse(adminHome.globalAllowed)

    // Every region goes before any school; a gone school is skipped too.
    const mixed = await createStaff(['sales'], {
      regionIds: [999998],
      schoolIds: [999997, school.id],
    })
    const mixedSession = await signIn(client, 'admin', mixed.email)
    assert.equal(
      contextOf(await inertiaPage(client, mixedSession, '/')).param,
      `sekolah-${school.id}`
    )
    await setStaffRoles(mixed, ['sales'], {
      regionIds: [999998, regency.id],
      schoolIds: [school.id],
    })
    assert.equal(
      contextOf(await inertiaPage(client, mixedSession, '/')).param,
      `wilayah-${regency.id}`
    )
  })

  test('the picked context is remembered, newest first, five at most', async ({
    client,
    assert,
  }) => {
    const { province, regency, district } = await testRegions()
    const first = await createSchool('SD Satu')
    const second = await createSchool('SD Dua')
    const { owner, session } = await ownerSession(client)

    const picks = [
      `wilayah-${province.id}`,
      `wilayah-${regency.id}`,
      `wilayah-${district.id}`,
      `sekolah-${first.id}`,
      `sekolah-${second.id}`,
      'global',
      `wilayah-${regency.id}`,
    ]
    for (const konteks of picks) {
      const response = await putContext(client, session, { konteks })
      assert.equal(response.status(), 204, konteks)
    }
    assert.deepEqual(await storedContexts(owner.id), [
      `wilayah-${regency.id}`,
      'global',
      `sekolah-${second.id}`,
      `sekolah-${first.id}`,
      `wilayah-${district.id}`,
    ])

    // Without a param the remembered one applies; `recent` leaves it out.
    const shown = contextOf(await inertiaPage(client, session, '/'))
    assert.equal(shown.param, `wilayah-${regency.id}`)
    assert.deepEqual(
      shown.recent.map((option) => option.param),
      ['global', `sekolah-${second.id}`, `sekolah-${first.id}`, `wilayah-${district.id}`]
    )
    assert.equal(shown.recent[0].name, 'Nasional')
    assert.equal(shown.recent[3].group, 'district')
  })

  test('a malformed context is refused with 422', async ({ client, assert }) => {
    const { owner, session } = await ownerSession(client)
    for (const body of [{}, { konteks: 'nasional' }, { konteks: 'wilayah-0' }, { konteks: 5 }]) {
      const response = await putContext(client, session, body)
      assert.equal(response.status(), 422, JSON.stringify(body))
      assert.property(response.body(), 'errors')
    }
    assert.isUndefined(await storedContexts(owner.id))
  })

  test('the context search answers in scope only', async ({ client, assert }) => {
    const { regency } = await testRegions()
    const other = await otherRegency()
    await createSchool('SD Ujicoba')
    await schoolIn(other, 'SD Ujicoba Seberang', '99000002')

    const { session } = await ownerSession(client)
    const all = (await contextSearch(client, session, '/konteks/cari?q=uji')) as {
      results: { param: string; group: string; name: string }[]
    }
    assert.includeMembers(
      all.results.map((option) => option.group),
      ['regency', 'district', 'school']
    )
    assert.lengthOf(
      all.results.filter((option) => option.group === 'school'),
      2
    )
    const short = await contextSearch(client, session, '/konteks/cari?q=u')
    assert.deepEqual(short, { results: [] })
    const byCode = (await contextSearch(client, session, '/konteks/cari?q=34.98')) as {
      results: { param: string }[]
    }
    assert.deepEqual(
      byCode.results.map((option) => option.param),
      [`wilayah-${other.id}`]
    )

    const admin = await createStaff(['admin'], { regionIds: [regency.id] })
    const scoped = await signIn(client, 'admin', admin.email)
    const mine = (await contextSearch(client, scoped, '/konteks/cari?q=uji')) as {
      results: { param: string; name: string }[]
    }
    assert.notInclude(
      mine.results.map((option) => option.name),
      'SD Ujicoba Seberang'
    )
    assert.include(
      mine.results.map((option) => option.name),
      'SD Ujicoba'
    )
    const seberang = await contextSearch(client, scoped, '/konteks/cari?q=seberang')
    assert.deepEqual(seberang, { results: [] })
  })
})

test.group('Console context: pages read it (RS-77 part b)', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))
  group.each.setup(() => settings.clearCache())
  group.each.setup(() => texts.clearCache())

  test('Pengaturan shows the value in force for the context with its source', async ({
    client,
    assert,
  }) => {
    const { regency } = await testRegions()
    const school = await createSchool('SD Kuota')
    await setGlobalSetting('early_access.quota.school', 30)
    await setRegionSetting('early_access.quota.school', 'regency', regency.id, 7)
    const { session } = await ownerSession(client)

    const fieldOf = (props: any, key: string) =>
      props.fields.find((field: any) => field.key === key)
    const national = await inertiaPage(client, session, '/pengaturan?cari=trial.default_days')
    const props = national.inertiaProps as any
    assert.equal(fieldOf(props, 'early_access.quota.school').value, 30)
    assert.equal(props.level, 'global')
    assert.equal(props.search, 'trial.default_days')
    assert.include(fieldOf(props, 'early_access.quota.school').source, {
      kind: 'value',
      level: 'global',
      here: true,
      label: 'Diatur di sini',
    })
    assert.property(fieldOf(props, 'trial.default_days').source, 'label')

    const atRegion = await propsOf(client, session, `/pengaturan?konteks=wilayah-${regency.id}`)
    assert.equal(fieldOf(atRegion, 'early_access.quota.school').value, 7)
    assert.equal(atRegion.level, 'region')
    assert.include(fieldOf(atRegion, 'early_access.quota.school').source, {
      level: 'regency',
      scopeId: regency.id,
      here: true,
    })

    const atSchool = await propsOf(client, session, `/pengaturan?konteks=sekolah-${school.id}`)
    assert.equal(fieldOf(atSchool, 'early_access.quota.school').value, 7)
    assert.include(fieldOf(atSchool, 'early_access.quota.school').source, {
      level: 'regency',
      here: false,
      label: 'Ikut Kabupaten Uji',
    })
    // An unknown `cari` is not echoed back.
    const unknown = await propsOf(client, session, '/pengaturan?cari=tidak.ada')
    assert.isNull(unknown.search)
    // A wrong shape is ignored too, never a validation redirect.
    for (const path of ['/pengaturan?cari[]=trial.default_days', '/pengaturan?cari[a]=b']) {
      const response = await visit(client, 'admin', path, cookieOf(session))
      assert.equal(response.status(), 200, path)
      const wrong = await propsOf(client, session, path)
      assert.isNull(wrong.search, path)
    }
  })

  test('Sakelar fitur shows each switch for the context', async ({ client, assert }) => {
    const { regency } = await testRegions()
    await setFeatureTarget('features.early_access', 'global', true)
    await setFeatureTarget('features.early_access', 'region', false, { ref: regency.id })
    const { session } = await ownerSession(client)

    const switchOf = (props: any) =>
      props.switches.find((item: any) => item.key === 'features.early_access')
    const national = switchOf(await propsOf(client, session, '/sakelar-fitur'))
    assert.isTrue(national.contextEnabled)
    assert.include(national.contextSource, { level: 'global', here: true })

    const atRegion = switchOf(
      await propsOf(client, session, `/sakelar-fitur?konteks=wilayah-${regency.id}`)
    )
    assert.isFalse(atRegion.contextEnabled)
    assert.include(atRegion.contextSource, { level: 'regency', scopeId: regency.id, here: true })
  })

  test('Teks dan istilah shows the text in force for the context', async ({ client, assert }) => {
    await testRegions()
    const school = await createSchool('SD Istilah')
    const write = async (value: string, schoolId: number | null) => {
      await db
        .connection('owner')
        .table('text_overrides')
        .insert({
          lang_key: TERM,
          school_id: schoolId,
          value,
          default_hash: hashOf(defaultTextOf(TERM)!),
          created_at: new Date(),
          updated_at: new Date(),
        })
      texts.clearCache()
    }
    await write('Wali kelas nasional', null)
    await write('Wali kelas sekolah', school.id)
    const { session } = await ownerSession(client)

    const rowOf = (props: any) => props.rows.find((row: any) => row.key === TERM)
    const national = await inertiaPage(client, session, `/teks-istilah?q=${TERM}`)
    const nationalRow = rowOf(national.inertiaProps)
    assert.equal(nationalRow.contextText, 'Wali kelas nasional')
    assert.include(nationalRow.contextSource, { level: 'global', here: true })
    assert.isTrue((national.inertiaProps as any).contextEditable)

    const atSchool = await inertiaPage(
      client,
      session,
      `/teks-istilah?q=${TERM}&konteks=sekolah-${school.id}`
    )
    const schoolRow = rowOf(atSchool.inertiaProps)
    assert.equal(schoolRow.contextText, 'Wali kelas sekolah')
    assert.include(schoolRow.contextSource, { level: 'school', here: true })
    assert.isFalse((atSchool.inertiaProps as any).contextEditable)
  })

  test('Templat links a Wilayah context to its editor', async ({ client, assert }) => {
    const { regency } = await testRegions()
    const { session } = await ownerSession(client)
    const page = await inertiaPage(client, session, `/templat?konteks=wilayah-${regency.id}`)
    const rows = (page.inertiaProps as any).rows as any[]
    const regional = rows.find((row) => row.key === 'email.school_invitation')
    assert.equal(
      regional.contextHref,
      `/templat/email.school_invitation?konteks=wilayah-${regency.id}`
    )
    assert.include(regional.contextSource, { kind: 'default' })
    // A template sent to a person takes Nasional only: its editor keeps the context param.
    const personal = rows.find((row) => row.key === 'email.password_reset')
    assert.include(personal.contextSource, { kind: 'default' })
    assert.equal(
      personal.contextHref,
      `/templat/email.password_reset?konteks=wilayah-${regency.id}`
    )
    // No redirect: Nasional's editor on the same URL, marked `nationalOnly`.
    const personalVisit = await visit(client, 'admin', personal.contextHref, cookieOf(session))
    assert.equal(personalVisit.status(), 200)
    const personalEditor = await propsOf(client, session, personal.contextHref)
    assert.isTrue(personalEditor.nationalOnly)
    assert.equal(personalEditor.target.level, 'global')

    const own = await propsOf(client, session, regional.contextHref)
    assert.isFalse(own.nationalOnly)
    assert.notEqual(own.target.level, 'global')
    const atGlobal = await propsOf(
      client,
      session,
      '/templat/email.school_invitation?konteks=global'
    )
    assert.isFalse(atGlobal.nationalOnly)
    const bare = await propsOf(client, session, '/templat/email.school_invitation')
    assert.isFalse(bare.nationalOnly)

    // A Sekolah opens the level whose version applies, with a note (D-590):
    // no Wilayah version here, so Nasional's.
    const school = await createSchool('SD Templat')
    const atSchoolPath = `/templat/email.school_invitation?konteks=sekolah-${school.id}`
    const editor = await visit(client, 'admin', atSchoolPath, cookieOf(session))
    assert.equal(editor.status(), 200)
    const atSchool = await propsOf(client, session, atSchoolPath)
    assert.isFalse(atSchool.nationalOnly)
    assert.equal(atSchool.target.level, 'global')
    assert.deepEqual(atSchool.schoolNote, { levelName: 'Nasional' })
    assert.isNull(own.schoolNote)
  })

  test('Sekolah lists only the context’s schools', async ({ client, assert }) => {
    const { regency } = await testRegions()
    const other = await otherRegency()
    const here = await createSchool('SD Di Sini')
    await schoolIn(other, 'SD Di Sana', '99000003')
    const { session } = await ownerSession(client)

    const names = async (path: string) => {
      const props = await propsOf(client, session, path)
      return props.schools.map((school: any) => school.name)
    }
    assert.sameMembers(await names('/sekolah'), ['SD Di Sini', 'SD Di Sana'])
    assert.sameMembers(await names(`/sekolah?konteks=wilayah-${regency.id}`), ['SD Di Sini'])
    assert.sameMembers(await names(`/sekolah?konteks=wilayah-${other.id}`), ['SD Di Sana'])
    assert.sameMembers(await names(`/sekolah?konteks=sekolah-${here.id}`), ['SD Di Sini'])
  })
})

test.group('Console context: palette groups (RS-77 part b)', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))
  group.each.setup(() => settings.clearCache())

  test('Wilayah rows open the Sekolah list in that context, in scope only', async ({
    client,
    assert,
  }) => {
    const { regency } = await testRegions()
    const other = await otherRegency()
    const { session } = await ownerSession(client)
    // A Wilayah with no school to list is not offered.
    const empty = await search(client, session, 'seberang')
    assert.lengthOf(
      empty.body.results.filter((row) => row.group === 'regions'),
      0
    )
    await schoolIn(other, 'SD Seberang', '99000004')
    const { body } = await search(client, session, 'seberang')
    const regions = body.results.filter((row) => row.group === 'regions')
    // The district holds no school of its own: only the city shows.
    assert.notInclude(
      regions.map((row) => row.title),
      'Kecamatan Seberang Timur'
    )
    assert.lengthOf(regions, 1)
    assert.includeMembers(
      regions.map((row) => row.href),
      [`/sekolah?konteks=wilayah-${other.id}`]
    )
    assert.equal(regions.find((row) => row.href.endsWith(`-${other.id}`))!.title, 'Kota Seberang')
    assert.equal(regions[0].icon, 'map')

    const admin = await createStaff(['admin'], { regionIds: [regency.id] })
    const scoped = await signIn(client, 'admin', admin.email)
    const mine = await search(client, scoped, 'seberang')
    assert.lengthOf(
      mine.body.results.filter((row) => row.group === 'regions'),
      0
    )
    // Pemasaran does not open Sekolah: no Wilayah rows.
    const marketing = await createStaff(['marketing'], { regionIds: [regency.id] })
    const noSchools = await signIn(client, 'admin', marketing.email)
    const none = await search(client, noSchools, 'uji')
    assert.lengthOf(
      none.body.results.filter((row) => row.group === 'regions'),
      0
    )
  })

  test('setting rows follow the power and carry the context', async ({ client, assert }) => {
    const { regency } = await testRegions()
    const { session } = await ownerSession(client)
    const found = await search(client, session, 'trial.default_days')
    const row = found.body.results.find(
      (one) => one.group === 'settings' && one.id === 'setting:trial.default_days'
    )
    assert.exists(row)
    assert.equal(row!.href, '/pengaturan?cari=trial.default_days&konteks=global')
    assert.equal(row!.icon, 'settings')
    assert.include(row!.subtitle!, 'Bawaan SIGRAK')

    await putContext(client, session, { konteks: `wilayah-${regency.id}` })
    const inRegion = await search(client, session, 'trial.default_days')
    const regionRow = inRegion.body.results.find((one) => one.id === 'setting:trial.default_days')
    assert.equal(
      regionRow!.href,
      `/pengaturan?cari=trial.default_days&konteks=wilayah-${regency.id}`
    )

    // The context the palette sends wins over the remembered one.
    const asked = await getJson(
      client,
      session,
      'admin',
      '/cari?q=trial.default_days&konteks=global'
    )
    const askedRow = (asked.body() as typeof inRegion.body).results.find(
      (one) => one.id === 'setting:trial.default_days'
    )
    assert.equal(askedRow!.href, '/pengaturan?cari=trial.default_days&konteks=global')
    assert.equal(askedRow!.subtitle, row!.subtitle)
    // The source follows the asked context too, not the remembered Wilayah.
    const QUOTA = 'early_access.quota.school'
    await setRegionSetting(QUOTA, 'regency', regency.id, 9)
    const quotaRow = async (path: string) => {
      const response = await getJson(client, session, 'admin', path)
      const results = (response.body() as typeof inRegion.body).results
      return results.find((one) => one.id === `setting:${QUOTA}`)!
    }
    const quotaHere = await quotaRow(`/cari?q=${QUOTA}`)
    assert.include(quotaHere.subtitle!, 'Diatur di sini')
    const quotaNational = await quotaRow(`/cari?q=${QUOTA}&konteks=global`)
    assert.equal(quotaNational.href, `/pengaturan?cari=${QUOTA}&konteks=global`)
    assert.notInclude(quotaNational.subtitle!, 'Diatur di sini')
    // An out-of-scope context falls back as on pages.
    const admin = await createStaff(['admin'], { regionIds: [regency.id] })
    const adminSession = await signIn(client, 'admin', admin.email)
    const outside = await getJson(
      client,
      adminSession,
      'admin',
      '/cari?q=trial.default_days&konteks=global'
    )
    const outsideRow = (outside.body() as typeof inRegion.body).results.find(
      (one) => one.id === 'setting:trial.default_days'
    )
    assert.equal(
      outsideRow!.href,
      `/pengaturan?cari=trial.default_days&konteks=wilayah-${regency.id}`
    )

    // A person's own entries never show.
    const own = await search(client, session, 'console_contexts')
    assert.lengthOf(
      own.body.results.filter((one) => one.group === 'settings'),
      0
    )

    // Bantuan staff hold no settings power.
    const support = await createStaff(['support'])
    const supportSession = await signIn(client, 'admin', support.email)
    const none = await search(client, supportSession, 'trial.default_days')
    assert.lengthOf(
      none.body.results.filter((one) => one.group === 'settings'),
      0
    )
  })

  test('usulan rows show only what Persetujuan shows the person', async ({ client, assert }) => {
    const { session } = await ownerSession(client)
    const admin = await createStaff(['admin'])
    const other = await createStaff(['admin'])
    for (const [proposer, key] of [
      [admin, 'trial.default_days'],
      [other, 'trial.extend_max_days'],
    ] as const) {
      const [request] = (await db
        .connection('owner')
        .table('setting_change_requests')
        .insert({
          status: 'pending_owner',
          origin: 'console',
          proposed_by_staff_id: proposer.id,
          created_at: new Date(),
          updated_at: new Date(),
        })
        .returning('id')) as { id: number }[]
      await db
        .connection('owner')
        .table('setting_change_items')
        .insert({
          change_request_id: request.id,
          subject_kind: 'setting',
          subject_key: key,
          level: 'global',
          base_version: 0,
          new_value: JSON.stringify(21),
        })
    }
    const all = await search(client, session, 'Staf Uji')
    const changes = all.body.results.filter((row) => row.group === 'setting_changes')
    assert.lengthOf(changes, 2)
    assert.equal(changes[0].icon, 'git-pull-request')
    // Each result opens its usulan's sheet in the inbox (RS-77 part d).
    for (const row of changes) assert.match(row.href, /^\/persetujuan\?usulan=\d+$/)
    assert.notEqual(changes[0].id, changes[1].id)

    const adminSession = await signIn(client, 'admin', admin.email)
    const own = await search(client, adminSession, 'Staf Uji')
    assert.lengthOf(
      own.body.results.filter((row) => row.group === 'setting_changes'),
      1
    )

    const support = await createStaff(['support'])
    const supportSession = await signIn(client, 'admin', support.email)
    const none = await search(client, supportSession, 'Staf Uji')
    assert.lengthOf(
      none.body.results.filter((row) => row.group === 'setting_changes'),
      0
    )
  })
})
