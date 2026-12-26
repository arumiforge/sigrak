import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import limiter from '@adonisjs/limiter/services/main'
import db from '@adonisjs/lucid/services/db'
import { hosts } from '#config/hosts'
import { createStaffWithRole, signIn } from '#tests/accounts'
import { createSchool } from '#tests/helpers'
import { createMember } from '#tests/tenancy'
import { getJson, postJsonXsrf, recentItems, statusOf } from './helpers.js'

/** Every row of the table, past row-level security (owner connection). */
function allRows() {
  return db.connection('owner').from('recent_items').orderBy('id')
}

/**
 * Terakhir dibuka (UX-04, D-506): the last 8 pages and records per
 * person (per school on app.), written by fetch with the XSRF header.
 */
test.group('Palette | Terakhir dibuka', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))
  group.each.timeout(60_000)

  test('opening pages adds them newest first, bumps a page opened again, keeps 8', async ({
    client,
    assert,
  }) => {
    const school = await createSchool('SD Riwayat')
    const { user } = await createMember(school, 'operator')
    const session = await signIn(client, 'app', user.email)

    assert.deepEqual(await recentItems(client, session), [])
    for (let index = 1; index <= 10; index++) {
      const response = await postJsonXsrf(client, session, '/terakhir-dibuka', {
        href: `/kelas/${index}`,
        title: `Kelas ${index}`,
        kind: 'record',
      })
      response.assertStatus(204)
    }
    let items = await recentItems(client, session)
    assert.deepEqual(
      items.map((item) => item.title),
      ['Kelas 10', 'Kelas 9', 'Kelas 8', 'Kelas 7', 'Kelas 6', 'Kelas 5', 'Kelas 4', 'Kelas 3']
    )
    assert.equal(items[0].icon, 'file')
    assert.equal(items[0].kind, 'record')
    assert.isString(items[0].openedAt)
    assert.lengthOf(await allRows(), 8)

    // Opened again with a new title: one row, now on top; the fragment is dropped.
    await postJsonXsrf(client, session, '/terakhir-dibuka', {
      href: '/kelas/5#guru',
      title: '  Kelas   5A ',
      icon: 'classes',
      kind: 'page',
    })
    items = await recentItems(client, session)
    assert.lengthOf(items, 8)
    assert.deepEqual(items[0], {
      ...items[0],
      href: '/kelas/5',
      title: 'Kelas 5A',
      icon: 'classes',
    })
    const rows = await allRows()
    assert.lengthOf(
      rows.filter((row: { href: string }) => row.href === '/kelas/5'),
      1
    )
  })

  test('lists are per person and per school', async ({ client, assert }) => {
    const first = await createSchool('SD Satu')
    const second = await createSchool('SD Dua')
    const { user } = await createMember(first, 'teacher')
    await createMember(second, 'operator', user)
    const { user: colleague } = await createMember(first, 'teacher')

    const session = await signIn(client, 'app', user.email)
    await postJsonXsrf(client, session, '/terakhir-dibuka', {
      href: '/kalender',
      title: 'Kalender',
      kind: 'page',
    })
    const rows = await allRows()
    assert.lengthOf(rows, 1)
    assert.equal(rows[0].user_id, user.id)
    // The first active membership (SD Satu) is the school the request ran as.
    assert.equal(rows[0].school_id, first.id)

    // A colleague in the same school sees nothing of it.
    const other = await signIn(client, 'app', colleague.email)
    assert.deepEqual(await recentItems(client, other), [])

    // The same person in the other school has a separate list.
    const membership = await db
      .connection('owner')
      .from('school_memberships')
      .where({ user_id: user.id, school_id: second.id })
      .first()
    const switched = await postJsonXsrf(client, session, '/ganti-peran', {
      membership: membership.public_id,
    })
    assert.oneOf(switched.status(), [302, 303])
    assert.deepEqual(await recentItems(client, session), [])
  })

  test('without a school the list is the person own null-school list', async ({
    client,
    assert,
  }) => {
    const { default: User } = await import('#models/user')
    const loner = await User.create({
      name: 'Guru Mandiri',
      email: `mandiri-${Date.now()}@uji.test`,
      password: 'rahasia-uji-123',
      nip: null,
    })
    const session = await signIn(client, 'app', loner.email)
    assert.equal(
      await statusOf(
        postJsonXsrf(client, session, '/terakhir-dibuka', {
          href: '/akun',
          title: 'Akun',
          kind: 'page',
        })
      ),
      204
    )
    // Twice: the null school counts as the same key.
    await postJsonXsrf(client, session, '/terakhir-dibuka', {
      href: '/akun',
      title: 'Akun',
      kind: 'page',
    })
    const rows = await allRows()
    assert.lengthOf(rows, 1)
    assert.isNull(rows[0].school_id)
    assert.lengthOf(await recentItems(client, session), 1)
  })

  test('unsafe paths are refused and ignored paths are not kept', async ({ client, assert }) => {
    const school = await createSchool('SD Aman')
    const { user } = await createMember(school, 'teacher')
    const session = await signIn(client, 'app', user.email)

    for (const href of [
      'https://contoh.test/',
      '//contoh.test',
      '/a//b',
      'kalender',
      '/\\contoh.test',
      '/kalender\u0000',
      `/${'a'.repeat(500)}`,
    ]) {
      const response = await postJsonXsrf(client, session, '/terakhir-dibuka', {
        href,
        title: 'Uji',
        kind: 'page',
      })
      response.assertStatus(422)
    }
    for (const body of [
      { href: '/kalender', title: '   ', kind: 'page' },
      { href: '/kalender', title: 'x'.repeat(121), kind: 'page' },
      { href: '/kalender', title: 'Kalender', kind: 'menu' },
      { href: '/kalender', title: 'Kalender', kind: 'page', icon: 'Bad Icon' },
    ]) {
      assert.equal(await statusOf(postJsonXsrf(client, session, '/terakhir-dibuka', body)), 422)
    }
    for (const href of [
      '/cari?q=x',
      '/terakhir-dibuka',
      '/keluar',
      '/masuk',
      '/kata-sandi-baru/abc',
      '/undangan/abc',
    ]) {
      const response = await postJsonXsrf(client, session, '/terakhir-dibuka', {
        href,
        title: 'Uji',
        kind: 'page',
      })
      response.assertStatus(204)
    }
    assert.lengthOf(await allRows(), 0)
  })

  test('of the pupil pages only those about no one pupil are kept (D-694)', async ({
    client,
    assert,
  }) => {
    const school = await createSchool('SD Murid')
    const { user } = await createMember(school, 'operator')
    const session = await signIn(client, 'app', user.email)
    const id = '01890000-0000-7000-8000-000000000000'
    const open = async (href: string) => {
      const response = await postJsonXsrf(client, session, '/terakhir-dibuka', {
        href,
        title: 'Uji',
        kind: 'record',
      })
      response.assertStatus(204)
    }
    for (const href of [
      `/murid/${id}`,
      `/murid/${id}/`,
      `/murid/${id}?aksi=x`,
      `/murid/${id}#kelas`,
      `/murid/${id}/draf/buat?jenis=keluar`,
      `/murid/draf/${id}`,
      `/murid/draf/${id}/ubah`,
      `/murid/${id.toUpperCase()}`,
    ]) {
      await open(href)
    }
    assert.lengthOf(await allRows(), 0)

    const kept = ['/murid', '/murid?kelas=k1', '/murid/impor', '/murid/draf?status=ditetapkan']
    for (const href of [...kept, '/murid-baru']) await open(href)
    const rows = await allRows()
    assert.deepEqual(
      rows.map((row) => row.href),
      [...kept, '/murid-baru']
    )
  })

  test('clearing empties only that list', async ({ client, assert }) => {
    const first = await createSchool('SD Satu')
    const second = await createSchool('SD Dua')
    const { user } = await createMember(first, 'teacher')
    const { membership } = await createMember(second, 'teacher', user)
    // A row of the same person in the other school stays.
    await db.connection('owner').table('recent_items').insert({
      user_id: user.id,
      school_id: membership.schoolId,
      href: '/kalender',
      title: 'Kalender',
      icon: 'calendar',
      kind: 'page',
      opened_at: new Date(),
      created_at: new Date(),
      updated_at: new Date(),
    })
    const session = await signIn(client, 'app', user.email)
    await postJsonXsrf(client, session, '/terakhir-dibuka', {
      href: '/kabar',
      title: 'Kabar',
      kind: 'page',
    })
    assert.lengthOf(await recentItems(client, session), 1)

    assert.equal(await statusOf(postJsonXsrf(client, session, '/terakhir-dibuka/hapus')), 204)
    assert.deepEqual(await recentItems(client, session), [])
    const rows = await allRows()
    assert.lengthOf(rows, 1)
    assert.equal(rows[0].school_id, second.id)
  })

  test('without the XSRF header or signed out, nothing is written', async ({ client, assert }) => {
    const school = await createSchool('SD Aman')
    const { user } = await createMember(school, 'teacher')
    const session = await signIn(client, 'app', user.email)

    const missing = await postJsonXsrf(
      client,
      session,
      '/terakhir-dibuka',
      { href: '/kalender', title: 'Kalender', kind: 'page' },
      { token: null }
    )
    missing.assertStatus(419)
    const forged = await postJsonXsrf(
      client,
      session,
      '/terakhir-dibuka',
      { href: '/kalender', title: 'Kalender', kind: 'page' },
      { token: 'e:palsu' }
    )
    forged.assertStatus(419)

    const guest = await client
      .post('/terakhir-dibuka')
      .header('host', hosts.app)
      .header('accept', 'application/json')
      .json({ href: '/kalender', title: 'Kalender', kind: 'page' })
      .redirects(0)
    assert.notEqual(guest.status(), 204)
    assert.equal(await statusOf(getJson(client, null, 'app', '/terakhir-dibuka')), 401)
    assert.lengthOf(await allRows(), 0)
  })

  test('staff keep their own list on admin.', async ({ client, assert }) => {
    const school = await createSchool('SD Uji')
    const { user } = await createMember(school, 'teacher')
    const staff = await createStaffWithRole('support')
    const session = await signIn(client, 'admin', staff.email)

    for (let index = 1; index <= 9; index++) {
      assert.equal(
        await statusOf(
          postJsonXsrf(client, session, '/terakhir-dibuka', {
            href: `/sekolah/${index}`,
            title: `Sekolah ${index}`,
            icon: 'school',
            kind: 'record',
          })
        ),
        204
      )
    }
    const items = await recentItems(client, session)
    assert.lengthOf(items, 8)
    assert.equal(items[0].href, '/sekolah/9')
    const rows = await allRows()
    assert.lengthOf(rows, 8)
    assert.isTrue(rows.every((row: { staff_user_id: number }) => row.staff_user_id === staff.id))
    assert.isTrue(rows.every((row: { school_id: number | null }) => row.school_id === null))

    // A school user with the same numeric id sees none of it.
    const teacherSession = await signIn(client, 'app', user.email)
    assert.deepEqual(await recentItems(client, teacherSession), [])

    assert.equal(await statusOf(postJsonXsrf(client, session, '/terakhir-dibuka/hapus')), 204)
    assert.lengthOf(await allRows(), 0)
  })
})
