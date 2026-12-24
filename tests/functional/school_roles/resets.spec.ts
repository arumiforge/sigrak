import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import limiter from '@adonisjs/limiter/services/main'
import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'
import type School from '#models/school'
import SchoolMembership from '#models/school_membership'
import type StaffUser from '#models/staff_user'
import { features } from '#configuration/features/service'
import { scheduledTasks } from '#jobs/schedule'
import { defaultJobFor } from '#jobs/default_registry'
import { createSchool } from '#tests/helpers'
import { createMember } from '#tests/tenancy'
import {
  createStaffWithRole,
  fakeMail,
  inertiaPage,
  postForm,
  signIn,
  type Session,
} from '#tests/accounts'
import { setFeatureTarget } from '#tests/settings'
import { postJsonXsrf } from '../palette/helpers.js'

/**
 * Password resets in the principal's list, and its retention (RS-92
 * part b2; D-693): every reset the operator does, for any account and
 * either method; Tim SIGRAK's console reset in each school where the
 * account holds or once held Guru BK, never by name (D-568); nothing
 * secret in a row or on a page; rows go after 30 days.
 */

type Client = Parameters<typeof signIn>[0]
type Method = { method: 'initial_password' } | { method: 'whatsapp_link'; whatsapp: string }

type ChangeRow = {
  publicId: string
  role: string | null
  action: string
  memberName: string | null
  actor: { kind: string; name?: string | null }
  seen?: boolean
}

/** Not the example number of the UI texts, which the pages carry. */
const WHATSAPP = '0813-9988-7766'
const INITIAL: Method = { method: 'initial_password' }
const LINK: Method = { method: 'whatsapp_link', whatsapp: WHATSAPP }

async function schoolWithStaff(client: Client, name = 'SD Kabar Sandi') {
  const school = await createSchool(name)
  const { user: operator } = await createMember(school, 'operator')
  const { user: principal } = await createMember(school, 'principal')
  return {
    school,
    operator,
    operatorSession: await signIn(client, 'app', operator.email),
    principalSession: await signIn(client, 'app', principal.email),
  }
}

/** The operator's reset; returns what Guru then shows once: the password, or the link and message. */
async function operatorReset(client: Client, session: Session, membership: string, body: Method) {
  const path = `/guru/${membership}/atur-ulang-kata-sandi`
  const { response } = await postForm(client, session, path, body, '/guru')
  const page = await inertiaPage(client, session, '/guru')
  return { response, props: page.inertiaProps }
}

async function consoleReset(client: Client, staff: StaffUser, userId: number, body: Method) {
  const session = await signIn(client, 'admin', staff.email)
  const path = `/pengguna/${userId}/atur-ulang-kata-sandi`
  const { response } = await postForm(client, session, path, body, '/pengguna')
  const page = await inertiaPage(client, session, '/pengguna')
  return { response, props: page.inertiaProps }
}

async function approvals(client: Client, session: Session) {
  const page = await inertiaPage(client, session, '/persetujuan')
  return {
    body: JSON.stringify(page.body()),
    ...(page.inertiaProps as {
      roleChanges: ChangeRow[]
      roleChangesUnread: number
      schoolApprovalCount: number
    }),
  }
}

async function settingLog(client: Client, session: Session) {
  const page = await inertiaPage(client, session, '/log-pengaturan')
  return {
    body: JSON.stringify(page.body()),
    ...(page.inertiaProps as { roleChanges: ChangeRow[] }),
  }
}

/** Every column of the school's events, as the owner sees them. */
async function eventsOf(school: School) {
  return db
    .connection('owner')
    .from('school_role_events')
    .where('school_id', school.id)
    .orderBy('id')
    .select('*')
}

/** An active or ended added-role row, as the owner writes it. */
async function guruBkRow(school: School, userId: number, status: 'active' | 'ended') {
  await SchoolMembership.create(
    {
      schoolId: school.id,
      userId,
      role: 'guru_bk',
      status,
      startedOn: DateTime.fromISO('2026-07-01'),
      endedOn: status === 'ended' ? DateTime.fromISO('2026-10-01') : null,
    },
    { connection: 'owner' }
  )
}

test.group('School roles | the operator’s password resets (D-693)', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))
  group.each.setup(() => features.clearCache())
  group.each.setup(() => fakeMail().restore)

  test('the reset of a plain teacher is listed, counted, marked read and logged', async ({
    client,
    assert,
  }) => {
    const { school, operator, operatorSession, principalSession } = await schoolWithStaff(client)
    const { user: teacher, membership } = await createMember(school, 'teacher')
    const { response } = await operatorReset(client, operatorSession, membership.publicId, INITIAL)
    assert.equal(response.header('location'), '/guru')

    const before = await approvals(client, principalSession)
    assert.equal(before.schoolApprovalCount, 1)
    assert.equal(before.roleChangesUnread, 1)
    assert.lengthOf(before.roleChanges, 1)
    const [reset] = before.roleChanges
    assert.include(reset, {
      role: null,
      action: 'password_reset',
      memberName: teacher.name,
      seen: false,
    })
    assert.deepEqual(reset.actor, { kind: 'user', name: operator.name })

    // The operator resets the same account again after the page loaded: that one stays unread.
    await operatorReset(client, operatorSession, membership.publicId, INITIAL)
    const marked = await postJsonXsrf(
      client,
      principalSession,
      '/persetujuan/perubahan-peran/tandai-dibaca',
      { ids: [reset.publicId] }
    )
    assert.equal(marked.header('location'), '/persetujuan')
    const after = await approvals(client, principalSession)
    assert.equal(after.schoolApprovalCount, 1)
    assert.deepEqual(
      after.roleChanges.map((change) => [change.publicId === reset.publicId, change.seen]),
      [
        [false, false],
        [true, true],
      ]
    )

    for (const session of [operatorSession, principalSession]) {
      const log = await settingLog(client, session)
      assert.deepEqual(
        log.roleChanges.map((change) => [change.role, change.action, change.memberName]),
        [
          [null, 'password_reset', teacher.name],
          [null, 'password_reset', teacher.name],
        ]
      )
      for (const change of log.roleChanges) assert.notProperty(change, 'seen')
    }
  })

  test('a reset before the first Guru BK grant is listed; one after it is a Guru BK reset', async ({
    client,
    assert,
  }) => {
    const { school, operatorSession, principalSession } = await schoolWithStaff(client)
    await setFeatureTarget('features.role_guru_bk', 'school', true, { ref: school.id })
    const { membership } = await createMember(school, 'teacher')
    await operatorReset(client, operatorSession, membership.publicId, LINK)
    await postForm(
      client,
      operatorSession,
      `/guru/${membership.publicId}/peran`,
      { role: 'guru_bk' },
      '/guru'
    )
    await operatorReset(client, operatorSession, membership.publicId, LINK)

    const { roleChanges, schoolApprovalCount } = await approvals(client, principalSession)
    assert.deepEqual(
      roleChanges.map((change) => [change.role, change.action, change.seen]),
      [
        ['guru_bk', 'bk_password_reset', false],
        ['guru_bk', 'grant', false],
        [null, 'password_reset', false],
      ]
    )
    assert.equal(schoolApprovalCount, 3)
  })

  test('no password, link or number in the row or on the pages', async ({ client, assert }) => {
    const { school, operatorSession, principalSession } = await schoolWithStaff(client)
    const { membership } = await createMember(school, 'teacher')
    const first = await operatorReset(client, operatorSession, membership.publicId, INITIAL)
    const second = await operatorReset(client, operatorSession, membership.publicId, LINK)
    const password = first.props.issuedPassword.password as string
    const url = second.props.whatsAppLink.url as string
    assert.isAbove(password.length, 7)

    const events = await eventsOf(school)
    assert.lengthOf(events, 2)
    const pages = [
      await approvals(client, principalSession),
      await settingLog(client, principalSession),
      await settingLog(client, operatorSession),
    ]
    for (const text of [JSON.stringify(events), ...pages.map((page) => page.body)]) {
      for (const secret of [password, url.split('/').pop()!, 'kata-sandi-baru']) {
        assert.notInclude(text, secret)
      }
      assert.notMatch(text, /813-?9988-?7766/)
    }
  })

  test('a refused reset writes nothing; another school sees nothing', async ({
    client,
    assert,
  }) => {
    const { school, operatorSession } = await schoolWithStaff(client)
    const other = await schoolWithStaff(client, 'SD Lain Sandi')
    const { user: shared, membership } = await createMember(school, 'teacher')
    await createMember(other.school, 'teacher', shared)
    // An account of two schools: only Tim SIGRAK resets it (D-688).
    await operatorReset(client, operatorSession, membership.publicId, INITIAL)
    assert.lengthOf(await eventsOf(school), 0)

    const { user: teacher, membership: own } = await createMember(school, 'teacher')
    await operatorReset(client, operatorSession, own.publicId, INITIAL)
    // The other school's operator does not find this school's teacher.
    const foreign = await operatorReset(client, other.operatorSession, own.publicId, INITIAL)
    assert.equal(foreign.response.status(), 404)

    const [event, ...rest] = await eventsOf(school)
    assert.lengthOf(rest, 0)
    assert.equal(Number(event.user_id), teacher.id)
    assert.lengthOf(await eventsOf(other.school), 0)
    const props = await approvals(client, other.principalSession)
    assert.lengthOf(props.roleChanges, 0)
    assert.equal(props.schoolApprovalCount, 0)
    assert.notInclude(props.body, event.public_id)
    const log = await settingLog(client, other.operatorSession)
    assert.lengthOf(log.roleChanges, 0)
  })
})

test.group('School roles | Tim SIGRAK’s password resets (D-693)', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))
  group.each.setup(() => fakeMail().restore)

  test('one event per school where the account holds or once held Guru BK, without a name', async ({
    client,
    assert,
  }) => {
    const now = await schoolWithStaff(client, 'SMP Masih BK')
    const former = await schoolWithStaff(client, 'SMP Pernah BK')
    const never = await schoolWithStaff(client, 'SMP Tanpa BK')
    const { user: counsellor } = await createMember(now.school, 'teacher')
    await createMember(former.school, 'teacher', counsellor)
    await createMember(never.school, 'teacher', counsellor)
    await guruBkRow(now.school, counsellor.id, 'active')
    await guruBkRow(former.school, counsellor.id, 'ended')

    const staff = await createStaffWithRole('admin')
    const { response, props } = await consoleReset(client, staff, counsellor.id, INITIAL)
    assert.equal(response.status(), 302)
    const password = props.issuedPassword.password as string

    for (const { school, principalSession, operatorSession } of [now, former]) {
      const events = await eventsOf(school)
      assert.lengthOf(events, 1)
      assert.include(events[0], { role: 'guru_bk', action: 'bk_password_reset', by_user_id: null })
      assert.equal(Number(events[0].by_staff_id), staff.id)
      assert.equal(Number(events[0].user_id), counsellor.id)
      assert.notInclude(JSON.stringify(events), password)

      const page = await approvals(client, principalSession)
      assert.equal(page.schoolApprovalCount, 1)
      assert.lengthOf(page.roleChanges, 1)
      assert.include(page.roleChanges[0], {
        action: 'bk_password_reset',
        memberName: counsellor.name,
      })
      const log = await settingLog(client, operatorSession)
      assert.lengthOf(log.roleChanges, 1)
      for (const shown of [page, log]) {
        assert.deepEqual(shown.roleChanges[0].actor, { kind: 'staff' })
        assert.notInclude(shown.body, staff.name)
        assert.notInclude(shown.body, staff.email)
        assert.notInclude(shown.body, password)
      }
    }
    assert.lengthOf(await eventsOf(never.school), 0)
    const untouched = await approvals(client, never.principalSession)
    assert.equal(untouched.schoolApprovalCount, 0)
  })

  test('an account that never held Guru BK gets no event', async ({ client, assert }) => {
    const { school, operator, principalSession } = await schoolWithStaff(client)
    const { user: teacher } = await createMember(school, 'teacher')
    const staff = await createStaffWithRole('admin')
    for (const account of [teacher, operator]) {
      const { props } = await consoleReset(client, staff, account.id, INITIAL)
      assert.exists(props.issuedPassword)
    }
    assert.lengthOf(await eventsOf(school), 0)
    const page = await approvals(client, principalSession)
    assert.equal(page.schoolApprovalCount, 0)
  })
})

test.group('School roles | role changes and resets are kept 30 days (D-693)', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())

  test('the job deletes rows older than 30 days in every school, read or unread', async ({
    assert,
  }) => {
    const a = await createMember(await createSchool('SD Simpan A'), 'teacher')
    const b = await createMember(await createSchool('SD Simpan B'), 'teacher')
    const now = DateTime.now()
    const old = now.minus({ days: 30, minutes: 5 }).toISO()
    const young = now.minus({ days: 30 }).plus({ minutes: 5 }).toISO()
    const rows = [a, b].flatMap(({ school, user }) =>
      [old, young].flatMap((at) => [
        { school, user, at, seen: null, role: null, action: 'password_reset' },
        { school, user, at, seen: at, role: 'guru_piket', action: 'grant' },
      ])
    )
    await db
      .connection('owner')
      .table('school_role_events')
      .multiInsert(
        rows.map((row) => ({
          school_id: row.school.id,
          user_id: row.user.id,
          role: row.role,
          action: row.action,
          created_at: row.at,
          principal_seen_at: row.seen,
        }))
      )

    const job = defaultJobFor('school-role-events-prune')!
    assert.deepEqual(await job.handle({} as never), { deleted: 4 })
    for (const { school } of [a, b]) {
      const left = await eventsOf(school)
      assert.deepEqual(
        left.map((row) => [row.action, new Date(row.created_at).toISOString()]),
        ['password_reset', 'grant'].map((action) => [action, new Date(young!).toISOString()])
      )
    }
    assert.deepEqual(await job.handle({} as never), { deleted: 0 })
  })

  test('the daily job is scheduled and registered', async ({ assert }) => {
    const task = scheduledTasks.find((entry) => entry.id === 'school-role-events-prune')
    assert.exists(task)
    assert.equal(task!.queue, 'default')
    assert.exists(defaultJobFor(task!.jobName))
  })
})
