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
 * Community links (D-502): Konsol › Pengaturan › Tautan komunitas keeps
 * a flexible list (label, https URL, roles, region, order, active),
 * changed by settings.manage and logged; the app shows a link on Akun
 * only to signed-in users whose role and school region match.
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
    assert.isTrue(empty.inertiaProps.can.manage)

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

  test('settings.view sees the list; only settings.manage changes it', async ({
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
      // Neither role holds settings.view.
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
      password: 'rahasia123',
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
      password: 'rahasia123',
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
