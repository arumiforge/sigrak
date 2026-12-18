import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import SchoolMembership from '#models/school_membership'
import User from '#models/user'
import StaffActivityLog from '#models/staff_activity_log'
import { Turnstile } from '#services/turnstile'
import { activeTurnstile, turnstileSeams } from '#integrations/turnstile'
import { readIntegration } from '#integrations/store'
import {
  globalSecretValue,
  postAndConfirm,
  setGlobalSecret,
  setGlobalSetting,
  staffChangesApplyDirectly,
} from '#tests/settings'
import { createSchool, PASSWORD } from '#tests/helpers'
import {
  createStaffWithRole,
  fakeMail,
  guest,
  inertiaPage,
  memberUser,
  postForm,
  signIn,
  signInMember,
  tokenOf,
} from '#tests/accounts'
import { earlyAccessGroup, turnEarlyAccess, turnstileOn } from './fixtures.js'

/**
 * Turnstile in the console (D-502): the switch and both keys live in
 * Konsol › Integrasi (secret encrypted), env wins when set (Fondasi
 * settings precedence), and Turnstile also guards the sign-in pages of
 * app. and admin. and (D-504) every instant sign-up: /daftar while
 * early access is off and the school invitation link. Off in tests
 * unless a test turns it on; the call to Cloudflare is always faked.
 */
const INTEGRATIONS = '/pengaturan/integrasi'
const SECRET = 'test-secret-key-1234'

/** An admin whose confirmed changes apply at once (the approvals switch off). */
async function adminSession(client: Parameters<typeof signIn>[0]) {
  const admin = await createStaffWithRole('admin')
  await staffChangesApplyDirectly()
  return { admin, session: await signIn(client, 'admin', admin.email) }
}

async function saveConsoleTurnstile(
  client: Parameters<typeof signIn>[0],
  session: Awaited<ReturnType<typeof adminSession>>['session'],
  values: Record<string, string>
) {
  return postAndConfirm(client, session, `${INTEGRATIONS}/turnstile`, values)
}

/** Posts the sign-in form of an area with an optional Turnstile token. */
async function signInWith(
  client: Parameters<typeof signIn>[0],
  area: 'app' | 'admin',
  email: string,
  token?: string
) {
  const visitor = await guest(client, area, '/masuk')
  // app. takes an email or a username on one field (D-681); admin. an email.
  const data: Record<string, string> =
    area === 'app' ? { login: email, password: PASSWORD } : { email, password: PASSWORD }
  if (token !== undefined) data['cf-turnstile-response'] = token
  return postForm(client, visitor, '/masuk', data)
}

test.group('Early access | Turnstile settings', (group) => {
  earlyAccessGroup(group)

  test('off by default: the sign-in pages show no widget and sign-in works', async ({
    client,
    assert,
  }) => {
    const active = await activeTurnstile()
    assert.isFalse(active.enabled)
    const visitor = await guest(client, 'app', '/masuk')
    const page = await inertiaPage(client, visitor, '/masuk')
    assert.isNull(page.inertiaProps.turnstile)

    const teacher = await memberUser(await createSchool('SD Masuk'), 'teacher')
    const { response } = await signInWith(client, 'app', teacher.email)
    assert.notEqual(response.header('location'), '/masuk')
  })

  test('admin saves the switch and keys; the secret is encrypted and never shown or logged', async ({
    client,
    assert,
  }) => {
    const { admin, session } = await adminSession(client)
    const before = await inertiaPage(client, session, INTEGRATIONS)
    assert.equal(before.inertiaProps.turnstile.source, 'none')
    assert.isFalse(before.inertiaProps.turnstile.active)

    await saveConsoleTurnstile(client, session, {
      enabled: 'on',
      site_key: 'test-site-key',
      secret_key: SECRET,
    })
    const row = await db
      .connection('owner')
      .from('setting_values')
      .where({ key: 'turnstile.secret_key', level: 'global' })
      .firstOrFail()
    assert.isNull(row.value)
    assert.notInclude(row.value_encrypted, SECRET)
    assert.equal(await globalSecretValue('turnstile.secret_key'), SECRET)
    assert.deepEqual((await readIntegration('turnstile'))!.value, {
      enabled: true,
      siteKey: 'test-site-key',
      secretKey: SECRET,
    })

    const after = await inertiaPage(client, session, INTEGRATIONS)
    assert.equal(after.inertiaProps.turnstile.source, 'console')
    assert.isTrue(after.inertiaProps.turnstile.active)
    assert.deepEqual(after.inertiaProps.turnstile.secretKey, { set: true, last4: '1234' })
    assert.notInclude(JSON.stringify(after.inertiaProps), SECRET)

    // An empty secret keeps the saved one; switching off is logged by field.
    await saveConsoleTurnstile(client, session, { enabled: 'off', site_key: 'test-site-key' })
    const switchedOff = await activeTurnstile()
    assert.isFalse(switchedOff.enabled)
    assert.equal(switchedOff.secretKey, SECRET)

    const logs = await StaffActivityLog.query()
      .where('action', 'setting_change.applied')
      .orderBy('id', 'asc')
    assert.lengthOf(logs, 2)
    assert.isTrue(logs.every((log) => log.staffUserId === admin.id))
    const first = logs[0].changes.changes as Record<string, unknown>
    assert.deepEqual(first['turnstile.secret_key @ global'], { secret: 'replaced' })
    // Off is the default, so the stored value is cleared.
    assert.deepEqual(logs[1].changes.changes, { 'turnstile.enabled @ global': [true, null] })
    const all = await StaffActivityLog.all()
    assert.notInclude(JSON.stringify(all.map((log) => log.changes)), SECRET)
  })

  test('env wins over the console when set ("Diatur oleh server")', async ({ client, assert }) => {
    const { session } = await adminSession(client)
    await saveConsoleTurnstile(client, session, {
      enabled: 'on',
      site_key: 'console-site-key',
      secret_key: SECRET,
    })
    turnstileSeams.env({ enabled: false, siteKey: 'env-site-key', secretKey: 'env-secret-9876' })
    const active = await activeTurnstile()
    assert.equal(active.source, 'env')
    assert.isFalse(active.enabled)
    const page = await inertiaPage(client, session, INTEGRATIONS)
    assert.equal(page.inertiaProps.turnstile.source, 'env')
    assert.equal(page.inertiaProps.turnstile.values.siteKey, 'env-site-key')
    assert.deepEqual(page.inertiaProps.turnstile.secretKey, { set: true, last4: '9876' })
  })

  test('only integrations.manage changes Turnstile', async ({ client, assert }) => {
    const support = await createStaffWithRole('support')
    const session = await signIn(client, 'admin', support.email)
    const { response } = await postForm(
      client,
      session,
      `${INTEGRATIONS}/turnstile`,
      { enabled: 'on', site_key: 'test-site-key', secret_key: SECRET },
      '/'
    )
    assert.equal(response.status(), 403)
    assert.isNull(await readIntegration('turnstile'))
  })
})

test.group('Early access | Turnstile on sign-in and the forms', (group) => {
  earlyAccessGroup(group)
  group.each.setup(async () => {
    // Console values, as an admin would save them.
    await setGlobalSetting('turnstile.enabled', true)
    await setGlobalSetting('turnstile.site_key', 'test-site-key')
    await setGlobalSecret('turnstile.secret_key', SECRET)
  })

  test('app sign-in needs a passing token; a failed check is not a wrong password', async ({
    client,
    assert,
    cleanup,
  }) => {
    cleanup(
      Turnstile.fake(async ({ token, secretKey }) => {
        assert.equal(secretKey, SECRET)
        if (token === 'down') throw new Error('unreachable')
        return { success: token === 'good', hostname: 'app.sigrak.test' }
      })
    )
    const teacher = await memberUser(await createSchool('SD Masuk'), 'teacher')
    const visitor = await guest(client, 'app', '/masuk')
    const page = await inertiaPage(client, visitor, '/masuk')
    assert.deepEqual(page.inertiaProps.turnstile, { siteKey: 'test-site-key' })

    for (const token of [undefined, '', 'bad', 'down']) {
      const { response, session } = await signInWith(client, 'app', teacher.email, token)
      assert.equal(response.header('location'), '/masuk', `token ${token}`)
      const after = await inertiaPage(client, session, '/masuk')
      assert.property(after.inertiaProps.errors, 'turnstile')
      assert.notProperty(after.inertiaProps.errors, 'login')
    }
    const { response } = await signInWith(client, 'app', teacher.email, 'good')
    assert.notEqual(response.header('location'), '/masuk')
  })

  test('the staff console sign-in checks the token for the admin host', async ({
    client,
    assert,
    cleanup,
  }) => {
    cleanup(Turnstile.fake(async ({ token }) => ({ success: true, hostname: token })))
    const staff = await createStaffWithRole('support')
    // A token solved on app. does not open admin.
    const wrongHost = await signInWith(client, 'admin', staff.email, 'app.sigrak.test')
    assert.equal(wrongHost.response.header('location'), '/masuk')
    const { response } = await signInWith(client, 'admin', staff.email, 'admin.sigrak.test')
    assert.notEqual(response.header('location'), '/masuk')
  })

  test('the early-access application reads the console switch too', async ({
    client,
    assert,
    cleanup,
  }) => {
    cleanup(Turnstile.fake(async () => ({ success: false })))
    await turnEarlyAccess(true)
    const visitor = await guest(client, 'app', '/daftar')
    const page = await inertiaPage(client, visitor, '/daftar')
    assert.deepEqual(page.inertiaProps.turnstile, { siteKey: 'test-site-key' })
    const { session } = await postForm(client, visitor, '/daftar', {
      'applicant_kind': 'teacher',
      'cf-turnstile-response': 'bad',
    })
    const after = await inertiaPage(client, session, '/daftar')
    assert.include(after.inertiaProps.errors.turnstile, 'Centang kotak verifikasi')
    assert.lengthOf(await db.connection('owner').from('early_access_applications'), 0)
  })
})

/** A Cloudflare stand-in: `good` passes, `down` is unreachable, anything else fails. */
function fakeCloudflare() {
  return Turnstile.fake(async ({ token }) => {
    if (token === 'down') throw new Error('unreachable')
    return { success: token === 'good', hostname: 'app.sigrak.test' }
  })
}

const FAILING_TOKENS = [undefined, '', 'bad', 'down']

function withToken(data: Record<string, string>, token: string | undefined) {
  return token === undefined ? data : { ...data, 'cf-turnstile-response': token }
}

test.group('Early access | Turnstile on instant sign-up (D-504)', (group) => {
  earlyAccessGroup(group)

  test('/daftar while early access is off needs a passing token', async ({
    client,
    assert,
    cleanup,
  }) => {
    await turnEarlyAccess(false)
    turnstileOn()
    cleanup(fakeCloudflare())
    const visitor = await guest(client, 'app', '/daftar')
    const page = await inertiaPage(client, visitor, '/daftar')
    page.assertInertiaComponent('auth/sign_up')
    assert.deepEqual(page.inertiaProps.turnstile, { siteKey: 'test-site-key' })

    const form = {
      name: 'Guru Langsung',
      email: 'langsung@uji.test',
      password: 'rahasia-guru-12',
      password_confirmation: 'rahasia-guru-12',
    }
    for (const token of FAILING_TOKENS) {
      const { response, session } = await postForm(
        client,
        visitor,
        '/daftar',
        withToken(form, token)
      )
      assert.equal(response.header('location'), '/daftar', `token ${token}`)
      const after = await inertiaPage(client, session, '/daftar')
      assert.property(after.inertiaProps.errors, 'turnstile')
      assert.notProperty(after.inertiaProps.errors, 'email')
      assert.include(
        after.inertiaProps.errors.turnstile,
        token === 'down' ? 'tidak bisa dihubungi' : 'Centang kotak verifikasi'
      )
    }
    assert.isNull(await User.findBy('email', 'langsung@uji.test'))

    const { response } = await postForm(client, visitor, '/daftar', withToken(form, 'good'))
    assert.equal(response.header('location'), '/akun')
    assert.isNotNull(await User.findBy('email', 'langsung@uji.test'))
  })

  test('a school invitation link that makes or signs in an account needs a passing token', async ({
    client,
    assert,
    cleanup,
  }) => {
    // Links made while Turnstile is off (the operator signs in normally).
    const { fake } = fakeMail()
    const school = await createSchool('SD Tujuan')
    const operator = await signInMember(client, school, 'operator')
    await postForm(client, operator, '/guru/undangan', { email: 'baru@uji.test' }, '/guru')
    const newToken = tokenOf(fake.mails.queued().at(-1)!)
    const existing = await User.create({
      name: 'Guru Lama',
      email: 'lama@uji.test',
      password: PASSWORD,
      nip: null,
    })
    await postForm(client, operator, '/guru/undangan', { email: existing.email! }, '/guru')
    const signInToken = tokenOf(fake.mails.queued().at(-1)!)

    turnstileOn()
    cleanup(fakeCloudflare())

    // A new account: signs up at once.
    const visitor = await guest(client)
    const page = await inertiaPage(client, visitor, `/undangan/${newToken}`)
    assert.equal(page.inertiaProps.invitation.mode, 'new_account')
    assert.deepEqual(page.inertiaProps.turnstile, { siteKey: 'test-site-key' })
    const account = {
      name: 'Bu Guru Baru',
      password: 'rahasia-guru-12',
      password_confirmation: 'rahasia-guru-12',
    }
    for (const token of FAILING_TOKENS) {
      const { response, session } = await postForm(
        client,
        visitor,
        `/undangan/${newToken}`,
        withToken(account, token)
      )
      assert.equal(response.header('location'), `/undangan/${newToken}`, `token ${token}`)
      const after = await inertiaPage(client, session, `/undangan/${newToken}`)
      assert.property(after.inertiaProps.errors, 'turnstile')
    }
    assert.isNull(await User.findBy('email', 'baru@uji.test'))
    const accepted = await postForm(
      client,
      visitor,
      `/undangan/${newToken}`,
      withToken(account, 'good')
    )
    assert.equal(accepted.response.header('location'), '/')
    assert.isNotNull(await User.findBy('email', 'baru@uji.test'))

    // An existing account: a failed check is not a wrong password.
    const other = await guest(client)
    const { session } = await postForm(
      client,
      other,
      `/undangan/${signInToken}`,
      withToken({ password: PASSWORD }, 'bad')
    )
    const after = await inertiaPage(client, session, `/undangan/${signInToken}`)
    assert.property(after.inertiaProps.errors, 'turnstile')
    assert.notProperty(after.inertiaProps.errors, 'password')
    const member = () =>
      SchoolMembership.query({ connection: 'owner' })
        .where('user_id', existing.id)
        .where('school_id', school.id)
        .first()
    assert.isNull(await member())
    const joined = await postForm(
      client,
      other,
      `/undangan/${signInToken}`,
      withToken({ password: PASSWORD }, 'good')
    )
    assert.equal(joined.response.header('location'), '/')
    assert.isNotNull(await member())
  })
})
