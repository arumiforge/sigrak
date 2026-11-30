import { randomUUID } from 'node:crypto'
import { test } from '@japa/runner'
import type { ApiClient } from '@japa/api-client'
import testUtils from '@adonisjs/core/services/test_utils'
import limiter from '@adonisjs/limiter/services/main'
import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'
import type School from '#models/school'
import User from '#models/user'
import { markRead } from '#publishing/announcement_feed'
import { PASSWORD, visit } from '#tests/helpers'
import { cookieOf, inertiaPage, memberUser, signIn, type Session } from '#tests/accounts'
import { createAnnouncement, schoolIn, twoRegencies } from '#tests/publishing'

/**
 * The notification bell's summary on app. (UX-03, D-505): unread Kabar
 * and help requests with unread replies, at most five each, newest
 * first, counts equal to the shared props, and only the user's own.
 */

type Summary = {
  kabar: { unread: number; items: { id: number; title: string; date: string; href: string }[] }
  help: { unread: number; items: { id: number; title: string; date: string; href: string }[] }
}

function summary(client: ApiClient, session: Session) {
  return visit(client, 'app', '/notifikasi/ringkasan', cookieOf(session)).header(
    'accept',
    'application/json'
  )
}

async function summaryBody(client: ApiClient, session: Session) {
  const response = await summary(client, session)
  return response.body() as Summary
}

/** A help request of `user` written straight to the table; `unreadMinutesAgo` sets unread news. */
async function helpRequest(
  user: User,
  school: School | null,
  message: string,
  unreadMinutesAgo: number | null
) {
  const now = DateTime.now()
  const [row] = await db
    .connection('owner')
    .table('help_requests')
    .insert({
      public_id: randomUUID(),
      school_id: school?.id ?? null,
      user_id: user.id,
      membership_role: school ? 'teacher' : null,
      category: 'other',
      message,
      page_url: null,
      status: 'in_progress',
      status_changed_at: now.toJSDate(),
      sender_unread_at:
        unreadMinutesAgo === null ? null : now.minus({ minutes: unreadMinutesAgo }).toJSDate(),
      created_at: now.minus({ days: 1 }).toJSDate(),
      updated_at: now.toJSDate(),
    })
    .returning(['id', 'public_id'])
  return { id: Number(row.id), publicId: row.public_id as string }
}

async function world() {
  const places = await twoRegencies()
  const sdA = await schoolIn('SD Bel A', places.regency, places.district, 'sd')
  const sdB = await schoolIn('SD Bel B', places.otherRegency, places.otherDistrict, 'sd')
  const teacherA = await memberUser(sdA, 'teacher')
  const teacherB = await memberUser(sdB, 'teacher')
  return { sdA, sdB, teacherA, teacherB }
}

test.group('Notifications | summary for the bell', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))

  test('empty when nothing is unread; never cached', async ({ client, assert }) => {
    const w = await world()
    const session = await signIn(client, 'app', w.teacherA.email)

    const response = await summary(client, session)
    response.assertStatus(200)
    assert.include(String(response.header('content-type')), 'application/json')
    assert.equal(response.header('cache-control'), 'no-store')
    assert.deepEqual(response.body(), {
      kabar: { unread: 0, items: [] },
      help: { unread: 0, items: [] },
    })
  })

  test('unread Kabar and help replies, at most five each, newest first, counts as the props', async ({
    client,
    assert,
  }) => {
    const w = await world()
    // Seven Kabar for everyone, one hour apart; the newest is read.
    const kabar = []
    for (let i = 0; i < 7; i++) {
      const item = await createAnnouncement(`Kabar ${i}`)
      // Created oldest last, so the order comes from the date, not the id.
      await db
        .connection('owner')
        .from('announcements')
        .where('id', item.id)
        .update({
          published_at: DateTime.now()
            .minus({ hours: i + 1 })
            .toJSDate(),
        })
      kabar.push(await item.refresh())
    }
    await markRead(w.teacherA.id, [kabar[0].id])
    // Kabar for school B only, and a draft: never in A's list.
    await createAnnouncement('Untuk B', { targetSchoolIds: [w.sdB.id] })
    await createAnnouncement('Konsep', { status: 'draft' })

    // Help: six with unread news, one read; another user's never shows.
    const mine = []
    for (let i = 0; i < 6; i++) {
      mine.push(await helpRequest(w.teacherA, w.sdA, `Permintaan ${i}`, i + 1))
    }
    await helpRequest(w.teacherA, w.sdA, 'Sudah dibaca', null)
    await helpRequest(w.teacherB, w.sdB, 'Punya sekolah lain', 0)

    const session = await signIn(client, 'app', w.teacherA.email)
    const response = await summary(client, session)
    response.assertStatus(200)
    const body = response.body() as Summary

    assert.equal(body.kabar.unread, 6)
    assert.deepEqual(
      body.kabar.items.map((item) => item.title),
      ['Kabar 1', 'Kabar 2', 'Kabar 3', 'Kabar 4', 'Kabar 5']
    )
    assert.deepEqual(body.kabar.items[0], {
      id: kabar[1].id,
      title: 'Kabar 1',
      date: kabar[1].publishedAt!.toJSDate().toISOString(),
      href: `/kabar/${kabar[1].slug}`,
    })

    assert.equal(body.help.unread, 6)
    assert.deepEqual(
      body.help.items.map((item) => item.title),
      ['Permintaan 0', 'Permintaan 1', 'Permintaan 2', 'Permintaan 3', 'Permintaan 4']
    )
    assert.equal(body.help.items[0].id, mine[0].id)
    assert.equal(body.help.items[0].href, `/bantuan-saya/${mine[0].publicId}`)
    assert.isTrue(DateTime.fromISO(body.help.items[0].date).isValid)

    const text = JSON.stringify(body)
    assert.notInclude(text, 'Untuk B')
    assert.notInclude(text, 'Konsep')
    assert.notInclude(text, 'Sudah dibaca')
    assert.notInclude(text, 'Punya sekolah lain')

    // The same numbers as the badges in the shared props.
    const page = await inertiaPage(client, session, '/kabar')
    assert.equal(page.inertiaProps.kabarUnread, body.kabar.unread)
    const help = await inertiaPage(client, session, '/bantuan-saya')
    assert.equal(help.inertiaProps.helpUnread, body.help.unread)

    // Opening a Kabar and a request takes them off the list.
    await visit(client, 'app', body.kabar.items[0].href, cookieOf(session))
    await visit(client, 'app', body.help.items[0].href, cookieOf(session))
    const after = await summaryBody(client, session)
    assert.equal(after.kabar.unread, 5)
    assert.equal(after.help.unread, 5)
    assert.notInclude(
      after.help.items.map((item) => item.id),
      mine[0].id
    )
  })

  test('the other school sees only its own', async ({ client, assert }) => {
    const w = await world()
    await createAnnouncement('Untuk B', { targetSchoolIds: [w.sdB.id] })
    await helpRequest(w.teacherA, w.sdA, 'Permintaan sekolah A', 1)
    await helpRequest(w.teacherB, w.sdB, 'Permintaan sekolah B', 1)

    const session = await signIn(client, 'app', w.teacherB.email)
    const body = await summaryBody(client, session)
    assert.deepEqual(
      body.kabar.items.map((item) => item.title),
      ['Untuk B']
    )
    assert.deepEqual(
      body.help.items.map((item) => item.title),
      ['Permintaan sekolah B']
    )
    assert.equal(body.help.unread, 1)
  })

  test('a teacher without a school gets their own too', async ({ client, assert }) => {
    await world()
    const lone = await User.create({
      name: 'Guru Mandiri',
      email: `mandiri-${Date.now().toString(36)}@uji.test`,
      password: PASSWORD,
      nip: null,
    })
    await createAnnouncement('Untuk semua')
    await helpRequest(lone, null, 'Tanpa sekolah', 1)

    const session = await signIn(client, 'app', lone.email)
    const response = await summary(client, session)
    response.assertStatus(200)
    const body = response.body() as Summary
    assert.equal(body.kabar.unread, 1)
    assert.equal(body.help.unread, 1)
    assert.equal(body.help.items[0].title, 'Tanpa sekolah')
    const page = await inertiaPage(client, session, '/bantuan-saya')
    assert.equal(page.inertiaProps.helpUnread, 1)
  })

  test('guests are refused', async ({ client, assert }) => {
    const json = await visit(client, 'app', '/notifikasi/ringkasan').header(
      'accept',
      'application/json'
    )
    assert.equal(json.status(), 401)
    assert.notProperty(json.body(), 'kabar')

    const html = await visit(client, 'app', '/notifikasi/ringkasan')
    assert.equal(html.status(), 302)
    assert.equal(html.header('location'), '/masuk')
  })
})
