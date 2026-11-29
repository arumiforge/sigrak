import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import IntegrationSetting from '#models/integration_setting'
import StaffActivityLog from '#models/staff_activity_log'
import { Turnstile } from '#services/turnstile'
import { activeTurnstile, turnstileSeams } from '#integrations/turnstile'
import { decryptPayload } from '#integrations/store'
import { createSchool, PASSWORD } from '#tests/helpers'
import {
  createStaffWithRole,
  guest,
  inertiaPage,
  memberUser,
  postForm,
  signIn,
} from '#tests/accounts'
import { earlyAccessGroup, turnEarlyAccess } from './fixtures.js'

/**
 * Turnstile in the console (D-502): the switch and both keys live in
 * Konsol › Integrasi (secret encrypted), env wins when set (Fondasi
 * settings precedence), and Turnstile also guards the sign-in pages of
 * app. and admin. Off in tests unless a test turns it on; the call to
 * Cloudflare is always faked.
 */
const INTEGRATIONS = '/pengaturan/integrasi'
const SECRET = 'test-secret-key-1234'

async function adminSession(client: Parameters<typeof signIn>[0]) {
  const admin = await createStaffWithRole('admin')
  return { admin, session: await signIn(client, 'admin', admin.email) }
}

async function saveConsoleTurnstile(
  client: Parameters<typeof signIn>[0],
  session: Awaited<ReturnType<typeof adminSession>>['session'],
  values: Record<string, string>
) {
  return postForm(client, session, `${INTEGRATIONS}/turnstile`, values, INTEGRATIONS)
}

/** Posts the sign-in form of an area with an optional Turnstile token. */
async function signInWith(
  client: Parameters<typeof signIn>[0],
  area: 'app' | 'admin',
  email: string,
  token?: string
) {
  const visitor = await guest(client, area, '/masuk')
  const data: Record<string, string> = { email, password: PASSWORD }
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
    const row = await IntegrationSetting.findByOrFail('key', 'turnstile')
    assert.notInclude(row.payload, SECRET)
    assert.deepEqual(decryptPayload('turnstile', row.payload), {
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
      .where('subject_type', 'integration')
      .where('subject_id', 'turnstile')
      .orderBy('id', 'asc')
    assert.lengthOf(logs, 2)
    assert.isTrue(logs.every((log) => log.staffUserId === admin.id))
    assert.equal((logs[0].changes as Record<string, unknown>).secretKey, 'changed')
    assert.notInclude(JSON.stringify(logs.map((log) => log.changes)), SECRET)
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
    assert.isNull(await IntegrationSetting.findBy('key', 'turnstile'))
  })
})

test.group('Early access | Turnstile on sign-in and the forms', (group) => {
  earlyAccessGroup(group)
  group.each.setup(async () => {
    // Console values, as an admin would save them.
    const { saveTurnstile } = await import('#integrations/turnstile')
    const admin = await createStaffWithRole('admin')
    await saveTurnstile(admin, { enabled: true, siteKey: 'test-site-key', secretKey: SECRET })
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
      assert.notProperty(after.inertiaProps.errors, 'email')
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
