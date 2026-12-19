import { test } from '@japa/runner'
import { DateTime } from 'luxon'
import db from '@adonisjs/lucid/services/db'
import EarlyAccessApplication from '#models/early_access_application'
import School from '#models/school'
import SchoolMembership from '#models/school_membership'
import StaffActivityLog from '#models/staff_activity_log'
import User from '#models/user'
import Region from '#models/region'
import TeacherHomeSchool from '#models/teacher_home_school'
import { seedRegionList } from '#regions/region_list'
import { EarlyAccessApprovedMail, EarlyAccessDeclinedMail } from '#mails/early_access_mails'
import { trialOf } from '#accounts/trial'
import { pruneApplications } from '#early_access/retention'
import { settings } from '#configuration/settings'
import { setGlobalSetting } from '#tests/settings'
import { createSchool, createTeacher, testRegions } from '#tests/helpers'
import {
  cookieOf,
  createStaffWithRole,
  fakeMail,
  guest,
  inertiaPage,
  postForm,
  signIn,
  tokenOf,
} from '#tests/accounts'
import { visit } from '#tests/helpers'
import {
  decidedDaysAgo,
  earlyAccessGroup,
  pendingApplication,
  setQuota,
  turnEarlyAccess,
} from './fixtures.js'

/**
 * Konsol › Akses awal (RS-32, D-498): approve inside the quota (the
 * account and the free month), decline with a reason (and apply again),
 * and who may do it: Admin everywhere, Penjualan in their region scope,
 * school-list-only scopes nowhere (D-486 analogy).
 */
async function adminSession(client: Parameters<typeof signIn>[0]) {
  const admin = await createStaffWithRole('admin')
  return { admin, session: await signIn(client, 'admin', admin.email) }
}

test.group('Early access | approve and decline', (group) => {
  earlyAccessGroup(group)

  test('approving a school makes the school, the operator and the free month', async ({
    client,
    assert,
  }) => {
    const { fake } = fakeMail()
    const application = await pendingApplication('school')
    const { admin, session } = await adminSession(client)

    const list = await inertiaPage(client, session, '/akses-awal')
    list.assertInertiaComponent('console/early_access')
    assert.equal(list.inertiaProps.counts.pending, 1)
    assert.equal(list.inertiaProps.applications[0].publicId, application.publicId)
    assert.isTrue(list.inertiaProps.can.decide)

    const detail = await inertiaPage(client, session, `/akses-awal/${application.publicId}`)
    detail.assertInertiaComponent('console/early_access_application')
    assert.isTrue(detail.inertiaProps.can.decide)

    const { response } = await postForm(
      client,
      session,
      `/akses-awal/${application.publicId}/setujui`,
      {},
      `/akses-awal/${application.publicId}`
    )
    assert.equal(response.header('location'), `/akses-awal/${application.publicId}`)

    await application.refresh()
    assert.equal(application.status, 'approved')
    assert.equal(application.decidedByStaffId, admin.id)

    const school = await School.findOrFail(application.createdSchoolId!)
    assert.equal(school.name, 'SD Negeri Uji 2')
    assert.equal(school.npsn, '20399002')
    assert.equal(school.regionSource, 'staff_manual')
    assert.isNotNull(school.betaStartedAt)
    assert.closeTo(school.betaEndsAt!.diff(DateTime.now().plus({ months: 1 }), 'hours').hours, 0, 1)

    const user = await User.findOrFail(application.userId!)
    assert.equal(user.email, 'operator@uji.test')
    assert.isNull(user.betaEndsAt, 'the operator shares the school period')
    const memberships = await SchoolMembership.query({ client: db.connection('owner') }).where(
      'user_id',
      user.id
    )
    assert.lengthOf(memberships, 1)
    assert.equal(memberships[0].role, 'operator')
    assert.equal(memberships[0].schoolId, school.id)

    // The trial starts when the free month ends (D-498).
    const trial = await trialOf(user, db.connection('owner'))
    assert.isTrue(trial.inBeta)
    assert.isTrue(trial.active)
    assert.equal(trial.startedAt!.toMillis(), school.betaEndsAt!.toMillis())
    // The default trial length (`trial.default_days`, 30 days, D-651).
    assert.equal(trial.endsAt!.toMillis(), school.betaEndsAt!.plus({ days: 30 }).toMillis())

    // The mail carries a set-password link that works and confirms the email.
    const mail = fake.mails.queued(
      (queued) => queued instanceof EarlyAccessApprovedMail
    )[0] as EarlyAccessApprovedMail
    assert.equal(mail.recipient, 'operator@uji.test')
    assert.match(mail.content.action!.url, /\/kata-sandi-baru\/[\w-]{43}$/)
    const visitor = await guest(client)
    await postForm(client, visitor, `/kata-sandi-baru/${tokenOf(mail)}`, {
      password: 'kataSandiOperator9',
      password_confirmation: 'kataSandiOperator9',
    })
    const operator = await signIn(client, 'app', 'operator@uji.test', 'kataSandiOperator9')
    const account = await inertiaPage(client, operator, '/akun')
    assert.isTrue(account.inertiaProps.trial.inBeta)
    assert.equal(account.inertiaProps.earlyAccessUntil, school.betaEndsAt!.toISO())

    const [log] = await StaffActivityLog.query().where('action', 'early_access.approve')
    assert.equal(log.staffUserId, admin.id)
    assert.equal(log.subjectType, 'beta_application')
  })

  test('approving a teacher gives the account its own free month', async ({ client, assert }) => {
    const { fake } = fakeMail()
    const application = await pendingApplication('teacher')
    const { session } = await adminSession(client)
    await postForm(
      client,
      session,
      `/akses-awal/${application.publicId}/setujui`,
      {},
      `/akses-awal/${application.publicId}`
    )
    const user = await User.findByOrFail('email', 'guru.mandiri@uji.test')
    assert.isNotNull(user.betaEndsAt)
    const trial = await trialOf(user, db.connection('owner'))
    assert.isTrue(trial.inBeta)
    assert.equal(trial.startedAt!.toMillis(), user.betaEndsAt!.toMillis())
    assert.lengthOf(
      fake.mails.queued((mail) => mail instanceof EarlyAccessApprovedMail),
      1
    )
    // The school the teacher named is kept as their home school (D-502, ready for B-01).
    const home = await TeacherHomeSchool.findByOrFail('userId', user.id)
    assert.equal(home.npsn, '20399003')
    assert.equal(home.schoolName, 'SD Negeri Uji 3')
    assert.equal(home.regionId, application.regionId)
    assert.equal(home.source, 'early_access_application')
  })

  test('the free period and the set-password link follow their settings', async ({
    client,
    assert,
  }) => {
    const { fake } = fakeMail()
    await setGlobalSetting('early_access.beta_length_months', 2)
    await setGlobalSetting('early_access.setup_link_valid_days', 3)
    const application = await pendingApplication('teacher')
    const { session } = await adminSession(client)
    await postForm(
      client,
      session,
      `/akses-awal/${application.publicId}/setujui`,
      {},
      `/akses-awal/${application.publicId}`
    )
    const user = await User.findByOrFail('email', 'guru.mandiri@uji.test')
    assert.closeTo(user.betaEndsAt!.diff(DateTime.now().plus({ months: 2 }), 'hours').hours, 0, 1)
    const mail = fake.mails.queued(
      (queued) => queued instanceof EarlyAccessApprovedMail
    )[0] as EarlyAccessApprovedMail
    assert.isDefined(mail)
    const token = (await db
      .connection('owner')
      .from('password_reset_tokens')
      .where('user_id', user.id)
      .first()) as { expires_at: Date }
    const days = DateTime.fromJSDate(token.expires_at).diff(DateTime.now(), 'days').days
    assert.closeTo(days, 3, 0.01)
  })

  test('the WhatsApp number is masked in the list and full on the detail page for deciders', async ({
    client,
    assert,
  }) => {
    const application = await pendingApplication('teacher')
    const { session } = await adminSession(client)
    const list = await inertiaPage(client, session, '/akses-awal')
    assert.equal(list.inertiaProps.applications[0].whatsapp, '0812-****-0001')
    const detail = await inertiaPage(client, session, `/akses-awal/${application.publicId}`)
    assert.equal(detail.inertiaProps.application.whatsapp, '0812-0000-0001')
    // The link opens with the WhatsApp template's text (D-585).
    assert.equal(
      detail.inertiaProps.application.whatsappUrl,
      `https://wa.me/6281200000001?text=${encodeURIComponent(
        'Halo, Pak Guru. Kami dari Tim SIGRAK ingin membahas lamaran akses awal Anda.'
      )}`
    )
  })

  test('an applicant who has an account by now keeps it and is told to sign in', async ({
    client,
    assert,
  }) => {
    const { fake } = fakeMail()
    const teacher = await createTeacher(await createSchool('SD Lama'))
    const application = await pendingApplication('teacher', { email: teacher.email })
    const { session } = await adminSession(client)
    await postForm(
      client,
      session,
      `/akses-awal/${application.publicId}/setujui`,
      {},
      `/akses-awal/${application.publicId}`
    )
    const after = await User.findOrFail(teacher.id)
    assert.isNotNull(after.betaEndsAt)
    assert.equal(after.password, teacher.password)
    const mail = fake.mails.queued(
      (queued) => queued instanceof EarlyAccessApprovedMail
    )[0] as EarlyAccessApprovedMail
    assert.match(mail.content.action!.url, /\/masuk$/)
  })

  test('a full quota blocks approval with a clear message', async ({ client, assert }) => {
    await setQuota('school', 0)
    const application = await pendingApplication('school')
    const { session } = await adminSession(client)

    const detail = await inertiaPage(client, session, `/akses-awal/${application.publicId}`)
    assert.isTrue(detail.inertiaProps.quota.school.full)

    const { session: after } = await postForm(
      client,
      session,
      `/akses-awal/${application.publicId}/setujui`,
      {},
      `/akses-awal/${application.publicId}`
    )
    const page = await inertiaPage(client, after, `/akses-awal/${application.publicId}`)
    assert.include(page.body().flash?.error, 'Kuota sekolah sudah penuh (0 dari 0)')
    await application.refresh()
    assert.equal(application.status, 'pending')
    assert.lengthOf(await School.all(), 0)
    assert.lengthOf(await User.all(), 0)

    // One place: the first approval takes it, the second waits.
    await setQuota('school', 1)
    const second = await pendingApplication('school', {
      email: 'kedua@uji.test',
      npsn: '20399004',
    })
    await postForm(client, after, `/akses-awal/${application.publicId}/setujui`, {}, '/akses-awal')
    await postForm(client, after, `/akses-awal/${second.publicId}/setujui`, {}, '/akses-awal')
    await second.refresh()
    assert.equal(second.status, 'pending')
    assert.lengthOf(await School.all(), 1)
  })

  test('a school application without a level is not approved, with a clear message', async ({
    client,
    assert,
  }) => {
    const application = await pendingApplication('school', { level: null })
    const { session } = await adminSession(client)
    const { session: after } = await postForm(
      client,
      session,
      `/akses-awal/${application.publicId}/setujui`,
      {},
      `/akses-awal/${application.publicId}`
    )
    const page = await inertiaPage(client, after, `/akses-awal/${application.publicId}`)
    assert.include(page.body().flash?.error, 'Jenjang sekolah pada lamaran ini kosong')
    await application.refresh()
    assert.equal(application.status, 'pending')
    assert.lengthOf(await School.all(), 0)
    assert.lengthOf(await User.all(), 0)
  })

  test('declining mails the reason; the applicant may apply again', async ({ client, assert }) => {
    const { fake } = fakeMail()
    await turnEarlyAccess(true)
    const { regency } = await testRegions()
    const application = await pendingApplication('teacher')
    const { session } = await adminSession(client)
    await postForm(
      client,
      session,
      `/akses-awal/${application.publicId}/tolak`,
      { reason: 'Kuota guru di daerah ini sedang penuh.' },
      `/akses-awal/${application.publicId}`
    )
    await application.refresh()
    assert.equal(application.status, 'declined')
    assert.equal(application.declineReason, 'Kuota guru di daerah ini sedang penuh.')
    const mail = fake.mails.queued(
      (queued) => queued instanceof EarlyAccessDeclinedMail
    )[0] as EarlyAccessDeclinedMail
    assert.equal(mail.recipient, 'guru.mandiri@uji.test')
    assert.isTrue(mail.content.paragraphs.some((line) => line.includes('sedang penuh')))
    assert.isTrue(mail.content.paragraphs.some((line) => line.includes('mendaftar lagi')))

    // Deciding again is refused.
    const { session: again } = await postForm(
      client,
      session,
      `/akses-awal/${application.publicId}/setujui`,
      {},
      `/akses-awal/${application.publicId}`
    )
    const page = await inertiaPage(client, again, `/akses-awal/${application.publicId}`)
    assert.include(page.body().flash?.error, 'sudah diputuskan')

    const visitor = await guest(client, 'app', '/daftar')
    const { response } = await postForm(client, visitor, '/daftar', {
      applicant_kind: 'teacher',
      name: 'Pak Guru',
      email: 'guru.mandiri@uji.test',
      whatsapp: '0812-0000-0001',
      npsn: '20399003',
      school_name: 'SD Negeri Uji 3',
      level: 'sd',
      regency: regency.id,
      consent: 'on',
    })
    assert.equal(response.header('location'), '/daftar/terkirim')
    const rows = await EarlyAccessApplication.query().orderBy('id', 'asc')
    assert.deepEqual(
      rows.map((row) => row.status),
      ['declined', 'pending']
    )
  })

  test('retention: declined deleted after 90 days, approved kept until 5 years after the account stops being active', async ({
    assert,
  }) => {
    const declined = await pendingApplication('teacher', { status: 'declined' })
    const recent = await pendingApplication('teacher', {
      status: 'declined',
      email: 'baru@uji.test',
    })
    const waiting = await pendingApplication('teacher', { email: 'tunggu@uji.test' })
    await decidedDaysAgo(declined, 91)
    await decidedDaysAgo(recent, 10)

    // Approved: an account last active 6 years ago, and one active last month.
    const owner = db.connection('owner')
    const longAgo = DateTime.now().minus({ years: 6 })
    const [idle] = await owner
      .table('users')
      .insert({
        name: 'Guru Lama',
        email: 'lama@uji.test',
        password: 'x',
        created_at: longAgo.toJSDate(),
        updated_at: longAgo.toJSDate(),
        last_active_at: longAgo.toJSDate(),
      })
      .returning('id')
    const [active] = await owner
      .table('users')
      .insert({
        name: 'Guru Aktif',
        email: 'aktif@uji.test',
        password: 'x',
        created_at: longAgo.toJSDate(),
        updated_at: longAgo.toJSDate(),
        last_active_at: DateTime.now().minus({ months: 1 }).toJSDate(),
      })
      .returning('id')
    const idleApproval = await pendingApplication('teacher', {
      status: 'approved',
      email: 'lama@uji.test',
      userId: idle.id,
    })
    const activeApproval = await pendingApplication('teacher', {
      status: 'approved',
      email: 'aktif@uji.test',
      userId: active.id,
    })
    await decidedDaysAgo(idleApproval, 6 * 366)
    await decidedDaysAgo(activeApproval, 6 * 366)

    assert.deepEqual(await pruneApplications(), {
      deleted: 1,
      anonymised: 1,
      invitationsCleared: 0,
    })
    assert.isNull(await EarlyAccessApplication.find(declined.id))
    await idleApproval.refresh()
    assert.isNull(idleApproval.email)
    assert.isNull(idleApproval.whatsapp)
    assert.isNull(idleApproval.applicantName)
    assert.isNotNull(idleApproval.anonymisedAt)
    assert.isNotNull(idleApproval.regionId)
    for (const kept of [recent, waiting, activeApproval]) {
      await kept.refresh()
      assert.isNotNull(kept.email)
      assert.isNotNull(kept.whatsapp)
    }

    // A shorter period from the settings (R10) takes the recent one too.
    try {
      await setGlobalSetting('retention.early_access.declined_days', 5)
      assert.deepEqual(await pruneApplications(), {
        deleted: 1,
        anonymised: 0,
        invitationsCleared: 0,
      })
      assert.isNull(await EarlyAccessApplication.find(recent.id))
      assert.isNotNull(await EarlyAccessApplication.find(waiting.id))
    } finally {
      settings.clearCache()
    }
  })
})

test.group('Early access | who may decide', (group) => {
  earlyAccessGroup(group)

  test('Penjualan decides only inside their region scope', async ({ client, assert }) => {
    const { regency, province } = await testRegions()
    // An invented second province with one regency (codes 39, 39.99).
    await seedRegionList(db.connection('owner'), {
      kemendagriCode: '39',
      dapodikCode: '390000',
      name: 'Provinsi Lain',
      children: [{ kemendagriCode: '39.99', name: 'Lain', regencyKind: 'kabupaten' }],
    })
    const other = await Region.findByOrFail('kemendagriCode', '39.99')
    const application = await pendingApplication('school')
    const elsewhere = await pendingApplication('teacher', {
      regionId: other.id,
      districtId: null,
    })

    // Province scope covers the regency below it.
    const sales = await createStaffWithRole('sales', { regionIds: [province.id] })
    const session = await signIn(client, 'admin', sales.email)
    const list = await inertiaPage(client, session, '/akses-awal')
    assert.deepEqual(
      list.inertiaProps.applications.map((row: { publicId: string }) => row.publicId),
      [application.publicId]
    )
    const hidden = await visit(
      client,
      'admin',
      `/akses-awal/${elsewhere.publicId}`,
      cookieOf(session)
    )
    hidden.assertStatus(404)
    const { response: refused } = await postForm(
      client,
      session,
      `/akses-awal/${elsewhere.publicId}/setujui`,
      {},
      '/akses-awal'
    )
    assert.equal(refused.status(), 404)
    await elsewhere.refresh()
    assert.equal(elsewhere.status, 'pending')

    await postForm(
      client,
      session,
      `/akses-awal/${application.publicId}/setujui`,
      {},
      '/akses-awal'
    )
    await application.refresh()
    assert.equal(application.status, 'approved')

    // A regency scope works the same way.
    const regencySales = await createStaffWithRole('sales', { regionIds: [regency.id] })
    const regencySession = await signIn(client, 'admin', regencySales.email)
    const regencyList = await inertiaPage(client, regencySession, '/akses-awal?status=approved')
    assert.lengthOf(regencyList.inertiaProps.applications, 1)
  })

  test('a school-list-only scope and roles without the ability get no access', async ({
    client,
  }) => {
    const school = await createSchool('SD Daftar')
    const application = await pendingApplication('school')
    for (const staff of [
      await createStaffWithRole('sales', { schoolIds: [school.id] }),
      await createStaffWithRole('support'),
      await createStaffWithRole('finance'),
    ]) {
      const session = await signIn(client, 'admin', staff.email)
      for (const path of [
        '/akses-awal',
        `/akses-awal/${application.publicId}`,
        '/akses-awal/undangan',
      ]) {
        const response = await visit(client, 'admin', path, cookieOf(session))
        response.assertStatus(403)
      }
    }
  })
})
