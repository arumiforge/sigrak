import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import EarlyAccessApplication from '#models/early_access_application'
import StaffActivityLog from '#models/staff_activity_log'
import User from '#models/user'
import { EarlyAccessReceivedMail } from '#mails/early_access_mails'
import { Turnstile } from '#services/turnstile'
import { createSchool, createTeacher, overrideConfig, testRegions, visit } from '#tests/helpers'
import { fakeMail, guest, inertiaPage, postForm } from '#tests/accounts'
import {
  directorySchool,
  earlyAccessGroup,
  pendingApplication,
  setQuota,
  turnEarlyAccess,
} from './fixtures.js'

/**
 * The public beta application (RS-32, D-498): /daftar while early access
 * is on. Schools (their operator) and individual teachers apply; nothing
 * is created but the application; the answer never tells whether an
 * email applied before.
 */
const TEACHER = {
  applicant_kind: 'teacher',
  name: 'Bu Guru Mandiri',
  email: 'Guru.Mandiri@Uji.test',
  consent: 'on',
}

async function applyAs(client: Parameters<typeof guest>[0], data: Record<string, string | number>) {
  const visitor = await guest(client, 'app', '/daftar')
  return postForm(client, visitor, '/daftar', data)
}

test.group('Early access | switch', (group) => {
  earlyAccessGroup(group)

  test('off (development and tests by default): /daftar keeps the instant sign-up', async ({
    client,
    assert,
  }) => {
    const visitor = await guest(client, 'app', '/daftar')
    const page = await inertiaPage(client, visitor, '/daftar')
    page.assertInertiaComponent('auth/sign_up')

    const { response } = await postForm(client, visitor, '/daftar', {
      name: 'Guru Langsung',
      email: 'langsung@uji.test',
      password: 'rahasia123',
      password_confirmation: 'rahasia123',
    })
    assert.equal(response.header('location'), '/akun')
    assert.isNotNull(await User.findBy('email', 'langsung@uji.test'))
    assert.lengthOf(await EarlyAccessApplication.all(), 0)
  })

  test('on: /daftar is the application and creates no account', async ({ client, assert }) => {
    await turnEarlyAccess(true)
    const { regency, province } = await testRegions()
    const visitor = await guest(client, 'app', '/daftar')
    const page = await inertiaPage(client, visitor, '/daftar')
    page.assertInertiaComponent('auth/early_access_apply')
    assert.deepInclude(page.inertiaProps.regions.provinces, {
      id: province.id,
      name: province.name,
    })
    assert.deepInclude(page.inertiaProps.regions.regencies, {
      id: regency.id,
      provinceId: province.id,
      label: 'Kabupaten Uji',
    })
    assert.isNull(page.inertiaProps.turnstile)

    // The old sign-up body is refused as an incomplete application.
    await postForm(client, visitor, '/daftar', {
      name: 'Guru Langsung',
      email: 'langsung@uji.test',
      password: 'rahasia123',
      password_confirmation: 'rahasia123',
    })
    assert.isNull(await User.findBy('email', 'langsung@uji.test'))
  })
})

test.group('Early access | apply', (group) => {
  earlyAccessGroup(group)
  group.each.setup(() => turnEarlyAccess(true))

  test('a school applies with a directory NPSN: the directory fills the school', async ({
    client,
    assert,
  }) => {
    const { fake } = fakeMail()
    const school = await directorySchool()
    const { response, session } = await applyAs(client, {
      applicant_kind: 'school',
      npsn: school.npsn,
      school_name: 'Nama Diketik',
      name: 'Bu Operator',
      email: 'Operator@Uji.test',
      message: 'Ingin mencoba jadwal.',
      consent: 'on',
    })
    assert.equal(response.header('location'), '/daftar/terkirim')

    const [row] = await EarlyAccessApplication.all()
    assert.equal(row.kind, 'school')
    assert.equal(row.status, 'pending')
    assert.equal(row.email, 'operator@uji.test')
    assert.equal(row.schoolName, school.name)
    assert.equal(row.regionId, school.regency.id)
    assert.equal(row.districtId, school.district.id)
    assert.isTrue(row.fromDirectory)
    assert.equal(row.message, 'Ingin mencoba jadwal.')
    assert.lengthOf(await User.all(), 0)

    const mails = fake.mails.queued((mail) => mail instanceof EarlyAccessReceivedMail)
    assert.lengthOf(mails, 1)
    const mail = mails[0] as EarlyAccessReceivedMail
    assert.equal(mail.recipient, 'operator@uji.test')
    assert.include(mail.content.paragraphs[0], school.name)
    assert.isUndefined(mail.content.action)

    // Logged as a system event, with ids only.
    const [log] = await StaffActivityLog.query().where('action', 'early_access.apply')
    assert.isNull(log.staffUserId)
    assert.equal(log.subjectType, 'beta_application')
    assert.notInclude(JSON.stringify(log.changes), 'operator@uji.test')

    const sent = await inertiaPage(client, session, '/daftar/terkirim')
    sent.assertInertiaComponent('auth/early_access_sent')
    assert.equal(sent.inertiaProps.kind, 'school')
    assert.isFalse(sent.inertiaProps.quotaFull)
  })

  test('an NPSN the directory does not know needs the name, level and kabupaten/kota', async ({
    client,
    assert,
  }) => {
    const { regency } = await testRegions()
    const base = {
      applicant_kind: 'school',
      npsn: '20399777',
      name: 'Pak Operator',
      email: 'baru@uji.test',
      consent: 'on',
    }
    const { session } = await applyAs(client, base)
    const page = await inertiaPage(client, session, '/daftar')
    assert.properties(page.inertiaProps.errors, ['school_name', 'level', 'regency'])
    assert.lengthOf(await EarlyAccessApplication.all(), 0)

    const { response } = await applyAs(client, {
      ...base,
      school_name: 'MI Swasta Uji',
      level: 'mi',
      regency: regency.id,
    })
    assert.equal(response.header('location'), '/daftar/terkirim')
    const [row] = await EarlyAccessApplication.all()
    assert.equal(row.schoolName, 'MI Swasta Uji')
    assert.equal(row.level, 'mi')
    assert.isFalse(row.fromDirectory)
  })

  test('a school SIGRAK already serves is refused', async ({ client, assert }) => {
    const school = await createSchool('SD Sudah Ada')
    school.npsn = '20399003'
    await school.save()
    const { session } = await applyAs(client, {
      applicant_kind: 'school',
      npsn: '20399003',
      school_name: 'SD Sudah Ada',
      level: 'sd',
      name: 'Bu Operator',
      email: 'operator@uji.test',
      consent: 'on',
    })
    const page = await inertiaPage(client, session, '/daftar')
    assert.include(page.inertiaProps.errors.npsn, 'sudah memakai SIGRAK')
    assert.lengthOf(await EarlyAccessApplication.all(), 0)
  })

  test('a teacher applies; an email that has an account is told to sign in', async ({
    client,
    assert,
  }) => {
    const { regency } = await testRegions()
    const { response } = await applyAs(client, { ...TEACHER, regency: regency.id })
    assert.equal(response.header('location'), '/daftar/terkirim')
    const [row] = await EarlyAccessApplication.all()
    assert.equal(row.kind, 'teacher')
    assert.equal(row.email, 'guru.mandiri@uji.test')
    assert.isNull(row.npsn)

    const existing = await createTeacher(await createSchool('SD Lain'))
    const { session } = await applyAs(client, {
      ...TEACHER,
      email: existing.email,
      regency: regency.id,
    })
    const page = await inertiaPage(client, session, '/daftar')
    assert.include(page.inertiaProps.errors.email, 'sudah punya akun')
  })

  test('a teacher must name the kabupaten/kota and tick the consent', async ({
    client,
    assert,
  }) => {
    const { session } = await applyAs(client, { ...TEACHER, consent: '' })
    const page = await inertiaPage(client, session, '/daftar')
    assert.property(page.inertiaProps.errors, 'consent')

    const second = await applyAs(client, TEACHER)
    const again = await inertiaPage(client, second.session, '/daftar')
    assert.property(again.inertiaProps.errors, 'regency')
    assert.lengthOf(await EarlyAccessApplication.all(), 0)
  })

  test('applying again while pending changes nothing and sends nothing', async ({
    client,
    assert,
  }) => {
    const { fake } = fakeMail()
    const { regency } = await testRegions()
    await applyAs(client, { ...TEACHER, regency: regency.id })
    const { response } = await applyAs(client, { ...TEACHER, regency: regency.id })
    assert.equal(response.header('location'), '/daftar/terkirim')
    assert.lengthOf(await EarlyAccessApplication.all(), 1)
    assert.lengthOf(
      fake.mails.queued((mail) => mail instanceof EarlyAccessReceivedMail),
      1
    )
  })

  test('when the places are full, the applicant still waits and is told so', async ({
    client,
    assert,
  }) => {
    const { fake } = fakeMail()
    await setQuota('teacher', 0)
    const { regency } = await testRegions()
    const { session } = await applyAs(client, { ...TEACHER, regency: regency.id })
    const sent = await inertiaPage(client, session, '/daftar/terkirim')
    assert.isTrue(sent.inertiaProps.quotaFull)
    assert.lengthOf(await EarlyAccessApplication.query().where('status', 'pending'), 1)
    const mail = fake.mails.queued(
      (queued) => queued instanceof EarlyAccessReceivedMail
    )[0] as EarlyAccessReceivedMail
    assert.isTrue(mail.content.paragraphs.some((line) => line.includes('penuh')))
  })

  test('the NPSN lookup answers with directory data only', async ({ client, assert }) => {
    const school = await directorySchool()
    const found = await visit(client, 'app', `/daftar/npsn/${school.npsn}`)
    found.assertStatus(200)
    assert.deepEqual(found.body(), {
      found: true,
      name: school.name,
      level: 'sd',
      regionId: school.regency.id,
      regionName: 'Uji',
      districtName: 'Uji',
      taken: false,
    })
    const missing = await visit(client, 'app', '/daftar/npsn/20300009')
    assert.deepEqual(missing.body(), { found: false })
  })
})

test.group('Early access | Turnstile and limits', (group) => {
  earlyAccessGroup(group)
  group.each.setup(() => turnEarlyAccess(true))
  group.each.setup(() =>
    overrideConfig({
      'turnstile.enabled': true,
      'turnstile.siteKey': 'test-site-key',
      'turnstile.secretKey': 'test-secret-key',
    })
  )

  test('a form without a passing token is refused; a passing one goes through', async ({
    client,
    assert,
    cleanup,
  }) => {
    const { regency } = await testRegions()
    const answers: { success: boolean; hostname?: string }[] = []
    const restore = Turnstile.fake(async ({ token }) => {
      if (token === 'down') throw new Error('unreachable')
      return token === 'good'
        ? { success: true, hostname: 'app.sigrak.test' }
        : (answers.shift() ?? { success: false })
    })
    cleanup(restore)

    const visitor = await guest(client, 'app', '/daftar')
    const page = await inertiaPage(client, visitor, '/daftar')
    assert.deepEqual(page.inertiaProps.turnstile, { siteKey: 'test-site-key' })

    const data = { ...TEACHER, regency: regency.id }
    for (const token of ['', 'bad', 'down']) {
      const { session } = await postForm(client, visitor, '/daftar', {
        ...data,
        'cf-turnstile-response': token,
      })
      const after = await inertiaPage(client, session, '/daftar')
      assert.property(after.inertiaProps.errors, 'turnstile', `token "${token}"`)
    }
    // A token for another site is refused too.
    answers.push({ success: true, hostname: 'other.example' })
    await postForm(client, visitor, '/daftar', { ...data, 'cf-turnstile-response': 'other' })
    assert.lengthOf(await EarlyAccessApplication.all(), 0)

    const { response } = await postForm(client, visitor, '/daftar', {
      ...data,
      'cf-turnstile-response': 'good',
    })
    assert.equal(response.header('location'), '/daftar/terkirim')
    assert.lengthOf(await EarlyAccessApplication.all(), 1)
  })

  test('one email applies at most three times an hour', async ({ assert, cleanup }) => {
    const restore = Turnstile.fake(async () => ({ success: true }))
    cleanup(restore)
    const { apply } = await import('#early_access/applications')
    const { regency } = await testRegions()
    const input = {
      kind: 'teacher' as const,
      name: 'Bu Guru',
      email: 'sering@uji.test',
      schoolName: null,
      npsn: null,
      level: null,
      regionId: regency.id,
      message: null,
    }
    for (let attempt = 0; attempt < 5; attempt++) {
      await apply(input)
      // Declined at once, so the next attempt could create a new row.
      await db.connection('owner').from('early_access_applications').update({ status: 'declined' })
    }
    assert.lengthOf(await EarlyAccessApplication.all(), 3)
  })

  test('a pending application of another kind does not block this one', async ({ assert }) => {
    await pendingApplication('school', { email: 'dua@uji.test' })
    await pendingApplication('teacher', { email: 'dua@uji.test' })
    assert.lengthOf(await EarlyAccessApplication.all(), 2)
  })
})
