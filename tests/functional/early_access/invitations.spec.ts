import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'
import EarlyAccessInvitation from '#models/early_access_invitation'
import School from '#models/school'
import SchoolMembership from '#models/school_membership'
import StaffActivityLog from '#models/staff_activity_log'
import TeacherHomeSchool from '#models/teacher_home_school'
import User from '#models/user'
import EmailConfirmationMail from '#mails/email_confirmation_mail'
import { hashToken } from '#accounts/tokens'
import { trialOf } from '#accounts/trial'
import { withinScopeForUser } from '#staff/access'
import { pruneApplications } from '#early_access/retention'
import { createSchool, testRegions, visit } from '#tests/helpers'
import {
  confirmChange,
  postSetting,
  setGlobalSetting,
  staffChangesApplyDirectly,
} from '#tests/settings'
import {
  cookieOf,
  createStaffWithRole,
  fakeMail,
  guest,
  inertiaPage,
  memberUser,
  postForm,
  signIn,
  tokenOf,
  type Session,
} from '#tests/accounts'
import {
  directorySchool,
  earlyAccessGroup,
  otherRegency,
  setQuota,
  settingValue,
} from './fixtures.js'

/**
 * Special early-access invitations (RS-32, D-498, D-502): Admin or
 * Penjualan make a link (shown once), the invitee registers at once and
 * skips the waiting list; single use, 14 days, revocable. A link is
 * limited to a region (or every region for Owner and Admin) and, unless
 * the console lets invitations bypass the quota, cannot go over it.
 */
const ACCOUNT = {
  name: 'Bu Undangan',
  email: 'Undangan@Uji.test',
  password: 'rahasia-guru-12',
  password_confirmation: 'rahasia-guru-12',
  whatsapp: '0812-3456-7890',
  consent: 'on',
}

type Client = Parameters<typeof signIn>[0]

async function makeLink(
  client: Client,
  session: Session,
  kind: 'school' | 'teacher',
  options: { note?: string; regionId?: number; whatsapp?: string } = {}
) {
  const { session: after } = await postForm(
    client,
    session,
    '/akses-awal/undangan',
    {
      applicant_kind: kind,
      note: options.note ?? '',
      region_id: options.regionId ?? '',
      whatsapp: options.whatsapp ?? '',
    },
    '/akses-awal/undangan'
  )
  const page = await inertiaPage(client, after, '/akses-awal/undangan')
  const link = page.inertiaProps.newLink as string | null
  return { link, token: link ? link.split('/').pop()! : '', page }
}

async function adminSession(client: Client) {
  const admin = await createStaffWithRole('admin')
  return { admin, session: await signIn(client, 'admin', admin.email) }
}

async function bypassQuota(on: boolean) {
  await setGlobalSetting('early_access.invitations_bypass_quota', on)
}

async function accept(client: Client, token: string, data: Record<string, string | number>) {
  const visitor = await guest(client, 'app', `/daftar/undangan/${token}`)
  return postForm(client, visitor, `/daftar/undangan/${token}`, { ...ACCOUNT, ...data })
}

test.group('Early access | invitations', (group) => {
  earlyAccessGroup(group)

  test('a teacher link: shown once, used once, the account starts its free month', async ({
    client,
    assert,
  }) => {
    const { fake } = fakeMail()
    const school = await directorySchool()
    const { admin, session } = await adminSession(client)
    const { link, token, page } = await makeLink(client, session, 'teacher', {
      note: 'Workshop Uji',
    })
    assert.match(link!, /^http:\/\/app\.sigrak\.test\/daftar\/undangan\/[\w-]{43}$/)
    assert.equal(page.inertiaProps.invitations[0].state, 'open')
    assert.equal(page.inertiaProps.invitations[0].note, 'Workshop Uji')
    assert.isNull(page.inertiaProps.invitations[0].region)
    assert.isFalse(page.inertiaProps.regionRequired)

    const [row] = await EarlyAccessInvitation.all()
    assert.equal(row.tokenHash, hashToken(token))
    assert.equal(row.createdByStaffId, admin.id)
    assert.isNull(row.regionId)
    assert.closeTo(row.expiresAt.diff(DateTime.now(), 'days').days, 14, 0.01)

    // The link is not shown again.
    const reload = await inertiaPage(client, session, '/akses-awal/undangan')
    assert.isNull(reload.inertiaProps.newLink)

    const visitor = await guest(client, 'app', `/daftar/undangan/${token}`)
    const open = await inertiaPage(client, visitor, `/daftar/undangan/${token}`)
    open.assertInertiaComponent('auth/early_access_invitation')
    assert.equal(open.inertiaProps.invitation.kind, 'teacher')
    // Since D-502 a teacher names their school on the link too.
    assert.isNotNull(open.inertiaProps.regions)

    const { response, session: signedIn } = await postForm(
      client,
      visitor,
      `/daftar/undangan/${token}`,
      { ...ACCOUNT, npsn: school.npsn }
    )
    assert.equal(response.header('location'), '/akun')
    const user = await User.findByOrFail('email', 'undangan@uji.test')
    assert.isNotNull(user.betaEndsAt)
    const trial = await trialOf(user, db.connection('owner'))
    assert.isTrue(trial.inBeta)
    assert.lengthOf(
      fake.mails.queued((mail) => mail instanceof EmailConfirmationMail),
      1
    )
    const home = await TeacherHomeSchool.findByOrFail('userId', user.id)
    assert.equal(home.npsn, school.npsn)
    assert.equal(home.regionId, school.regency.id)
    assert.equal(home.source, 'early_access_invitation')
    const account = await inertiaPage(client, signedIn, '/akun')
    account.assertStatus(200)
    assert.isNotNull(account.inertiaProps.earlyAccessUntil)

    await row.refresh()
    assert.equal(row.state, 'accepted')
    assert.equal(row.userId, user.id)
    const logs = await StaffActivityLog.query().orderBy('id', 'asc')
    const actions = logs.map((log) => log.action)
    assert.includeMembers(actions, ['early_access.invite', 'early_access.accept'])

    // Single use: the same link shows the neutral page and makes nothing.
    const second = await guest(client, 'app', `/daftar/undangan/${token}`)
    const used = await inertiaPage(client, second, `/daftar/undangan/${token}`)
    assert.isNull(used.inertiaProps.invitation)
    await postForm(client, second, `/daftar/undangan/${token}`, {
      ...ACCOUNT,
      npsn: school.npsn,
      email: 'lagi@uji.test',
    })
    assert.isNull(await User.findBy('email', 'lagi@uji.test'))
  })

  test('a link stays valid as long as early_access.invitation_valid_days says', async ({
    client,
    assert,
  }) => {
    await setGlobalSetting('early_access.invitation_valid_days', 30)
    const { session } = await adminSession(client)
    const { page } = await makeLink(client, session, 'teacher')
    assert.equal(page.inertiaProps.validDays, 30)
    const [row] = await EarlyAccessInvitation.all()
    assert.closeTo(row.expiresAt.diff(DateTime.now(), 'days').days, 30, 0.01)
  })

  test('a school link makes the school and its operator', async ({ client, assert }) => {
    const school = await directorySchool()
    const { session } = await adminSession(client)
    const { token } = await makeLink(client, session, 'school')

    const { response } = await accept(client, token, { npsn: school.npsn })
    assert.equal(response.header('location'), '/akun')

    const created = await School.findByOrFail('npsn', school.npsn)
    assert.equal(created.name, school.name)
    assert.equal(created.regionSource, 'npsn_directory')
    assert.equal(created.districtId, school.district.id)
    assert.isNotNull(created.betaEndsAt)
    const user = await User.findByOrFail('email', 'undangan@uji.test')
    const [membership] = await SchoolMembership.query({ client: db.connection('owner') }).where(
      'user_id',
      user.id
    )
    assert.equal(membership.role, 'operator')
    assert.equal(membership.schoolId, created.id)
  })

  test('a school link refuses a directory school of a level not offered yet', async ({
    client,
    assert,
  }) => {
    const smp = await directorySchool('20399052', 'SMP Negeri Uji 2', undefined, 'smp')
    const { session } = await adminSession(client)
    const { token } = await makeLink(client, session, 'school')

    const { session: after } = await accept(client, token, { npsn: smp.npsn })
    const page = await inertiaPage(client, after, `/daftar/undangan/${token}`)
    assert.equal(page.inertiaProps.errors.npsn, 'SIGRAK belum melayani jenjang sekolah ini.')
    assert.lengthOf(await School.all(), 0)
    assert.isNull(await User.findBy('email', 'undangan@uji.test'))
    const invitation = await EarlyAccessInvitation.findByOrFail('tokenHash', hashToken(token))
    assert.isNull(invitation.acceptedAt)
  })

  test('an expired or revoked link shows the neutral page', async ({ client, assert }) => {
    const { admin, session } = await adminSession(client)
    const expired = await makeLink(client, session, 'teacher')
    await db
      .connection('owner')
      .from('early_access_invitations')
      .where('token_hash', hashToken(expired.token))
      .update({ expires_at: DateTime.now().minus({ minutes: 1 }).toJSDate() })

    const revoked = await makeLink(client, session, 'teacher')
    const row = await EarlyAccessInvitation.findByOrFail('tokenHash', hashToken(revoked.token))
    await postForm(
      client,
      session,
      `/akses-awal/undangan/${row.publicId}/cabut`,
      {},
      '/akses-awal/undangan'
    )
    await row.refresh()
    assert.equal(row.state, 'revoked')
    assert.equal(row.revokedByStaffId, admin.id)

    for (const token of [expired.token, revoked.token]) {
      const visitor = await guest(client, 'app', `/daftar/undangan/${token}`)
      const page = await inertiaPage(client, visitor, `/daftar/undangan/${token}`)
      assert.isNull(page.inertiaProps.invitation)
      const { response } = await postForm(client, visitor, `/daftar/undangan/${token}`, ACCOUNT)
      assert.equal(response.header('location'), `/daftar/undangan/${token}`)
    }
    assert.lengthOf(await User.all(), 0)

    // Revoking twice is refused plainly.
    const { session: after } = await postForm(
      client,
      session,
      `/akses-awal/undangan/${row.publicId}/cabut`,
      {},
      '/akses-awal/undangan'
    )
    const list = await inertiaPage(client, after, '/akses-awal/undangan')
    assert.include(list.body().flash?.error, 'sudah dipakai, dicabut, atau kedaluwarsa')
  })

  test('an email that has an account is refused on the link', async ({ client, assert }) => {
    const school = await directorySchool()
    const existing = await User.create({
      name: 'Sudah Ada',
      email: 'undangan@uji.test',
      password: 'rahasia-guru-12',
      nip: null,
    })
    const { session } = await adminSession(client)
    const { token } = await makeLink(client, session, 'teacher')
    const { session: after } = await accept(client, token, { npsn: school.npsn })
    const page = await inertiaPage(client, after, `/daftar/undangan/${token}`)
    assert.include(page.inertiaProps.errors.email, 'sudah punya akun')
    await existing.refresh()
    assert.isNull(existing.betaEndsAt)
    const [row] = await EarlyAccessInvitation.all()
    assert.equal(row.state, 'open')
  })
})

test.group('Early access | invitations and the quota (D-502)', (group) => {
  earlyAccessGroup(group)

  test('by default a link of a full kind is not made, with a clear message', async ({
    client,
    assert,
  }) => {
    await setQuota('school', 0)
    const { session } = await adminSession(client)
    const before = await inertiaPage(client, session, '/akses-awal/undangan')
    assert.isFalse(before.inertiaProps.bypassQuota)
    assert.isTrue(before.inertiaProps.quota.school.full)

    const { session: after } = await postForm(
      client,
      session,
      '/akses-awal/undangan',
      { applicant_kind: 'school', note: '', region_id: '' },
      '/akses-awal/undangan'
    )
    const page = await inertiaPage(client, after, '/akses-awal/undangan')
    assert.include(page.inertiaProps.errors.applicant_kind, 'Kuota sekolah sudah penuh (0 dari 0)')
    assert.isNull(page.inertiaProps.newLink)
    assert.lengthOf(await EarlyAccessInvitation.all(), 0)

    // The other kind still has room.
    const { link } = await makeLink(client, session, 'teacher')
    assert.isString(link)
  })

  test('by default using a link is refused while the kind is full; the link stays open', async ({
    client,
    assert,
  }) => {
    const school = await directorySchool()
    const { session } = await adminSession(client)
    const { token } = await makeLink(client, session, 'school')
    await setQuota('school', 0)

    const { session: after } = await accept(client, token, { npsn: school.npsn })
    const page = await inertiaPage(client, after, `/daftar/undangan/${token}`)
    assert.include(page.inertiaProps.errors.quota, 'sedang penuh')
    assert.lengthOf(await School.all(), 0)
    assert.lengthOf(await User.all(), 0)
    const [row] = await EarlyAccessInvitation.all()
    assert.equal(row.state, 'open')

    // Room again: the same link works.
    await setQuota('school', 5)
    const { response } = await accept(client, token, { npsn: school.npsn })
    assert.equal(response.header('location'), '/akun')
  })

  test('with the bypass setting on, invitations go over the quota (with a warning)', async ({
    client,
    assert,
  }) => {
    await setQuota('school', 0)
    await bypassQuota(true)
    const school = await directorySchool()
    const { session } = await adminSession(client)
    const { token, page } = await makeLink(client, session, 'school')
    assert.isTrue(page.inertiaProps.bypassQuota)
    assert.isTrue(page.inertiaProps.quota.school.full)

    const { response } = await accept(client, token, { npsn: school.npsn })
    assert.equal(response.header('location'), '/akun')
    assert.isNotNull(await School.findBy('npsn', school.npsn))
    const [log] = await StaffActivityLog.query().where('action', 'early_access.accept')
    assert.equal((log.changes as { bypass_quota: boolean }).bypass_quota, true)
  })

  test('the bypass setting is changed on Pengaturan by settings.manage only, and logged', async ({
    client,
    assert,
  }) => {
    const { admin, session } = await adminSession(client)
    const settings = await inertiaPage(client, session, '/pengaturan')
    const bypass = (
      (settings.inertiaProps as any).fields as { key: string; value: unknown }[]
    ).find((field) => field.key === 'early_access.invitations_bypass_quota')
    assert.isFalse(bypass?.value)
    await staffChangesApplyDirectly()
    await postSetting(client, session, 'early_access.invitations_bypass_quota', true)
    await confirmChange(client, session)
    assert.isTrue(await settingValue('early_access.invitations_bypass_quota'))
    const [log] = await StaffActivityLog.query().where('action', 'setting_change.applied')
    assert.equal(log.staffUserId, admin.id)
    assert.deepEqual((log.changes as { changes: unknown }).changes, {
      'early_access.invitations_bypass_quota @ global': [false, true],
    })

    const { regency } = await testRegions()
    const sales = await createStaffWithRole('sales', { regionIds: [regency.id] })
    const salesSession = await signIn(client, 'admin', sales.email)
    const { response } = await postSetting(
      client,
      salesSession,
      'early_access.invitations_bypass_quota',
      false
    )
    assert.equal(response.status(), 403)
    assert.isTrue(await settingValue('early_access.invitations_bypass_quota'))
  })
})

test.group('Early access | regional invitations (D-502)', (group) => {
  earlyAccessGroup(group)

  test('a link limited to a kabupaten only accepts schools inside it', async ({
    client,
    assert,
  }) => {
    const { regency } = await testRegions()
    const lain = await otherRegency()
    const inside = await directorySchool('20399001', 'SD Negeri Uji 1')
    const outside = await directorySchool('20398001', 'SD Negeri Lain 1', lain)
    const { session } = await adminSession(client)
    const { token, page } = await makeLink(client, session, 'school', { regionId: regency.id })
    assert.equal(page.inertiaProps.invitations[0].region.id, regency.id)
    assert.equal(page.inertiaProps.invitations[0].region.name, 'Uji')

    const visitor = await guest(client, 'app', `/daftar/undangan/${token}`)
    const open = await inertiaPage(client, visitor, `/daftar/undangan/${token}`)
    assert.equal(open.inertiaProps.invitation.region.id, regency.id)

    const { session: refused } = await accept(client, token, { npsn: outside.npsn })
    const errorPage = await inertiaPage(client, refused, `/daftar/undangan/${token}`)
    assert.include(errorPage.inertiaProps.errors.npsn, 'di luar wilayah undangan')
    assert.lengthOf(await School.all(), 0)

    const { response } = await accept(client, token, { npsn: inside.npsn })
    assert.equal(response.header('location'), '/akun')
  })

  test("a teacher link checks the region of the teacher's school, typed schools too", async ({
    client,
    assert,
  }) => {
    const { province, regency } = await testRegions()
    const lain = await otherRegency()
    const { session } = await adminSession(client)
    const { token } = await makeLink(client, session, 'teacher', { regionId: lain.regency.id })

    const { session: refused } = await accept(client, token, {
      npsn: '20399555',
      school_name: 'MI Swasta Uji',
      level: 'mi',
      regency: regency.id,
    })
    const errorPage = await inertiaPage(client, refused, `/daftar/undangan/${token}`)
    assert.include(errorPage.inertiaProps.errors.npsn, 'di luar wilayah undangan')

    const { response } = await accept(client, token, {
      npsn: '20398555',
      school_name: 'MI Swasta Lain',
      level: 'mi',
      regency: lain.regency.id,
    })
    assert.equal(response.header('location'), '/akun')

    // A province link: every kabupaten below it fits.
    const provinceLink = await makeLink(client, session, 'teacher', { regionId: province.id })
    const { response: fits } = await accept(client, provinceLink.token, {
      email: 'guru.provinsi@uji.test',
      npsn: '20399556',
      school_name: 'MI Swasta Uji Dua',
      level: 'mi',
      regency: regency.id,
    })
    assert.equal(fits.header('location'), '/akun')
  })

  test('Penjualan must pick a region inside their scope and sees only those links', async ({
    client,
    assert,
  }) => {
    const { regency, district } = await testRegions()
    const lain = await otherRegency()
    const { session: adminSessionCookie } = await adminSession(client)
    const everywhere = await makeLink(client, adminSessionCookie, 'teacher')
    const lainLink = await makeLink(client, adminSessionCookie, 'teacher', {
      regionId: lain.regency.id,
    })

    const sales = await createStaffWithRole('sales', { regionIds: [regency.id] })
    const session = await signIn(client, 'admin', sales.email)

    // No region: refused (a region-bound link only).
    const { session: noRegion } = await postForm(
      client,
      session,
      '/akses-awal/undangan',
      { applicant_kind: 'teacher', note: '', region_id: '' },
      '/akses-awal/undangan'
    )
    const noRegionPage = await inertiaPage(client, noRegion, '/akses-awal/undangan')
    assert.isTrue(noRegionPage.inertiaProps.regionRequired)
    assert.include(noRegionPage.inertiaProps.errors.region_id, 'Pilih wilayah')

    // Outside the scope: refused.
    const { session: outside } = await postForm(
      client,
      session,
      '/akses-awal/undangan',
      { applicant_kind: 'teacher', note: '', region_id: lain.regency.id },
      '/akses-awal/undangan'
    )
    const outsidePage = await inertiaPage(client, outside, '/akses-awal/undangan')
    assert.include(outsidePage.inertiaProps.errors.region_id, 'di luar cakupan')

    // Inside: the regency itself or a kecamatan below it.
    const own = await makeLink(client, session, 'school', { regionId: regency.id })
    assert.isString(own.link)
    const small = await makeLink(client, session, 'teacher', { regionId: district.id })
    assert.isString(small.link)
    assert.deepEqual(
      small.page.inertiaProps.invitations.map((row: { region: { id: number } }) => row.region.id),
      [district.id, regency.id]
    )

    // Links outside the scope (or valid everywhere) are neither listed nor revocable.
    for (const token of [everywhere.token, lainLink.token]) {
      const row = await EarlyAccessInvitation.findByOrFail('tokenHash', hashToken(token))
      const { response } = await postForm(
        client,
        session,
        `/akses-awal/undangan/${row.publicId}/cabut`,
        {},
        '/akses-awal/undangan'
      )
      assert.equal(response.status(), 404)
      await row.refresh()
      assert.equal(row.state, 'open')
    }

    // The region search offers only regions inside the scope.
    const search = await visit(
      client,
      'admin',
      '/akses-awal/undangan/wilayah?q=Lain',
      cookieOf(session)
    )
    search.assertStatus(200)
    assert.deepEqual(search.body().regions, [])
    const ownSearch = await visit(
      client,
      'admin',
      '/akses-awal/undangan/wilayah?q=Uji',
      cookieOf(session)
    )
    assert.includeMembers(
      ownSearch.body().regions.map((region: { id: number }) => region.id),
      [regency.id, district.id]
    )
  })

  test('a school-list-only scope cannot make links', async ({ client, assert }) => {
    const school = await createSchool('SD Daftar')
    const listOnly = await createStaffWithRole('sales', { schoolIds: [school.id] })
    const listSession = await signIn(client, 'admin', listOnly.email)
    const page = await visit(client, 'admin', '/akses-awal/undangan', cookieOf(listSession))
    page.assertStatus(403)
    const { response } = await postForm(
      client,
      listSession,
      '/akses-awal/undangan',
      { applicant_kind: 'teacher' },
      '/akses-awal'
    )
    assert.equal(response.status(), 403)
    assert.lengthOf(await EarlyAccessInvitation.all(), 0)
  })
})

test.group('Early access | WhatsApp on invitations (D-504)', (group) => {
  earlyAccessGroup(group)

  test('the console form takes an optional WhatsApp number, normalised and masked in the list', async ({
    client,
    assert,
  }) => {
    const { session } = await adminSession(client)

    // Same rule as the application: not an Indonesian mobile number is refused.
    for (const whatsapp of ['12345', '+1 555 123 4567', '0212345678']) {
      const { page, link } = await makeLink(client, session, 'teacher', { whatsapp })
      assert.isNull(link, whatsapp)
      assert.property(page.inertiaProps.errors, 'whatsapp', whatsapp)
    }
    assert.lengthOf(await EarlyAccessInvitation.all(), 0)

    // Empty is fine: the invitee gives their own number.
    const empty = await makeLink(client, session, 'teacher')
    assert.isNotNull(empty.link)
    const { page } = await makeLink(client, session, 'school', { whatsapp: '0812 3456 7890' })
    const row = await EarlyAccessInvitation.query().where('kind', 'school').firstOrFail()
    assert.equal(row.whatsapp, '+6281234567890')
    const listed = page.inertiaProps.invitations.find(
      (invitation: { kind: string }) => invitation.kind === 'school'
    )
    assert.equal(listed.whatsapp, '0812-****-7890')
    assert.notInclude(JSON.stringify(page.inertiaProps.invitations), '0812-3456')

    // The number is never logged.
    const logs = await StaffActivityLog.query().where('subject_type', 'beta_invitation')
    assert.notInclude(JSON.stringify(logs.map((log) => log.changes)), '81234567890')
  })

  test('the invitee must give a valid WhatsApp number; it replaces the one staff noted', async ({
    client,
    assert,
  }) => {
    const school = await directorySchool()
    const { session } = await adminSession(client)
    const { token } = await makeLink(client, session, 'teacher', { whatsapp: '0812-0000-0001' })

    for (const whatsapp of ['', '12345', '0812-34', '+44 7700 900123']) {
      const { session: after } = await accept(client, token, {
        npsn: school.npsn,
        whatsapp,
      })
      const page = await inertiaPage(client, after, `/daftar/undangan/${token}`)
      assert.property(page.inertiaProps.errors, 'whatsapp', whatsapp)
    }
    assert.isNull(await User.findBy('email', 'undangan@uji.test'))

    const { response } = await accept(client, token, {
      npsn: school.npsn,
      whatsapp: '+62 812-1111-2222',
    })
    assert.equal(response.header('location'), '/akun')
    const row = await EarlyAccessInvitation.firstOrFail()
    assert.equal(row.whatsapp, '+6281211112222')
    const logs = await StaffActivityLog.query().where('subject_type', 'beta_invitation')
    assert.notInclude(JSON.stringify(logs.map((log) => log.changes)), '81211112222')
  })

  test('retention: unused links lose the number 90 days after they end; open and used ones keep it', async ({
    client,
    assert,
  }) => {
    const school = await directorySchool()
    const { session } = await adminSession(client)
    await makeLink(client, session, 'teacher', { whatsapp: '0812-0000-0001', note: 'Lama' })
    await makeLink(client, session, 'teacher', { whatsapp: '0812-0000-0002', note: 'Baru' })
    const used = await makeLink(client, session, 'teacher', { whatsapp: '0812-0000-0003' })
    await accept(client, used.token, { npsn: school.npsn })
    const old = await EarlyAccessInvitation.findByOrFail('note', 'Lama')
    const recent = await EarlyAccessInvitation.findByOrFail('note', 'Baru')
    // "Lama": expired 91 days ago; "Baru": revoked 10 days ago.
    await db
      .connection('owner')
      .from('early_access_invitations')
      .where('id', old.id)
      .update({ expires_at: DateTime.now().minus({ days: 91 }).toJSDate() })
    await db
      .connection('owner')
      .from('early_access_invitations')
      .where('id', recent.id)
      .update({ revoked_at: DateTime.now().minus({ days: 10 }).toJSDate() })

    const result = await pruneApplications()
    assert.equal(result.invitationsCleared, 1)
    await old.refresh()
    await recent.refresh()
    assert.isNull(old.whatsapp)
    assert.isNull(old.note)
    assert.equal(recent.whatsapp, '+6281200000002')
    const usedRow = await EarlyAccessInvitation.query().whereNotNull('accepted_at').firstOrFail()
    assert.equal(usedRow.whatsapp, '+6281234567890')
  })
})

test.group('Early access | home school region after joining a school (D-504)', (group) => {
  earlyAccessGroup(group)

  test("joining a school elsewhere keeps the home school's original region", async ({
    client,
    assert,
  }) => {
    const { fake } = fakeMail()
    const home = await directorySchool()
    const lain = await otherRegency()
    const { session } = await adminSession(client)
    const { token } = await makeLink(client, session, 'teacher')
    await accept(client, token, { npsn: home.npsn })
    const teacher = await User.findByOrFail('email', 'undangan@uji.test')

    // A school in another kabupaten invites the teacher, who joins with their password.
    const elsewhere = await School.create({
      name: 'SD Lain',
      level: 'sd',
      regionId: lain.regency.id,
      districtId: lain.district.id,
      district: lain.district.name,
      address: 'Jalan Lain',
    })
    const operator = await memberUser(elsewhere, 'operator')
    const operatorSession = await signIn(client, 'app', operator.email)
    await postForm(client, operatorSession, '/guru/undangan', { email: teacher.email! }, '/guru')
    const schoolToken = tokenOf(fake.mails.queued().at(-1)!)
    const visitor = await guest(client)
    const { response } = await postForm(client, visitor, `/undangan/${schoolToken}`, {
      password: ACCOUNT.password,
    })
    assert.equal(response.header('location'), '/')
    const membership = await SchoolMembership.query({ connection: 'owner' })
      .where('user_id', teacher.id)
      .where('school_id', elsewhere.id)
      .firstOrFail()
    assert.equal(membership.status, 'active')

    // The home school is unchanged: same NPSN, same kabupaten and kecamatan.
    const stored = await TeacherHomeSchool.findByOrFail('userId', teacher.id)
    assert.equal(stored.npsn, home.npsn)
    assert.equal(stored.regionId, home.regency.id)
    assert.equal(stored.districtId, home.district.id)

    // Penjualan of the home region still reaches the teacher; so does Penjualan of the new school.
    const homeSales = await createStaffWithRole('sales', { regionIds: [home.regency.id] })
    const newSales = await createStaffWithRole('sales', { regionIds: [lain.regency.id] })
    assert.isTrue(await withinScopeForUser(homeSales, 'users.view', teacher.id))
    assert.isTrue(await withinScopeForUser(newSales, 'users.view', teacher.id))
  })
})
