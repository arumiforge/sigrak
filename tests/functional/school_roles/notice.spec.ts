import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import limiter from '@adonisjs/limiter/services/main'
import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'
import type School from '#models/school'
import PasswordResetNoticeMail from '#mails/password_reset_notice_mail'
import { features } from '#configuration/features/service'
import { createSchool } from '#tests/helpers'
import { createMember } from '#tests/tenancy'
import { fakeMail, inertiaPage, postForm, signIn, type Session } from '#tests/accounts'
import { setFeatureTarget } from '#tests/settings'
import { postJsonXsrf } from '../palette/helpers.js'

/**
 * The principal's notice of role changes (RS-92 part b1; D-691): a
 * "Perubahan peran" list on Persetujuan, counted in the header badge
 * until "Tandai sudah dibaca" marks the rows shown, no email; an
 * operator's password reset of an account that holds or once held Guru
 * BK is listed too, and the confirmed email gets the usual reset notice
 * (D-688). Log pengaturan lists the changes for operator and principal.
 */

type Client = Parameters<typeof signIn>[0]

type RoleChange = {
  publicId: string
  role: string
  action: string
  memberName: string | null
  actor: { kind: string; name?: string | null }
  createdAt: string
  seen: boolean
}

type ApprovalsProps = {
  roleChanges: RoleChange[]
  roleChangesUnread: number
  schoolApprovalCount: number
}

async function schoolWithStaff(client: Client) {
  const school = await createSchool('SD Kabar Peran')
  const { user: operator } = await createMember(school, 'operator')
  const { user: principal } = await createMember(school, 'principal')
  const operatorSession = await signIn(client, 'app', operator.email)
  const principalSession = await signIn(client, 'app', principal.email)
  return { school, operator, operatorSession, principalSession }
}

function guru(client: Client, session: Session, path: string, data: Record<string, string> = {}) {
  return postForm(client, session, path, data, '/guru')
}

async function approvals(client: Client, session: Session) {
  const page = await inertiaPage(client, session, '/persetujuan')
  return page.inertiaProps as ApprovalsProps
}

const MARK_PATH = '/persetujuan/perubahan-peran/tandai-dibaca'
const UNKNOWN_ID = '00000000-0000-4000-8000-000000000000'

function unreadIds(props: ApprovalsProps) {
  return props.roleChanges.filter((change) => !change.seen).map((change) => change.publicId)
}

/** "Tandai sudah dibaca" with the ids the page showed (JSON, as the page sends it). */
async function mark(client: Client, session: Session, ids: string[]) {
  return postJsonXsrf(client, session, MARK_PATH, { ids })
}

/** `count` unread events of the school, each a minute newer than the one before. */
async function insertEvents(school: School, userId: number, count: number) {
  const start = DateTime.fromISO('2026-12-01T07:00:00+07:00')
  const rows = await db
    .connection('owner')
    .table('school_role_events')
    .multiInsert(
      Array.from({ length: count }, (_, index) => ({
        school_id: school.id,
        user_id: userId,
        role: 'guru_piket',
        action: 'grant',
        created_at: start.plus({ minutes: index }).toISO(),
      }))
    )
    .returning('public_id')
  return rows.map((row: { public_id: string }) => row.public_id)
}

async function firstSeenAt(school: School) {
  const [first] = await eventsOf(school)
  return first.principal_seen_at
}

async function eventsOf(school: School) {
  return db
    .connection('owner')
    .from('school_role_events')
    .where('school_id', school.id)
    .orderBy('id')
    .select('role', 'action', 'principal_seen_at')
}

test.group('School roles | the principal’s Perubahan peran (D-691)', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))
  group.each.setup(() => features.clearCache())
  group.each.setup(() => fakeMail().restore)

  test('a role change is listed unread and counted in the badge until marked read', async ({
    client,
    assert,
  }) => {
    const { school, operator, operatorSession, principalSession } = await schoolWithStaff(client)
    const { user: teacher, membership } = await createMember(school, 'teacher')
    await guru(client, operatorSession, `/guru/${membership.publicId}/peran`, {
      role: 'guru_piket',
    })

    const before = await approvals(client, principalSession)
    assert.equal(before.schoolApprovalCount, 1)
    assert.lengthOf(before.roleChanges, 1)
    const [change] = before.roleChanges
    assert.include(change, {
      role: 'guru_piket',
      action: 'grant',
      memberName: teacher.name,
      seen: false,
    })
    assert.deepEqual(change.actor, { kind: 'user', name: operator.name })
    assert.equal(before.roleChangesUnread, 1)

    // A change after the page loaded stays unread when the page marks what it showed.
    await guru(client, operatorSession, `/guru/${membership.publicId}/peran/guru-piket/cabut`)
    const response = await mark(client, principalSession, [change.publicId])
    assert.equal(response.header('location'), '/persetujuan')
    const after = await approvals(client, principalSession)
    assert.equal(after.schoolApprovalCount, 1)
    assert.deepEqual(
      after.roleChanges.map((row) => [row.action, row.seen]),
      [
        ['remove', false],
        ['grant', true],
      ]
    )

    await mark(client, principalSession, unreadIds(after))
    const done = await approvals(client, principalSession)
    assert.equal(done.schoolApprovalCount, 0)
    assert.equal(done.roleChangesUnread, 0)
    assert.isTrue(done.roleChanges.every((row) => row.seen))
  })

  test('marking touches only the ids sent; more than 100 unread stay for later', async ({
    client,
    assert,
  }) => {
    const { school, principalSession } = await schoolWithStaff(client)
    const { user: teacher } = await createMember(school, 'teacher')
    await insertEvents(school, teacher.id, 103)

    const before = await approvals(client, principalSession)
    assert.lengthOf(before.roleChanges, 100)
    assert.equal(before.roleChangesUnread, 103)
    assert.equal(before.schoolApprovalCount, 103)

    // One row in the middle: neither the newer nor the older ones follow.
    const middle = before.roleChanges[50].publicId
    await mark(client, principalSession, [middle, UNKNOWN_ID])
    const one = await approvals(client, principalSession)
    assert.equal(one.roleChangesUnread, 102)
    assert.notInclude(unreadIds(one), middle)

    // The 100 rows shown; the two the page never showed stay unread and come up next.
    const shown = one.roleChanges.map((change) => change.publicId)
    assert.lengthOf(unreadIds(one), 100)
    await mark(client, principalSession, shown)
    const after = await approvals(client, principalSession)
    assert.equal(after.roleChangesUnread, 2)
    assert.equal(after.schoolApprovalCount, 2)
    const left = unreadIds(after)
    assert.lengthOf(left, 2)
    assert.isTrue(left.every((id) => !shown.includes(id)))
    assert.deepEqual(
      after.roleChanges.slice(0, 2).map((change) => change.publicId),
      left
    )
  })

  test('marking needs 1 to 100 ids in uuid form', async ({ client, assert }) => {
    const { school, principalSession } = await schoolWithStaff(client)
    const { user: teacher } = await createMember(school, 'teacher')
    await insertEvents(school, teacher.id, 1)
    const refused = [
      {},
      { ids: [] },
      { ids: ['1'] },
      { ids: UNKNOWN_ID },
      { ids: Array.from({ length: 101 }, () => UNKNOWN_ID) },
      // The former range body marks nothing.
      { through: UNKNOWN_ID },
    ]
    for (const body of refused) {
      const response = await postJsonXsrf(client, principalSession, MARK_PATH, body)
      assert.equal(response.status(), 422, JSON.stringify(body).slice(0, 60))
    }
    assert.isNull(await firstSeenAt(school))
  })

  test('only the principal reads and marks the list; other schools stay apart', async ({
    client,
    assert,
  }) => {
    const { school, operatorSession } = await schoolWithStaff(client)
    const { membership } = await createMember(school, 'teacher')
    await guru(client, operatorSession, `/guru/${membership.publicId}/peran`, {
      role: 'guru_piket',
    })

    const [event] = await db
      .connection('owner')
      .from('school_role_events')
      .where('school_id', school.id)
      .select('public_id')
    const refused = await mark(client, operatorSession, [event.public_id])
    assert.equal(refused.status(), 403)
    assert.isNull(await firstSeenAt(school))

    const other = await createSchool('SD Lain Kabar')
    const { user: otherPrincipal } = await createMember(other, 'principal')
    const otherSession = await signIn(client, 'app', otherPrincipal.email)
    const props = await approvals(client, otherSession)
    assert.lengthOf(props.roleChanges, 0)
    assert.equal(props.schoolApprovalCount, 0)
    assert.equal(props.roleChangesUnread, 0)
    // This school's row sent by the other school's principal marks nothing.
    const foreign = await mark(client, otherSession, [event.public_id])
    assert.equal(foreign.header('location'), '/persetujuan')
    assert.isNull(await firstSeenAt(school))
  })

  test('an operator reset of a Guru BK is listed and mailed to a confirmed email', async ({
    client,
    assert,
  }) => {
    const { fake } = fakeMail()
    const { school, operatorSession, principalSession } = await schoolWithStaff(client)
    await setFeatureTarget('features.role_guru_bk', 'school', true, { ref: school.id })
    const { user: counsellor, membership } = await createMember(school, 'teacher')
    counsellor.emailVerifiedAt = DateTime.now()
    await counsellor.save()
    await guru(client, operatorSession, `/guru/${membership.publicId}/peran`, { role: 'guru_bk' })

    const { response } = await guru(
      client,
      operatorSession,
      `/guru/${membership.publicId}/atur-ulang-kata-sandi`,
      { method: 'initial_password' }
    )
    assert.equal(response.header('location'), '/guru')
    const events = await eventsOf(school)
    assert.deepEqual(
      events.map((event) => [event.role, event.action]),
      [
        ['guru_bk', 'grant'],
        ['guru_bk', 'bk_password_reset'],
      ]
    )
    const notices = fake.mails
      .queued()
      .filter((queued) => queued instanceof PasswordResetNoticeMail)
    assert.lengthOf(notices, 1)

    const props = await approvals(client, principalSession)
    assert.equal(props.roleChanges[0].action, 'bk_password_reset')
    assert.equal(props.schoolApprovalCount, 2)

    // A teacher without Guru BK: no event.
    const { membership: plain } = await createMember(school, 'teacher')
    await guru(client, operatorSession, `/guru/${plain.publicId}/atur-ulang-kata-sandi`, {
      method: 'initial_password',
    })
    assert.lengthOf(await eventsOf(school), 2)
  })

  test('removing Guru BK, resetting and giving it back does not hide the reset', async ({
    client,
    assert,
  }) => {
    const { school, operatorSession, principalSession } = await schoolWithStaff(client)
    await setFeatureTarget('features.role_guru_bk', 'school', true, { ref: school.id })
    const { membership } = await createMember(school, 'teacher')
    const path = `/guru/${membership.publicId}`
    await guru(client, operatorSession, `${path}/peran`, { role: 'guru_bk' })
    await guru(client, operatorSession, `${path}/peran/guru-bk/cabut`)
    await guru(client, operatorSession, `${path}/atur-ulang-kata-sandi`, {
      method: 'initial_password',
    })
    await guru(client, operatorSession, `${path}/peran`, { role: 'guru_bk' })

    const { roleChanges } = await approvals(client, principalSession)
    assert.deepEqual(
      roleChanges.map((change) => [change.role, change.action, change.seen]),
      [
        ['guru_bk', 'grant', false],
        ['guru_bk', 'bk_password_reset', false],
        ['guru_bk', 'remove', false],
        ['guru_bk', 'grant', false],
      ]
    )
  })

  test('Log pengaturan lists the changes for operator and principal, newest first', async ({
    client,
    assert,
  }) => {
    const { school, operator, operatorSession, principalSession } = await schoolWithStaff(client)
    const { user: teacher, membership } = await createMember(school, 'teacher')
    await guru(client, operatorSession, `/guru/${membership.publicId}/peran`, {
      role: 'guru_piket',
    })
    await guru(client, operatorSession, `/guru/${membership.publicId}/peran/guru-piket/cabut`)
    // The newer change read, the older one not: the log keeps the order of time.
    const { roleChanges } = await approvals(client, principalSession)
    await mark(client, principalSession, [roleChanges[0].publicId])

    const other = await createSchool('SD Lain Log')
    const { user: otherTeacher } = await createMember(other, 'teacher')
    const [foreignId] = await insertEvents(other, otherTeacher.id, 1)

    for (const session of [operatorSession, principalSession]) {
      const page = await inertiaPage(client, session, '/log-pengaturan')
      assert.equal(page.status(), 200)
      const props = page.inertiaProps as {
        roleChanges: Omit<RoleChange, 'seen'>[]
        messages: Record<string, string>
      }
      assert.deepEqual(
        props.roleChanges.map((change) => [change.action, change.memberName]),
        [
          ['remove', teacher.name],
          ['grant', teacher.name],
        ]
      )
      // The operator never learns what the principal has read; Persetujuan alone shows it.
      for (const change of props.roleChanges) assert.notProperty(change, 'seen')
      assert.deepEqual(props.roleChanges[0].actor, { kind: 'user', name: operator.name })
      assert.notInclude(JSON.stringify(page.body()), foreignId)
      assert.isTrue(Object.keys(props.messages).some((key) => key.startsWith('school_roles.')))
    }

    const { user: plain } = await createMember(school, 'teacher')
    const plainSession = await signIn(client, 'app', plain.email)
    const refused = await inertiaPage(client, plainSession, '/log-pengaturan')
    assert.equal(refused.status(), 403)
    assert.notInclude(JSON.stringify(refused.body()), roleChanges[0].publicId)
  })

  test('Log pengaturan shows at most the 100 newest changes', async ({ client, assert }) => {
    const { school, operatorSession } = await schoolWithStaff(client)
    const { user: teacher } = await createMember(school, 'teacher')
    const ids = await insertEvents(school, teacher.id, 102)
    const page = await inertiaPage(client, operatorSession, '/log-pengaturan')
    const { roleChanges } = page.inertiaProps as { roleChanges: Omit<RoleChange, 'seen'>[] }
    assert.deepEqual(
      roleChanges.map((change) => change.publicId),
      ids.toReversed().slice(0, 100)
    )
  })
})
