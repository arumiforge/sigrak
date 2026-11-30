import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import limiter from '@adonisjs/limiter/services/main'
import db from '@adonisjs/lucid/services/db'
import { hosts } from '#config/hosts'
import { createStaffWithRole, signIn, type Session } from '#tests/accounts'
import { createSchool } from '#tests/helpers'
import { createMember } from '#tests/tenancy'
import type { ApiClient } from '@japa/api-client'
import { getJson, postJsonXsrf, statusOf } from '../palette/helpers.js'

type View = {
  id: string
  name: string
  state: Record<string, unknown>
  isDefault: boolean
  updatedAt: string
}

/** Every row of the table, past row-level security (owner connection). */
function allRows() {
  return db.connection('owner').from('table_views').orderBy('id')
}

async function viewsOf(client: ApiClient, session: Session, table: string) {
  const response = await getJson(
    client,
    session,
    session.area,
    `/tampilan-tabel?tabel=${encodeURIComponent(table)}`
  )
  response.assertStatus(200)
  return (response.body() as { views: View[] }).views
}

async function saveView(
  client: ApiClient,
  session: Session,
  body: { table: string; name: string; state: unknown; isDefault?: boolean }
) {
  const response = await postJsonXsrf(client, session, '/tampilan-tabel', body)
  return { response, view: (response.body() as { view?: View }).view }
}

const STATE = {
  search: 'budi',
  sort: [{ id: 'name', desc: false }],
  filters: { status: ['active'], joined: { from: '2026-01-01' } },
  hidden: ['email'],
  order: ['name', 'status', 'joined'],
  sizes: { name: 240 },
  pinned: ['name'],
  density: 'compact',
}

/**
 * Saved views of the shared data table (UX-05): per person and table,
 * per school on app., written by fetch with the XSRF header; someone
 * else's view (another person, another school, another staff member)
 * is never listed, changed or deleted.
 */
test.group('Data table | saved views', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))
  group.each.timeout(60_000)

  test('a teacher saves, lists, renames, sets the default and deletes views', async ({
    client,
    assert,
  }) => {
    const school = await createSchool('SD Tampilan')
    const { user } = await createMember(school, 'operator')
    const session = await signIn(client, 'app', user.email)

    assert.deepEqual(await viewsOf(client, session, 'school.teachers'), [])

    const first = await saveView(client, session, {
      table: 'school.teachers',
      name: '  Guru   baru ',
      state: STATE,
    })
    first.response.assertStatus(201)
    assert.equal(first.view!.name, 'Guru baru')
    assert.deepEqual(first.view!.state, STATE)
    assert.isFalse(first.view!.isDefault)

    const second = await saveView(client, session, {
      table: 'school.teachers',
      name: 'Aktif',
      state: { density: 'comfortable' },
      isDefault: true,
    })
    second.response.assertStatus(201)

    let views = await viewsOf(client, session, 'school.teachers')
    assert.deepEqual(
      views.map((view) => [view.name, view.isDefault]),
      [
        ['Aktif', true],
        ['Guru baru', false],
      ]
    )
    // Another table has its own list.
    assert.deepEqual(await viewsOf(client, session, 'school.classes'), [])

    // Making the other one the default moves the default.
    const updated = await postJsonXsrf(client, session, `/tampilan-tabel/${first.view!.id}`, {
      name: 'Guru baru masuk',
      isDefault: true,
    })
    updated.assertStatus(200)
    views = await viewsOf(client, session, 'school.teachers')
    assert.deepEqual(
      views.map((view) => [view.name, view.isDefault]),
      [
        ['Guru baru masuk', true],
        ['Aktif', false],
      ]
    )
    const rows = await allRows()
    assert.isTrue(rows.every((row: { school_id: number }) => row.school_id === school.id))

    // The same name (in other letters) is refused.
    const taken = await saveView(client, session, {
      table: 'school.teachers',
      name: 'aktif',
      state: {},
    })
    taken.response.assertStatus(409)
    assert.equal(taken.response.body().code, 'name_taken')
    assert.isString(taken.response.body().message)

    assert.equal(
      await statusOf(postJsonXsrf(client, session, `/tampilan-tabel/${second.view!.id}/hapus`)),
      204
    )
    views = await viewsOf(client, session, 'school.teachers')
    assert.deepEqual(
      views.map((view) => view.name),
      ['Guru baru masuk']
    )
  })

  test('the server keeps only the known, checked parts of a view', async ({ client, assert }) => {
    const school = await createSchool('SD Bersih')
    const { user } = await createMember(school, 'teacher')
    const session = await signIn(client, 'app', user.email)

    const { response, view } = await saveView(client, session, {
      table: 'school.classes',
      name: 'Campur',
      state: {
        search: `  ${'a'.repeat(150)}\u0000 `,
        sort: [
          { id: 'name', desc: 'yes' },
          { id: 'name', desc: true },
          { id: 'bad id!', desc: true },
          { id: 'grade', desc: true },
          { id: 'room', desc: false },
          { id: 'teacher', desc: false },
        ],
        filters: { 'status': ['a', 'a', 7, 'b'], 'x y': ['c'], 'empty': [], 'flag': false },
        hidden: ['email', 'email', '<script>'],
        sizes: { name: 5, room: 99999, bad: 'wide' },
        density: 'tiny',
        script: 'alert(1)',
      },
    })
    response.assertStatus(201)
    assert.deepEqual(view!.state, {
      search: 'a'.repeat(100),
      sort: [
        { id: 'name', desc: false },
        { id: 'grade', desc: true },
        { id: 'room', desc: false },
      ],
      filters: { status: ['a', 'b'], flag: false },
      hidden: ['email'],
      sizes: { name: 48, room: 1200 },
    })

    // Bad names, keys and shapes are refused before anything is stored.
    for (const body of [
      { table: 'school.classes', name: '   ', state: {} },
      { table: 'school.classes', name: 'x'.repeat(61), state: {} },
      { table: 'Kelas Saya', name: 'Satu', state: {} },
      { table: 'school.classes', name: 'Dua', state: ['not', 'an', 'object'] },
      { table: 'school.classes', name: 'Tiga' },
    ]) {
      assert.equal(await statusOf(postJsonXsrf(client, session, '/tampilan-tabel', body)), 422)
    }
    // A view that is still too large after cleaning is refused.
    const filters = Object.fromEntries(
      Array.from({ length: 20 }, (_, index) => [
        `f${index}`,
        Array.from({ length: 50 }, (__, item) => `${item}-${'x'.repeat(90)}`),
      ])
    )
    const large = await saveView(client, session, {
      table: 'school.classes',
      name: 'Besar',
      state: { filters },
    })
    large.response.assertStatus(422)
    assert.equal(large.response.body().code, 'too_large')
    assert.lengthOf(await allRows(), 1)
  })

  test('views of another person or another school are refused', async ({ client, assert }) => {
    const first = await createSchool('SD Satu')
    const second = await createSchool('SD Dua')
    const { user } = await createMember(first, 'teacher')
    await createMember(second, 'operator', user)
    const { user: colleague } = await createMember(first, 'teacher')

    const session = await signIn(client, 'app', user.email)
    const { view } = await saveView(client, session, {
      table: 'school.teachers',
      name: 'Milik saya',
      state: { density: 'compact' },
    })
    assert.exists(view)

    // A colleague in the same school neither sees nor touches it.
    const other = await signIn(client, 'app', colleague.email)
    assert.deepEqual(await viewsOf(client, other, 'school.teachers'), [])
    assert.equal(
      await statusOf(
        postJsonXsrf(client, other, `/tampilan-tabel/${view!.id}`, { name: 'Diambil' })
      ),
      404
    )
    assert.equal(
      await statusOf(postJsonXsrf(client, other, `/tampilan-tabel/${view!.id}/hapus`)),
      404
    )

    // The same person working as the other school does not reach it either.
    const membership = await db
      .connection('owner')
      .from('school_memberships')
      .where({ user_id: user.id, school_id: second.id })
      .first()
    const switched = await postJsonXsrf(client, session, '/ganti-peran', {
      membership: membership.public_id,
    })
    assert.oneOf(switched.status(), [302, 303])
    assert.deepEqual(await viewsOf(client, session, 'school.teachers'), [])
    assert.equal(
      await statusOf(
        postJsonXsrf(client, session, `/tampilan-tabel/${view!.id}`, { isDefault: true })
      ),
      404
    )
    // The other school's list may reuse the name.
    const again = await saveView(client, session, {
      table: 'school.teachers',
      name: 'Milik saya',
      state: {},
    })
    again.response.assertStatus(201)

    const rows = await allRows()
    assert.lengthOf(rows, 2)
    assert.equal(rows[0].name, 'Milik saya')
    assert.isFalse(rows[0].is_default)
    assert.equal(rows[0].school_id, first.id)
    assert.equal(rows[1].school_id, second.id)

    // Not a uuid: refused before any lookup.
    assert.equal(await statusOf(postJsonXsrf(client, session, '/tampilan-tabel/1/hapus')), 422)
  })

  test('row-level security hides other people views even past the query filter', async ({
    assert,
  }) => {
    const school = await createSchool('SD Dinding')
    const { user } = await createMember(school, 'teacher')
    const { user: colleague } = await createMember(school, 'teacher')
    const now = new Date()
    await db.connection('owner').table('table_views').insert({
      public_id: '0193b8a2-1111-7000-8000-000000000001',
      user_id: colleague.id,
      school_id: school.id,
      table_key: 'school.teachers',
      name: 'Rahasia',
      state: {},
      is_default: false,
      created_at: now,
      updated_at: now,
    })
    const { tenantTransaction } = await import('#tenancy/tenant_transaction')
    const visible = await tenantTransaction((trx) => trx.from('table_views').select('id'), {
      schoolId: school.id,
      userId: user.id,
    })
    assert.lengthOf(visible, 0)
    await assert.rejects(() =>
      tenantTransaction(
        (trx) =>
          trx.table('table_views').insert({
            public_id: '0193b8a2-1111-7000-8000-000000000002',
            user_id: colleague.id,
            school_id: school.id,
            table_key: 'school.teachers',
            name: 'Palsu',
            state: {},
            is_default: false,
            created_at: now,
            updated_at: now,
          }),
        { schoolId: school.id, userId: user.id }
      )
    )
  })

  test('staff keep their own views on admin.', async ({ client, assert }) => {
    const school = await createSchool('SD Uji')
    const { user } = await createMember(school, 'teacher')
    const staff = await createStaffWithRole('support')
    const colleague = await createStaffWithRole('admin')
    const session = await signIn(client, 'admin', staff.email)

    const { response, view } = await saveView(client, session, {
      table: 'console.staff',
      name: 'Tanpa 2FA',
      state: { filters: { two_factor: ['off'] } },
      isDefault: true,
    })
    response.assertStatus(201)
    const listed = await viewsOf(client, session, 'console.staff')
    assert.deepEqual(
      listed.map((item) => item.name),
      ['Tanpa 2FA']
    )
    const rows = await allRows()
    assert.equal(rows[0].staff_user_id, staff.id)
    assert.isNull(rows[0].user_id)
    assert.isNull(rows[0].school_id)

    // Another staff member sees nothing and cannot change or delete it.
    const other = await signIn(client, 'admin', colleague.email)
    assert.deepEqual(await viewsOf(client, other, 'console.staff'), [])
    assert.equal(
      await statusOf(postJsonXsrf(client, other, `/tampilan-tabel/${view!.id}`, { name: 'X' })),
      404
    )
    assert.equal(
      await statusOf(postJsonXsrf(client, other, `/tampilan-tabel/${view!.id}/hapus`)),
      404
    )
    // A school user with the same numeric id sees nothing of it.
    const teacher = await signIn(client, 'app', user.email)
    assert.deepEqual(await viewsOf(client, teacher, 'console.staff'), [])

    assert.lengthOf(await allRows(), 1)
    assert.equal(
      await statusOf(postJsonXsrf(client, session, `/tampilan-tabel/${view!.id}/hapus`)),
      204
    )
    assert.lengthOf(await allRows(), 0)
  })

  test('at most 20 views per table; signed out or without the XSRF header nothing is written', async ({
    client,
    assert,
  }) => {
    const school = await createSchool('SD Batas')
    const { user } = await createMember(school, 'teacher')
    const session = await signIn(client, 'app', user.email)
    const now = new Date()
    await db
      .connection('owner')
      .table('table_views')
      .insert(
        Array.from({ length: 20 }, (_, index) => ({
          public_id: `0193b8a2-2222-7000-8000-${String(index).padStart(12, '0')}`,
          user_id: user.id,
          school_id: school.id,
          table_key: 'school.classes',
          name: `Tampilan ${index}`,
          state: {},
          is_default: false,
          created_at: now,
          updated_at: now,
        }))
      )
    const full = await saveView(client, session, {
      table: 'school.classes',
      name: 'Kedua puluh satu',
      state: {},
    })
    full.response.assertStatus(422)
    assert.equal(full.response.body().code, 'limit')

    const missing = await postJsonXsrf(
      client,
      session,
      '/tampilan-tabel',
      { table: 'school.teachers', name: 'Satu', state: {} },
      { token: null }
    )
    missing.assertStatus(419)
    const guest = await client
      .post('/tampilan-tabel')
      .header('host', hosts.app)
      .header('accept', 'application/json')
      .json({ table: 'school.teachers', name: 'Satu', state: {} })
      .redirects(0)
    assert.notEqual(guest.status(), 201)
    assert.equal(
      await statusOf(getJson(client, null, 'app', '/tampilan-tabel?tabel=school.teachers')),
      401
    )
    assert.equal(
      await statusOf(getJson(client, session, 'app', '/tampilan-tabel?tabel=Bukan%20Kunci')),
      422
    )
    assert.lengthOf(await allRows(), 20)
  })
})
