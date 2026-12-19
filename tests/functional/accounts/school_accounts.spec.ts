import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import hash from '@adonisjs/core/services/hash'
import limiter from '@adonisjs/limiter/services/main'
import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'
import { settings } from '#configuration/settings'
import { hashToken } from '#accounts/tokens'
import type School from '#models/school'
import SchoolMembership from '#models/school_membership'
import User from '#models/user'
import { PASSWORD, createSchool, login, passwordStep, visit } from '#tests/helpers'
import { createMember } from '#tests/tenancy'
import {
  allInvitations,
  cookieOf,
  createStaffWithRole,
  fakeMail,
  guest,
  inertiaPage,
  postForm,
  signIn,
  tokenOf,
  type Session,
} from '#tests/accounts'
import { setGlobalSetting } from '#tests/settings'

/**
 * School accounts made and reset by the operator (Guru, teachers only)
 * and by Tim SIGRAK (console, any role): usernames with an initial
 * password, WhatsApp invitation and set-password links, the school's
 * `accounts.creation_methods`, the operator-reset limits and the
 * per-account rate limits (RS-92; D-182, D-183, D-611, D-612, D-688).
 */

type Client = Parameters<typeof signIn>[0]

const WHATSAPP = '0812-3456-7890'
const STORED_WHATSAPP = '+6281234567890'

async function setSchoolSetting(school: School, key: string, value: unknown) {
  await db.connection('owner').rawQuery(
    `INSERT INTO setting_values (key, level, school_id, value, created_at, updated_at)
     VALUES (?, 'school', ?, ?::jsonb, now(), now())
     ON CONFLICT ON CONSTRAINT setting_values_unique_scope DO UPDATE
       SET value = EXCLUDED.value, version = setting_values.version + 1, updated_at = now()`,
    [key, school.id, JSON.stringify(value)]
  )
  settings.clearCache()
}

async function operatorSchool(client: Client, name = 'SD Akun Sekolah') {
  const school = await createSchool(name)
  const { user } = await createMember(school, 'operator')
  const session = await signIn(client, 'app', user.email)
  return { school, operator: user, session }
}

async function usernameUser(
  username: string,
  options: { email?: string | null; initial?: boolean } = {}
) {
  return User.create({
    name: 'Rina Lestari',
    email: options.email ?? null,
    username,
    password: PASSWORD,
    nip: null,
    passwordChangeRequired: options.initial ?? false,
  })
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

function guru(client: Client, session: Session, path: string, data: Record<string, string>) {
  return postForm(client, session, path, data, '/guru')
}

async function logRows(action: string) {
  return db.connection('owner').from('staff_activity_logs').where('action', action).orderBy('id')
}

function usernames(client: Client, session: Session, path: string, qs: Record<string, string>) {
  return visit(client, session.area, path, cookieOf(session))
    .header('accept', 'application/json')
    .qs(qs)
}

async function stillSignedIn(client: Client, session: Session) {
  const page = await visit(client, 'app', '/akun', cookieOf(session))
  return page.status() === 200
}

test.group('Accounts | operator makes username accounts (D-688)', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))
  group.each.setup(() => fakeMail().restore)

  test('a username account gets an initial password shown once, stored only hashed', async ({
    client,
    assert,
  }) => {
    const { school, operator, session } = await operatorSchool(client)

    const { response } = await guru(client, session, '/guru/akun', {
      name: 'Dra. Siti Aminah, S.Pd.',
      username: 'siti.aminah',
      email: '',
    })
    assert.equal(response.header('location'), '/guru')

    const page = await inertiaPage(client, session, '/guru')
    const issued = page.inertiaProps.issuedPassword
    assert.equal(issued.purpose, 'created')
    assert.equal(issued.username, 'siti.aminah')
    assert.isNull(issued.email)
    assert.match(issued.password, /^[a-z0-9]{10}$/)
    assert.deepEqual(page.inertiaProps.creationMethods, [
      'email_invitation',
      'whatsapp_link',
      'username_password',
    ])
    const listed = page.inertiaProps.teachers.find(
      (row: { username: string | null }) => row.username === 'siti.aminah'
    )
    assert.isNull(listed.email)
    assert.isTrue(listed.canReset)

    const user = await User.findByOrFail('username', 'siti.aminah')
    assert.isTrue(user.passwordChangeRequired)
    assert.isNull(user.email)
    assert.isNotNull(user.trialStartedAt)
    assert.notEqual(user.password, issued.password)
    assert.isTrue(await hash.verify(user.password, issued.password))
    const membership = await SchoolMembership.query({ connection: 'owner' })
      .where('user_id', user.id)
      .firstOrFail()
    assert.equal(membership.schoolId, school.id)
    assert.equal(membership.role, 'teacher')
    assert.equal(membership.status, 'active')

    // Logged without the password; the plain text is nowhere in the database.
    const [log] = await logRows('account.create')
    assert.isNull(log.staff_user_id)
    assert.deepEqual(log.changes, {
      school_id: school.id,
      by_user_id: operator.id,
      role: 'teacher',
      method: 'username_password',
    })
    const found = await db.connection('owner').rawQuery(
      `SELECT count(*)::int AS n FROM staff_activity_logs WHERE changes::text LIKE ?
         UNION ALL SELECT count(*)::int FROM users WHERE password LIKE ?`,
      [`%${issued.password}%`, `%${issued.password}%`]
    )
    assert.deepEqual(
      found.rows.map((row: { n: number }) => row.n),
      [0, 0]
    )

    // Shown once only.
    const again = await inertiaPage(client, session, '/guru')
    assert.isNull(again.inertiaProps.issuedPassword)

    const first = await login(client, 'app', { login: 'siti.aminah', password: issued.password })
    assert.equal(first.response.header('location'), '/akun/kata-sandi-awal')
  })

  test('an optional email stays unconfirmed and gets a confirmation mail', async ({
    client,
    assert,
  }) => {
    const { fake } = fakeMail()
    const { session } = await operatorSchool(client)

    await guru(client, session, '/guru/akun', {
      name: 'Budi Santoso',
      username: 'budi.santoso',
      email: 'Budi@Uji.test',
    })
    const user = await User.findByOrFail('username', 'budi.santoso')
    assert.equal(user.email, 'budi@uji.test')
    assert.isNull(user.emailVerifiedAt)
    assert.lengthOf(fake.mails.queued(), 1)
  })

  test('a taken username or email is a field error; nothing is made', async ({
    client,
    assert,
  }) => {
    const { session } = await operatorSchool(client)
    await usernameUser('pak.budi', { email: 'ada@uji.test' })

    await guru(client, session, '/guru/akun', { name: 'Budi', username: 'pak.budi', email: '' })
    let page = await inertiaPage(client, session, '/guru')
    assert.equal(
      page.inertiaProps.errors.username,
      'Nama pengguna ini sudah dipakai. Pilih nama pengguna lain.'
    )

    await guru(client, session, '/guru/akun', {
      name: 'Budi',
      username: 'budi.baru',
      email: 'ADA@uji.test',
    })
    page = await inertiaPage(client, session, '/guru')
    assert.exists(page.inertiaProps.errors.email)
    assert.isNull(await User.findBy('username', 'budi.baru'))

    await guru(client, session, '/guru/akun', { name: 'Budi', username: '9budi', email: '' })
    page = await inertiaPage(client, session, '/guru')
    assert.exists(page.inertiaProps.errors.username)
  })

  test('the school’s creation methods are enforced on the server', async ({ client, assert }) => {
    const { fake } = fakeMail()
    const { school, session } = await operatorSchool(client)
    await setSchoolSetting(school, 'accounts.creation_methods', ['email_invitation'])

    await guru(client, session, '/guru/akun', { name: 'Budi', username: 'budi.s', email: '' })
    await guru(client, session, '/guru/undangan-whatsapp', { name: 'Budi', whatsapp: WHATSAPP })
    assert.isNull(await User.findBy('username', 'budi.s'))
    assert.lengthOf(await allInvitations(), 0)
    const page = await inertiaPage(client, session, '/guru')
    assert.deepEqual(page.inertiaProps.creationMethods, ['email_invitation'])

    await setSchoolSetting(school, 'accounts.creation_methods', ['username_password'])
    const refused = await guru(client, session, '/guru/undangan', { email: 'guru@uji.test' })
    assert.equal(refused.response.header('location'), '/guru')
    assert.lengthOf(await allInvitations(), 0)
    assert.lengthOf(fake.mails.queued(), 0)
    await guru(client, session, '/guru/akun', { name: 'Budi', username: 'budi.s', email: '' })
    assert.isNotNull(await User.findBy('username', 'budi.s'))
  })

  test('only the operator may make, check or reset accounts', async ({ client, assert }) => {
    const school = await createSchool('SD Peran')
    const { membership } = await createMember(school, 'teacher')
    for (const role of ['teacher', 'principal'] as const) {
      const { user } = await createMember(school, role)
      const session = await signIn(client, 'app', user.email)
      for (const [path, data] of [
        ['/guru/akun', { name: 'Budi', username: 'budi.s', email: '' }],
        ['/guru/undangan-whatsapp', { name: 'Budi', whatsapp: WHATSAPP }],
        [`/guru/${membership.publicId}/atur-ulang-kata-sandi`, { method: 'initial_password' }],
      ] as const) {
        const { response } = await postForm(client, session, path, data, '/akun')
        assert.equal(response.status(), 403, `${role} ${path}`)
      }
      const check = await usernames(client, session, '/guru/nama-pengguna', { nama: 'Budi' })
      assert.equal(check.status(), 403)
    }
    assert.isNull(await User.findBy('username', 'budi.s'))
  })

  test('the username endpoint suggests a free name and checks one', async ({ client, assert }) => {
    const { session } = await operatorSchool(client)
    const name = { nama: 'Dra. Siti Aminah, S.Pd.' }

    let answer = await usernames(client, session, '/guru/nama-pengguna', name)
    assert.deepEqual(answer.body(), { suggestion: 'siti.aminah', valid: null, available: null })

    await usernameUser('siti.aminah')
    answer = await usernames(client, session, '/guru/nama-pengguna', name)
    assert.equal(answer.body().suggestion, 'siti.aminah2')

    answer = await usernames(client, session, '/guru/nama-pengguna', { nama_pengguna: '9siti' })
    assert.deepEqual(answer.body(), { suggestion: null, valid: false, available: null })
    answer = await usernames(client, session, '/guru/nama-pengguna', {
      nama_pengguna: 'siti.aminah',
    })
    assert.deepEqual(answer.body(), { suggestion: null, valid: true, available: false })
    answer = await usernames(client, session, '/guru/nama-pengguna', { nama_pengguna: 'siti.a' })
    assert.isTrue(answer.body().available)
  })
})

test.group('Accounts | WhatsApp invitation links (D-688)', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))
  group.each.setup(() => fakeMail().restore)

  async function inviteBudi(client: Client) {
    const setup = await operatorSchool(client, 'SD Tautan')
    await guru(client, setup.session, '/guru/undangan-whatsapp', {
      name: 'Budi Santoso',
      whatsapp: WHATSAPP,
    })
    const page = await inertiaPage(client, setup.session, '/guru')
    const link = page.inertiaProps.whatsAppLink
    return { ...setup, page, link, token: (link.url as string).split('/').pop()! }
  }

  test('the operator gets a wa.me link once; only the token hash is stored', async ({
    client,
    assert,
  }) => {
    const { fake } = fakeMail()
    const { school, page, link, token, session } = await inviteBudi(client)

    assert.lengthOf(fake.mails.queued(), 0)
    assert.equal(link.purpose, 'invitation')
    assert.equal(link.name, 'Budi Santoso')
    assert.include(link.url, '/undangan/')
    assert.isTrue(link.waUrl.startsWith('https://wa.me/6281234567890?text='))
    assert.include(link.message, link.url)
    assert.include(link.message, 'SD Tautan')
    assert.include(decodeURIComponent(link.waUrl), link.url)

    const [entry] = page.inertiaProps.invitations
    assert.equal(entry.channel, 'whatsapp')
    assert.isNull(entry.email)
    assert.equal(entry.name, 'Budi Santoso')
    assert.equal(entry.whatsapp, '0812-****-7890')

    const [row] = await allInvitations()
    assert.equal(row.schoolId, school.id)
    assert.equal(row.channel, 'whatsapp')
    assert.equal(row.whatsapp, STORED_WHATSAPP)
    assert.equal(row.tokenHash, hashToken(token))
    assert.notInclude(JSON.stringify(row.serialize()), token)

    const again = await inertiaPage(client, session, '/guru')
    assert.isNull(again.inertiaProps.whatsAppLink)
  })

  test('a guest picks a username; the number is cleared and they are signed in', async ({
    client,
    assert,
  }) => {
    const { school, token } = await inviteBudi(client)
    const visitor = await guest(client)

    const form = await inertiaPage(client, visitor, `/undangan/${token}`)
    assert.equal(form.inertiaProps.invitation.mode, 'new_username')
    assert.equal(form.inertiaProps.invitation.channel, 'whatsapp')
    assert.isNull(form.inertiaProps.invitation.email)
    assert.equal(form.inertiaProps.invitation.name, 'Budi Santoso')
    assert.equal(form.inertiaProps.invitation.suggestedUsername, 'budi.santoso')

    const check = await usernames(client, visitor, `/undangan/${token}/nama-pengguna`, {
      nama_pengguna: 'budi.s',
    })
    assert.isTrue(check.body().available)

    const { response, session } = await postForm(client, visitor, `/undangan/${token}`, {
      name: 'Budi Santoso',
      username: 'Budi.S',
      password: 'rahasia-guru-12',
      password_confirmation: 'rahasia-guru-12',
    })
    assert.equal(response.header('location'), '/')

    const user = await User.findByOrFail('username', 'budi.s')
    assert.isNull(user.email)
    assert.isFalse(user.passwordChangeRequired)
    const membership = await SchoolMembership.query({ connection: 'owner' })
      .where('user_id', user.id)
      .firstOrFail()
    assert.equal(membership.schoolId, school.id)
    assert.equal(membership.role, 'teacher')
    const [row] = await allInvitations()
    assert.isNull(row.whatsapp)
    assert.equal(row.acceptedUserId, user.id)
    assert.isTrue(await stillSignedIn(client, session))
  })

  test('a taken username is a field error on the invitation form', async ({ client, assert }) => {
    const { token } = await inviteBudi(client)
    await usernameUser('budi.s')
    const visitor = await guest(client)

    const { session } = await postForm(client, visitor, `/undangan/${token}`, {
      name: 'Budi Santoso',
      username: 'budi.s',
      password: 'rahasia-guru-12',
      password_confirmation: 'rahasia-guru-12',
    })
    const page = await inertiaPage(client, session, `/undangan/${token}`)
    assert.exists(page.inertiaProps.errors.username)
    const [row] = await allInvitations()
    assert.isNull(row.acceptedAt)
    assert.equal(row.whatsapp, STORED_WHATSAPP)
  })

  test('sending again gives a new link; cancelling removes the row and number', async ({
    client,
    assert,
  }) => {
    const { page, token, session } = await inviteBudi(client)
    const publicId = page.inertiaProps.invitations[0].publicId

    await guru(client, session, `/guru/undangan/${publicId}/kirim-ulang`, {})
    const resent = await inertiaPage(client, session, '/guru')
    const fresh = (resent.inertiaProps.whatsAppLink.url as string).split('/').pop()!
    assert.notEqual(fresh, token)
    const old = await inertiaPage(client, await guest(client), `/undangan/${token}`)
    assert.isNull(old.inertiaProps.invitation)

    await guru(client, session, `/guru/undangan/${publicId}/batal`, {})
    assert.lengthOf(await allInvitations(), 0)
    const gone = await inertiaPage(client, await guest(client), `/undangan/${fresh}`)
    assert.isNull(gone.inertiaProps.invitation)
  })

  test('the link’s username check answers only for an open WhatsApp link', async ({
    client,
    assert,
  }) => {
    const { session, token } = await inviteBudi(client)
    const { fake } = fakeMail()
    await guru(client, session, '/guru/undangan', { email: 'surel@uji.test' })
    const emailToken = tokenOf(fake.mails.queued()[0])
    const visitor = await guest(client)

    const byEmail = await usernames(client, visitor, `/undangan/${emailToken}/nama-pengguna`, {
      nama: 'Budi',
    })
    assert.equal(byEmail.status(), 404)
    const byWhatsApp = await usernames(client, visitor, `/undangan/${token}/nama-pengguna`, {
      nama: 'Budi',
    })
    assert.equal(byWhatsApp.status(), 200)
  })
})

test.group('Accounts | operator resets a teacher’s password (D-688)', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))
  group.each.setup(() => fakeMail().restore)

  test('a new initial password: the old one stops, every session ends, logged', async ({
    client,
    assert,
  }) => {
    const { school, operator, session } = await operatorSchool(client)
    const { user: teacher, membership } = await createMember(school, 'teacher')
    const teacherSession = await signIn(client, 'app', teacher.email)

    const { response } = await guru(
      client,
      session,
      `/guru/${membership.publicId}/atur-ulang-kata-sandi`,
      { method: 'initial_password' }
    )
    assert.equal(response.header('location'), '/guru')
    const page = await inertiaPage(client, session, '/guru')
    const issued = page.inertiaProps.issuedPassword
    assert.equal(issued.purpose, 'reset')
    assert.equal(issued.email, teacher.email)
    assert.isNull(issued.username)

    await teacher.refresh()
    assert.isTrue(teacher.passwordChangeRequired)
    assert.isFalse(await stillSignedIn(client, teacherSession))
    const old = await passwordStep(client, 'app', { login: teacher.email, password: PASSWORD })
    assert.equal(old.response.header('location'), '/masuk')
    const fresh = await login(client, 'app', { login: teacher.email, password: issued.password })
    assert.equal(fresh.response.header('location'), '/akun/kata-sandi-awal')

    const [log] = await logRows('account.password_reset')
    assert.equal(log.subject_id, String(teacher.id))
    assert.deepEqual(log.changes, {
      school_id: school.id,
      by_user_id: operator.id,
      method: 'initial_password',
    })
    assert.notInclude(JSON.stringify(log), issued.password)
    assert.isTrue(await stillSignedIn(client, session))
  })

  test('a WhatsApp set-password link works once; an unconfirmed email stays so', async ({
    client,
    assert,
  }) => {
    const { school, session } = await operatorSchool(client)
    const teacher = await usernameUser('guru.rina', { email: 'rina@uji.test', initial: true })
    const membership = await joinSchool(school, teacher)

    await guru(client, session, `/guru/${membership.publicId}/atur-ulang-kata-sandi`, {
      method: 'whatsapp_link',
      whatsapp: WHATSAPP,
    })
    const page = await inertiaPage(client, session, '/guru')
    const link = page.inertiaProps.whatsAppLink
    assert.equal(link.purpose, 'password')
    assert.equal(link.name, 'Rina Lestari')
    assert.include(link.url, '/kata-sandi-baru/')
    assert.isTrue(link.waUrl.startsWith('https://wa.me/6281234567890?text='))
    assert.include(link.message, link.url)
    assert.isNull(page.inertiaProps.issuedPassword)

    const [log] = await logRows('account.password_reset')
    assert.notInclude(JSON.stringify(log.changes), '7890')
    const old = await passwordStep(client, 'app', { login: 'guru.rina', password: PASSWORD })
    assert.equal(old.response.header('location'), '/masuk')

    const token = (link.url as string).split('/').pop()!
    const visitor = await guest(client)
    const form = await inertiaPage(client, visitor, `/kata-sandi-baru/${token}`)
    assert.isTrue(form.inertiaProps.valid)
    assert.equal(form.inertiaProps.username, 'guru.rina')
    const { response } = await postForm(client, visitor, `/kata-sandi-baru/${token}`, {
      password: 'baru-sekali-9',
      password_confirmation: 'baru-sekali-9',
    })
    assert.equal(response.header('location'), '/masuk')

    await teacher.refresh()
    assert.isFalse(teacher.passwordChangeRequired)
    assert.isNull(teacher.emailVerifiedAt)
    const signedIn = await login(client, 'app', { login: 'guru.rina', password: 'baru-sekali-9' })
    assert.equal(signedIn.response.header('location'), '/kalender')
  })

  test('the operator may not reset a leader, a member elsewhere, or another school', async ({
    client,
    assert,
  }) => {
    const { school, session } = await operatorSchool(client)
    const other = await createSchool('SD Lain')

    const leader = await createMember(school, 'teacher')
    await createMember(school, 'operator', leader.user)
    const principal = await createMember(school, 'teacher')
    await createMember(school, 'principal', principal.user)
    const twoSchools = await createMember(school, 'teacher')
    await createMember(other, 'teacher', twoSchools.user)

    const page = await inertiaPage(client, session, '/guru')
    const canReset = Object.fromEntries(
      page.inertiaProps.teachers.map((row: { publicId: string; canReset: boolean }) => [
        row.publicId,
        row.canReset,
      ])
    )
    assert.isFalse(canReset[leader.membership.publicId])
    assert.isFalse(canReset[principal.membership.publicId])
    assert.isTrue(canReset[twoSchools.membership.publicId])

    for (const refused of [leader, principal, twoSchools]) {
      const { response } = await guru(
        client,
        session,
        `/guru/${refused.membership.publicId}/atur-ulang-kata-sandi`,
        { method: 'initial_password' }
      )
      assert.equal(response.header('location'), '/guru')
      const after = await inertiaPage(client, session, '/guru')
      assert.isNull(after.inertiaProps.issuedPassword)
      const user = await User.findOrFail(refused.user.id)
      assert.isTrue(await hash.verify(user.password, PASSWORD))
      assert.isFalse(user.passwordChangeRequired)
    }

    const elsewhere = await createMember(other, 'teacher')
    const operatorRow = await SchoolMembership.query({ connection: 'owner' })
      .where('school_id', school.id)
      .where('role', 'operator')
      .whereNot('user_id', leader.user.id)
      .firstOrFail()
    for (const publicId of [elsewhere.membership.publicId, operatorRow.publicId]) {
      const { response } = await guru(client, session, `/guru/${publicId}/atur-ulang-kata-sandi`, {
        method: 'initial_password',
      })
      assert.equal(response.status(), 404)
    }
    assert.lengthOf(await logRows('account.password_reset'), 0)
  })

  test('a WhatsApp reset needs a number', async ({ client, assert }) => {
    const { school, session } = await operatorSchool(client)
    const { membership, user } = await createMember(school, 'teacher')

    await guru(client, session, `/guru/${membership.publicId}/atur-ulang-kata-sandi`, {
      method: 'whatsapp_link',
    })
    const page = await inertiaPage(client, session, '/guru')
    assert.exists(page.inertiaProps.errors.whatsapp)
    const fresh = await User.findOrFail(user.id)
    assert.isTrue(await hash.verify(fresh.password, PASSWORD))
  })
})

test.group('Accounts | per-account limits and the first-password change', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))
  group.each.setup(() => fakeMail().restore)

  test('account changes are limited per account, not per school', async ({ client, assert }) => {
    await setGlobalSetting('limits.account_changes_per_account', { requests: 2, window: 10 })
    const { school, session } = await operatorSchool(client)

    for (const name of ['Satu', 'Dua']) {
      const { response } = await guru(client, session, '/guru/undangan-whatsapp', {
        name,
        whatsapp: WHATSAPP,
      })
      assert.equal(response.status(), 302)
    }
    const third = await guru(client, session, '/guru/akun', {
      name: 'Tiga',
      username: 'guru.tiga',
      email: '',
    })
    assert.equal(third.response.status(), 302)
    const blocked = await inertiaPage(client, session, '/guru')
    assert.match(blocked.body().flash?.error ?? '', /Terlalu banyak percobaan/)
    assert.isNull(await User.findBy('username', 'guru.tiga'))

    const { user } = await createMember(school, 'operator')
    const second = await signIn(client, 'app', user.email)
    const other = await guru(client, second, '/guru/akun', {
      name: 'Tiga',
      username: 'guru.tiga',
      email: '',
    })
    assert.equal(other.response.status(), 302)
  })

  test('username checks are limited per account', async ({ client, assert }) => {
    await setGlobalSetting('limits.username_check_per_account', 2)
    const { session } = await operatorSchool(client)
    const statuses = []
    for (let i = 0; i < 3; i++) {
      const answer = await usernames(client, session, '/guru/nama-pengguna', { nama: 'Budi' })
      statuses.push(answer.status())
    }
    assert.deepEqual(statuses, [200, 200, 429])
  })

  test('the first-password change is limited and logged', async ({ client, assert }) => {
    await setGlobalSetting('limits.first_password_per_account', { requests: 1, window: 10 })
    const school = await createSchool('SD Pertama')
    const user = await usernameUser('guru.baru', { initial: true })
    await joinSchool(school, user)
    const signedIn = await login(client, 'app', { login: 'guru.baru', password: PASSWORD })
    let session: Session = { area: 'app', sessionId: signedIn.sessionId! }

    const done = await postForm(client, session, '/akun/kata-sandi-awal', {
      password: 'kata-sandi-baru-7',
      password_confirmation: 'kata-sandi-baru-7',
    })
    assert.equal(done.response.status(), 302)
    session = done.session
    const [log] = await logRows('account.first_password')
    assert.equal(log.subject_id, String(user.id))
    assert.deepEqual(log.changes, {})
    assert.notInclude(JSON.stringify(log), 'kata-sandi-baru-7')

    const again = await postForm(
      client,
      session,
      '/akun/kata-sandi-awal',
      { password: 'kata-sandi-lagi-8', password_confirmation: 'kata-sandi-lagi-8' },
      '/akun'
    )
    const blocked = await inertiaPage(client, again.session, '/akun')
    assert.match(blocked.body().flash?.error ?? '', /Terlalu banyak percobaan/)
  })
})

test.group('Accounts | console makes and resets school accounts (D-688)', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))
  group.each.setup(() => fakeMail().restore)

  function onSchool(client: Client, session: Session, school: School, path: string, data: object) {
    return postForm(
      client,
      session,
      `/sekolah/${school.id}${path}`,
      data as Record<string, string>,
      `/sekolah/${school.id}`
    )
  }

  test('an admin makes a principal username account, shown once and logged', async ({
    client,
    assert,
  }) => {
    const school = await createSchool('SD Konsol Akun')
    const staff = await createStaffWithRole('admin')
    const session = await signIn(client, 'admin', staff.email)

    await onSchool(client, session, school, '/akun', {
      name: 'Hj. Nur Aini',
      username: 'nur.aini',
      email: '',
      role: 'principal',
    })
    const page = await inertiaPage(client, session, `/sekolah/${school.id}`)
    const issued = page.inertiaProps.issuedPassword
    assert.equal(issued.username, 'nur.aini')
    assert.equal(issued.purpose, 'created')
    assert.deepEqual(page.inertiaProps.creationMethods, [
      'email_invitation',
      'whatsapp_link',
      'username_password',
    ])
    const [member] = page.inertiaProps.members
    assert.equal(member.username, 'nur.aini')
    assert.isNull(member.email)

    const user = await User.findByOrFail('username', 'nur.aini')
    const membership = await SchoolMembership.query({ connection: 'owner' })
      .where('user_id', user.id)
      .firstOrFail()
    assert.equal(membership.role, 'principal')
    const [log] = await logRows('account.create')
    assert.equal(log.staff_user_id, staff.id)
    assert.deepEqual(log.changes, {
      school_id: school.id,
      role: 'principal',
      method: 'username_password',
    })
    assert.notInclude(JSON.stringify(log), issued.password)

    // A second principal is refused.
    await onSchool(client, session, school, '/akun', {
      name: 'Kepala Dua',
      username: 'kepala.dua',
      email: '',
      role: 'principal',
    })
    assert.isNull(await User.findBy('username', 'kepala.dua'))

    const answer = await usernames(client, session, `/sekolah/${school.id}/nama-pengguna`, {
      nama: 'Hj. Nur Aini',
    })
    assert.equal(answer.body().suggestion, 'nur.aini2')
  })

  test('the console keeps to the school’s creation methods', async ({ client, assert }) => {
    const school = await createSchool('SD Konsol Cara')
    await setSchoolSetting(school, 'accounts.creation_methods', ['email_invitation'])
    const staff = await createStaffWithRole('admin')
    const session = await signIn(client, 'admin', staff.email)

    await onSchool(client, session, school, '/akun', {
      name: 'Budi',
      username: 'budi.s',
      email: '',
      role: 'operator',
    })
    await onSchool(client, session, school, '/undangan-whatsapp', {
      name: 'Budi',
      whatsapp: WHATSAPP,
      role: 'operator',
    })
    assert.isNull(await User.findBy('username', 'budi.s'))
    assert.lengthOf(await allInvitations(), 0)
    const page = await inertiaPage(client, session, `/sekolah/${school.id}`)
    assert.deepEqual(page.inertiaProps.creationMethods, ['email_invitation'])
  })

  test('a WhatsApp invitation from the console is logged without the number', async ({
    client,
    assert,
  }) => {
    const school = await createSchool('SD Konsol WA')
    const staff = await createStaffWithRole('admin')
    const session = await signIn(client, 'admin', staff.email)

    await onSchool(client, session, school, '/undangan-whatsapp', {
      name: 'Budi Santoso',
      whatsapp: WHATSAPP,
      role: 'operator',
    })
    const page = await inertiaPage(client, session, `/sekolah/${school.id}`)
    assert.equal(page.inertiaProps.whatsAppLink.purpose, 'invitation')
    const [entry] = page.inertiaProps.invitations
    assert.equal(entry.channel, 'whatsapp')
    assert.equal(entry.whatsapp, '0812-****-7890')
    const [row] = await allInvitations()
    assert.equal(row.role, 'operator')
    assert.equal(row.invitedByStaffId, staff.id)
    const [log] = await logRows('invitation.create')
    assert.deepEqual(log.changes, { school_id: school.id, channel: 'whatsapp', role: 'operator' })
  })

  test('support may not make accounts, invite by WhatsApp or reset passwords', async ({
    client,
    assert,
  }) => {
    const school = await createSchool('SD Konsol Support')
    const { user } = await createMember(school, 'teacher')
    const staff = await createStaffWithRole('support')
    const session = await signIn(client, 'admin', staff.email)

    for (const [path, data] of [
      ['/akun', { name: 'Budi', username: 'budi.s', email: '', role: 'teacher' }],
      ['/undangan-whatsapp', { name: 'Budi', whatsapp: WHATSAPP, role: 'teacher' }],
    ] as const) {
      const { response } = await onSchool(client, session, school, path, data)
      assert.equal(response.status(), 403, path)
    }
    const check = await usernames(client, session, `/sekolah/${school.id}/nama-pengguna`, {
      nama: 'Budi',
    })
    assert.equal(check.status(), 403)
    const reset = await postForm(
      client,
      session,
      `/pengguna/${user.id}/atur-ulang-kata-sandi`,
      { method: 'initial_password' },
      '/pengguna'
    )
    assert.equal(reset.response.status(), 403)
    const page = await inertiaPage(client, session, `/pengguna?q=${user.email}`)
    assert.isFalse(page.inertiaProps.can.resetPasswords)
    const fresh = await User.findOrFail(user.id)
    assert.isTrue(await hash.verify(fresh.password, PASSWORD))
  })

  test('an admin resets any account from Pengguna, even a principal', async ({
    client,
    assert,
  }) => {
    const school = await createSchool('SD Konsol Reset')
    const user = await usernameUser('kepala.sekolah')
    await joinSchool(school, user, 'principal')
    const userSession = await login(client, 'app', { login: 'kepala.sekolah', password: PASSWORD })
    const staff = await createStaffWithRole('admin')
    const session = await signIn(client, 'admin', staff.email)

    const { response } = await postForm(
      client,
      session,
      `/pengguna/${user.id}/atur-ulang-kata-sandi`,
      { method: 'initial_password' },
      '/pengguna'
    )
    assert.equal(response.header('location'), '/pengguna?q=kepala.sekolah')
    const page = await inertiaPage(client, session, '/pengguna?q=kepala.sekolah')
    assert.isTrue(page.inertiaProps.can.resetPasswords)
    assert.equal(page.inertiaProps.issuedPassword.purpose, 'reset')
    const [row] = page.inertiaProps.users
    assert.isNull(row.email)
    assert.equal(row.username, 'kepala.sekolah')

    assert.isFalse(await stillSignedIn(client, { area: 'app', sessionId: userSession.sessionId! }))
    const [log] = await logRows('account.password_reset')
    assert.equal(log.staff_user_id, staff.id)
    assert.deepEqual(log.changes, { method: 'initial_password' })

    await postForm(
      client,
      session,
      `/pengguna/${user.id}/atur-ulang-kata-sandi`,
      { method: 'whatsapp_link', whatsapp: WHATSAPP },
      '/pengguna'
    )
    const linked = await inertiaPage(client, session, '/pengguna?q=kepala.sekolah')
    assert.equal(linked.inertiaProps.whatsAppLink.purpose, 'password')
    assert.include(linked.inertiaProps.whatsAppLink.url, '/kata-sandi-baru/')
  })
})

test.group('Accounts | email reset links of username accounts (D-183, D-688)', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))
  group.each.setup(() => fakeMail().restore)

  test('an unconfirmed email of a username account gets no link; a confirmed one does', async ({
    client,
    assert,
  }) => {
    const { fake } = fakeMail()
    const user = await usernameUser('guru.surel', { email: 'surel@uji.test' })

    await postForm(client, await guest(client), '/lupa-kata-sandi', { email: 'surel@uji.test' })
    assert.lengthOf(fake.mails.queued(), 0)

    user.emailVerifiedAt = DateTime.now()
    await user.save()
    await postForm(client, await guest(client), '/lupa-kata-sandi', { email: 'surel@uji.test' })
    assert.lengthOf(fake.mails.queued(), 1)
  })
})
