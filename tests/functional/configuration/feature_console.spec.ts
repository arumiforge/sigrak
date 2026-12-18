import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import limiter from '@adonisjs/limiter/services/main'
import db from '@adonisjs/lucid/services/db'
import type { ApiClient } from '@japa/api-client'
import { hosts } from '#config/hosts'
import { sessionCookieNames } from '#config/session'
import { propose } from '#configuration/changes'
import { features } from '#configuration/features/service'
import { FEATURE_ENTRIES } from '#configuration/features/entries'
import { settings } from '#configuration/settings'
import { SITE_LINKS_DEFAULT, SITE_SHIPPED_DEFAULT } from '#configuration/registry/business'
import { exportableValues } from '#configuration/packages'
import Region from '#models/region'
import School from '#models/school'
import { seedRegionList } from '#regions/region_list'
import { siteProps } from '#publishing/site'
import type { StaffAbility } from '#staff/abilities'
import { POWERS } from '#staff/powers'
import type { StaffRole } from '#staff/roles'
import { cookieOf, inertiaPage, postForm, signIn, type Session } from '#tests/accounts'
import { createSchool, createStaff, setStaffRoles, testRegions, visit } from '#tests/helpers'
import {
  featureTargetRow,
  freshOwnerCode,
  setFeatureTarget,
  setGlobalSetting,
  postSetting,
} from '#tests/settings'

/**
 * Konsol › Sakelar fitur (RS-74 part b, D-577): the list and detail
 * pages, target edits and the public-site settings through the
 * Ringkasan, the live count, the emergency switch-off, the target
 * searches, the menu's `features` prop and the public `shipped`/`links`.
 */

const HELP = 'features.help_requests'
const MAP = 'features.map_trial'
const LIST = '/sakelar-fitur'
const DETAIL = '/sakelar-fitur/help-requests'

/** A JSON POST as the page sends it, with the CSRF token of a GET in the same session. */
async function postJson(
  client: ApiClient,
  session: Session,
  path: string,
  data: Record<string, unknown>,
  accept?: 'application/json'
) {
  const page = await visit(client, session.area, LIST, cookieOf(session))
  const token = page.cookie('XSRF-TOKEN')?.value as string | undefined
  if (!token) throw new Error('No CSRF cookie')
  const name = sessionCookieNames[session.area]
  const sessionId = (page.cookie(name)?.value as string) ?? session.sessionId
  const request = client
    .post(path)
    .header('host', hosts[session.area])
    .header('x-csrf-token', token)
    .withCookie(name, sessionId)
  // The live count asks for JSON, so a limited call gets a JSON 429.
  if (accept) request.header('accept', accept)
  const response = await request.json(data).redirects(0)
  const next = (response.cookie(name)?.value as string) ?? sessionId
  return { response, session: { area: session.area, sessionId: next } as Session }
}

/** The flashed error the page shows next, if any. */
async function flashError(client: ApiClient, session: Session, path: string) {
  const page = await inertiaPage(client, session, path)
  return page.body().flash?.error as string | undefined
}

async function requests() {
  return db
    .connection('owner')
    .from('setting_change_requests')
    .orderBy('id')
    .select('id', 'status', 'urgent')
}

test.group('Configuration | Sakelar fitur console', (group) => {
  group.each.setup(async () => {
    features.clearCache()
    settings.clearCache()
    await limiter.clear(['memory'])
    return testUtils.db('owner').truncate()
  })

  test('the list and the detail need features.view; an unknown switch is 404', async ({
    client,
    assert,
  }) => {
    const support = await createStaff(['support'])
    const supportSession = await signIn(client, 'admin', support.email)
    const refused = await visit(client, 'admin', LIST, cookieOf(supportSession))
    assert.equal(refused.status(), 403)

    const admin = await createStaff(['admin'])
    const session = await signIn(client, 'admin', admin.email)
    const list = await inertiaPage(client, session, LIST)
    assert.equal(list.status(), 200)
    const props = list.inertiaProps as any
    assert.lengthOf(props.switches, FEATURE_ENTRIES.length)
    const help = props.switches.find((one: any) => one.key === HELP)
    assert.equal(help.name, 'help-requests')
    assert.properties(help.summary, ['kind'])
    assert.properties(props.site, ['shipped', 'links', 'waiting'])
    const status = props.site.links.find((one: any) => one.key === 'status')
    assert.isTrue(status.routeExists)
    assert.deepEqual(props.can, { manage: true, owner: false, twoFactor: true })

    const detail = await inertiaPage(client, session, DETAIL)
    assert.equal(detail.status(), 200)
    const shown = detail.inertiaProps as any
    assert.equal(shown.feature.key, HELP)
    assert.properties(shown.options, ['plans', 'levels', 'regionSearchUrl', 'schoolSearchUrl'])
    assert.includeMembers(shown.can.allowedKinds, ['global', 'region', 'school'])

    const missing = await visit(client, 'admin', '/sakelar-fitur/tidak-ada', cookieOf(session))
    assert.equal(missing.status(), 404)
  })

  test('a target edit becomes a draft on the Ringkasan; a forged one out of scope is refused', async ({
    client,
    assert,
  }) => {
    const { regency } = await testRegions()
    const school = await createSchool('SD Uji Sakelar')
    const admin = await createStaff(['admin'])
    const session = await signIn(client, 'admin', admin.email)
    const draft = await postJson(client, session, DETAIL, {
      changes: [
        { target: { kind: 'global' }, state: false },
        { target: { kind: 'school', schoolId: school.id }, state: true },
      ],
    })
    assert.equal(draft.response.header('location'), '/pengaturan/ringkasan')
    const summary = await inertiaPage(client, draft.session, '/pengaturan/ringkasan')
    const items = summary.inertiaProps.items as { subject: string; featureTarget: any }[]
    assert.lengthOf(items, 2)
    assert.isTrue(items.every((item) => item.subject === 'feature'))
    assert.equal(items[1].featureTarget.refName, school.name)
    // Nothing is written before the confirm.
    assert.isUndefined(await featureTargetRow(HELP, 'global'))

    const regional = await createStaff(['admin'], { regionIds: [regency.id] })
    const regionalSession = await signIn(client, 'admin', regional.email)
    const page = await inertiaPage(client, regionalSession, DETAIL)
    assert.deepEqual((page.inertiaProps as any).can.allowedKinds, ['region', 'school'])
    const forged = await postJson(client, regionalSession, DETAIL, {
      changes: [{ target: { kind: 'global' }, state: false }],
    })
    assert.equal(forged.response.header('location'), DETAIL)
    assert.isString(await flashError(client, forged.session, DETAIL))
    const own = await postJson(client, forged.session, DETAIL, {
      changes: [{ target: { kind: 'region', regionId: regency.id }, state: false }],
    })
    assert.equal(own.response.header('location'), '/pengaturan/ringkasan')

    // The version the page showed is out of date: refused before the Ringkasan.
    await setFeatureTarget(HELP, 'school', true, { ref: school.id })
    await setFeatureTarget(HELP, 'school', false, { ref: school.id })
    const stale = await postJson(client, own.session, DETAIL, {
      changes: [
        { target: { kind: 'school', ref: String(school.id) }, clear: true, baseVersion: 1 },
      ],
    })
    assert.equal(stale.response.header('location'), DETAIL)
    assert.isString(await flashError(client, stale.session, DETAIL))
  })

  test('the live count answers for a draft and writes nothing', async ({ client, assert }) => {
    const { regency } = await testRegions()
    const a = await createSchool('SD Uji Hitung A')
    await createSchool('SD Uji Hitung B')
    const admin = await createStaff(['admin'])
    const session = await signIn(client, 'admin', admin.email)

    const off = await postJson(client, session, `${DETAIL}/hitung`, {
      targets: [{ kind: 'global', state: false }],
    })
    assert.equal(off.response.status(), 200)
    assert.deepEqual(off.response.body(), { on: 0, total: 2 })

    // A school target wins over its region's unlocked one.
    await setFeatureTarget(HELP, 'region', false, { ref: regency.id })
    const changed = await postJson(client, off.session, `${DETAIL}/hitung`, {
      changes: [{ target: { kind: 'school', schoolId: a.id }, state: true }],
    })
    assert.deepEqual(changed.response.body(), { on: 1, total: 2 })
    assert.isUndefined(await featureTargetRow(HELP, 'school', a.id))
  })

  test('the emergency switch-off: Pemilik applies it, Admin sends it as urgent', async ({
    client,
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const ownerSession = await signIn(client, 'admin', owner.email)
    const wrong = await postJson(client, ownerSession, `${DETAIL}/darurat`, { code: '000000' })
    assert.equal(wrong.response.header('location'), DETAIL)
    const refusedPage = await inertiaPage(client, wrong.session, DETAIL)
    const errors = refusedPage.inertiaProps.errors as any
    assert.isString(errors.code)
    assert.isUndefined(await featureTargetRow(HELP, 'global'))

    const applied = await postJson(client, wrong.session, `${DETAIL}/darurat`, {
      code: await freshOwnerCode(owner),
    })
    assert.equal(applied.response.header('location'), DETAIL)
    const row = await featureTargetRow(HELP, 'global')
    assert.equal(row?.state, 'off')
    assert.isTrue(row?.locked)
    assert.isFalse(await features.enabled(HELP))

    const admin = await createStaff(['admin'])
    const session = await signIn(client, 'admin', admin.email)
    const sent = await postJson(client, session, '/sakelar-fitur/map-trial/darurat', {
      reason: 'Uji darurat',
    })
    assert.equal(sent.response.header('location'), '/sakelar-fitur/map-trial')
    const all = await requests()
    const waiting = all.at(-1)!
    assert.equal(waiting.status, 'pending_owner')
    assert.isTrue(waiting.urgent)
    assert.isUndefined(await featureTargetRow(MAP, 'global'))
  })

  test('the target searches stay inside the staff member’s area', async ({ client, assert }) => {
    const { regency, district } = await testRegions()
    const school = await createSchool('SD Uji Cari')
    const owner = await createStaff(['owner'])
    const ownerSession = await signIn(client, 'admin', owner.email)
    const all = await visit(
      client,
      'admin',
      '/sakelar-fitur/cari-wilayah?q=Uji',
      cookieOf(ownerSession)
    )
    assert.equal(all.status(), 200)
    const ids = (all.body().regions as { id: number }[]).map((one) => one.id)
    assert.includeMembers(ids, [regency.id, district.id])

    const regional = await createStaff(['admin'], { regionIds: [regency.id] })
    const session = await signIn(client, 'admin', regional.email)
    const own = await visit(client, 'admin', '/sakelar-fitur/cari-wilayah?q=Uji', cookieOf(session))
    assert.deepEqual(
      (own.body().regions as { id: number }[]).map((one) => one.id),
      [regency.id]
    )
    const schools = await visit(
      client,
      'admin',
      '/sakelar-fitur/cari-sekolah?q=Cari',
      cookieOf(session)
    )
    assert.deepEqual(
      (schools.body().schools as { id: number }[]).map((one) => one.id),
      [school.id]
    )
    const short = await visit(client, 'admin', '/sakelar-fitur/cari-sekolah?q=a', cookieOf(session))
    assert.notEqual(short.status(), 200)

    const support = await createStaff(['support'])
    const supportSession = await signIn(client, 'admin', support.email)
    const refused = await visit(
      client,
      'admin',
      '/sakelar-fitur/cari-sekolah?q=Cari',
      cookieOf(supportSession)
    )
    assert.equal(refused.status(), 403)
  })

  test('the public-site settings go through the Ringkasan; an unknown key is refused', async ({
    client,
    assert,
  }) => {
    const admin = await createStaff(['admin'])
    const session = await signIn(client, 'admin', admin.email)
    const draft = await postJson(client, session, '/situs-publik', {
      links: { good_practice: true },
    })
    assert.equal(draft.response.header('location'), '/pengaturan/ringkasan')
    const summary = await inertiaPage(client, draft.session, '/pengaturan/ringkasan')
    const items = summary.inertiaProps.items as { key: string }[]
    assert.deepEqual(
      items.map((item) => item.key),
      ['site.links']
    )

    const same = await postJson(client, draft.session, '/situs-publik', {
      links: { about: true },
    })
    assert.equal(same.response.header('location'), LIST)
    assert.isString(await flashError(client, same.session, LIST))

    const unknown = await postJson(client, same.session, '/situs-publik', {
      shipped: { tidak_ada: true },
    })
    assert.equal(unknown.response.header('location'), LIST)
    assert.isString(await flashError(client, unknown.session, LIST))
  })

  test('the public site gets shipped and links: hidden, missing pages and site.links', async ({
    assert,
  }) => {
    const first = await siteProps()
    assert.deepEqual(first.shipped, { ...SITE_SHIPPED_DEFAULT })
    assert.isFalse(first.links.good_practice)
    assert.isTrue(first.links.status)
    assert.isTrue(first.links.about)
    // Visible by default, but sigrak.com has no such page yet.
    assert.isTrue(SITE_LINKS_DEFAULT.for_teachers)

    await setGlobalSetting('site.links', { about: false })
    settings.clearCache()
    const next = await siteProps()
    assert.isFalse(next.links.about)
    assert.isTrue(next.links.help)
  })

  test('the menu gets the features prop on console and app pages', async ({ client, assert }) => {
    const admin = await createStaff(['admin'])
    const session = await signIn(client, 'admin', admin.email)
    await setFeatureTarget(MAP, 'global', false)
    const page = await inertiaPage(client, session, '/pengaturan')
    const shared = (page.inertiaProps as any).features
    assert.isFalse(shared[MAP])
    assert.isBoolean(shared[HELP])
  })

  test('the history filters switch versions and names their targets', async ({
    client,
    assert,
  }) => {
    const school = await createSchool('SD Uji Riwayat')
    const owner = await createStaff(['owner'])
    await propose(
      { kind: 'staff', staff: owner },
      [
        {
          subject: 'feature',
          key: HELP,
          target: { kind: 'school', schoolId: school.id },
          state: false,
        },
      ],
      { code: await freshOwnerCode(owner) }
    )
    const session = await signIn(client, 'admin', owner.email)
    const page = await inertiaPage(
      client,
      session,
      `/pengaturan/riwayat?subject=feature&key=${HELP}`
    )
    assert.equal(page.status(), 200)
    const props = page.inertiaProps as any
    assert.equal(props.subject, 'feature')
    assert.equal(props.key, HELP)
    const [version] = props.versions
    assert.equal(version.subject, 'feature')
    assert.deepEqual(version.featureTarget, {
      kind: 'school',
      ref: String(school.id),
      refName: school.name,
    })
    assert.isTrue(props.can.restore)
  })
})

/** Runs `work` with a role's powers changed (tests only; POWERS is code until RS-74 part c). */
async function withPowers<T>(
  role: StaffRole,
  change: { add?: StaffAbility[]; remove?: StaffAbility[] },
  work: () => Promise<T>
) {
  const powers = POWERS as Record<string, readonly StaffAbility[]>
  const before = powers[role]
  powers[role] = [
    ...before.filter((ability) => !(change.remove ?? []).includes(ability)),
    ...(change.add ?? []),
  ]
  try {
    return await work()
  } finally {
    powers[role] = before
  }
}

/** A school in another regency than the test one (`testRegions`). */
async function schoolElsewhere(name: string) {
  await seedRegionList(db.connection('owner'), {
    kemendagriCode: '34',
    dapodikCode: '040000',
    name: 'Provinsi Uji Lain',
    children: [
      {
        kemendagriCode: '34.98',
        name: 'Kabupaten Uji Lain',
        regencyKind: 'kabupaten',
        children: [{ kemendagriCode: '34.98.01', name: 'Kecamatan Uji Lain' }],
      },
    ],
  })
  const regency = await Region.findByOrFail('kemendagriCode', '34.98')
  return School.create({ name, level: 'sd', regionId: regency.id, address: 'Jalan Uji' })
}

test.group('Configuration | Sakelar fitur console, review fixes', (group) => {
  group.each.setup(async () => {
    features.clearCache()
    settings.clearCache()
    await limiter.clear(['memory'])
    return testUtils.db('owner').truncate()
  })

  test('the emergency switch-off by an Admin limited to a region is refused out of scope', async ({
    client,
    assert,
  }) => {
    const { regency } = await testRegions()
    const regional = await createStaff(['admin'], { regionIds: [regency.id] })
    const session = await signIn(client, 'admin', regional.email)
    const sent = await postJson(client, session, `${DETAIL}/darurat`, { reason: 'Uji' })
    assert.equal(sent.response.header('location'), DETAIL)
    assert.equal(
      await flashError(client, sent.session, DETAIL),
      'Pengaturan ini di luar wilayah tugas Anda.'
    )
    assert.lengthOf(await requests(), 0)
    assert.isUndefined(await featureTargetRow(HELP, 'global'))
  })

  test('the count needs features.view and the switch-off features.manage', async ({
    client,
    assert,
  }) => {
    const support = await createStaff(['support'])
    const supportSession = await signIn(client, 'admin', support.email)
    // Support opens no Sakelar fitur page, so the CSRF token comes from another page.
    const page = await visit(client, 'admin', '/sekolah', cookieOf(supportSession))
    const token = page.cookie('XSRF-TOKEN')?.value as string
    const name = sessionCookieNames.admin
    const sessionId = (page.cookie(name)?.value as string) ?? supportSession.sessionId
    const count = await client
      .post(`${DETAIL}/hitung`)
      .header('host', hosts.admin)
      .header('x-csrf-token', token)
      .withCookie(name, sessionId)
      .json({ targets: [] })
      .redirects(0)
    assert.equal(count.status(), 403)

    await withPowers('validator', { add: ['features.view'] }, async () => {
      const viewer = await createStaff(['validator'])
      const session = await signIn(client, 'admin', viewer.email)
      const counted = await postJson(
        client,
        session,
        `${DETAIL}/hitung`,
        { targets: [] },
        'application/json'
      )
      assert.equal(counted.response.status(), 200)
      const off = await postJson(client, counted.session, `${DETAIL}/darurat`, { reason: 'Uji' })
      assert.equal(off.response.status(), 403)
      assert.lengthOf(await requests(), 0)
    })
  })

  test('a scoped count counts only the area and ignores draft targets outside it', async ({
    client,
    assert,
  }) => {
    const { regency } = await testRegions()
    await createSchool('SD Uji Wilayah A')
    await createSchool('SD Uji Wilayah B')
    const outside = await schoolElsewhere('SD Uji Luar Wilayah')

    const admin = await createStaff(['admin'])
    const adminSession = await signIn(client, 'admin', admin.email)
    const national = await postJson(client, adminSession, `${DETAIL}/hitung`, {
      targets: [
        { kind: 'global', state: true },
        { kind: 'school', ref: String(outside.id), state: false },
      ],
    })
    assert.deepEqual(national.response.body(), { on: 2, total: 3 })

    const regional = await createStaff(['admin'], { regionIds: [regency.id] })
    const session = await signIn(client, 'admin', regional.email)
    const scoped = await postJson(client, session, `${DETAIL}/hitung`, {
      targets: [
        { kind: 'global', state: true },
        { kind: 'school', ref: String(outside.id), state: false },
      ],
    })
    assert.deepEqual(scoped.response.body(), { on: 2, total: 2 })

    await setFeatureTarget(HELP, 'global', true)
    const changed = await postJson(client, scoped.session, `${DETAIL}/hitung`, {
      changes: [{ target: { kind: 'school', schoolId: outside.id }, state: false }],
    })
    assert.deepEqual(changed.response.body(), { on: 2, total: 2 })

    // The detail page's count follows the same area.
    const detail = await inertiaPage(client, changed.session, DETAIL)
    assert.deepEqual((detail.inertiaProps as any).count, { on: 2, total: 2 })
  })

  test('the package export drops switch targets without features.view', async ({ assert }) => {
    await setFeatureTarget(HELP, 'global', false)
    const admin = await createStaff(['admin'])
    const all = await exportableValues(admin)
    assert.isTrue(all.some((item) => item.subject === 'feature' && item.key === HELP))

    await withPowers('admin', { remove: ['features.view'] }, async () => {
      const exporter = await createStaff(['admin'])
      const items = await exportableValues(exporter)
      assert.isFalse(items.some((item) => item.subject === 'feature'))
    })
  })

  test('a role with features.manage only opens the Ringkasan and restores a switch version', async ({
    client,
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    for (const state of [false, true]) {
      await propose(
        { kind: 'staff', staff: owner },
        [{ subject: 'feature', key: HELP, target: { kind: 'global' }, state }],
        { code: await freshOwnerCode(owner) }
      )
    }
    // The older version (off) differs from now (on), so it may be restored.
    const restoreIndex = 1
    await withPowers('validator', { add: ['features.view', 'features.manage'] }, async () => {
      const staff = await createStaff(['validator'])
      const session = await signIn(client, 'admin', staff.email)
      const draft = await postJson(client, session, DETAIL, {
        changes: [{ target: { kind: 'global' }, state: false }],
      })
      assert.equal(draft.response.header('location'), '/pengaturan/ringkasan')
      const summary = await inertiaPage(client, draft.session, '/pengaturan/ringkasan')
      assert.equal(summary.status(), 200)
      assert.lengthOf(summary.inertiaProps.items as unknown[], 1)

      // Settings stay closed to the role.
      const settingsHistory = await visit(
        client,
        'admin',
        '/pengaturan/riwayat',
        cookieOf(draft.session)
      )
      assert.equal(settingsHistory.status(), 403)

      const history = await inertiaPage(
        client,
        draft.session,
        `/pengaturan/riwayat?subject=feature&key=${HELP}`
      )
      const props = history.inertiaProps as any
      assert.isTrue(props.can.restore)
      const restored = await postJson(
        client,
        draft.session,
        `/pengaturan/riwayat/${props.versions[restoreIndex].id}/pulihkan`,
        {}
      )
      assert.equal(restored.response.header('location'), '/pengaturan/ringkasan')
    })

    // With features.view only, Pulihkan is neither shown nor accepted.
    await withPowers('validator', { add: ['features.view'] }, async () => {
      const viewer = await createStaff(['validator'])
      const session = await signIn(client, 'admin', viewer.email)
      const history = await inertiaPage(
        client,
        session,
        `/pengaturan/riwayat?subject=feature&key=${HELP}`
      )
      const props = history.inertiaProps as any
      assert.isFalse(props.can.restore)
      const refused = await postJson(
        client,
        session,
        `/pengaturan/riwayat/${props.versions[restoreIndex].id}/pulihkan`,
        {}
      )
      assert.equal(refused.response.status(), 403)
    })
  })

  test('a public-site save ignores a stored key this release no longer knows', async ({
    client,
    assert,
  }) => {
    await setGlobalSetting('site.links', { about: true, dropped_link: true })
    const admin = await createStaff(['admin'])
    const session = await signIn(client, 'admin', admin.email)
    const draft = await postJson(client, session, '/situs-publik', {
      links: { good_practice: true },
    })
    assert.equal(draft.response.header('location'), '/pengaturan/ringkasan')
    const summary = await inertiaPage(client, draft.session, '/pengaturan/ringkasan')
    const [item] = summary.inertiaProps.items as { key: string; next: Record<string, boolean> }[]
    assert.equal(item.key, 'site.links')
    assert.isTrue(item.next.good_practice)
    assert.notProperty(item.next, 'dropped_link')
  })

  test('restore refuses with 403 by subject before telling anything about the version', async ({
    client,
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const first = await propose(
      { kind: 'staff', staff: owner },
      [
        { key: COUNT_LIMIT, target: { level: 'global' }, value: 30 },
        { subject: 'feature', key: HELP, target: { kind: 'global' }, state: false },
      ],
      { code: await freshOwnerCode(owner) }
    )
    await propose(
      { kind: 'staff', staff: owner },
      [
        { key: COUNT_LIMIT, target: { level: 'global' }, value: 40 },
        { subject: 'feature', key: HELP, target: { kind: 'global' }, state: true },
      ],
      { code: await freshOwnerCode(owner) }
    )
    const settingVersion = await versionId('setting', COUNT_LIMIT)
    const featureVersion = await versionId('feature', HELP)
    const mixed = `/pengaturan/riwayat/perubahan/${first.requestId}/pulihkan`

    // Features only: a setting version, a missing one and the mixed change are all 403, no key.
    await withPowers('validator', { add: ['features.view', 'features.manage'] }, async () => {
      const staff = await createStaff(['validator'])
      const session = await signIn(client, 'admin', staff.email)
      for (const path of [
        `/pengaturan/riwayat/${settingVersion}/pulihkan`,
        '/pengaturan/riwayat/999999/pulihkan',
        mixed,
      ]) {
        const refused = await postForm(client, session, path, {}, '/')
        assert.equal(refused.response.status(), 403, path)
        assert.notInclude(refused.response.text(), COUNT_LIMIT)
      }
    })

    // Settings only: a switch version and the mixed change are 403.
    await withPowers('admin', { remove: ['features.view', 'features.manage'] }, async () => {
      const staff = await createStaff(['admin'])
      const session = await signIn(client, 'admin', staff.email)
      for (const path of [`/pengaturan/riwayat/${featureVersion}/pulihkan`, mixed]) {
        const refused = await postForm(client, session, path, {}, '/')
        assert.equal(refused.response.status(), 403, path)
      }
    })

    // Both powers: the mixed change becomes one draft with both items.
    const admin = await createStaff(['admin'])
    const session = await signIn(client, 'admin', admin.email)
    const restored = await postForm(client, session, mixed, {}, '/')
    assert.equal(restored.response.header('location'), '/pengaturan/ringkasan')
    const summary = await inertiaPage(client, restored.session, '/pengaturan/ringkasan')
    const items = summary.inertiaProps.items as { subject: string }[]
    assert.sameMembers(
      items.map((item) => item.subject),
      ['setting', 'feature']
    )
  })

  test('confirm needs the power for every item of the draft', async ({ client, assert }) => {
    // A setting draft, then the account keeps only the feature powers.
    const admin = await createStaff(['admin'])
    const session = await signIn(client, 'admin', admin.email)
    const draft = await postSetting(client, session, 'trial.extend_max_days', 30)
    assert.equal(draft.response.header('location'), '/pengaturan/ringkasan')
    await withPowers('validator', { add: ['features.view', 'features.manage'] }, async () => {
      await setStaffRoles(admin, ['validator'])
      const look = await visit(client, 'admin', '/pengaturan/ringkasan', cookieOf(draft.session))
      assert.equal(look.status(), 403)
      const confirmed = await postForm(client, draft.session, '/pengaturan/ringkasan', {}, '/')
      assert.equal(confirmed.response.status(), 403)
    })
    assert.lengthOf(await requests(), 0)

    // A switch draft, then the account keeps only features.view.
    const other = await createStaff(['admin'])
    const otherSession = await signIn(client, 'admin', other.email)
    const switchDraft = await postJson(client, otherSession, DETAIL, {
      changes: [{ target: { kind: 'global' }, state: false }],
    })
    assert.equal(switchDraft.response.header('location'), '/pengaturan/ringkasan')
    await withPowers('validator', { add: ['features.view'] }, async () => {
      await setStaffRoles(other, ['validator'])
      // `look` passes with features.view; confirming needs features.manage.
      const confirmed = await postForm(
        client,
        switchDraft.session,
        '/pengaturan/ringkasan',
        {},
        '/'
      )
      assert.equal(confirmed.response.status(), 403)
    })
    assert.lengthOf(await requests(), 0)
    assert.isUndefined(await featureTargetRow(HELP, 'global'))
  })

  test('Persetujuan shows a features-only role its own usulan only', async ({ client, assert }) => {
    await withPowers('validator', { add: ['features.view', 'features.manage'] }, async () => {
      const mine = await createStaff(['validator'])
      const theirs = await createStaff(['validator'])
      const own = await propose(
        { kind: 'staff', staff: mine },
        [{ subject: 'feature', key: HELP, target: { kind: 'global' }, state: false }],
        {}
      )
      await propose(
        { kind: 'staff', staff: theirs },
        [{ subject: 'feature', key: MAP, target: { kind: 'global' }, state: false }],
        {}
      )
      assert.equal(own.status, 'pending_owner')
      const session = await signIn(client, 'admin', mine.email)
      const page = await inertiaPage(client, session, '/persetujuan')
      assert.equal(page.status(), 200)
      const waiting = (page.inertiaProps as any).waiting as { id: number }[]
      assert.deepEqual(
        waiting.map((request) => request.id),
        [own.requestId]
      )
    })
  })

  test('the live count is limited per account', async ({ client, assert }) => {
    await setGlobalSetting(COUNT_LIMIT, 2)
    const admin = await createStaff(['admin'])
    let session = await signIn(client, 'admin', admin.email)
    const statuses: number[] = []
    for (let call = 0; call < 3; call += 1) {
      const counted = await postJson(
        client,
        session,
        `${DETAIL}/hitung`,
        { targets: [] },
        'application/json'
      )
      statuses.push(counted.response.status())
      session = counted.session
    }
    assert.deepEqual(statuses, [200, 200, 429])
  })
})

const COUNT_LIMIT = 'limits.feature_count_per_account'

/** The id of the newest version of a subject key (a switch's with any target). */
async function versionId(kind: 'setting' | 'feature', key: string) {
  const row = (await db
    .connection('owner')
    .from('config_versions')
    .where('subject_kind', kind)
    .where((inner) => inner.where('subject_key', key).orWhere('subject_key', 'like', `${key}:%`))
    .orderBy('id', 'desc')
    .first()) as { id: number | string }
  return Number(row.id)
}
