import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import limiter from '@adonisjs/limiter/services/main'
import { DateTime } from 'luxon'
import User from '#models/user'
import { sendHelpRequest } from '#help/help_requests'
import { createStaffWithRole, signIn } from '#tests/accounts'
import { createCalendar, createSchool, PASSWORD } from '#tests/helpers'
import { createAnnouncement, schoolIn, twoRegencies } from '#tests/publishing'
import { createMember } from '#tests/tenancy'
import { createClass, createTeacher, createYear } from '../school_year/fixtures.js'
import { getJson, search } from './helpers.js'

/**
 * Cari in the command palette (UX-04, D-505): GET /cari answers JSON
 * with only what the person may already see, checked on the server per
 * role (app.) or ability and scope (admin.).
 */
test.group('Palette | search on app.', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))
  group.each.timeout(30_000)

  async function world() {
    const school = await createSchool('SD Melati')
    const year = await createYear(school)
    const melati = await createClass(school, year, { name: 'Kelas Melati' })
    const teacher = await createTeacher(school, 'Bu Melati Sari')
    await createCalendar(school, ['Pentas Melati'])
    const kabar = await createAnnouncement('Melati untuk semua')
    // Only for principals: never shown to an operator or a teacher.
    await createAnnouncement('Melati khusus kepala sekolah', { targetRoles: ['principal'] })
    return { school, year, melati, teacher, kabar }
  }

  test('an operator finds classes, teachers, calendar entries and Kabar, as JSON', async ({
    client,
    assert,
  }) => {
    const { school, year, melati, teacher, kabar } = await world()
    const { user } = await createMember(school, 'operator')
    const session = await signIn(client, 'app', user.email)

    const { response, body } = await search(client, session, '  melati  ')
    response.assertStatus(200)
    assert.equal(response.header('cache-control'), 'no-store')
    assert.include(response.header('content-type'), 'application/json')
    assert.equal(body.query, 'melati')
    assert.deepEqual(
      body.results.map((row) => row.group),
      ['classes', 'teachers', 'calendar', 'kabar']
    )

    const [klass, guru, calendar, news] = body.results
    assert.deepEqual(klass, {
      group: 'classes',
      id: melati.publicId,
      title: 'Kelas Melati',
      subtitle: year.name,
      href: `/kelas/${melati.publicId}`,
      icon: 'classes',
    })
    assert.deepEqual(guru, {
      group: 'teachers',
      id: teacher.membership.publicId,
      title: 'Bu Melati Sari',
      subtitle: null,
      href: '/guru',
      icon: 'teachers',
    })
    assert.equal(calendar.title, 'Pentas Melati')
    assert.equal(calendar.href, `/kalender?tahun=${year.publicId}`)
    assert.equal(calendar.icon, 'calendar')
    const today = DateTime.now().setZone('Asia/Jakarta').setLocale('id').toFormat('d MMMM yyyy')
    assert.equal(calendar.subtitle, today)
    assert.deepEqual(news, {
      group: 'kabar',
      id: kabar.slug,
      title: 'Melati untuk semua',
      subtitle: null,
      href: `/kabar/${kabar.slug}`,
      icon: 'news',
    })
    // No email and no internal ids.
    assert.notInclude(response.text(), teacher.user.email)
    assert.notInclude(response.text(), `"id":${melati.id}`)
  })

  test('a teacher gets no Kelas and no Guru, only the calendar and Kabar', async ({
    client,
    assert,
  }) => {
    const { school } = await world()
    const { user } = await createMember(school, 'teacher')
    const session = await signIn(client, 'app', user.email)

    const { body } = await search(client, session, 'Melati')
    assert.deepEqual(
      body.results.map((row) => row.group),
      ['calendar', 'kabar']
    )
    assert.notInclude(
      body.results.map((row) => row.title),
      'Melati khusus kepala sekolah'
    )
  })

  test("another school's classes and teachers never appear (row-level security)", async ({
    client,
    assert,
  }) => {
    await world()
    const other = await createSchool('SD Lain')
    const otherYear = await createYear(other)
    await createClass(other, otherYear, { name: 'Kelas Melati Lain' })
    await createTeacher(other, 'Pak Melati Lain')
    const { user } = await createMember(other, 'operator')
    const session = await signIn(client, 'app', user.email)

    const { body } = await search(client, session, 'melati')
    const titles = body.results.map((row) => row.title)
    assert.includeMembers(titles, ['Kelas Melati Lain', 'Pak Melati Lain'])
    assert.notInclude(titles, 'Kelas Melati')
    assert.notInclude(titles, 'Bu Melati Sari')
    assert.notInclude(titles, 'Pentas Melati')
  })

  test('without a school only Kabar is searched', async ({ client, assert }) => {
    await world()
    const loner = await User.create({
      name: 'Guru Mandiri',
      email: `mandiri-${Date.now()}@uji.test`,
      password: PASSWORD,
      nip: null,
    })
    const session = await signIn(client, 'app', loner.email)

    const { response, body } = await search(client, session, 'melati')
    response.assertStatus(200)
    assert.deepEqual(
      body.results.map((row) => [row.group, row.title]),
      [['kabar', 'Melati untuk semua']]
    )
  })

  test('prefix matches come first; at most five per group', async ({ client, assert }) => {
    const school = await createSchool('SD Urut')
    const year = await createYear(school)
    for (const name of ['Kelas Mawar 1', 'Kelas Mawar 2', 'Kelas Mawar 3', 'Kelas Mawar 4']) {
      await createClass(school, year, { name })
    }
    await createClass(school, year, { name: 'Kelas Mawar 5' })
    await createClass(school, year, { name: 'Mawar Utama' })
    const { user } = await createMember(school, 'operator')
    const session = await signIn(client, 'app', user.email)

    const { body } = await search(client, session, 'mawar')
    const classes = body.results.filter((row) => row.group === 'classes')
    assert.lengthOf(classes, 5)
    assert.equal(classes[0].title, 'Mawar Utama')
  })

  test('a short, long or wildcard-only query gives no results, never an error', async ({
    client,
    assert,
  }) => {
    const { school } = await world()
    const { user } = await createMember(school, 'operator')
    const session = await signIn(client, 'app', user.email)

    for (const q of ['', 'm', ' m ', 'x'.repeat(81)]) {
      const { response, body } = await search(client, session, q)
      response.assertStatus(200)
      assert.deepEqual(body.results, [], q)
    }
    // `_` and `%` are matched literally, not as LIKE wildcards.
    const underscores = await search(client, session, '__')
    assert.deepEqual(underscores.body.results, [])
    const percents = await search(client, session, '%%')
    assert.deepEqual(percents.body.results, [])
    const spaced = await search(client, session, 'a   b')
    assert.equal(spaced.body.query, 'a b')
  })

  test('guests get a JSON 401', async ({ client }) => {
    const response = await getJson(client, null, 'app', '/cari?q=melati')
    response.assertStatus(401)
  })

  test('the search is limited per account with a JSON 429', async ({ client, assert }) => {
    const school = await createSchool('SD Cepat')
    const { user } = await createMember(school, 'teacher')
    const session = await signIn(client, 'app', user.email)

    for (let index = 0; index < 120; index++) {
      const { response } = await search(client, session, '')
      response.assertStatus(200)
    }
    const { response } = await search(client, session, '')
    response.assertStatus(429)
    assert.include(response.header('content-type'), 'application/json')

    // Another person of the same school (same IP) is not affected.
    const { user: colleague } = await createMember(school, 'teacher')
    const other = await signIn(client, 'app', colleague.email)
    const allowed = await search(client, other, '')
    allowed.response.assertStatus(200)
  }).timeout(60_000)
})

test.group('Palette | search on admin.', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))
  group.each.timeout(30_000)

  async function world() {
    const regions = await twoRegencies()
    const inside = await schoolIn('SD Kenanga Dalam', regions.regency, regions.district)
    const outside = await schoolIn('SD Kenanga Luar', regions.otherRegency, regions.otherDistrict)
    const { user: insider, membership } = await createMember(inside, 'operator')
    insider.name = 'Kenanga Operator'
    await insider.save()
    const { user: outsider } = await createMember(outside, 'teacher')
    outsider.name = 'Kenanga Guru Luar'
    await outsider.save()
    const help = await sendHelpRequest(
      insider,
      {
        id: membership.id,
        publicId: membership.publicId,
        schoolId: inside.id,
        userId: insider.id,
        role: 'operator',
      },
      { category: 'account', message: 'Kenanga: kata sandi lupa', pageUrl: null }
    )
    return { regions, inside, outside, insider, outsider, help }
  }

  test('a staff member with every view ability finds all four groups', async ({
    client,
    assert,
  }) => {
    const { inside, help, insider } = await world()
    const admin = await createStaffWithRole('admin')
    admin.name = 'Kenanga Staf'
    await admin.save()
    const session = await signIn(client, 'admin', admin.email)

    const { response, body } = await search(client, session, 'kenanga')
    response.assertStatus(200)
    assert.equal(response.header('cache-control'), 'no-store')
    assert.deepEqual(
      [...new Set(body.results.map((row) => row.group))],
      ['schools', 'users', 'staff', 'help_requests']
    )
    const school = body.results.find((row) => row.title === 'SD Kenanga Dalam')!
    assert.equal(school.href, `/sekolah/${inside.id}`)
    assert.equal(school.icon, 'school')
    const user = body.results.find((row) => row.title === 'Kenanga Operator')!
    assert.equal(user.href, `/pengguna?q=${encodeURIComponent(insider.email)}`)
    assert.equal(user.icon, 'users')
    const staffRow = body.results.find((row) => row.group === 'staff')!
    assert.equal(staffRow.href, `/staf/${admin.id}`)
    assert.equal(staffRow.icon, 'staff')
    const helpRow = body.results.find((row) => row.group === 'help_requests')!
    assert.deepEqual(helpRow, {
      group: 'help_requests',
      id: help.publicId,
      title: 'Kenanga: kata sandi lupa',
      subtitle: 'SD Kenanga Dalam',
      href: `/bantuan/${help.id}`,
      icon: 'support',
    })
  })

  test('without the view abilities nothing is found', async ({ client, assert }) => {
    await world()
    const marketing = await createStaffWithRole('marketing')
    const session = await signIn(client, 'admin', marketing.email)

    const { response, body } = await search(client, session, 'kenanga')
    response.assertStatus(200)
    assert.deepEqual(body.results, [])
  })

  test('a region scope hides schools, users and help requests outside it', async ({
    client,
    assert,
  }) => {
    const { regions } = await world()
    const sales = await createStaffWithRole('sales', { regionIds: [regions.regency.id] })
    const session = await signIn(client, 'admin', sales.email)

    const { body } = await search(client, session, 'kenanga')
    const titles = body.results.map((row) => row.title)
    assert.includeMembers(titles, ['SD Kenanga Dalam', 'Kenanga Operator'])
    assert.notInclude(titles, 'SD Kenanga Luar')
    assert.notInclude(titles, 'Kenanga Guru Luar')
    // Sales has no staff.view.
    assert.notInclude(
      body.results.map((row) => row.group),
      'staff'
    )
    assert.include(
      body.results.map((row) => row.group),
      'help_requests'
    )
  })

  test('a school user session does not reach the console search', async ({ client }) => {
    const school = await createSchool('SD Kenanga')
    const { user } = await createMember(school, 'operator')
    const session = await signIn(client, 'app', user.email)
    const response = await getJson(client, { ...session, area: 'admin' }, 'admin', '/cari?q=ken')
    response.assertStatus(401)
  })
})
