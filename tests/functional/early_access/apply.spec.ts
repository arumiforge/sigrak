import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import EarlyAccessApplication from '#models/early_access_application'
import StaffActivityLog from '#models/staff_activity_log'
import User from '#models/user'
import { EarlyAccessReceivedMail } from '#mails/early_access_mails'
import { Turnstile } from '#services/turnstile'
import { apply } from '#early_access/applications'
import { LevelNotOfferedError } from '#early_access/errors'
import { resolveSchool } from '#early_access/home_school'
import { createSchool, createTeacher, testRegions, visit } from '#tests/helpers'
import { fakeMail, guest, inertiaPage, postForm } from '#tests/accounts'
import {
  directorySchool,
  earlyAccessGroup,
  pendingApplication,
  setQuota,
  turnEarlyAccess,
  turnstileOn,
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
  whatsapp: '0812 0000 0001',
  consent: 'on',
}

/** A teacher application naming a directory school (D-502). */
async function teacherWithSchool() {
  const school = await directorySchool('20399010', 'SD Negeri Uji 10')
  return { school, data: { ...TEACHER, npsn: school.npsn } }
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
      password: 'rahasia-guru-12',
      password_confirmation: 'rahasia-guru-12',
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
      password: 'rahasia-guru-12',
      password_confirmation: 'rahasia-guru-12',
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
      whatsapp: '+62 812-0000-0002',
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
    assert.equal(row.whatsapp, '+6281200000002')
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
      whatsapp: '081200000003',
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
      whatsapp: '081200000004',
      consent: 'on',
    })
    const page = await inertiaPage(client, session, '/daftar')
    assert.include(page.inertiaProps.errors.npsn, 'sudah memakai SIGRAK')
    assert.lengthOf(await EarlyAccessApplication.all(), 0)
  })

  test('a teacher names the school by NPSN; the region comes from the school', async ({
    client,
    assert,
  }) => {
    const { school, data } = await teacherWithSchool()
    const { response } = await applyAs(client, data)
    assert.equal(response.header('location'), '/daftar/terkirim')
    const [row] = await EarlyAccessApplication.all()
    assert.equal(row.kind, 'teacher')
    assert.equal(row.email, 'guru.mandiri@uji.test')
    assert.equal(row.whatsapp, '+6281200000001')
    assert.equal(row.npsn, school.npsn)
    assert.equal(row.schoolName, school.name)
    assert.equal(row.regionId, school.regency.id)
    assert.equal(row.districtId, school.district.id)
    assert.isTrue(row.fromDirectory)

    const existing = await createTeacher(await createSchool('SD Lain'))
    const { session } = await applyAs(client, { ...data, email: existing.email })
    const page = await inertiaPage(client, session, '/daftar')
    assert.include(page.inertiaProps.errors.email, 'sudah punya akun')
  })

  test('a teacher of a school SIGRAK already serves may still apply alone', async ({
    client,
    assert,
  }) => {
    const { school, data } = await teacherWithSchool()
    const served = await createSchool('SD Negeri Uji 10')
    served.npsn = school.npsn
    await served.save()
    const { response } = await applyAs(client, data)
    assert.equal(response.header('location'), '/daftar/terkirim')
    assert.lengthOf(await EarlyAccessApplication.all(), 1)
  })

  test('a teacher must name the school, a WhatsApp number and tick the consent', async ({
    client,
    assert,
  }) => {
    const { regency } = await testRegions()
    const { session } = await applyAs(client, { ...TEACHER, consent: '' })
    const page = await inertiaPage(client, session, '/daftar')
    assert.properties(page.inertiaProps.errors, ['consent', 'npsn'])

    // An NPSN the directory does not know needs the school's name, level and kabupaten/kota.
    const unknown = await applyAs(client, { ...TEACHER, npsn: '20399888' })
    const again = await inertiaPage(client, unknown.session, '/daftar')
    assert.properties(again.inertiaProps.errors, ['school_name', 'level', 'regency'])

    // The free kabupaten field is gone: the region only comes from the school.
    const typed = await applyAs(client, {
      ...TEACHER,
      npsn: '20399888',
      school_name: 'MI Swasta Uji',
      level: 'mi',
      regency: regency.id,
    })
    assert.equal(typed.response.header('location'), '/daftar/terkirim')
    const [row] = await EarlyAccessApplication.all()
    assert.equal(row.regionId, regency.id)
    assert.isFalse(row.fromDirectory)
  })

  test('the WhatsApp number is checked and stored as +628…', async ({ client, assert }) => {
    const { data } = await teacherWithSchool()
    for (const bad of ['12345', '0212345678', '+1 555 0100', 'nomor saya']) {
      const { session } = await applyAs(client, { ...data, whatsapp: bad })
      const page = await inertiaPage(client, session, '/daftar')
      assert.include(page.inertiaProps.errors.whatsapp, 'nomor WhatsApp', `"${bad}"`)
    }
    const missing = await applyAs(client, { ...data, whatsapp: '' })
    const page = await inertiaPage(client, missing.session, '/daftar')
    assert.property(page.inertiaProps.errors, 'whatsapp')
    assert.lengthOf(await EarlyAccessApplication.all(), 0)

    await applyAs(client, { ...data, whatsapp: '6281200000009' })
    const [row] = await EarlyAccessApplication.all()
    assert.equal(row.whatsapp, '+6281200000009')
  })

  test('applying again while pending changes nothing and sends nothing', async ({
    client,
    assert,
  }) => {
    const { fake } = fakeMail()
    const { data } = await teacherWithSchool()
    await applyAs(client, data)
    const { response } = await applyAs(client, data)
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
    const { data } = await teacherWithSchool()
    const { session } = await applyAs(client, data)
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
      offered: true,
    })
    const missing = await visit(client, 'app', '/daftar/npsn/20300009')
    assert.deepEqual(missing.body(), { found: false })
  })
})

test.group('Early access | levels not offered yet (D-520, D-618)', (group) => {
  earlyAccessGroup(group)
  group.each.setup(() => turnEarlyAccess(true))

  test('a school or teacher with an SMP directory NPSN is refused with a plain message', async ({
    client,
    assert,
  }) => {
    const smp = await directorySchool('20399050', 'SMP Negeri Uji 1', undefined, 'smp')

    const lookup = await visit(client, 'app', `/daftar/npsn/${smp.npsn}`)
    assert.equal(lookup.body().level, 'smp')
    assert.isFalse(lookup.body().offered)

    const { session } = await applyAs(client, {
      applicant_kind: 'school',
      npsn: smp.npsn,
      name: 'Bu Operator',
      email: 'operator@uji.test',
      whatsapp: '081200000005',
      consent: 'on',
    })
    const page = await inertiaPage(client, session, '/daftar')
    assert.equal(page.inertiaProps.errors.npsn, 'SIGRAK belum melayani jenjang sekolah ini.')

    const teacher = await applyAs(client, { ...TEACHER, npsn: smp.npsn })
    const teacherPage = await inertiaPage(client, teacher.session, '/daftar')
    assert.equal(teacherPage.inertiaProps.errors.npsn, 'SIGRAK belum melayani jenjang sekolah ini.')
    assert.lengthOf(await EarlyAccessApplication.all(), 0)
  })

  test('resolving a directory school of a level not offered throws', async ({ assert }) => {
    const mts = await directorySchool('20399051', 'MTs Negeri Uji 1', undefined, 'mts')
    await assert.rejects(
      () => resolveSchool({ npsn: mts.npsn, schoolName: null, level: null, regionId: null }),
      LevelNotOfferedError
    )
    await assert.rejects(
      () =>
        apply({
          kind: 'school',
          name: 'Bu Operator',
          email: 'operator@uji.test',
          whatsapp: '+6281200000006',
          npsn: mts.npsn,
          schoolName: null,
          level: null,
          regionId: null,
          message: null,
        }),
      LevelNotOfferedError
    )
    assert.lengthOf(await EarlyAccessApplication.all(), 0)
  })
})

test.group('Early access | Turnstile and limits', (group) => {
  earlyAccessGroup(group)
  group.each.setup(() => turnEarlyAccess(true))
  group.each.setup(() => turnstileOn())

  test('a form without a passing token is refused; a passing one goes through', async ({
    client,
    assert,
    cleanup,
  }) => {
    const { data } = await teacherWithSchool()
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
    const school = await directorySchool()
    const input = {
      kind: 'teacher' as const,
      name: 'Bu Guru',
      email: 'sering@uji.test',
      whatsapp: '+6281200000001',
      schoolName: null,
      npsn: school.npsn,
      level: null,
      regionId: null,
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
