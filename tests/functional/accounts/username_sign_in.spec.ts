import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import limiter from '@adonisjs/limiter/services/main'
import { DateTime } from 'luxon'
import { sessionCookieNames } from '#config/session'
import { settings } from '#configuration/settings'
import User from '#models/user'
import SchoolMembership from '#models/school_membership'
import { PASSWORD, createSchool, createTeacher, login, visit } from '#tests/helpers'
import { postForm, type Session } from '#tests/accounts'
import { setGlobalSetting } from '#tests/settings'

/**
 * Username sign-in, the initial password's first-sign-in change and the
 * absolute session limit for school accounts (RS-92; D-611, D-612,
 * D-681).
 */

const NEUTRAL =
  'Email, nama pengguna, atau kata sandi salah. Periksa lagi, lalu coba masuk kembali.'

async function usernameTeacher(username: string, options: { initial?: boolean } = {}) {
  const school = await createSchool('SD Nama Pengguna')
  const user = await User.create({
    name: 'Rina Lestari',
    email: null,
    username,
    password: PASSWORD,
    nip: null,
    passwordChangeRequired: options.initial ?? false,
  })
  await SchoolMembership.create(
    {
      schoolId: school.id,
      userId: user.id,
      role: 'teacher',
      status: 'active',
      startedOn: DateTime.fromISO('2026-07-01'),
    },
    { connection: 'owner' }
  )
  return user
}

function cookie(sessionId: string) {
  return { name: sessionCookieNames.app, sessionId }
}

async function signInAs(client: Parameters<typeof login>[0], value: string, password = PASSWORD) {
  return login(client, 'app', { login: value, password })
}

async function loginError(client: Parameters<typeof login>[0], sessionId: string) {
  const form = await visit(client, 'app', '/masuk', cookie(sessionId)).withInertia()
  return form.inertiaProps.errors?.login as string | undefined
}

test.group('Accounts | sign-in by email or username (D-681)', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))

  test('a username signs in, in any case', async ({ client, assert }) => {
    await usernameTeacher('guru.rina')
    const { response } = await signInAs(client, '  Guru.Rina ')
    assert.equal(response.header('location'), '/kalender')
  })

  test('an account with both signs in with either; email sign-in still works', async ({
    client,
    assert,
  }) => {
    const teacher = await createTeacher(await createSchool('SD Dua Cara'))
    teacher.username = 'pak.budi'
    await teacher.save()

    const byEmail = await signInAs(client, teacher.email.toUpperCase())
    assert.equal(byEmail.response.header('location'), '/kalender')
    const byUsername = await signInAs(client, 'pak.budi')
    assert.equal(byUsername.response.header('location'), '/kalender')
  })

  test('an unknown account and a wrong password get the same answer', async ({
    client,
    assert,
  }) => {
    await usernameTeacher('guru.rina')
    const unknown = await signInAs(client, 'guru.tidakada')
    const wrong = await signInAs(client, 'guru.rina', 'salah-sekali')
    const unknownEmail = await signInAs(client, 'tidak@ada.test')
    for (const attempt of [unknown, wrong, unknownEmail]) {
      assert.equal(attempt.response.header('location'), '/masuk')
      assert.equal(await loginError(client, attempt.sessionId!), NEUTRAL)
    }
  })

  test('failures are throttled per username, whatever its case', async ({ client, assert }) => {
    await usernameTeacher('guru.rina')
    for (let attempt = 0; attempt < 5; attempt++) {
      await signInAs(client, attempt % 2 ? 'GURU.RINA' : 'guru.rina', 'salah-sekali')
    }
    const blocked = await signInAs(client, 'Guru.Rina')
    assert.equal(blocked.response.header('location'), '/masuk')
    assert.match((await loginError(client, blocked.sessionId!)) ?? '', /Terlalu banyak percobaan/)
  })
})

test.group('Accounts | initial password changed at the first sign-in (D-611)', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))

  test('every page leads to the change page until it is done', async ({ client, assert }) => {
    await usernameTeacher('guru.baru', { initial: true })
    const { response, sessionId } = await signInAs(client, 'guru.baru')
    assert.equal(response.header('location'), '/akun/kata-sandi-awal')

    for (const path of ['/kalender', '/akun', '/ganti-peran']) {
      const page = await visit(client, 'app', path, cookie(sessionId!))
      assert.equal(page.status(), 302, path)
      assert.equal(page.header('location'), '/akun/kata-sandi-awal', path)
    }
    const change = await visit(
      client,
      'app',
      '/akun/kata-sandi-awal',
      cookie(sessionId!)
    ).withInertia()
    change.assertStatus(200)
    change.assertInertiaComponent('auth/first_password')
    assert.deepEqual(change.inertiaProps.username, 'guru.baru')
    assert.equal(change.inertiaProps.name, 'Rina Lestari')

    // Keluar still works.
    const session: Session = { area: 'app', sessionId: sessionId! }
    const out = await postForm(client, session, '/keluar', {}, '/akun/kata-sandi-awal')
    assert.equal(out.response.header('location'), '/masuk')
  })

  test('the same password, or a common one, is refused', async ({ client, assert }) => {
    const user = await usernameTeacher('guru.baru', { initial: true })
    const { sessionId } = await signInAs(client, 'guru.baru')
    const session: Session = { area: 'app', sessionId: sessionId! }

    for (const [password, message] of [
      [PASSWORD, 'Kata sandi baru harus berbeda dari kata sandi awal.'],
      ['indonesia123', 'Kata sandi ini terlalu umum dan mudah ditebak. Pilih kata sandi lain.'],
    ]) {
      const { session: after } = await postForm(client, session, '/akun/kata-sandi-awal', {
        password,
        password_confirmation: password,
      })
      const page = await visit(
        client,
        'app',
        '/akun/kata-sandi-awal',
        cookie(after.sessionId)
      ).withInertia()
      assert.equal(page.inertiaProps.errors.password, message)
    }
    await user.refresh()
    assert.isTrue(user.passwordChangeRequired)
  })

  test('a new password clears the flag and ends the other sessions', async ({ client, assert }) => {
    const user = await usernameTeacher('guru.baru', { initial: true })
    const other = await signInAs(client, 'guru.baru')
    // The other session has made a request before the change.
    await visit(client, 'app', '/akun/kata-sandi-awal', cookie(other.sessionId!))
    const mine = await signInAs(client, 'guru.baru')
    const session: Session = { area: 'app', sessionId: mine.sessionId! }

    // Letters only is fine for a school account (D-612).
    const { response, session: after } = await postForm(client, session, '/akun/kata-sandi-awal', {
      password: 'kopisusupagi',
      password_confirmation: 'kopisusupagi',
    })
    assert.equal(response.header('location'), '/')
    await user.refresh()
    assert.isFalse(user.passwordChangeRequired)

    const home = await visit(client, 'app', '/kalender', cookie(after.sessionId)).withInertia()
    home.assertStatus(200)
    const done = await visit(client, 'app', '/akun/kata-sandi-awal', cookie(after.sessionId))
    assert.equal(done.header('location'), '/')

    const ended = await visit(client, 'app', '/kalender', cookie(other.sessionId!))
    assert.equal(ended.header('location'), '/masuk')
    const form = await visit(client, 'app', '/masuk', cookie(other.sessionId!)).withInertia()
    assert.equal(
      form.body().flash?.error,
      'Kata sandi akun Anda baru saja diganti, jadi Anda perlu masuk lagi.'
    )

    const again = await signInAs(client, 'guru.baru', 'kopisusupagi')
    assert.equal(again.response.header('location'), '/kalender')
  })
})

test.group('Accounts | absolute session limit (D-612)', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(async () => {
    settings.clearCache()
    await limiter.clear(['memory'])
    return () => settings.clearCache()
  })

  test('a session ends security.session_max_days.app days after its sign-in', async ({
    client,
    assert,
    cleanup,
  }) => {
    await usernameTeacher('guru.lama')
    await setGlobalSetting('security.session_max_days.app', 2)
    const { sessionId } = await signInAs(client, 'guru.lama')

    const realNow = Date.now
    cleanup(() => {
      Date.now = realNow
    })
    Date.now = () => realNow() + 47 * 60 * 60 * 1000
    const still = await visit(client, 'app', '/kalender', cookie(sessionId!)).withInertia()
    still.assertStatus(200)

    Date.now = () => realNow() + 49 * 60 * 60 * 1000
    const ended = await visit(client, 'app', '/kalender', cookie(sessionId!))
    assert.equal(ended.header('location'), '/masuk')
    Date.now = realNow
    const form = await visit(client, 'app', '/masuk', cookie(sessionId!)).withInertia()
    assert.equal(
      form.body().flash?.error,
      'Anda sudah masuk selama 2 hari. Demi keamanan, silakan masuk lagi.'
    )
  })
})
