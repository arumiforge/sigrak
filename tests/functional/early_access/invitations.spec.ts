import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'
import EarlyAccessInvitation from '#models/early_access_invitation'
import School from '#models/school'
import SchoolMembership from '#models/school_membership'
import StaffActivityLog from '#models/staff_activity_log'
import User from '#models/user'
import EmailConfirmationMail from '#mails/email_confirmation_mail'
import { hashToken } from '#accounts/tokens'
import { trialOf } from '#accounts/trial'
import { createSchool, testRegions, visit } from '#tests/helpers'
import {
  cookieOf,
  createStaffWithRole,
  fakeMail,
  guest,
  inertiaPage,
  postForm,
  signIn,
  type Session,
} from '#tests/accounts'
import { directorySchool, earlyAccessGroup, setQuota } from './fixtures.js'

/**
 * Special early-access invitations (RS-32, D-498): Admin or Penjualan
 * make a link (shown once), the invitee registers at once and skips the
 * waiting list; single use, 14 days, revocable; the quota does not stop
 * it (the team's choice, with a warning).
 */
const ACCOUNT = {
  name: 'Bu Undangan',
  email: 'Undangan@Uji.test',
  password: 'rahasia123',
  password_confirmation: 'rahasia123',
  consent: 'on',
}

async function makeLink(
  client: Parameters<typeof signIn>[0],
  session: Session,
  kind: 'school' | 'teacher',
  note = ''
) {
  const { session: after } = await postForm(
    client,
    session,
    '/akses-awal/undangan',
    { applicant_kind: kind, note },
    '/akses-awal/undangan'
  )
  const page = await inertiaPage(client, after, '/akses-awal/undangan')
  const link = page.inertiaProps.newLink as string
  return { link, token: link.split('/').pop()!, page }
}

async function adminSession(client: Parameters<typeof signIn>[0]) {
  const admin = await createStaffWithRole('admin')
  return { admin, session: await signIn(client, 'admin', admin.email) }
}

test.group('Early access | invitations', (group) => {
  earlyAccessGroup(group)

  test('a teacher link: shown once, used once, the account starts its free month', async ({
    client,
    assert,
  }) => {
    const { fake } = fakeMail()
    const { admin, session } = await adminSession(client)
    const { link, token, page } = await makeLink(client, session, 'teacher', 'Workshop Uji')
    assert.match(link, /^http:\/\/app\.sigrak\.test\/daftar\/undangan\/[\w-]{43}$/)
    assert.equal(page.inertiaProps.invitations[0].state, 'open')
    assert.equal(page.inertiaProps.invitations[0].note, 'Workshop Uji')

    const [row] = await EarlyAccessInvitation.all()
    assert.equal(row.tokenHash, hashToken(token))
    assert.equal(row.createdByStaffId, admin.id)
    assert.closeTo(row.expiresAt.diff(DateTime.now(), 'days').days, 14, 0.01)

    // The link is not shown again.
    const reload = await inertiaPage(client, session, '/akses-awal/undangan')
    assert.isNull(reload.inertiaProps.newLink)

    const visitor = await guest(client, 'app', `/daftar/undangan/${token}`)
    const open = await inertiaPage(client, visitor, `/daftar/undangan/${token}`)
    open.assertInertiaComponent('auth/early_access_invitation')
    assert.equal(open.inertiaProps.invitation.kind, 'teacher')

    const { response, session: signedIn } = await postForm(
      client,
      visitor,
      `/daftar/undangan/${token}`,
      ACCOUNT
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
      email: 'lagi@uji.test',
    })
    assert.isNull(await User.findBy('email', 'lagi@uji.test'))
  })

  test('a school link makes the school and its operator, even over the quota', async ({
    client,
    assert,
  }) => {
    await setQuota('school', 0)
    const school = await directorySchool()
    const { session } = await adminSession(client)
    const { token, page } = await makeLink(client, session, 'school')
    assert.isTrue(page.inertiaProps.quota.school.full)

    const visitor = await guest(client, 'app', `/daftar/undangan/${token}`)
    const open = await inertiaPage(client, visitor, `/daftar/undangan/${token}`)
    assert.isNotNull(open.inertiaProps.regions)
    const { response } = await postForm(client, visitor, `/daftar/undangan/${token}`, {
      ...ACCOUNT,
      npsn: school.npsn,
    })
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
    await testRegions()
    const existing = await User.create({
      name: 'Sudah Ada',
      email: 'undangan@uji.test',
      password: 'rahasia123',
      nip: null,
    })
    const { session } = await adminSession(client)
    const { token } = await makeLink(client, session, 'teacher')
    const visitor = await guest(client, 'app', `/daftar/undangan/${token}`)
    const { session: after } = await postForm(client, visitor, `/daftar/undangan/${token}`, ACCOUNT)
    const page = await inertiaPage(client, after, `/daftar/undangan/${token}`)
    assert.include(page.inertiaProps.errors.email, 'sudah punya akun')
    await existing.refresh()
    assert.isNull(existing.betaEndsAt)
    const [row] = await EarlyAccessInvitation.all()
    assert.equal(row.state, 'open')
  })

  test('Penjualan with a region makes links; a school-list-only scope cannot', async ({
    client,
    assert,
  }) => {
    const { regency } = await testRegions()
    const sales = await createStaffWithRole('sales', { regionIds: [regency.id] })
    const session = await signIn(client, 'admin', sales.email)
    const { link } = await makeLink(client, session, 'school')
    assert.isString(link)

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
    assert.lengthOf(await EarlyAccessInvitation.all(), 1)
  })
})
