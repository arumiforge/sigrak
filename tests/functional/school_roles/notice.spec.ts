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

/**
 * The principal's notice of role changes (RS-92 part b1; D-691): a
 * "Perubahan peran" list on Persetujuan, counted in the header badge
 * until "Tandai sudah dibaca", no email; an operator's password reset of
 * a Guru BK is listed too, and the Guru BK's confirmed email gets the
 * usual reset notice (D-688).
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
  roleChangesThrough: string | null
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
    assert.equal(before.roleChangesThrough, change.publicId)

    // A change after the page loaded stays unread when the page marks what it showed.
    await guru(client, operatorSession, `/guru/${membership.publicId}/peran/guru-piket/cabut`)
    const { response } = await postForm(
      client,
      principalSession,
      '/persetujuan/perubahan-peran/tandai-dibaca',
      { through: change.publicId },
      '/persetujuan'
    )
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

    await postForm(
      client,
      principalSession,
      '/persetujuan/perubahan-peran/tandai-dibaca',
      {},
      '/persetujuan'
    )
    const done = await approvals(client, principalSession)
    assert.equal(done.schoolApprovalCount, 0)
    assert.isNull(done.roleChangesThrough)
    assert.isTrue(done.roleChanges.every((row) => row.seen))
  })

  test('marking follows the list’s order, not the row ids', async ({ client, assert }) => {
    const { school, principalSession } = await schoolWithStaff(client)
    const { user: teacher } = await createMember(school, 'teacher')
    // Written in this order, so the ids run against the times; `first`, `second`
    // and `third` share one millisecond, `first` and `tie` the whole timestamp.
    const times = {
      newest: '2026-12-01 08:00:00.000900+07',
      third: '2026-12-01 07:00:00.000300+07',
      second: '2026-12-01 07:00:00.000200+07',
      first: '2026-12-01 07:00:00.000100+07',
      tie: '2026-12-01 07:00:00.000100+07',
    }
    const ids = {} as Record<keyof typeof times, string>
    for (const [name, createdAt] of Object.entries(times)) {
      const [row] = await db
        .connection('owner')
        .table('school_role_events')
        .insert({
          school_id: school.id,
          user_id: teacher.id,
          role: 'guru_piket',
          action: 'grant',
          created_at: createdAt,
        })
        .returning('public_id')
      ids[name as keyof typeof times] = row.public_id
    }
    const markThrough = (through: string) =>
      postForm(
        client,
        principalSession,
        '/persetujuan/perubahan-peran/tandai-dibaca',
        { through },
        '/persetujuan'
      )
    const unread = async () => {
      const { roleChanges } = await approvals(client, principalSession)
      return roleChanges.filter((change) => !change.seen).map((change) => change.publicId)
    }

    assert.deepEqual(await unread(), [ids.newest, ids.third, ids.second, ids.tie, ids.first])
    // The same time: the id decides, as in the list.
    await markThrough(ids.first)
    assert.deepEqual(await unread(), [ids.newest, ids.third, ids.second, ids.tie])
    // The same millisecond, a later microsecond: still unread.
    await markThrough(ids.second)
    assert.deepEqual(await unread(), [ids.newest, ids.third])
    // An unknown row marks nothing.
    await markThrough('00000000-0000-4000-8000-000000000000')
    assert.deepEqual(await unread(), [ids.newest, ids.third])
    // The newest row has the lowest id; marking through it marks all.
    await markThrough(ids.newest)
    assert.deepEqual(await unread(), [])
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

    const refused = await postForm(
      client,
      operatorSession,
      '/persetujuan/perubahan-peran/tandai-dibaca',
      {},
      '/guru'
    )
    assert.equal(refused.response.status(), 403)
    assert.isNull(await firstSeenAt(school))

    const other = await createSchool('SD Lain Kabar')
    const { user: otherPrincipal } = await createMember(other, 'principal')
    const otherSession = await signIn(client, 'app', otherPrincipal.email)
    const props = await approvals(client, otherSession)
    assert.lengthOf(props.roleChanges, 0)
    assert.equal(props.schoolApprovalCount, 0)
    await postForm(
      client,
      otherSession,
      '/persetujuan/perubahan-peran/tandai-dibaca',
      {},
      '/persetujuan'
    )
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
})
