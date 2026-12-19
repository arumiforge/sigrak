import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import CommunityLink from '#models/community_link'
import StaffActivityLog from '#models/staff_activity_log'
import User from '#models/user'
import { communityLinksFor } from '#publishing/community_links'
import { createSchool, testRegions, visit } from '#tests/helpers'
import {
  cookieOf,
  createStaffWithRole,
  guest,
  inertiaPage,
  memberUser,
  postForm,
  signIn,
} from '#tests/accounts'
import { earlyAccessGroup, otherRegency } from './fixtures.js'

/**
 * Community links (D-502, D-504): Konsol › Pengaturan › Tautan komunitas
 * keeps a flexible list (label, https URL, roles, region, order,
 * active), changed with community_links.manage and logged: Admin every
 * link, Koordinator wilayah only the WhatsApp groups of their regions.
 * The app shows a link on Akun only to signed-in users whose role and
 * school region match.
 */
const PAGE = '/pengaturan/tautan-komunitas'

async function adminSession(client: Parameters<typeof signIn>[0]) {
  const admin = await createStaffWithRole('admin')
  return { admin, session: await signIn(client, 'admin', admin.email) }
}

async function addLink(values: Partial<CommunityLink> & { label: string }) {
  return CommunityLink.create({
    url: 'https://whatsapp.com/channel/contoh-sigrak',
    audienceRoles: [],
    regionId: null,
    sortOrder: 0,
    active: true,
    ...values,
  })
}

const labels = (links: { label: string }[]) => links.map((link) => link.label)

test.group('Early access | community links in the console', (group) => {
  earlyAccessGroup(group)

  test('admin adds, changes and removes a link; each change is logged', async ({
    client,
    assert,
  }) => {
    const { regency } = await testRegions()
    const { admin, session } = await adminSession(client)
    const empty = await inertiaPage(client, session, PAGE)
    empty.assertInertiaComponent('console/community_links')
    assert.lengthOf(empty.inertiaProps.links, 0)
    assert.isFalse(empty.inertiaProps.scoped)

    await postForm(
      client,
      session,
      PAGE,
      {
        'label': 'Grup Guru Kabupaten Uji',
        'url': 'https://chat.whatsapp.com/contohgrupuji',
        'audience_roles[0]': 'teacher',
        'audience_roles[1]': 'principal',
        'region_id': regency.id,
        'sort_order': 2,
        'active': 'on',
      },
      PAGE
    )
    const [link] = await CommunityLink.all()
    assert.equal(link.label, 'Grup Guru Kabupaten Uji')
    assert.sameMembers(link.audienceRoles, ['teacher', 'principal'])
    assert.equal(link.regionId, regency.id)
    assert.isTrue(link.active)

    const list = await inertiaPage(client, session, PAGE)
    assert.equal(list.inertiaProps.links[0].region.name, 'Uji')

    // Unticked "Tampilkan" hides it; no roles means every role.
    await postForm(
      client,
      session,
      `${PAGE}/${link.id}`,
      {
        label: 'Grup Guru Kabupaten Uji',
        url: 'https://chat.whatsapp.com/contohgrupuji',
        region_id: '',
        sort_order: 2,
      },
      PAGE
    )
    await link.refresh()
    assert.isFalse(link.active)
    assert.deepEqual(link.audienceRoles, [])
    assert.isNull(link.regionId)

    await postForm(client, session, `${PAGE}/${link.id}/hapus`, {}, PAGE)
    assert.lengthOf(await CommunityLink.all(), 0)

    const logs = await StaffActivityLog.query()
      .where('subject_type', 'community_link')
      .orderBy('id', 'asc')
    assert.deepEqual(
      logs.map((log) => log.action),
      ['community_link.create', 'community_link.update', 'community_link.delete']
    )
    assert.isTrue(logs.every((log) => log.staffUserId === admin.id))
    assert.deepEqual((logs[1].changes as Record<string, unknown>).active, { from: true, to: false })
  })

  test('only https links and known regions are accepted', async ({ client, assert }) => {
    const { session } = await adminSession(client)
    for (const url of [
      'http://chat.whatsapp.com/abc',
      'javascript:alert(1)',
      'chat.whatsapp.com',
    ]) {
      const { session: after } = await postForm(
        client,
        session,
        PAGE,
        { label: 'Grup', url, active: 'on' },
        PAGE
      )
      const page = await inertiaPage(client, after, PAGE)
      assert.property(page.inertiaProps.errors, 'url', url)
    }
    const { session: after } = await postForm(
      client,
      session,
      PAGE,
      { label: 'Grup', url: 'https://chat.whatsapp.com/abc', region_id: 999999, active: 'on' },
      PAGE
    )
    const page = await inertiaPage(client, after, PAGE)
    assert.property(page.inertiaProps.errors, 'region_id')
    assert.lengthOf(await CommunityLink.all(), 0)
  })

  test('roles without community_links.manage neither see nor change the list', async ({
    client,
    assert,
  }) => {
    await addLink({ label: 'Saluran SIGRAK' })
    const { regency } = await testRegions()
    for (const role of ['sales', 'support'] as const) {
      const staff = await createStaffWithRole(
        role,
        role === 'sales' ? { regionIds: [regency.id] } : {}
      )
      const session = await signIn(client, 'admin', staff.email)
      const response = await visit(client, 'admin', PAGE, cookieOf(session))
      // Neither role holds community_links.manage (D-504).
      response.assertStatus(403)
      const { response: post } = await postForm(
        client,
        session,
        PAGE,
        { label: 'Grup', url: 'https://chat.whatsapp.com/abc', active: 'on' },
        '/'
      )
      assert.equal(post.status(), 403)
    }
    assert.lengthOf(await CommunityLink.all(), 1)
  })
})

/** A Koordinator wilayah limited to Kabupaten Uji, signed in. */
async function coordinatorSession(client: Parameters<typeof signIn>[0]) {
  const { regency } = await testRegions()
  const coordinator = await createStaffWithRole('regional_lead', { regionIds: [regency.id] })
  return { coordinator, session: await signIn(client, 'admin', coordinator.email) }
}

const GROUP_URL = 'https://chat.whatsapp.com/GrupUjiBaru'

test.group('Early access | community links by the Koordinator wilayah (D-504)', (group) => {
  earlyAccessGroup(group)

  test('sees only the links of the regions they cover', async ({ client, assert }) => {
    const { province, regency, district } = await testRegions()
    const lain = await otherRegency()
    await addLink({ label: 'Saluran SIGRAK' })
    await addLink({ label: 'Grup Jawa Tengah', regionId: province.id })
    await addLink({ label: 'Grup Kabupaten Uji', regionId: regency.id })
    await addLink({ label: 'Grup Kecamatan Uji', regionId: district.id })
    await addLink({ label: 'Grup Lain', regionId: lain.regency.id })

    const { session } = await coordinatorSession(client)
    const page = await inertiaPage(client, session, PAGE)
    page.assertInertiaComponent('console/community_links')
    assert.isTrue(page.inertiaProps.scoped)
    assert.sameMembers(labels(page.inertiaProps.links), [
      'Grup Kabupaten Uji',
      'Grup Kecamatan Uji',
    ])

    // The region picker offers only regions inside the scope.
    const inside = await visit(client, 'admin', `${PAGE}/wilayah?q=Uji`, cookieOf(session))
    assert.isTrue(inside.body().regions.length > 0)
    const outside = await visit(client, 'admin', `${PAGE}/wilayah?q=Lain`, cookieOf(session))
    assert.lengthOf(outside.body().regions, 0)
  })

  test('adds, changes and removes a WhatsApp group of their region; each change is logged', async ({
    client,
    assert,
  }) => {
    const { district } = await testRegions()
    const { coordinator, session } = await coordinatorSession(client)
    await postForm(
      client,
      session,
      PAGE,
      { label: 'Grup Guru Kecamatan Uji', url: GROUP_URL, region_id: district.id, active: 'on' },
      PAGE
    )
    const link = await CommunityLink.firstOrFail()
    assert.equal(link.regionId, district.id)

    await postForm(
      client,
      session,
      `${PAGE}/${link.id}`,
      { label: 'Grup Guru Uji', url: GROUP_URL, region_id: district.id, active: 'on' },
      PAGE
    )
    await link.refresh()
    assert.equal(link.label, 'Grup Guru Uji')

    await postForm(client, session, `${PAGE}/${link.id}/hapus`, {}, PAGE)
    assert.lengthOf(await CommunityLink.all(), 0)

    const logs = await StaffActivityLog.query()
      .where('subject_type', 'community_link')
      .orderBy('id', 'asc')
    assert.deepEqual(
      logs.map((log) => log.action),
      ['community_link.create', 'community_link.update', 'community_link.delete']
    )
    assert.isTrue(logs.every((log) => log.staffUserId === coordinator.id))
  })

  test('may not add a link outside their region, without a region, or other than a WhatsApp group', async ({
    client,
    assert,
  }) => {
    const { province, regency } = await testRegions()
    const lain = await otherRegency()
    const { session } = await coordinatorSession(client)
    const cases: [Record<string, string | number>, string][] = [
      [{ url: GROUP_URL }, 'region_id'],
      [{ url: GROUP_URL, region_id: lain.regency.id }, 'region_id'],
      [{ url: GROUP_URL, region_id: province.id }, 'region_id'],
      [{ url: 'https://whatsapp.com/channel/saluran', region_id: regency.id }, 'url'],
      [{ url: 'https://contoh.example/grup', region_id: regency.id }, 'url'],
    ]
    for (const [values, field] of cases) {
      const { session: after } = await postForm(
        client,
        session,
        PAGE,
        { label: 'Grup', active: 'on', ...values },
        PAGE
      )
      const page = await inertiaPage(client, after, PAGE)
      assert.property(page.inertiaProps.errors, field, JSON.stringify(values))
    }
    assert.lengthOf(await CommunityLink.all(), 0)
    assert.lengthOf(await StaffActivityLog.query().where('subject_type', 'community_link'), 0)
  })

  test('links outside their region are not found: no change, no removal', async ({
    client,
    assert,
  }) => {
    const { regency } = await testRegions()
    const lain = await otherRegency()
    const main = await addLink({ label: 'Saluran SIGRAK' })
    const other = await addLink({
      label: 'Grup Lain',
      url: 'https://chat.whatsapp.com/GrupLain',
      regionId: lain.regency.id,
    })
    const own = await addLink({ label: 'Grup Uji', url: GROUP_URL, regionId: regency.id })
    const { session } = await coordinatorSession(client)

    for (const target of [main, other]) {
      const { response: update } = await postForm(
        client,
        session,
        `${PAGE}/${target.id}`,
        { label: 'Diambil alih', url: GROUP_URL, region_id: regency.id, active: 'on' },
        PAGE
      )
      assert.equal(update.status(), 404)
      const { response: remove } = await postForm(
        client,
        session,
        `${PAGE}/${target.id}/hapus`,
        {},
        PAGE
      )
      assert.equal(remove.status(), 404)
      await target.refresh()
      assert.notEqual(target.label, 'Diambil alih')
    }

    // Their own link cannot be moved out of their region either.
    const { session: after } = await postForm(
      client,
      session,
      `${PAGE}/${own.id}`,
      { label: 'Grup Uji', url: GROUP_URL, region_id: lain.regency.id, active: 'on' },
      PAGE
    )
    const page = await inertiaPage(client, after, PAGE)
    assert.property(page.inertiaProps.errors, 'region_id')
    await own.refresh()
    assert.equal(own.regionId, regency.id)
    assert.lengthOf(await CommunityLink.all(), 3)
    assert.lengthOf(await StaffActivityLog.query().where('subject_type', 'community_link'), 0)
  })

  test('a coordinator limited to a school list gets no access (403)', async ({
    client,
    assert,
  }) => {
    const school = await createSchool('SD Daftar')
    const listOnly = await createStaffWithRole('regional_lead', { schoolIds: [school.id] })
    const session = await signIn(client, 'admin', listOnly.email)
    const response = await visit(client, 'admin', PAGE, cookieOf(session))
    response.assertStatus(403)
    const { regency } = await testRegions()
    const { response: post } = await postForm(
      client,
      session,
      PAGE,
      { label: 'Grup', url: GROUP_URL, region_id: regency.id, active: 'on' },
      '/'
    )
    assert.equal(post.status(), 403)
    assert.lengthOf(await CommunityLink.all(), 0)
  })
})

test.group('Early access | community links in the app', (group) => {
  earlyAccessGroup(group)

  test('a member sees the links for their role and school region, in order', async ({ assert }) => {
    const { regency, province } = await testRegions()
    const lain = await otherRegency()
    const school = await createSchool('SD Komunitas')
    const teacher = await memberUser(school, 'teacher')
    const operator = await memberUser(school, 'operator')

    await addLink({ label: 'Saluran SIGRAK', sortOrder: 0 })
    await addLink({
      label: 'Grup Guru Uji',
      audienceRoles: ['teacher'],
      regionId: regency.id,
      sortOrder: 2,
    })
    await addLink({ label: 'Grup Jawa Tengah', regionId: province.id, sortOrder: 1 })
    await addLink({ label: 'Grup Lain', regionId: lain.regency.id })
    await addLink({ label: 'Grup Operator', audienceRoles: ['operator'] })
    await addLink({ label: 'Disembunyikan', active: false })

    assert.deepEqual(labels(await communityLinksFor(teacher.id)), [
      'Saluran SIGRAK',
      'Grup Jawa Tengah',
      'Grup Guru Uji',
    ])
    assert.deepEqual(labels(await communityLinksFor(operator.id)), [
      'Saluran SIGRAK',
      'Grup Operator',
      'Grup Jawa Tengah',
    ])
  })

  test("an individual teacher sees links for their home school's region; others see only all-region links", async ({
    assert,
  }) => {
    const { regency } = await testRegions()
    const withSchool = await User.create({
      name: 'Guru Mandiri',
      email: 'guru.mandiri@uji.test',
      password: 'rahasia-guru-12',
      nip: null,
    })
    await db.connection('owner').table('teacher_home_schools').insert({
      user_id: withSchool.id,
      npsn: '20399003',
      school_name: 'SD Negeri Uji 3',
      level: 'sd',
      region_id: regency.id,
      district_id: null,
      from_directory: true,
      source: 'early_access_application',
      created_at: new Date(),
      updated_at: new Date(),
    })
    const alone = await User.create({
      name: 'Guru Sendiri',
      email: 'sendiri@uji.test',
      password: 'rahasia-guru-12',
      nip: null,
    })
    await addLink({ label: 'Saluran SIGRAK' })
    await addLink({ label: 'Grup Guru Uji', audienceRoles: ['teacher'], regionId: regency.id })
    await addLink({ label: 'Grup Kepala Sekolah', audienceRoles: ['principal'] })

    assert.deepEqual(labels(await communityLinksFor(withSchool.id)), [
      'Saluran SIGRAK',
      'Grup Guru Uji',
    ])
    assert.deepEqual(labels(await communityLinksFor(alone.id)), ['Saluran SIGRAK'])
  })

  test('Akun shows the card to the signed-in user; guests never get the links', async ({
    client,
    assert,
  }) => {
    const school = await createSchool('SD Komunitas')
    const teacher = await memberUser(school, 'teacher')
    await addLink({ label: 'Saluran SIGRAK' })
    const session = await signIn(client, 'app', teacher.email)
    const account = await inertiaPage(client, session, '/akun')
    const saved = await CommunityLink.firstOrFail()
    assert.deepEqual(account.inertiaProps.communityLinks, [
      {
        id: saved.id,
        label: 'Saluran SIGRAK',
        url: 'https://whatsapp.com/channel/contoh-sigrak',
      },
    ])

    // Guests: the sign-in and application pages carry no links, and Akun needs a session.
    const visitor = await guest(client, 'app', '/masuk')
    const login = await inertiaPage(client, visitor, '/masuk')
    assert.notProperty(login.inertiaProps, 'communityLinks')
    const akun = await visit(client, 'app', '/akun', cookieOf(visitor))
    assert.equal(akun.header('location'), '/masuk')
  })
})
