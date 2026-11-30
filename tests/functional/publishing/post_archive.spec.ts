import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import limiter from '@adonisjs/limiter/services/main'
import { DateTime } from 'luxon'
import { hosts } from '#config/hosts'
import { sessionCookieNames } from '#config/session'
import Event from '#models/event'
import StaffActivityLog from '#models/staff_activity_log'
import Story from '#models/story'
import { cookieOf, inertiaPage, signIn, type Session } from '#tests/accounts'
import { createStaff, visit } from '#tests/helpers'
import { postJson, publicStatus, visitPublic } from '#tests/publishing'

/**
 * "Arsipkan" and "Pulihkan" on the console lists of Acara and Cerita
 * Sekolah (UX-05, D-510): all or nothing, only with the ability, logged
 * per post, and an archived post is gone from the list and sigrak.com
 * until it is restored.
 */

let counter = 0

async function createEvent(title: string, published = true) {
  return Event.create({
    slug: `acara-uji-${counter++}`,
    title,
    body: 'Isi acara.',
    startsAt: DateTime.fromISO('2099-01-10T08:00', { zone: 'Asia/Jakarta' }),
    place: 'Aula Uji',
    status: published ? 'published' : 'draft',
    publishedAt: published ? DateTime.now() : null,
  })
}

async function createStory(title: string) {
  return Story.create({
    slug: `cerita-uji-${counter++}`,
    title,
    body: 'Cerita.',
    schoolName: 'SD Negeri Uji',
    consentNote: 'Kepala sekolah setuju lewat surat.',
    consentOn: DateTime.fromISO('2026-11-01'),
    status: 'published',
    publishedAt: DateTime.now(),
  })
}

type ListProps = {
  archive: boolean
  archivedCount: number
  events?: { id: number; archivedAt: string | null; archivedBy: string | null }[]
  stories?: { id: number; archivedAt: string | null; archivedBy: string | null }[]
  errors?: Record<string, string | string[]>
}

async function listProps(
  client: Parameters<typeof inertiaPage>[0],
  session: Session,
  path: string
) {
  const page = await inertiaPage(client, session, path)
  page.assertStatus(200)
  return page.inertiaProps as ListProps
}

function firstError(props: ListProps) {
  const value = props.errors?.ids
  return Array.isArray(value) ? value[0] : value
}

test.group('Acara and Cerita Sekolah | arsipkan dan pulihkan', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))
  group.each.timeout(60_000)

  test('Pemasaran archives Acara: gone from the list and sigrak.com, logged, back on restore', async ({
    client,
    assert,
  }) => {
    const marketing = await createStaff(['marketing'])
    const first = await createEvent('Webinar RPM')
    const second = await createEvent('Pelatihan LKPD')
    const kept = await createEvent('Kunjungan sekolah')
    const session = await signIn(client, 'admin', marketing.email)
    assert.equal(await publicStatus(client, `/acara/${first.slug}`), 200)

    const response = await postJson(client, session, '/acara/arsipkan', {
      ids: [first.id, second.id, second.id],
    })
    response.assertStatus(302)
    assert.equal(response.header('location'), '/acara')
    await first.refresh()
    assert.isNotNull(first.archivedAt)
    assert.equal(first.archivedByStaffId, marketing.id)
    assert.equal(first.status, 'published', 'the status is kept')

    const list = await listProps(client, session, '/acara')
    assert.isFalse(list.archive)
    assert.equal(list.archivedCount, 2)
    assert.deepEqual(
      list.events!.map((row) => row.id),
      [kept.id]
    )
    const archive = await listProps(client, session, '/acara/arsip')
    assert.isTrue(archive.archive)
    assert.sameMembers(
      archive.events!.map((row) => row.id),
      [first.id, second.id]
    )
    assert.equal(archive.events![0].archivedBy, marketing.name)

    assert.equal(await publicStatus(client, `/acara/${first.slug}`), 404)
    const publicPage = await visitPublic(client, '/acara')
    const publicList = publicPage.text()
    assert.notInclude(publicList, 'Webinar RPM')
    assert.include(publicList, 'Kunjungan sekolah')

    const editor = await inertiaPage(client, session, `/acara/${first.id}`)
    const event = (editor.inertiaProps as { event: { archivedAt: string; publicUrl: null } }).event
    assert.isNotNull(event.archivedAt)
    assert.isNull(event.publicUrl)

    const logs = await StaffActivityLog.query().where('action', 'event.archived')
    assert.sameMembers(
      logs.map((log) => Number(log.subjectId)),
      [first.id, second.id]
    )

    // Urungkan from the list (or Pulihkan in the Arsip) brings both back.
    const restore = await postJson(client, session, '/acara/pulihkan', {
      ids: [first.id, second.id],
    })
    assert.equal(restore.header('location'), '/acara')
    await first.refresh()
    assert.isNull(first.archivedAt)
    assert.isNull(first.archivedByStaffId)
    assert.equal(await publicStatus(client, `/acara/${first.slug}`), 200)
    assert.lengthOf(await StaffActivityLog.query().where('action', 'event.restored'), 2)
    const after = await listProps(client, session, '/acara')
    assert.equal(after.archivedCount, 0)
  })

  test('Cerita Sekolah archive the same way', async ({ client, assert }) => {
    const admin = await createStaff(['admin'])
    const story = await createStory('Guru SD Uji menyusun RPM')
    const session = await signIn(client, 'admin', admin.email)

    await postJson(client, session, '/cerita-sekolah/arsipkan', { ids: [story.id] })
    await story.refresh()
    assert.isNotNull(story.archivedAt)
    assert.equal(await publicStatus(client, `/cerita-sekolah/${story.slug}`), 404)
    const publicPage = await visitPublic(client, '/cerita-sekolah')
    assert.notInclude(publicPage.text(), 'SD Negeri Uji')
    const list = await listProps(client, session, '/cerita-sekolah')
    assert.lengthOf(list.stories!, 0)
    const archive = await listProps(client, session, '/cerita-sekolah/arsip')
    assert.lengthOf(archive.stories!, 1)
    assert.lengthOf(await StaffActivityLog.query().where('action', 'story.archived'), 1)

    await postJson(client, session, '/cerita-sekolah/pulihkan', { ids: [story.id] })
    await story.refresh()
    assert.isNull(story.archivedAt)
    assert.equal(await publicStatus(client, `/cerita-sekolah/${story.slug}`), 200)
    assert.lengthOf(await StaffActivityLog.query().where('action', 'story.restored'), 1)
  })

  test('an archived, restored or unknown row refuses the whole batch with the reason', async ({
    client,
    assert,
  }) => {
    const marketing = await createStaff(['marketing'])
    const open = await createEvent('Webinar terbuka')
    const archived = await createEvent('Webinar lama')
    archived.merge({ archivedAt: DateTime.now(), archivedByStaffId: marketing.id })
    await archived.save()
    const session = await signIn(client, 'admin', marketing.email)

    for (const ids of [
      [open.id, archived.id],
      [open.id, 999_999],
    ]) {
      const response = await postJson(client, session, '/acara/arsipkan', { ids })
      assert.equal(response.header('location'), '/acara')
      await open.refresh()
      assert.isNull(open.archivedAt, `kept after ${ids.join(',')}`)
      const props = await listProps(client, session, '/acara')
      assert.include(firstError(props) ?? '', 'tidak ada yang diarsipkan')
    }

    const restore = await postJson(client, session, '/acara/pulihkan', {
      ids: [archived.id, open.id],
    })
    assert.equal(restore.header('location'), '/acara')
    await archived.refresh()
    assert.isNotNull(archived.archivedAt)
    const props = await listProps(client, session, '/acara/arsip')
    assert.include(firstError(props) ?? '', 'tidak ada yang dipulihkan')
    assert.lengthOf(
      await StaffActivityLog.query().whereIn('action', ['event.archived', 'event.restored']),
      0
    )

    // Bad input is refused before anything is looked up.
    for (const body of [{ ids: [] }, { ids: ['x'] }, {}]) {
      await postJson(client, session, '/acara/arsipkan', body)
      await open.refresh()
      assert.isNull(open.archivedAt)
    }
  })

  test('the list it came from is kept; other pages are not followed', async ({
    client,
    assert,
  }) => {
    const admin = await createStaff(['admin'])
    const archived = await createEvent('Webinar lama')
    const session = await signIn(client, 'admin', admin.email)
    await postJson(client, session, '/acara/arsipkan', { ids: [archived.id] })

    await postJson(client, session, '/acara/pulihkan', { ids: [archived.id] })

    const back = async (referer: string) => {
      const response = await postJsonWithReferer(
        client,
        session,
        '/acara/arsipkan',
        [archived.id],
        referer
      )
      return response.header('location')
    }
    assert.equal(
      await back(`http://${hosts.admin}/acara/arsip?cari=webinar`),
      '/acara/arsip?cari=webinar'
    )
    await postJson(client, session, '/acara/pulihkan', { ids: [archived.id] })
    assert.equal(await back(`http://${hosts.admin}/acara/${archived.id}`), `/acara/${archived.id}`)
    await postJson(client, session, '/acara/pulihkan', { ids: [archived.id] })
    assert.equal(await back(`http://${hosts.admin}/staf?x=1`), '/acara')
    await postJson(client, session, '/acara/pulihkan', { ids: [archived.id] })
    assert.equal(await back('https://elsewhere.example/acara/../staf'), '/acara')
  })

  test('staff without the ability, guests and requests without CSRF change nothing', async ({
    client,
    assert,
  }) => {
    const event = await createEvent('Webinar RPM')
    const story = await createStory('Cerita uji')

    // Penjualan and Dukungan have no events.manage or stories.manage.
    for (const role of ['sales', 'support'] as const) {
      const staff = await createStaff([role])
      const session = await signIn(client, 'admin', staff.email)
      const events = await postJson(client, session, '/acara/arsipkan', { ids: [event.id] })
      events.assertStatus(403)
      const stories = await postJson(client, session, '/cerita-sekolah/arsipkan', {
        ids: [story.id],
      })
      stories.assertStatus(403)
      const page = await inertiaPage(client, session, '/acara/arsip')
      page.assertStatus(403)
    }

    const guest = await client
      .post('/acara/arsipkan')
      .header('host', hosts.admin)
      .json({ ids: [event.id] })
      .redirects(0)
    assert.notEqual(guest.status(), 200)

    const marketing = await createStaff(['marketing'])
    const session = await signIn(client, 'admin', marketing.email)
    const noToken = await client
      .post('/acara/arsipkan')
      .header('host', hosts.admin)
      .withCookie(sessionCookieNames.admin, session.sessionId)
      .json({ ids: [event.id] })
      .redirects(0)
    assert.notEqual(noToken.status(), 200)

    await event.refresh()
    await story.refresh()
    assert.isNull(event.archivedAt)
    assert.isNull(story.archivedAt)
    assert.lengthOf(await StaffActivityLog.query().where('action', 'like', '%.archived'), 0)
  })

  test('bulk actions have a per-account limit', async ({ client, assert }) => {
    const marketing = await createStaff(['marketing'])
    const other = await createStaff(['marketing'])
    const event = await createEvent('Webinar RPM')
    const session = await signIn(client, 'admin', marketing.email)

    for (let round = 0; round < 15; round++) {
      await postJson(client, session, '/acara/arsipkan', { ids: [event.id] })
      await postJson(client, session, '/acara/pulihkan', { ids: [event.id] })
    }
    await postJson(client, session, '/acara/arsipkan', { ids: [event.id] })
    await event.refresh()
    assert.isNull(event.archivedAt, 'the 31st request in a minute is refused')
    assert.include(firstError(await listProps(client, session, '/acara')) ?? '', 'Terlalu banyak')

    // Another staff member has their own budget.
    const otherSession = await signIn(client, 'admin', other.email)
    await postJson(client, otherSession, '/acara/arsipkan', { ids: [event.id] })
    await event.refresh()
    assert.isNotNull(event.archivedAt)
  })
})

/** postJson with a chosen Referer (Inertia's visits send the page's URL). */
async function postJsonWithReferer(
  client: Parameters<typeof postJson>[0],
  session: Session,
  path: string,
  ids: number[],
  referer: string
) {
  const page = await visit(client, session.area, '/', cookieOf(session))
  const csrfToken = page.cookie('XSRF-TOKEN')?.value as string
  const sessionId =
    (page.cookie(sessionCookieNames[session.area])?.value as string) ?? session.sessionId
  return client
    .post(path)
    .header('host', hosts[session.area])
    .header('x-csrf-token', csrfToken)
    .header('referer', referer)
    .withCookie(sessionCookieNames[session.area], sessionId)
    .json({ ids })
    .redirects(0)
}
