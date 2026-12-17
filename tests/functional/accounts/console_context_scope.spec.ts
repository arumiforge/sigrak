import { test } from '@japa/runner'
import type { Assert } from '@japa/assert'
import testUtils from '@adonisjs/core/services/test_utils'
import limiter from '@adonisjs/limiter/services/main'
import db from '@adonisjs/lucid/services/db'
import type { ApiClient } from '@japa/api-client'
import { featureNameOf } from '#configuration/features/console'
import { settings } from '#configuration/settings'
import {
  CONSOLE_CONTEXTS_KEY,
  resolveConsoleContext,
  type ResolvedContext,
} from '#configuration/shared/console_context'
import { texts } from '#configuration/texts'
import Region from '#models/region'
import type StaffUser from '#models/staff_user'
import { seedRegionList } from '#regions/region_list'
import { cookieOf, inertiaPage, signIn, type Session } from '#tests/accounts'
import { createSchool, createStaff, testRegions, visit } from '#tests/helpers'
import { search } from '#tests/functional/palette/helpers'
import { postSetting, setGlobalSetting } from '#tests/settings'

/**
 * A gone or empty console scope (RS-88, D-594): staff whose regions or
 * schools no longer exist, or who have no area, get `scope` `gone` or
 * `empty` with a Nasional placeholder, never Nasional's values; the
 * context pages send their usual props with empty lists, and a write
 * stays refused.
 */

const t = (key: string) => key

/** A regency with no school or kecamatan under it (invented codes), then deleted. */
async function deletedRegion() {
  await seedRegionList(db.connection('owner'), {
    kemendagriCode: '35',
    dapodikCode: '050000',
    name: 'Provinsi Hapus',
    children: [{ kemendagriCode: '35.97', name: 'Hilang', regencyKind: 'kabupaten' }],
  })
  const region = await Region.findByOrFail('kemendagriCode', '35.97')
  return {
    id: region.id,
    remove: () => db.connection('owner').from('regions').where('id', region.id).delete(),
  }
}

async function remember(staff: StaffUser, params: string[]) {
  await db
    .connection('owner')
    .table('setting_values')
    .insert({
      key: CONSOLE_CONTEXTS_KEY,
      level: 'user',
      staff_user_id: staff.id,
      value: JSON.stringify(params),
      created_at: new Date(),
      updated_at: new Date(),
    })
  settings.clearCache()
}

function assertPlaceholder(assert: Assert, context: ResolvedContext, scope: 'empty' | 'gone') {
  assert.equal(context.scope, scope)
  assert.equal(context.prop.scope, scope)
  assert.deepEqual(context.parsed, { kind: 'global' })
  assert.equal(context.prop.kind, 'global')
  assert.equal(context.prop.param, 'global')
  assert.isFalse(context.prop.globalAllowed)
  assert.deepEqual(context.prop.recent, [])
  assert.isNull(context.chain)
  assert.isNull(context.schoolId)
}

test.group('Console context: scope state (RS-88, D-594)', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => settings.clearCache())

  test('a deleted region makes the scope gone, whatever is asked or remembered', async ({
    assert,
  }) => {
    const region = await deletedRegion()
    const staff = await createStaff(['admin'], { regionIds: [region.id] })
    const before = await resolveConsoleContext(staff, undefined, t)
    assert.equal(before.scope, 'ok')
    assert.deepEqual(before.parsed, { kind: 'region', id: region.id })

    await remember(staff, [`wilayah-${region.id}`, 'global'])
    await region.remove()
    for (const raw of [undefined, 'global', `wilayah-${region.id}`, 'sekolah-999999']) {
      assertPlaceholder(assert, await resolveConsoleContext(staff, raw, t), 'gone')
    }
  })

  test('gone schools make the scope gone; one place left keeps it ok', async ({ assert }) => {
    const { regency } = await testRegions()
    const staff = await createStaff(['sales'], { schoolIds: [999999, 999998] })
    assertPlaceholder(assert, await resolveConsoleContext(staff, undefined, t), 'gone')

    const school = await createSchool('SD Masih Ada')
    const mixed = await createStaff(['sales'], {
      regionIds: [999997],
      schoolIds: [999999, school.id],
    })
    const kept = await resolveConsoleContext(mixed, undefined, t)
    assert.equal(kept.scope, 'ok')
    assert.equal(kept.prop.scope, 'ok')
    assert.equal(kept.schoolId, school.id)
    assert.equal(kept.chain?.regency?.id, regency.id)
  })

  test('no area at all makes the scope empty', async ({ assert }) => {
    for (const role of ['sales', 'marketing', 'regional_lead'] as const) {
      const staff = await createStaff([role])
      assertPlaceholder(assert, await resolveConsoleContext(staff, 'global', t), 'empty')
    }
  })

  test('an all-schools scope is always ok at Nasional', async ({ assert }) => {
    const region = await deletedRegion()
    for (const roles of [['owner'], ['admin'], ['support']] as const) {
      const staff = await createStaff([...roles])
      await remember(staff, [`wilayah-${region.id}`])
      const context = await resolveConsoleContext(staff, undefined, t)
      assert.equal(context.scope, 'ok', roles.join())
      assert.equal(context.prop.kind, 'region', roles.join())
    }
    await region.remove()
    const owner = await createStaff(['owner'])
    await remember(owner, [`wilayah-${region.id}`])
    const context = await resolveConsoleContext(owner, `wilayah-${region.id}`, t)
    assert.equal(context.scope, 'ok')
    assert.equal(context.prop.scope, 'ok')
    assert.deepEqual(context.parsed, { kind: 'global' })
    assert.isTrue(context.prop.globalAllowed)
    assert.deepEqual(context.prop.recent, [])
  })
})

/** A signed-in admin whose only region was deleted. */
async function goneAdmin(client: ApiClient) {
  const region = await deletedRegion()
  const staff = await createStaff(['admin'], { regionIds: [region.id] })
  await region.remove()
  return { staff, regionId: region.id, session: await signIn(client, 'admin', staff.email) }
}

async function propsOf(client: ApiClient, session: Session, path: string) {
  const page = await inertiaPage(client, session, path)
  return page.inertiaProps as any
}

test.group('Console context: pages for a gone scope (RS-88, D-594)', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))
  group.each.setup(() => settings.clearCache())
  group.each.setup(() => texts.clearCache())

  test('the shared prop says gone and the picker gets no place', async ({ client, assert }) => {
    const { session } = await goneAdmin(client)
    const { consoleContext: context } = await propsOf(client, session, '/')
    assert.deepEqual(context, {
      param: 'global',
      kind: 'global',
      id: null,
      name: 'Nasional',
      regionLevel: null,
      npsn: null,
      globalAllowed: false,
      recent: [],
      scope: 'gone',
    })

    const owner = await createStaff(['owner'])
    const ownerSession = await signIn(client, 'admin', owner.email)
    const { consoleContext: ownerContext } = await propsOf(client, ownerSession, '/')
    assert.equal(ownerContext.scope, 'ok')

    const empty = await createStaff(['sales'])
    const emptySession = await signIn(client, 'admin', empty.email)
    const { consoleContext: emptyContext } = await propsOf(client, emptySession, '/')
    assert.equal(emptyContext.scope, 'empty')
  })

  test('Pengaturan holds no values, and a write stays refused', async ({ client, assert }) => {
    await setGlobalSetting('trial.default_days', 21)
    const { session, regionId } = await goneAdmin(client)
    const props = await propsOf(client, session, '/pengaturan?cari=trial.default_days')
    assert.deepEqual(props.fields, [])
    assert.deepEqual(props.groups, [])
    assert.isNull(props.search)
    assert.isFalse(props.canSend)
    assert.equal(props.level, 'global')
    assert.notInclude(JSON.stringify(props.fields), '21')

    for (const konteks of ['global', `wilayah-${regionId}`]) {
      const { response } = await postSetting(client, session, 'trial.default_days', 30, konteks)
      assert.equal(response.status(), 302, konteks)
      assert.equal(response.header('location'), `/pengaturan?konteks=${konteks}`, konteks)
    }
    const requests = await db.connection('owner').from('setting_change_requests').count('* as n')
    assert.equal(Number(requests[0].n), 0)
    const value = await db
      .connection('owner')
      .from('setting_values')
      .where({ key: 'trial.default_days', level: 'global' })
      .first()
    assert.equal(value?.value, 21)
  })

  test('Teks, Sakelar fitur, Templat and Sekolah list nothing', async ({ client, assert }) => {
    await testRegions()
    await createSchool('SD Tetap Ada')
    const { session } = await goneAdmin(client)

    const textsPage = await propsOf(client, session, '/teks-istilah')
    assert.deepEqual(textsPage.rows, [])
    assert.equal(textsPage.total, 0)
    assert.isFalse(textsPage.contextEditable)
    assert.property(textsPage, 'filters')

    const featuresPage = await propsOf(client, session, '/sakelar-fitur')
    assert.deepEqual(featuresPage.switches, [])
    assert.deepEqual(featuresPage.site, { shipped: [], links: [], waiting: 0 })
    assert.property(featuresPage, 'can')
    const switchPath = `/sakelar-fitur/${featureNameOf('features.early_access')}`
    const switchVisit = await visit(client, 'admin', switchPath, cookieOf(session))
    assert.equal(switchVisit.status(), 302)
    assert.equal(switchVisit.header('location'), '/sakelar-fitur')

    for (const kind of ['message', 'document']) {
      const templatesPage = await propsOf(client, session, `/templat?kind=${kind}`)
      assert.deepEqual(templatesPage.rows, [], kind)
      assert.equal(templatesPage.filters.kind, kind)
      assert.lengthOf(templatesPage.kinds, 3)
    }
    const editor = await visit(
      client,
      'admin',
      '/templat/email.school_invitation',
      cookieOf(session)
    )
    assert.equal(editor.status(), 302)
    assert.equal(editor.header('location'), '/templat')

    const schoolsPage = await propsOf(client, session, '/sekolah')
    assert.deepEqual(schoolsPage.schools, [])
    assert.equal(schoolsPage.q, '')
  })

  test('palette setting rows show no Nasional source', async ({ client, assert }) => {
    const { session } = await goneAdmin(client)
    const found = await search(client, session, 'trial.default_days')
    const row = found.body.results.find((one) => one.id === 'setting:trial.default_days')
    assert.exists(row)
    assert.equal(row!.href, '/pengaturan?cari=trial.default_days')
    assert.notInclude(row!.subtitle ?? '', 'Bawaan SIGRAK')
  })
})
