import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'
import School from '#models/school'
import StaffActivityLog from '#models/staff_activity_log'
import User from '#models/user'
import { trialOf, trialStatus } from '#accounts/trial'
import { createSchool, createTeacher, testRegions } from '#tests/helpers'
import { createStaffWithRole, inertiaPage, postForm, signIn } from '#tests/accounts'
import { decideAsOwner } from '#configuration/changes'
import { createStaff } from '#tests/helpers'
import {
  confirmChange,
  featureTargetRow,
  freshOwnerCode,
  postSetting,
  setGlobalSetting,
  staffChangesApplyDirectly,
} from '#tests/settings'
import { earlyAccessEnabled } from '#early_access/settings'
import { earlyAccessGroup, otherRegency, settingValue } from './fixtures.js'

/**
 * The free beta month (RS-32, D-498): the trial starts when it ends; it
 * is extended like a trial (same powers and limit, D-481); the console
 * settings for early access are logged.
 */
/** A valid instant (Luxon types a parsed date as possibly invalid). */
const at = (iso: string) => DateTime.fromISO(iso) as DateTime<true>

/** The early-access switch on Sakelar fitur: its Global target on. */
const SWITCH = '/sakelar-fitur/early-access'
const SWITCH_ON = { 'changes[0][target][kind]': 'global', 'changes[0][state]': 'true' }

test.group('Early access | beta month and trial', (group) => {
  earlyAccessGroup(group)

  test('the trial starts at the end of the beta month, then runs its length', ({ assert }) => {
    const now = at('2027-01-10T08:00:00+07:00')
    const betaEnds = at('2027-02-01T08:00:00+07:00')
    const inputs = {
      startedAt: at('2027-01-01T08:00:00+07:00'),
      userDays: null,
      schoolDays: [],
      defaultDays: 7,
      betaEndsAt: [null, betaEnds],
    }
    const during = trialStatus(inputs, now)
    assert.isTrue(during.inBeta)
    assert.isTrue(during.active)
    assert.equal(during.startedAt!.toMillis(), betaEnds.toMillis())
    assert.equal(during.endsAt!.toMillis(), betaEnds.plus({ days: 7 }).toMillis())

    const inTrial = trialStatus(inputs, betaEnds.plus({ days: 3 }))
    assert.isFalse(inTrial.inBeta)
    assert.isTrue(inTrial.active)
    assert.equal(inTrial.daysLeft, 4)

    const after = trialStatus(inputs, betaEnds.plus({ days: 8 }))
    assert.isFalse(after.active)

    // Without a beta period nothing changes.
    const plain = trialStatus({ ...inputs, betaEndsAt: [] }, now)
    assert.equal(plain.startedAt!.toMillis(), inputs.startedAt.toMillis())
    assert.isFalse(plain.inBeta)
  })

  test("a teacher of a beta school shares the school's month", async ({ assert }) => {
    const school = await createSchool('SD Beta')
    const ends = DateTime.now().plus({ days: 20 })
    await db
      .connection('owner')
      .from('schools')
      .where('id', school.id)
      .update({ beta_started_at: new Date(), beta_ends_at: ends.toJSDate() })
    const teacher = await createTeacher(school)
    teacher.trialStartedAt = DateTime.now()
    await teacher.save()
    const status = await trialOf(teacher, db.connection('owner'))
    assert.isTrue(status.inBeta)
    assert.closeTo(status.startedAt!.diff(ends, 'seconds').seconds, 0, 1)
  })

  test('"Tambah hari akses awal" follows the trial powers and limit', async ({
    client,
    assert,
  }) => {
    const school = await createSchool('SD Beta')
    const ends = DateTime.now().plus({ days: 5 })
    await db
      .connection('owner')
      .from('schools')
      .where('id', school.id)
      .update({ beta_started_at: new Date(), beta_ends_at: ends.toJSDate() })

    const sales = await createStaffWithRole('sales', { regionIds: [school.regionId] })
    const session = await signIn(client, 'admin', sales.email)
    const page = await inertiaPage(client, session, `/sekolah/${school.id}`)
    assert.isNotNull(page.inertiaProps.school.betaEndsAt)

    // Over the 14-day limit of trials.extend: refused.
    const { response: refused } = await postForm(
      client,
      session,
      `/sekolah/${school.id}/akses-awal`,
      { days: 30 },
      `/sekolah/${school.id}`
    )
    assert.equal(refused.status(), 403)

    await postForm(
      client,
      session,
      `/sekolah/${school.id}/akses-awal`,
      { days: 10 },
      `/sekolah/${school.id}`
    )
    const after = await School.findOrFail(school.id)
    assert.closeTo(after.betaEndsAt!.diff(ends.plus({ days: 10 }), 'minutes').minutes, 0, 1)
    const [log] = await StaffActivityLog.query().where('action', 'early_access.extend')
    assert.equal(log.subjectType, 'school')
    assert.equal(log.changes.days, 10)

    // A school without a beta month has nothing to extend.
    const plain = await createSchool('SD Biasa')
    const admin = await createStaffWithRole('admin')
    const adminSession = await signIn(client, 'admin', admin.email)
    const { session: next } = await postForm(
      client,
      adminSession,
      `/sekolah/${plain.id}/akses-awal`,
      { days: 7 },
      `/sekolah/${plain.id}`
    )
    const plainPage = await inertiaPage(client, next, `/sekolah/${plain.id}`)
    assert.include(plainPage.body().flash?.error, 'Tidak ada akses awal')
  })

  test('the "Tambah hari" forms start with the extend_default_days settings', async ({
    client,
    assert,
  }) => {
    const school = await createSchool('SD Beta')
    const admin = await createStaffWithRole('admin')
    const session = await signIn(client, 'admin', admin.email)
    const before = await inertiaPage(client, session, `/sekolah/${school.id}`)
    assert.deepEqual(before.inertiaProps.extendDefaultDays, { trial: 7, beta: 7 })

    await setGlobalSetting('trial.extend_default_days', 10)
    await setGlobalSetting('early_access.extend_default_days', 3)
    const schoolPage = await inertiaPage(client, session, `/sekolah/${school.id}`)
    assert.deepEqual(schoolPage.inertiaProps.extendDefaultDays, { trial: 10, beta: 3 })
    const users = await inertiaPage(client, session, '/pengguna')
    assert.deepEqual(users.inertiaProps.extendDefaultDays, { trial: 10, beta: 3 })
  })

  test("an individual teacher's month is extended from Pengguna", async ({ client, assert }) => {
    const user = await User.create({
      name: 'Guru Beta',
      email: 'guru.beta@uji.test',
      password: 'rahasia-guru-12',
      nip: null,
      betaStartedAt: DateTime.now().minus({ days: 40 }),
      betaEndsAt: DateTime.now().minus({ days: 10 }),
    })
    const admin = await createStaffWithRole('admin')
    const session = await signIn(client, 'admin', admin.email)
    await postForm(client, session, `/pengguna/${user.id}/akses-awal`, { days: 7 }, '/pengguna')
    await user.refresh()
    // An ended month opens again from today.
    assert.closeTo(user.betaEndsAt!.diff(DateTime.now().plus({ days: 7 }), 'minutes').minutes, 0, 1)
  })

  test("Penjualan of the teacher's school region finds the teacher, extends the month and the trial (D-502)", async ({
    client,
    assert,
  }) => {
    const { regency } = await testRegions()
    const lain = await otherRegency()
    const user = await User.create({
      name: 'Guru Mandiri',
      email: 'guru.mandiri@uji.test',
      password: 'rahasia-guru-12',
      nip: null,
      trialStartedAt: DateTime.now(),
      betaStartedAt: DateTime.now(),
      betaEndsAt: DateTime.now().plus({ days: 10 }),
    })
    await db.connection('owner').table('teacher_home_schools').insert({
      user_id: user.id,
      npsn: '20399003',
      school_name: 'SD Negeri Uji 3',
      level: 'sd',
      region_id: regency.id,
      district_id: null,
      from_directory: true,
      source: 'early_access_application',
      created_at: new Date(),
      updated_at: new Date(),
    })

    const sales = await createStaffWithRole('sales', { regionIds: [regency.id] })
    const session = await signIn(client, 'admin', sales.email)
    const found = await inertiaPage(client, session, '/pengguna?q=guru.mandiri')
    assert.lengthOf(found.inertiaProps.users, 1)

    const before = user.betaEndsAt!
    const { response } = await postForm(
      client,
      session,
      `/pengguna/${user.id}/akses-awal`,
      { days: 7 },
      '/pengguna'
    )
    assert.equal(response.status(), 302)
    await user.refresh()
    assert.closeTo(user.betaEndsAt!.diff(before.plus({ days: 7 }), 'minutes').minutes, 0, 1)

    // The trial too, within the D-481 limit (14 days per action); more is refused.
    const { response: trialExtended } = await postForm(
      client,
      session,
      `/pengguna/${user.id}/uji-coba`,
      { mode: 'extend', days: 5 },
      '/pengguna'
    )
    assert.equal(trialExtended.status(), 302)
    assert.lengthOf(
      await StaffActivityLog.query()
        .where('staff_user_id', sales.id)
        .where('subject_type', 'user')
        .whereNot('action', 'early_access.extend'),
      1
    )
    const { response: tooMany } = await postForm(
      client,
      session,
      `/pengguna/${user.id}/akses-awal`,
      { days: 30 },
      '/pengguna'
    )
    assert.equal(tooMany.status(), 403)

    // Penjualan of another kabupaten neither finds nor extends the teacher.
    const elsewhere = await createStaffWithRole('sales', { regionIds: [lain.regency.id] })
    const otherSession = await signIn(client, 'admin', elsewhere.email)
    const hidden = await inertiaPage(client, otherSession, '/pengguna?q=guru.mandiri')
    assert.lengthOf(hidden.inertiaProps.users, 0)
    const { response: refused } = await postForm(
      client,
      otherSession,
      `/pengguna/${user.id}/akses-awal`,
      { days: 3 },
      '/pengguna'
    )
    assert.equal(refused.status(), 403)
  })
})

test.group('Early access | settings', (group) => {
  earlyAccessGroup(group)

  test('admin turns early access on (Pemilik approves) and changes the quotas; each change is logged', async ({
    client,
    assert,
  }) => {
    const admin = await createStaffWithRole('admin')
    const session = await signIn(client, 'admin', admin.email)
    const page = await inertiaPage(client, session, '/pengaturan')
    const fields = (page.inertiaProps as any).fields as { key: string; value: unknown }[]
    const valueOf = (key: string) => fields.find((field) => field.key === key)?.value
    assert.equal(valueOf('early_access.quota.school'), 20)
    assert.equal(valueOf('early_access.quota.teacher'), 100)
    assert.isFalse(await earlyAccessEnabled())

    await staffChangesApplyDirectly()
    // The switch is a feature (Sakelar fitur, D-576); the quotas are settings.
    await postForm(client, session, SWITCH, SWITCH_ON, '/')
    await confirmChange(client, session)
    await postSetting(client, session, 'early_access.quota.school', 25)
    await confirmChange(client, session)
    // A switch always waits for Pemilik (D-576); the quota applies at once.
    assert.isUndefined(await featureTargetRow('features.early_access', 'global'))
    assert.equal(await settingValue('early_access.quota.school'), 25)
    const waiting = (await db
      .connection('owner')
      .from('setting_change_requests')
      .where('status', 'pending_owner')
      .select('id')) as { id: number }[]
    assert.lengthOf(waiting, 1)

    const owner = await createStaff(['owner'])
    const [decided] = await decideAsOwner(owner, [Number(waiting[0].id)], {
      approve: true,
      code: await freshOwnerCode(owner),
    })
    assert.equal(decided.status, 'applied')
    const stored = await featureTargetRow('features.early_access', 'global')
    assert.equal(stored?.state, 'on')
    assert.isTrue(await earlyAccessEnabled())

    const logs = await StaffActivityLog.query()
      .where('action', 'setting_change.applied')
      .orderBy('id')
    assert.deepEqual(
      logs.map((log) => (log.changes as { changes: unknown }).changes),
      [
        { 'early_access.quota.school @ global': [20, 25] },
        { 'features.early_access @ global': [false, true] },
      ]
    )
  })

  test('staff without settings.manage cannot change them', async ({ client, assert }) => {
    const sales = await createStaffWithRole('sales', { regionIds: [1] })
    const session = await signIn(client, 'admin', sales.email)
    const { response } = await postForm(client, session, SWITCH, SWITCH_ON, '/')
    assert.equal(response.status(), 403)
    const quota = await postSetting(client, session, 'early_access.quota.school', 25)
    assert.equal(quota.response.status(), 403)
    assert.isUndefined(await featureTargetRow('features.early_access', 'global'))
  })
})
