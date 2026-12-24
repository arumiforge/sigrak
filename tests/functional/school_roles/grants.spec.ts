import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import limiter from '@adonisjs/limiter/services/main'
import db from '@adonisjs/lucid/services/db'
import type School from '#models/school'
import { features } from '#configuration/features/service'
import { activeMembershipsOf } from '#accounts/memberships'
import { resolveActiveMembership } from '#tenancy/active_membership'
import { staffTransaction } from '#tenancy/tenant_transaction'
import { effectiveRoles } from '../../../app/school_roles/access.js'
import { createSchool } from '#tests/helpers'
import { createMember } from '#tests/tenancy'
import { createStaffWithRole, inertiaPage, postForm, signIn, type Session } from '#tests/accounts'
import { setFeatureTarget, setGlobalSetting } from '#tests/settings'

/**
 * Giving and removing Guru piket, Wakil kepala and Guru BK (RS-92 part
 * b1; D-682, D-690, D-691): the operator on Guru, never on their own
 * account, only to an active teacher of the school and only while the
 * role's switch is on (Profil Jenjang default: SD Guru piket only, SMP
 * all three); Tim SIGRAK from the console; events and the staff audit;
 * added roles stay out of the role switch; the console counts people.
 */

type Client = Parameters<typeof signIn>[0]

const owner = () => db.connection('owner')

async function operatorSchool(client: Client, level: 'sd' | 'smp' = 'sd') {
  const school = await createSchool(level === 'sd' ? 'SD Peran' : 'SMP Peran')
  if (level !== 'sd') {
    await owner().from('schools').where('id', school.id).update({ level })
    school.level = level
  }
  const { user, membership } = await createMember(school, 'operator')
  const session = await signIn(client, 'app', user.email)
  return { school, operator: user, operatorMembership: membership, session }
}

function guru(client: Client, session: Session, path: string, data: Record<string, string> = {}) {
  return postForm(client, session, path, data, '/guru')
}

async function rowsOf(school: School, userId: number) {
  return owner()
    .from('school_memberships')
    .where({ school_id: school.id, user_id: userId })
    .orderBy('role')
    .select('role', 'status')
}

async function eventsOf(school: School) {
  return owner()
    .from('school_role_events')
    .where('school_id', school.id)
    .orderBy('id')
    .select('user_id', 'role', 'action', 'by_user_id', 'by_staff_id')
}

async function logRows(action: string) {
  return owner().from('staff_activity_logs').where('action', action).orderBy('id')
}

async function flashText(client: Client, session: Session, kind: 'success' | 'error') {
  const page = await inertiaPage(client, session, '/guru')
  const flash = page.body().flash as { success?: string; error?: string } | undefined
  return flash?.[kind] ?? ''
}

async function actionsOf(school: School) {
  const events = await eventsOf(school)
  return events.map((event) => [event.action, event.by_staff_id])
}

test.group('School roles | the operator gives and removes added roles (D-691)', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))
  group.each.setup(() => features.clearCache())

  test('giving Guru piket: a row, an event, an audit row; giving again changes nothing', async ({
    client,
    assert,
  }) => {
    const { school, operator, session } = await operatorSchool(client)
    const { user: teacher, membership } = await createMember(school, 'teacher')

    const { response } = await guru(client, session, `/guru/${membership.publicId}/peran`, {
      role: 'guru_piket',
    })
    assert.equal(response.header('location'), '/guru')
    assert.match(await flashText(client, session, 'success'), /Guru piket/)
    assert.deepEqual(await rowsOf(school, teacher.id), [
      { role: 'guru_piket', status: 'active' },
      { role: 'teacher', status: 'active' },
    ])
    assert.deepEqual(await eventsOf(school), [
      {
        user_id: teacher.id,
        role: 'guru_piket',
        action: 'grant',
        by_user_id: operator.id,
        by_staff_id: null,
      },
    ])
    const [log] = await logRows('school_role.grant')
    assert.equal(log.subject_id, String(teacher.id))
    assert.deepEqual(log.changes, {
      school_id: school.id,
      by_user_id: operator.id,
      role: 'guru_piket',
    })

    const page = await inertiaPage(client, session, '/guru')
    const props = page.inertiaProps as {
      roleChoices: { role: string; available: boolean }[]
      teachers: { publicId: string; isSelf: boolean; addedRoles: unknown[] }[]
    }
    assert.deepEqual(props.roleChoices, [
      { role: 'guru_piket', available: true },
      { role: 'wakil_kepala', available: false },
      { role: 'guru_bk', available: false },
    ])
    const row = props.teachers.find((listed) => listed.publicId === membership.publicId)!
    assert.deepEqual(row.addedRoles, [{ role: 'guru_piket', available: true }])
    assert.isFalse(row.isSelf)

    await guru(client, session, `/guru/${membership.publicId}/peran`, { role: 'guru_piket' })
    assert.match(await flashText(client, session, 'success'), /sudah memegang/)
    assert.lengthOf(await eventsOf(school), 1)
    assert.lengthOf(await logRows('school_role.grant'), 1)
  })

  test('removing ends the row with an event; removing again is refused neutrally', async ({
    client,
    assert,
  }) => {
    const { school, session } = await operatorSchool(client)
    const { user: teacher, membership } = await createMember(school, 'teacher')
    await guru(client, session, `/guru/${membership.publicId}/peran`, { role: 'guru_piket' })

    const path = `/guru/${membership.publicId}/peran/guru-piket/cabut`
    const { response } = await guru(client, session, path)
    assert.equal(response.header('location'), '/guru')
    assert.match(await flashText(client, session, 'success'), /dicabut/)
    assert.deepEqual(await rowsOf(school, teacher.id), [
      { role: 'guru_piket', status: 'ended' },
      { role: 'teacher', status: 'active' },
    ])
    assert.deepEqual(await actionsOf(school), [
      ['grant', null],
      ['remove', null],
    ])
    assert.lengthOf(await logRows('school_role.remove'), 1)

    await guru(client, session, path)
    assert.match(await flashText(client, session, 'error'), /tidak memegang/)
    assert.lengthOf(await eventsOf(school), 2)

    // Giving it again reactivates the ended row (one row per role).
    await guru(client, session, `/guru/${membership.publicId}/peran`, { role: 'guru_piket' })
    assert.deepEqual(await rowsOf(school, teacher.id), [
      { role: 'guru_piket', status: 'active' },
      { role: 'teacher', status: 'active' },
    ])
  })

  test('the operator never gives or removes a role on their own account', async ({
    client,
    assert,
  }) => {
    const { school, operator, session } = await operatorSchool(client)
    const { membership } = await createMember(school, 'teacher', operator)

    await guru(client, session, `/guru/${membership.publicId}/peran`, { role: 'guru_piket' })
    assert.match(await flashText(client, session, 'error'), /akun sendiri/)
    assert.deepEqual(await rowsOf(school, operator.id), [
      { role: 'operator', status: 'active' },
      { role: 'teacher', status: 'active' },
    ])
    assert.lengthOf(await eventsOf(school), 0)

    const page = await inertiaPage(client, session, '/guru')
    const [row] = (page.inertiaProps as { teachers: { isSelf: boolean }[] }).teachers
    assert.isTrue(row.isSelf)
  })

  test('a role whose switch is off cannot be given; holders show it as off and may lose it', async ({
    client,
    assert,
  }) => {
    const { school, session } = await operatorSchool(client)
    const { user: teacher, membership } = await createMember(school, 'teacher')

    // SD: Guru BK is listed but off in the Profil Jenjang (D-690).
    await guru(client, session, `/guru/${membership.publicId}/peran`, { role: 'guru_bk' })
    assert.match(await flashText(client, session, 'error'), /belum aktif/)
    assert.deepEqual(await rowsOf(school, teacher.id), [{ role: 'teacher', status: 'active' }])

    // Tim SIGRAK turns it on for this one school.
    await setFeatureTarget('features.role_guru_bk', 'school', true, { ref: school.id })
    await guru(client, session, `/guru/${membership.publicId}/peran`, { role: 'guru_bk' })
    assert.match(await flashText(client, session, 'success'), /Guru BK/)

    // Off again: the row stays, shown as not available, and may still be removed.
    await setFeatureTarget('features.role_guru_bk', 'school', false, { ref: school.id })
    const page = await inertiaPage(client, session, '/guru')
    const [row] = (page.inertiaProps as { teachers: { addedRoles: unknown[] }[] }).teachers
    assert.deepEqual(row.addedRoles, [{ role: 'guru_bk', available: false }])
    await guru(client, session, `/guru/${membership.publicId}/peran/guru-bk/cabut`)
    assert.deepEqual(await rowsOf(school, teacher.id), [
      { role: 'guru_bk', status: 'ended' },
      { role: 'teacher', status: 'active' },
    ])
  })

  test('an SMP school has all three roles on by default; a level target turns one off', async ({
    client,
    assert,
  }) => {
    const { school, session } = await operatorSchool(client, 'smp')
    const { membership } = await createMember(school, 'teacher')
    const page = await inertiaPage(client, session, '/guru')
    assert.deepEqual((page.inertiaProps as { roleChoices: unknown }).roleChoices, [
      { role: 'guru_piket', available: true },
      { role: 'wakil_kepala', available: true },
      { role: 'guru_bk', available: true },
    ])
    await guru(client, session, `/guru/${membership.publicId}/peran`, { role: 'wakil_kepala' })
    assert.match(await flashText(client, session, 'success'), /Wakil kepala sekolah/)

    await setFeatureTarget('features.role_guru_bk', 'level', false, { ref: 'smp' })
    await guru(client, session, `/guru/${membership.publicId}/peran`, { role: 'guru_bk' })
    assert.match(await flashText(client, session, 'error'), /belum aktif/)
  })

  test('only an active teacher of this school; only the operator; known roles only', async ({
    client,
    assert,
  }) => {
    const { school, operatorMembership, session } = await operatorSchool(client)
    const other = await createSchool('SD Lain')
    const { membership: elsewhere } = await createMember(other, 'teacher')
    const { membership: principal } = await createMember(school, 'principal')

    for (const target of [elsewhere, principal, operatorMembership]) {
      const { response } = await guru(client, session, `/guru/${target.publicId}/peran`, {
        role: 'guru_piket',
      })
      assert.equal(response.status(), 404)
    }
    const { membership } = await createMember(school, 'teacher')
    const unknown = await guru(client, session, `/guru/${membership.publicId}/peran`, {
      role: 'kepala',
    })
    assert.equal(unknown.response.status(), 302)
    const badSlug = await guru(client, session, `/guru/${membership.publicId}/peran/kepala/cabut`)
    assert.equal(badSlug.response.status(), 404)

    const { user: teacher } = await createMember(school, 'teacher')
    const teacherSession = await signIn(client, 'app', teacher.email)
    const refused = await postForm(
      client,
      teacherSession,
      `/guru/${membership.publicId}/peran`,
      { role: 'guru_piket' },
      '/akun'
    )
    assert.equal(refused.response.status(), 403)
    assert.lengthOf(await eventsOf(school), 0)
  })

  test('giving and removing share the per-account limit', async ({ client, assert }) => {
    await setGlobalSetting('limits.account_changes_per_account', { requests: 2, window: 10 })
    const { school, session } = await operatorSchool(client)
    const { membership } = await createMember(school, 'teacher')
    await guru(client, session, `/guru/${membership.publicId}/peran`, { role: 'guru_piket' })
    await guru(client, session, `/guru/${membership.publicId}/peran/guru-piket/cabut`)
    await guru(client, session, `/guru/${membership.publicId}/peran`, { role: 'guru_piket' })
    assert.match(await flashText(client, session, 'error'), /Terlalu banyak percobaan/)
    assert.lengthOf(await eventsOf(school), 2)
  })
})

test.group('School roles | the role switch and readers (D-690)', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => features.clearCache())

  test('added roles are not choices in the role switch nor an active membership', async ({
    assert,
  }) => {
    const school = await createSchool('SD Peran Ganti')
    const { user, membership } = await createMember(school, 'teacher')
    const { membership: piket } = await createMember(school, 'guru_piket', user)

    const choices = await activeMembershipsOf(user.id)
    assert.deepEqual(
      choices.map((choice) => [choice.publicId, choice.role]),
      [[membership.publicId, 'teacher']]
    )
    const active = await resolveActiveMembership(user.id, piket.publicId)
    assert.equal(active?.publicId, membership.publicId)
    assert.equal(active?.role, 'teacher')
  })
})

test.group('School roles | Tim SIGRAK from the console (D-691)', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))
  group.each.setup(() => features.clearCache())

  function onSchool(client: Client, session: Session, school: School, path: string) {
    return postForm(client, session, `/sekolah/${school.id}${path}`, {}, `/sekolah/${school.id}`)
  }

  test('an admin gives a role to an operator who teaches; events name the staff member', async ({
    client,
    assert,
  }) => {
    const school = await createSchool('SD Konsol Peran')
    const { user: operator } = await createMember(school, 'operator')
    const { membership } = await createMember(school, 'teacher', operator)
    const staff = await createStaffWithRole('admin')
    const session = await signIn(client, 'admin', staff.email)

    const { response } = await postForm(
      client,
      session,
      `/sekolah/${school.id}/anggota/${membership.publicId}/peran`,
      { role: 'guru_piket' },
      `/sekolah/${school.id}`
    )
    assert.equal(response.header('location'), `/sekolah/${school.id}`)
    assert.deepEqual(await eventsOf(school), [
      {
        user_id: operator.id,
        role: 'guru_piket',
        action: 'grant',
        by_user_id: null,
        by_staff_id: staff.id,
      },
    ])
    const [log] = await logRows('school_role.grant')
    assert.equal(log.staff_user_id, staff.id)

    const page = await inertiaPage(client, session, `/sekolah/${school.id}`)
    const props = page.inertiaProps as {
      members: { role: string; addedRoles: unknown[] }[]
      roleChoices: { role: string; available: boolean }[]
      can: { manageRoles: boolean }
    }
    assert.isTrue(props.can.manageRoles)
    assert.deepEqual(
      props.members.map((member) => [member.role, member.addedRoles]),
      [
        ['operator', []],
        ['teacher', [{ role: 'guru_piket', available: true }]],
      ]
    )
    assert.equal(props.roleChoices.length, 3)

    // The list counts people, not rows.
    const list = await inertiaPage(client, session, '/sekolah')
    const [row] = (list.inertiaProps as { schools: { members: number }[] }).schools
    assert.equal(row.members, 1)

    await onSchool(
      client,
      session,
      school,
      `/anggota/${membership.publicId}/peran/guru-piket/cabut`
    )
    assert.deepEqual(await actionsOf(school), [
      ['grant', staff.id],
      ['remove', staff.id],
    ])
    assert.lengthOf(await logRows('school_role.remove'), 1)
  })

  test('a staff transaction with the staff id records it on trigger events', async ({ assert }) => {
    const school = await createSchool('SD Akhir Guru')
    const staff = await createStaffWithRole('admin')
    const { user, membership } = await createMember(school, 'teacher')
    await createMember(school, 'guru_piket', user)

    await staffTransaction(
      (trx) =>
        trx
          .from('school_memberships')
          .where('id', membership.id)
          .update({ status: 'ended', ended_on: '2026-12-31' }),
      { staffId: staff.id }
    )
    assert.deepEqual(await eventsOf(school), [
      {
        user_id: user.id,
        role: 'guru_piket',
        action: 'ended_with_teacher',
        by_user_id: null,
        by_staff_id: staff.id,
      },
    ])
  })

  test('a staff member without the invitations power is refused', async ({ client, assert }) => {
    const school = await createSchool('SD Konsol Tolak')
    const { membership } = await createMember(school, 'teacher')
    const staff = await createStaffWithRole('support')
    const session = await signIn(client, 'admin', staff.email)
    const { response } = await postForm(
      client,
      session,
      `/sekolah/${school.id}/anggota/${membership.publicId}/peran`,
      { role: 'guru_piket' },
      '/'
    )
    assert.equal(response.status(), 403)
    assert.lengthOf(await eventsOf(school), 0)
  })
})

test.group('School roles | effective roles and the matrix page (D-690)', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => features.clearCache())

  test('added roles join the teacher role only, and only while their switch is on', async ({
    assert,
  }) => {
    const school = await createSchool('SD Peran Efektif')
    const { user } = await createMember(school, 'teacher')
    await createMember(school, 'guru_piket', user)
    await createMember(school, 'principal', user)
    await setFeatureTarget('features.role_guru_bk', 'school', true, { ref: school.id })
    await createMember(school, 'guru_bk', user)
    await setFeatureTarget('features.role_guru_bk', 'school', false, { ref: school.id })

    const asTeacher = await effectiveRoles({
      schoolId: school.id,
      userId: user.id,
      role: 'teacher',
    })
    assert.sameMembers([...asTeacher.roles], ['teacher', 'guru_piket'])
    assert.deepEqual(asTeacher.inactiveAddedRoles, ['guru_bk'])

    const asPrincipal = await effectiveRoles({
      schoolId: school.id,
      userId: user.id,
      role: 'principal',
    })
    assert.sameMembers([...asPrincipal.roles], ['principal'])
  })

  test('the matrix page: operator and principal; defaults, locks and availability', async ({
    client,
    assert,
  }) => {
    const { school, session } = await operatorSchool(client)
    const page = await inertiaPage(client, session, '/peran-sekolah')
    assert.equal(page.status(), 200)
    const props = page.inertiaProps as {
      roles: { role: string; kind: string; locked: boolean; available: boolean }[]
      powers: {
        key: string
        locked: boolean
        available: boolean
        cells: { role: string; scope: string; default: string; editable: boolean }[]
      }[]
    }
    assert.deepEqual(
      props.roles.map((role) => [role.role, role.kind, role.locked, role.available]),
      [
        ['teacher', 'base', false, true],
        ['wali_kelas', 'derived', false, true],
        ['guru_piket', 'added', false, true],
        ['wakil_kepala', 'added', false, false],
        ['guru_bk', 'added', false, false],
        ['principal', 'base', true, true],
        ['operator', 'base', true, true],
      ]
    )
    /** The cell as shown to a school that changed nothing: its default. */
    const cellOf = (power: (typeof props.powers)[number], role: string) => {
      const { scope, default: standard, editable } = power.cells.find((one) => one.role === role)!
      assert.equal(scope, standard)
      return { scope, editable }
    }
    const manual = props.powers.find((power) => power.key === 'attendance.manual_entry')!
    // Attendance is not shipped yet: "Belum tersedia".
    assert.isFalse(manual.available)
    assert.deepEqual(cellOf(manual, 'guru_piket'), { scope: 'today', editable: true })
    assert.deepEqual(cellOf(manual, 'operator'), { scope: 'all_any_date', editable: false })
    const board = props.powers.find((power) => power.key === 'attendance.board_names')!
    assert.deepEqual(cellOf(board, 'guru_piket'), { scope: 'today', editable: true })
    // The availability of added roles is on `roles`, not in a list of its own.
    assert.notProperty(props, 'addedRoles')
    // Counselling: the Guru BK reads only the pupils they handle (D-522); the row is locked.
    const counselling = props.powers.find((power) => power.key === 'counselling.records')!
    assert.isTrue(counselling.locked)
    assert.deepEqual(cellOf(counselling, 'guru_bk'), { scope: 'handled_pupils', editable: false })
    assert.deepEqual(cellOf(counselling, 'principal'), { scope: 'all_any_date', editable: false })
    // The settings tab row needs the `templates` messages.
    const { messages } = page.inertiaProps as { messages: Record<string, string> }
    assert.isString(messages['templates.school_print.tabs.settings'])
    const assign = props.powers.find((power) => power.key === 'accounts.school_roles')!
    assert.isTrue(assign.locked)
    assert.isTrue(assign.available)

    const { user: principal } = await createMember(school, 'principal')
    const principalSession = await signIn(client, 'app', principal.email)
    const forPrincipal = await inertiaPage(client, principalSession, '/peran-sekolah')
    assert.equal(forPrincipal.status(), 200)
    const { user: teacher } = await createMember(school, 'teacher')
    const teacherSession = await signIn(client, 'app', teacher.email)
    const refused = await inertiaPage(client, teacherSession, '/peran-sekolah')
    assert.equal(refused.status(), 403)
  })
})
