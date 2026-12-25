import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import limiter from '@adonisjs/limiter/services/main'
import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'
import { sessionCookieNames } from '#config/session'
import { newToken } from '#accounts/tokens'
import { pruneWhatsAppInvitations } from '#accounts/invitation_retention'
import { suggestUsername } from '#accounts/usernames'
import { scheduledTasks } from '#jobs/schedule'
import { defaultJobFor } from '#jobs/default_registry'
import { formatDateTimeInZone } from '#services/i18n/format'
import { seedRegionList } from '#regions/region_list'
import Invitation from '#models/invitation'
import Region from '#models/region'
import type School from '#models/school'
import SchoolMembership from '#models/school_membership'
import User from '#models/user'
import { PASSWORD, createSchool, login, testRegions, visit } from '#tests/helpers'
import { asSchool, createMember } from '#tests/tenancy'
import {
  allInvitations,
  cookieOf,
  createStaffWithRole,
  fakeMail,
  guest,
  inertiaPage,
  postForm,
  signIn,
  type Session,
} from '#tests/accounts'
import { setGlobalSetting } from '#tests/settings'

/**
 * Safeguards from the RS-92 review (D-688, D-611, D-612, D-479): the
 * retention of unused WhatsApp invitations, the invitation page's
 * session checks, history encryption of once-shown secrets, the staff
 * reset scope, reserved usernames, the link's own username throttle,
 * the zone of a link's end in WhatsApp messages and the password
 * minimum prop.
 */

type Client = Parameters<typeof signIn>[0]

let numberCounter = 0

/** An open or expired WhatsApp invitation row with a known token (owner connection). */
async function whatsAppInvitation(
  school: School,
  options: { expiresAt?: DateTime; acceptedAt?: DateTime; channel?: 'email' | 'whatsapp' } = {}
) {
  const { token, hash } = newToken()
  const channel = options.channel ?? 'whatsapp'
  const suffix = String(10000000 + numberCounter++).slice(-8)
  const invitation = await asSchool(school, () =>
    Invitation.create({
      schoolId: school.id,
      channel,
      email: channel === 'email' ? `undang-${suffix}@uji.test` : null,
      whatsapp: channel === 'whatsapp' && !options.acceptedAt ? `+62812${suffix}` : null,
      name: channel === 'whatsapp' ? 'Budi Santoso' : null,
      role: 'teacher',
      tokenHash: hash,
      expiresAt: options.expiresAt ?? DateTime.now().plus({ days: 7 }),
      sentAt: DateTime.now().minus({ days: 1 }),
      sendCount: 1,
      acceptedAt: options.acceptedAt ?? null,
    })
  )
  return { invitation, token }
}

async function joinSchool(school: School, user: User, role: SchoolMembership['role'] = 'teacher') {
  return SchoolMembership.create(
    {
      schoolId: school.id,
      userId: user.id,
      role,
      status: 'active',
      startedOn: DateTime.fromISO('2026-07-01'),
    },
    { connection: 'owner' }
  )
}

function usernames(client: Client, session: Session, path: string, qs: Record<string, string>) {
  return visit(client, session.area, path, cookieOf(session))
    .header('accept', 'application/json')
    .qs(qs)
}

test.group('Accounts | unused WhatsApp invitations are deleted (D-688)', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())

  test('7 days after expiry by default; email and accepted rows stay', async ({ assert }) => {
    const school = await createSchool('SD Simpan')
    const now = DateTime.now()
    const old = await whatsAppInvitation(school, { expiresAt: now.minus({ days: 8 }) })
    const recent = await whatsAppInvitation(school, { expiresAt: now.minus({ days: 6 }) })
    const open = await whatsAppInvitation(school)
    const accepted = await whatsAppInvitation(school, {
      expiresAt: now.minus({ days: 30 }),
      acceptedAt: now.minus({ days: 31 }),
    })
    const email = await whatsAppInvitation(school, {
      channel: 'email',
      expiresAt: now.minus({ days: 30 }),
    })

    assert.deepEqual(await pruneWhatsAppInvitations(now), { deleted: 1 })
    const rows = await allInvitations()
    const left = rows.map((row) => row.id).sort()
    assert.deepEqual(left, [recent, open, accepted, email].map((row) => row.invitation.id).sort())
    assert.notInclude(left, old.invitation.id)
    assert.deepEqual(await pruneWhatsAppInvitations(now), { deleted: 0 })
  })

  test('the period is a setting', async ({ assert }) => {
    await setGlobalSetting('accounts.whatsapp_invitation_retention_days', 1)
    const school = await createSchool('SD Simpan Singkat')
    await whatsAppInvitation(school, { expiresAt: DateTime.now().minus({ days: 2 }) })
    assert.deepEqual(await pruneWhatsAppInvitations(), { deleted: 1 })
    assert.lengthOf(await allInvitations(), 0)
  })

  test('the daily job is scheduled and registered', async ({ assert }) => {
    const task = scheduledTasks.find((entry) => entry.id === 'whatsapp-invitations-prune')
    assert.exists(task)
    assert.equal(task!.queue, 'default')
    assert.exists(defaultJobFor('whatsapp-invitations-prune'))
  })
})

test.group('Accounts | the invitation page checks an open session (D-611, D-612)', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))
  group.each.setup(() => fakeMail().restore)

  test('an ended session is signed out and the link opens without it', async ({
    client,
    assert,
  }) => {
    const school = await createSchool('SD Sesi Berakhir')
    const { user } = await createMember(await createSchool('SD Asal'), 'teacher')
    const session = await signIn(client, 'app', user.email)
    const { token } = await whatsAppInvitation(school)

    // The password changed elsewhere (a reset), so this session has ended.
    user.password = 'kata-sandi-lain-9'
    await user.save()

    const first = await visit(client, 'app', `/undangan/${token}`, cookieOf(session))
    assert.equal(first.status(), 302)
    assert.equal(first.header('location'), `/undangan/${token}`)
    const next = first.cookie(sessionCookieNames.app)?.value ?? session.sessionId
    const page = await inertiaPage(client, { area: 'app', sessionId: next }, `/undangan/${token}`)
    assert.equal(page.inertiaProps.invitation.mode, 'new_username')
    assert.match(page.body().flash?.error ?? '', /kata sandi/i)
    const memberships = await SchoolMembership.query({ connection: 'owner' })
      .where('school_id', school.id)
      .where('user_id', user.id)
    assert.lengthOf(memberships, 0)
  })

  test('an account with its initial password changes it before it can join', async ({
    client,
    assert,
  }) => {
    const school = await createSchool('SD Kata Sandi Awal')
    const user = await User.create({
      name: 'Guru Awal',
      email: null,
      username: 'guru.awal',
      password: PASSWORD,
      nip: null,
      passwordChangeRequired: true,
    })
    await joinSchool(await createSchool('SD Asal Awal'), user)
    const signedIn = await login(client, 'app', { login: 'guru.awal', password: PASSWORD })
    const session: Session = { area: 'app', sessionId: signedIn.sessionId! }
    const { token } = await whatsAppInvitation(school)

    const shown = await visit(client, 'app', `/undangan/${token}`, cookieOf(session))
    assert.equal(shown.status(), 302)
    assert.equal(shown.header('location'), '/akun/kata-sandi-awal')

    const { response } = await postForm(
      client,
      session,
      `/undangan/${token}`,
      {},
      '/akun/kata-sandi-awal'
    )
    assert.equal(response.header('location'), '/akun/kata-sandi-awal')
    const [row] = await allInvitations()
    assert.isNull(row.acceptedAt)
    const memberships = await SchoolMembership.query({ connection: 'owner' })
      .where('school_id', school.id)
      .where('user_id', user.id)
    assert.lengthOf(memberships, 0)
  })
})

test.group('Accounts | once-shown secrets and browser history', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))
  group.each.setup(() => fakeMail().restore)

  // The test host is plain http (app.sigrak.test), where browsers have no Web Crypto, so the
  // page is not history-encrypted there; https and localhost are (tests/unit/once_shown.spec.ts).
  test('an initial password is shown once; plain http skips history encryption; sign-out clears history', async ({
    client,
    assert,
  }) => {
    const school = await createSchool('SD Riwayat')
    const { user } = await createMember(school, 'operator')
    const session = await signIn(client, 'app', user.email)

    await postForm(
      client,
      session,
      '/guru/akun',
      { name: 'Rina Lestari', username: 'rina.l', email: '' },
      '/guru'
    )
    const shown = await inertiaPage(client, session, '/guru')
    assert.exists(shown.inertiaProps.issuedPassword)
    assert.notExists(shown.body().encryptHistory)
    const again = await inertiaPage(client, session, '/guru')
    assert.isNull(again.inertiaProps.issuedPassword)
    assert.notExists(again.body().encryptHistory)

    const out = await postForm(client, session, '/keluar', {}, '/akun')
    const page = await inertiaPage(client, out.session, '/masuk')
    assert.isTrue(page.body().clearHistory)
  })

  test('a visit without a session clears history once, on app. and admin.', async ({
    client,
    assert,
  }) => {
    for (const [area, path] of [
      ['app', '/akun'],
      ['admin', '/pengguna'],
    ] as const) {
      const response = await visit(client, area, path)
      response.assertStatus(302)
      assert.equal(response.header('location'), '/masuk', area)
      const sessionId = response.cookie(sessionCookieNames[area])!.value as string
      const page = await inertiaPage(client, { area, sessionId }, '/masuk')
      page.assertStatus(200)
      assert.isTrue(page.body().clearHistory, area)
      const again = await inertiaPage(client, { area, sessionId }, '/masuk')
      assert.notExists(again.body().clearHistory, area)
    }

    // A first visit straight to the login page has nothing to clear.
    const first = await visit(client, 'app', '/masuk').withInertia()
    first.assertStatus(200)
    assert.notExists(first.body().clearHistory)
  })
})

test.group('Accounts | staff password resets need every school in scope (D-688)', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))
  group.each.setup(() => fakeMail().restore)

  async function otherRegencySchool(name: string) {
    await testRegions()
    await seedRegionList(db.connection('owner'), {
      kemendagriCode: '33',
      dapodikCode: '030000',
      name: 'Jawa Tengah',
      children: [
        {
          kemendagriCode: '33.98',
          name: 'Uji Lain',
          regencyKind: 'kabupaten',
          children: [{ kemendagriCode: '33.98.01', name: 'Uji Lain' }],
        },
      ],
    })
    const regency = await Region.findByOrFail('kemendagriCode', '33.98')
    const district = await Region.findByOrFail('kemendagriCode', '33.98.01')
    const school = await createSchool(name)
    school.merge({ regionId: regency.id, districtId: district.id, district: district.name })
    await school.save()
    return school
  }

  function reset(client: Client, session: Session, user: User) {
    return postForm(
      client,
      session,
      `/pengguna/${user.id}/atur-ulang-kata-sandi`,
      { method: 'initial_password' },
      '/pengguna'
    )
  }

  test('an area-scoped admin resets only accounts whose every school is in the area', async ({
    client,
    assert,
  }) => {
    const { regency } = await testRegions()
    const inside = await createSchool('SD Dalam Wilayah')
    const outside = await otherRegencySchool('SD Luar Wilayah')
    const staff = await createStaffWithRole('admin', { regionIds: [regency.id] })
    const session = await signIn(client, 'admin', staff.email)

    const { user: local } = await createMember(inside, 'teacher')
    const ok = await reset(client, session, local)
    assert.equal(ok.response.status(), 302)
    const resetUser = await User.findOrFail(local.id)
    assert.isTrue(resetUser.passwordChangeRequired)

    const { user: both } = await createMember(inside, 'teacher')
    await joinSchool(outside, both)
    const refused = await reset(client, session, both)
    assert.equal(refused.response.status(), 403)
    const keptUser = await User.findOrFail(both.id)
    assert.isFalse(keptUser.passwordChangeRequired)

    const unlimited = await createStaffWithRole('admin')
    const unlimitedSession = await signIn(client, 'admin', unlimited.email)
    const done = await reset(client, unlimitedSession, both)
    assert.equal(done.response.status(), 302)
  })
})

test.group('Accounts | reserved usernames', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))
  group.each.setup(() => fakeMail().restore)

  test('a reserved username is refused, reported taken and never suggested', async ({
    client,
    assert,
  }) => {
    const school = await createSchool('SD Cadangan')
    const { user } = await createMember(school, 'operator')
    const session = await signIn(client, 'app', user.email)

    for (const username of ['admin', 'SIGRAK', 'tim.sigrak', 'sistem']) {
      const { response } = await postForm(
        client,
        session,
        '/guru/akun',
        { name: 'Budi Santoso', username, email: '' },
        '/guru'
      )
      assert.equal(response.status(), 302, username)
      const page = await inertiaPage(client, session, '/guru')
      assert.match(page.inertiaProps.errors.username ?? '', /dipakai oleh sistem/, username)
    }
    assert.isNull(await User.query().whereRaw('lower(username) = ?', ['admin']).first())

    const check = await usernames(client, session, '/guru/nama-pengguna', {
      nama_pengguna: 'Administrator',
    })
    assert.isTrue(check.body().valid)
    assert.isFalse(check.body().available)
    assert.equal(await suggestUsername('Admin'), 'admin2')
    assert.equal(await suggestUsername('Sistem'), 'sistem2')
  })
})

test.group('Accounts | the link’s username checks have their own limits (D-479)', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))
  group.each.setup(() => fakeMail().restore)

  test('per link, apart from the acceptance budget', async ({ client, assert }) => {
    await setGlobalSetting('limits.username_check_per_account', 2)
    await setGlobalSetting('limits.invitation_accept_per_ip', 1)
    const school = await createSchool('SD Batas Tautan')
    const first = await whatsAppInvitation(school)
    const second = await whatsAppInvitation(school)
    const visitor = await guest(client)

    const statuses = []
    for (let i = 0; i < 3; i++) {
      const answer = await usernames(client, visitor, `/undangan/${first.token}/nama-pengguna`, {
        nama: 'Budi',
      })
      statuses.push(answer.status())
    }
    assert.deepEqual(statuses, [200, 200, 429])
    const other = await usernames(client, visitor, `/undangan/${second.token}/nama-pengguna`, {
      nama: 'Budi',
    })
    assert.equal(other.status(), 200)

    // The acceptance budget (1 a minute here) is still whole.
    const { response } = await postForm(client, visitor, `/undangan/${first.token}`, {
      name: 'Budi Santoso',
      username: 'budi.s',
      password: 'rahasia-guru-12',
      password_confirmation: 'rahasia-guru-12',
    })
    assert.notEqual(response.status(), 429)
  })

  test('per IP, a loose flood brake of its own', async ({ client, assert }) => {
    await setGlobalSetting('limits.invitation_username_per_ip', 2)
    const school = await createSchool('SD Batas IP')
    const visitor = await guest(client)
    const statuses = []
    for (let i = 0; i < 3; i++) {
      const { token } = await whatsAppInvitation(school)
      const answer = await usernames(client, visitor, `/undangan/${token}/nama-pengguna`, {
        nama: 'Budi',
      })
      statuses.push(answer.status())
    }
    assert.deepEqual(statuses, [200, 200, 429])
  })
})

test.group('Accounts | a link’s end in WhatsApp messages carries its zone', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))
  group.each.setup(() => fakeMail().restore)

  test('the time in locale.timezone with WIB, WITA or WIT', async ({ client, assert }) => {
    const instant = new Date('2026-12-05T03:00:00Z')
    assert.equal(formatDateTimeInZone(instant, 'Asia/Jakarta'), '05/12/2026 10.00 WIB')
    assert.equal(formatDateTimeInZone(instant, 'Asia/Makassar'), '05/12/2026 11.00 WITA')
    assert.equal(formatDateTimeInZone(instant, 'Asia/Jayapura'), '05/12/2026 12.00 WIT')

    await setGlobalSetting('locale.timezone', 'Asia/Makassar')
    const school = await createSchool('SD Zona')
    const { user } = await createMember(school, 'operator')
    const session = await signIn(client, 'app', user.email)
    await postForm(
      client,
      session,
      '/guru/undangan-whatsapp',
      { name: 'Budi Santoso', whatsapp: '0812-3456-7890' },
      '/guru'
    )
    const page = await inertiaPage(client, session, '/guru')
    const message = page.inertiaProps.whatsAppLink.message as string
    assert.match(message, /berlaku sampai \d{2}\/\d{2}\/\d{4} \d{2}\.\d{2} WITA\./)
    assert.notInclude(message, 'WIB')
  })
})

test.group('Accounts | the password minimum prop (D-612)', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())

  test('school accounts on app., console accounts on admin.', async ({ client, assert }) => {
    await setGlobalSetting('security.password.min_length.user', 10)
    const app = await inertiaPage(client, await guest(client), '/masuk')
    assert.equal(app.inertiaProps.passwordMinLength, 10)
    const admin = await inertiaPage(client, await guest(client, 'admin'), '/masuk')
    assert.equal(admin.inertiaProps.passwordMinLength, 12)
  })
})
