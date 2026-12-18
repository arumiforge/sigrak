import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import limiter from '@adonisjs/limiter/services/main'
import db from '@adonisjs/lucid/services/db'
import { sessionCookieNames } from '#config/session'
import StaffUser from '#models/staff_user'
import StaffActivityLog from '#models/staff_activity_log'
import StaffPasswordToken from '#models/staff_password_token'
import StaffInvitationMail from '#mails/staff_invitation_mail'
import { hashToken } from '#accounts/tokens'
import {
  createFirstOwner,
  createStaff as createStaffAccount,
  grantRole,
  resendPasswordLink,
  revokeRole,
  setDisabled,
  setPasswordFromLink,
  StaffChangeRefusedException,
} from '#staff/staff_accounts'
import { powerMatrix } from '#staff/power_matrix'
import { resetTwoFactor } from '#staff/two_factor'
import { rolesOf } from '#staff/access'
import {
  PASSWORD,
  createSchool,
  createStaff,
  enrolTwoFactor,
  login,
  setStaffRoles,
  testRegions,
  testVillage,
  visit,
} from '#tests/helpers'
import { fakeMail, inertiaPage, postForm, signIn, tokenOf, type Session } from '#tests/accounts'
import { setGlobalSetting } from '#tests/settings'

/**
 * Staf, Log aktivitas and Peran (R2-01): creating staff with a
 * set-password link, roles and scopes per assignment, disabling, and
 * the guards (no self-change, owner and admin only by an owner, never
 * without an active owner). Every change is logged.
 */
function get(client: Parameters<typeof visit>[0], session: Session, path: string) {
  return visit(client, 'admin', path, {
    name: sessionCookieNames.admin,
    sessionId: session.sessionId,
  })
}

async function statusOf(client: Parameters<typeof visit>[0], session: Session, path: string) {
  const response = await get(client, session, path)
  return response.status()
}

async function propsOf(client: Parameters<typeof visit>[0], session: Session, path: string) {
  const page = await inertiaPage(client, session, path)
  return page.inertiaProps
}

async function rolesFromDb(staff: StaffUser) {
  await staff.load('roleAssignments')
  return rolesOf(staff).sort()
}

/** The logged actions where a column has a value, oldest first. */
async function actionsWhere(column: string, value: string | number) {
  const logs = await StaffActivityLog.query().where(column, value).orderBy('id', 'asc')
  return logs.map((log) => log.action)
}

async function lastLog(action: string) {
  return StaffActivityLog.query().where('action', action).orderBy('id', 'desc').firstOrFail()
}

test.group('Staff | accounts, roles and guards', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))
  group.each.setup(() => fakeMail().restore)

  test('an admin creates staff; the new member sets a password from the link', async ({
    client,
    assert,
  }) => {
    const { fake } = fakeMail()
    const { regency } = await testRegions()
    const admin = await createStaff(['admin'])
    const session = await signIn(client, 'admin', admin.email)

    const { response } = await postForm(
      client,
      session,
      '/staf',
      {
        'name': 'Sari Penjualan',
        'email': 'Sari@Uji.test',
        'role': 'sales',
        'region_ids[0]': regency.id,
      },
      '/staf'
    )
    const created = await StaffUser.findByOrFail('email', 'sari@uji.test')
    assert.equal(response.header('location'), `/staf/${created.id}`)
    await created.load('roleAssignments')
    assert.equal(created.roleAssignments[0].role, 'sales')
    assert.deepEqual(created.roleAssignments[0].regionIds, [regency.id])

    const mails = fake.mails.queued((mail) => mail instanceof StaffInvitationMail)
    assert.lengthOf(mails, 1)
    const token = tokenOf(mails[0])
    const row = await StaffPasswordToken.findByOrFail('staffUserId', created.id)
    assert.equal(row.tokenHash, hashToken(token))

    // The random starting password is unknown, so sign-in fails until the link is used.
    const before = await login(client, 'admin', { email: 'sari@uji.test', password: PASSWORD })
    assert.equal(before.response.header('location'), '/masuk')

    const page = await visit(client, 'admin', `/kata-sandi-baru/${token}`).withInertia()
    assert.isTrue(page.inertiaProps.valid)
    assert.isTrue(page.inertiaProps.staff)
    const guest: Session = { area: 'admin', sessionId: await anySession(client) }
    const short = await postForm(
      client,
      guest,
      `/kata-sandi-baru/${token}`,
      { password: 'pendek12', password_confirmation: 'pendek12' },
      `/kata-sandi-baru/${token}`
    )
    assert.notEqual(short.response.header('location'), '/masuk')
    const newPassword = 'kata-sandi-staf-2026'
    const set = await postForm(
      client,
      short.session,
      `/kata-sandi-baru/${token}`,
      { password: newPassword, password_confirmation: newPassword },
      `/kata-sandi-baru/${token}`
    )
    assert.equal(set.response.header('location'), '/masuk')
    assert.isNull(await StaffPasswordToken.findBy('staffUserId', created.id))
    const after = await login(client, 'admin', { email: 'sari@uji.test', password: newPassword })
    assert.equal(after.response.header('location'), '/')

    const logs = await StaffActivityLog.query().where('subject_id', String(created.id))
    assert.sameMembers(
      logs.map((log) => log.action),
      ['staff.create', 'staff.role_grant', 'staff.password_set']
    )
    const own = logs.filter((log) => log.action === 'staff.password_set')
    assert.isTrue(own.every((log) => log.staffUserId === created.id))
    assert.isTrue(
      logs.filter((log) => !own.includes(log)).every((log) => log.staffUserId === admin.id)
    )
  })

  test('a password set through a link ends every open session of the account (D-678)', async ({
    client,
    assert,
  }) => {
    const { fake } = fakeMail()
    const admin = await createStaff(['admin'])
    const member = await createStaff(['support'])
    const adminSession = await signIn(client, 'admin', admin.email)
    const first = await signIn(client, 'admin', member.email)
    const second = await signIn(client, 'admin', member.email)
    assert.equal(await statusOf(client, first, '/akun'), 200)
    assert.equal(await statusOf(client, second, '/akun'), 200)

    await resendPasswordLink(admin, member)
    const token = tokenOf(fake.mails.queued((mail) => mail instanceof StaffInvitationMail)[0])
    // The link page is for guests: the password is set from a signed-out browser.
    const guest: Session = { area: 'admin', sessionId: await anySession(client) }
    const newPassword = 'kata-sandi-baru-2026'
    const set = await postForm(
      client,
      guest,
      `/kata-sandi-baru/${token}`,
      { password: newPassword, password_confirmation: newPassword },
      `/kata-sandi-baru/${token}`
    )
    assert.equal(set.response.header('location'), '/masuk')
    await member.refresh()
    assert.isNotNull(member.sessionsValidAfter)

    // Every open session of the account ends, like a 2FA reset (D-482).
    for (const ended of [first, second]) {
      const response = await get(client, ended, '/akun')
      assert.equal(response.header('location'), '/masuk')
      assert.equal(await statusOf(client, ended, '/akun'), 302)
    }
    // Other accounts' sessions stay.
    assert.equal(await statusOf(client, adminSession, '/staf'), 200)

    const log = await lastLog('staff.password_set')
    assert.equal(log.staffUserId, member.id)
    assert.equal(log.subjectId, String(member.id))
    assert.deepEqual(log.changes, { from: 'link', sessions_ended: true })
    assert.notInclude(JSON.stringify(log.serialize()), token)

    // A fresh sign-in with the new password works and stays signed in.
    const again = await signIn(client, 'admin', member.email, newPassword)
    assert.equal(await statusOf(client, again, '/akun'), 200)
  })

  test('a sign-in that read the old password before a link-set password commits ends too (D-678)', async ({
    client,
    assert,
    cleanup,
  }) => {
    const { fake, restore } = fakeMail()
    cleanup(restore)
    const admin = await createStaff(['admin'])
    const member = await createStaff(['support'])
    await resendPasswordLink(admin, member)
    const token = tokenOf(fake.mails.queued((mail) => mail instanceof StaffInvitationMail)[0])

    // The race made step by step: the sign-in's password check reads the
    // old password, the new one is set and committed, then the sign-in
    // opens its session, after the cut-off.
    const verify = StaffUser.verifyCredentials
    cleanup(() => {
      StaffUser.verifyCredentials = verify
    })
    StaffUser.verifyCredentials = (async (uid: string, password: string) => {
      const account = await verify.call(StaffUser, uid, password)
      await new Promise((resolve) => setTimeout(resolve, 2))
      assert.isNotNull(await setPasswordFromLink(token, 'kata-sandi-baru-2026'))
      return account
    }) as typeof verify
    const session = await signIn(client, 'admin', member.email)
    StaffUser.verifyCredentials = verify

    // The session counts from before the check, so the cut-off ends it.
    const response = await get(client, session, '/akun')
    assert.equal(response.header('location'), '/masuk')
  })

  test('roles are added with a scope and removed, logged; a scope change opens the Ringkasan', async ({
    client,
    assert,
    cleanup,
  }) => {
    // Scopes need access.manage, which only Pemilik holds by default (D-578, D-580).
    cleanup(async () => {
      powerMatrix.reset()
      await db.connection('owner').from('role_powers').where('role', 'admin').delete()
    })
    await db
      .connection('owner')
      .table('role_powers')
      .insert({
        role: 'admin',
        ability: 'access.manage',
        granted: true,
        version: 2,
        created_at: new Date(),
        updated_at: new Date(),
      })
      .onConflict(['role', 'ability'])
      .merge(['granted'])
    await powerMatrix.reload()
    const { regency } = await testRegions()
    const school = await createSchool('SD Daftar')
    const admin = await createStaff(['admin'])
    const member = await createStaff(['content'])
    const session = await signIn(client, 'admin', admin.email)
    const page = `/staf/${member.id}`

    await postForm(
      client,
      session,
      `${page}/peran`,
      { 'role': 'sales', 'region_ids[0]': regency.id, 'school_ids[0]': school.id },
      page
    )
    // Scope changes go through the change flow (D-580): a draft, nothing written yet.
    const draft = await postForm(
      client,
      session,
      `${page}/peran/content`,
      { 'levels[0]': 'mi', 'fields[0]': 'islamic', 'base_version': 0 },
      page
    )
    assert.equal(draft.response.header('location'), '/pengaturan/ringkasan')
    await member.load('roleAssignments')
    const content = member.roleAssignments.find((a) => a.role === 'content')!
    const sales = member.roleAssignments.find((a) => a.role === 'sales')!
    assert.deepEqual(content.levels, [])
    assert.deepEqual(sales.schoolIds, [school.id])
    assert.notExists(await StaffActivityLog.findBy('action', 'staff.scope_change'))

    await postForm(client, session, `${page}/peran/content/cabut`, {}, page)
    assert.deepEqual(await rolesFromDb(member), ['sales'])
    const revoked = await lastLog('staff.role_revoke')
    assert.equal(revoked.changes.role, 'content')

    const props = await propsOf(client, session, page)
    assert.deepEqual(
      props.assignments.map((a: { role: string }) => a.role),
      ['sales']
    )
    assert.equal(props.assignments[0].regions[0].name, 'Uji')
    assert.isTrue(props.can.edit)
    assert.isTrue(props.can.scope)
    assert.deepEqual([props.assignments[0].editable, props.assignments[0].lockReason], [true, null])
    assert.deepEqual([props.assignments[0].pending, props.assignments[0].scopeVersion], [null, 0])
  })

  test('nobody changes their own roles or account', async ({ client, assert }) => {
    const owner = await createStaff(['owner'])
    await createStaff(['owner'])
    const session = await signIn(client, 'admin', owner.email)
    const page = `/staf/${owner.id}`

    const grant = await postForm(client, session, `${page}/peran`, { role: 'support' }, page)
    assert.equal(grant.response.header('location'), page)
    await postForm(client, session, `${page}/peran/owner/cabut`, {}, page)
    await postForm(client, session, `${page}/nonaktifkan`, {}, page)

    assert.deepEqual(await rolesFromDb(owner), ['owner'])
    await owner.refresh()
    assert.isNull(owner.disabledAt)
    const flash = await propsOf(client, session, page)
    assert.isFalse(flash.can.edit)
    assert.isTrue(flash.can.self)
    assert.deepEqual(await actionsWhere('staff_user_id', owner.id), [])
  })

  test('only an owner grants, removes or touches owner and admin', async ({ client, assert }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const otherAdmin = await createStaff(['admin'])
    const member = await createStaff(['support'])
    const asAdmin = await signIn(client, 'admin', admin.email)

    const page = `/staf/${member.id}`
    for (const role of ['owner', 'admin']) {
      await postForm(client, asAdmin, `${page}/peran`, { role }, page)
    }
    assert.deepEqual(await rolesFromDb(member), ['support'])

    // An admin may not change another admin or an owner either.
    await postForm(client, asAdmin, `/staf/${otherAdmin.id}/peran`, { role: 'support' }, page)
    await postForm(client, asAdmin, `/staf/${otherAdmin.id}/nonaktifkan`, {}, page)
    await postForm(client, asAdmin, `/staf/${owner.id}/peran/owner/cabut`, {}, page)
    assert.deepEqual(await rolesFromDb(otherAdmin), ['admin'])
    await otherAdmin.refresh()
    assert.isNull(otherAdmin.disabledAt)
    assert.deepEqual(await rolesFromDb(owner), ['owner'])

    const created = await postForm(
      client,
      asAdmin,
      '/staf',
      { name: 'Calon Admin', email: 'calon@uji.test', role: 'admin' },
      '/staf'
    )
    assert.equal(created.response.header('location'), '/staf')
    assert.isNull(await StaffUser.findBy('email', 'calon@uji.test'))

    // The admin page offers only the roles an admin may give.
    const list = await propsOf(client, asAdmin, '/staf')
    assert.notInclude(list.grantable, 'owner')
    assert.notInclude(list.grantable, 'admin')

    // An owner may.
    const asOwner = await signIn(client, 'admin', owner.email)
    await postForm(client, asOwner, `${page}/peran`, { role: 'admin' }, page)
    assert.deepEqual(await rolesFromDb(member), ['admin', 'support'])
  })

  test('staff.manage_high from the matrix never gives power over owner or a Pemilik', async ({
    assert,
    cleanup,
  }) => {
    // D-579: the matrix may hand staff.manage_high to Admin; owner stays Pemilik's.
    cleanup(async () => {
      powerMatrix.reset()
      await db.connection('owner').from('role_powers').where('role', 'admin').delete()
    })
    await db
      .connection('owner')
      .table('role_powers')
      .insert({
        role: 'admin',
        ability: 'staff.manage_high',
        granted: true,
        version: 1,
        created_at: new Date(),
        updated_at: new Date(),
      })
      .onConflict(['role', 'ability'])
      .merge(['granted'])
    await powerMatrix.reload()

    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const member = await createStaff(['support'])

    await assert.rejects(() => grantRole(admin, member.id, 'owner'), /high_role/)
    await assert.rejects(() => revokeRole(admin, owner.id, 'owner'), /high_role/)
    await assert.rejects(
      () => createStaffAccount(admin, { name: 'Calon', email: 'calon-p@uji.test', role: 'owner' }),
      /high_role/
    )
    assert.deepEqual(await rolesFromDb(member), ['support'])
    assert.deepEqual(await rolesFromDb(owner), ['owner'])
    assert.isNull(await StaffUser.findBy('email', 'calon-p@uji.test'))

    // Nothing else on a Pemilik account either: status, roles, password link, 2FA.
    await enrolTwoFactor(owner)
    await assert.rejects(() => setDisabled(admin, owner.id, true), /high_role/)
    await assert.rejects(() => grantRole(admin, owner.id, 'support'), /high_role/)
    await assert.rejects(() => resendPasswordLink(admin, owner), /high_role/)
    await assert.rejects(() => resetTwoFactor(admin, owner.id), /high_role/)
    await owner.refresh()
    assert.isNull(owner.disabledAt)
    assert.isNotNull(owner.twoFactorSecret)
    assert.deepEqual(await rolesFromDb(owner), ['owner'])

    // The granted cell still works for the other high roles and other accounts.
    await grantRole(admin, member.id, 'admin')
    assert.deepEqual(await rolesFromDb(member), ['admin', 'support'])
    await setDisabled(admin, member.id, true)
    await member.refresh()
    assert.isNotNull(member.disabledAt)
  })

  test('the last active owner keeps the role and the account', async ({ assert }) => {
    const first = await createStaff(['owner'])
    const second = await createStaff(['owner'])

    // With two owners, one may remove the other's role.
    await revokeRole(first, second.id, 'owner')
    assert.deepEqual(await rolesFromDb(second), [])
    await setStaffRoles(second, ['owner'])

    // `first` is disabled from another session meanwhile; its loaded copy
    // still says owner, but `second` is now the last active owner.
    await db
      .connection('owner')
      .from('staff_users')
      .where('id', first.id)
      .update({ disabled_at: new Date() })
    await assert.rejects(() => revokeRole(first, second.id, 'owner'), /last_owner/)
    await assert.rejects(() => setDisabled(first, second.id, true), /last_owner/)
    assert.deepEqual(await rolesFromDb(second), ['owner'])
    await second.refresh()
    assert.isNull(second.disabledAt)
    assert.instanceOf(
      await revokeRole(first, second.id, 'owner').catch((error) => error),
      StaffChangeRefusedException
    )
  })

  test('a disabled account cannot sign in and an open session ends', async ({ client, assert }) => {
    const admin = await createStaff(['admin'])
    const member = await createStaff(['support'])
    const memberSession = await signIn(client, 'admin', member.email)
    assert.equal(await statusOf(client, memberSession, '/peran'), 200)

    const asAdmin = await signIn(client, 'admin', admin.email)
    await postForm(client, asAdmin, `/staf/${member.id}/nonaktifkan`, {}, '/staf')
    await member.refresh()
    assert.isNotNull(member.disabledAt)

    const kicked = await get(client, memberSession, '/peran')
    assert.equal(kicked.status(), 302)
    assert.equal(kicked.header('location'), '/masuk')
    const again = await login(client, 'admin', { email: member.email, password: PASSWORD })
    assert.equal(again.response.header('location'), '/masuk')

    await postForm(client, asAdmin, `/staf/${member.id}/aktifkan`, {}, '/staf')
    const back = await login(client, 'admin', { email: member.email, password: PASSWORD })
    assert.equal(back.response.header('location'), '/')
    assert.sameMembers(await actionsWhere('subject_id', String(member.id)), [
      'staff.disable',
      'staff.enable',
    ])
  })

  test('an admin sends a new set-password link; the old one stops working', async ({
    client,
    assert,
  }) => {
    const { fake } = fakeMail()
    const admin = await createStaff(['admin'])
    const member = await createStaff(['support'])
    const session = await signIn(client, 'admin', admin.email)
    await postForm(client, session, `/staf/${member.id}/kirim-tautan`, {}, '/staf')
    await postForm(client, session, `/staf/${member.id}/kirim-tautan`, {}, '/staf')
    const mails = fake.mails.queued((mail) => mail instanceof StaffInvitationMail)
    assert.lengthOf(mails, 2)
    const first = await visit(
      client,
      'admin',
      `/kata-sandi-baru/${tokenOf(mails[0])}`
    ).withInertia()
    assert.isFalse(first.inertiaProps.valid)
    const second = await visit(
      client,
      'admin',
      `/kata-sandi-baru/${tokenOf(mails[1])}`
    ).withInertia()
    assert.isTrue(second.inertiaProps.valid)
    assert.lengthOf(await actionsWhere('action', 'staff.link_resend'), 2)
  })

  test('a grant naming a level or field not offered is refused on the field', async ({
    client,
    assert,
  }) => {
    const admin = await createStaff(['admin'])
    const member = await createStaff(['support'])
    // Default `staff.scope_levels`: SD and MI; SMP is not offered yet (D-619).
    await assert.rejects(
      () => grantRole(admin, member.id, 'content', { levels: ['smp'] }),
      /scope_levels/
    )
    assert.deepEqual(await rolesFromDb(member), ['support'])

    const session = await signIn(client, 'admin', admin.email)
    const page = `/staf/${member.id}`
    const refused = await postForm(
      client,
      session,
      `${page}/peran`,
      { 'role': 'content', 'levels[0]': 'smp' },
      page
    )
    assert.equal(refused.response.header('location'), page)
    const shown = await inertiaPage(client, refused.session, page)
    assert.equal(
      shown.inertiaProps.errors.levels,
      'Ada jenjang yang tidak bisa dipilih. Pilih jenjang dari daftar yang tersedia.'
    )
    assert.deepEqual(await rolesFromDb(member), ['support'])

    await setGlobalSetting('staff.scope_fields', ['mathematics'])
    await assert.rejects(
      () => grantRole(admin, member.id, 'validator', { fields: ['islamic'] }),
      /scope_fields/
    )
    await grantRole(admin, member.id, 'validator', { levels: ['mi'], fields: ['mathematics'] })
    assert.deepEqual(await rolesFromDb(member), ['support', 'validator'])
  })

  test('a grant or new account naming a village or a missing school is refused on the field', async ({
    client,
    assert,
  }) => {
    const { regency } = await testRegions()
    const village = await testVillage()
    const school = await createSchool('SD Uji Cakupan')
    const missingSchool = school.id + 1000
    const admin = await createStaff(['admin'])
    const member = await createStaff(['support'])
    // Never dropped: "only this village" would otherwise become "everywhere" (D-580).
    await assert.rejects(
      () => grantRole(admin, member.id, 'sales', { regionIds: [regency.id, village.id] }),
      /scope_regions/
    )
    await assert.rejects(
      () => grantRole(admin, member.id, 'sales', { regionIds: [999_999] }),
      /scope_regions/
    )
    await assert.rejects(
      () =>
        grantRole(admin, member.id, 'sales', {
          regionIds: [regency.id],
          schoolIds: [school.id, missingSchool],
        }),
      /scope_schools/
    )
    assert.deepEqual(await rolesFromDb(member), ['support'])

    const session = await signIn(client, 'admin', admin.email)
    const page = `/staf/${member.id}`
    const refused = await postForm(
      client,
      session,
      `${page}/peran`,
      { 'role': 'sales', 'region_ids[0]': village.id },
      page
    )
    assert.equal(refused.response.header('location'), page)
    const shown = await inertiaPage(client, refused.session, page)
    assert.equal(
      shown.inertiaProps.errors.region_ids,
      'Ada wilayah yang tidak bisa dipilih. Pilih provinsi, kabupaten/kota, atau kecamatan dari daftar yang tersedia.'
    )
    assert.deepEqual(await rolesFromDb(member), ['support'])

    const created = await postForm(
      client,
      session,
      '/staf',
      {
        'name': 'Sari Penjualan',
        'email': 'sari-cakupan@uji.test',
        'role': 'sales',
        'region_ids[0]': regency.id,
        'school_ids[0]': missingSchool,
      },
      '/staf'
    )
    assert.equal(created.response.header('location'), '/staf')
    const list = await inertiaPage(client, created.session, '/staf')
    assert.equal(
      list.inertiaProps.errors.school_ids,
      'Ada sekolah yang tidak ditemukan. Pilih sekolah dari daftar yang tersedia.'
    )
    assert.isNull(await StaffUser.findBy('email', 'sari-cakupan@uji.test'))

    await grantRole(admin, member.id, 'sales', { regionIds: [regency.id], schoolIds: [school.id] })
    assert.deepEqual(await rolesFromDb(member), ['sales', 'support'])
  })

  test('the scope picker answers staff.manage or access.manage holders only', async ({
    client,
    assert,
    cleanup,
  }) => {
    await testRegions()
    const path = '/staf/pilihan-cakupan?wilayah=Uji'
    const support = await createStaff(['support'])
    const session = await signIn(client, 'admin', support.email)
    assert.equal(await statusOf(client, session, path), 403)

    // A matrix that gives Support access.manage (the scope dialog's power) but not staff.manage.
    cleanup(async () => {
      powerMatrix.reset()
      await db.connection('owner').from('role_powers').where('role', 'support').delete()
    })
    await db
      .connection('owner')
      .table('role_powers')
      .insert({
        role: 'support',
        ability: 'access.manage',
        granted: true,
        version: 1,
        created_at: new Date(),
        updated_at: new Date(),
      })
      .onConflict(['role', 'ability'])
      .merge(['granted'])
    await powerMatrix.reload()
    const response = await get(client, session, path)
    assert.equal(response.status(), 200)
    assert.include(
      response.body().regions.map((region: { name: string }) => region.name),
      'Uji'
    )
    // `%`, `_` and `\` are searched as typed, never as wildcards.
    await createSchool('SD Uji Wildcard')
    for (const term of ['%%', '__', '\\\\']) {
      const query = encodeURIComponent(term)
      const found = await get(
        client,
        session,
        `/staf/pilihan-cakupan?wilayah=${query}&sekolah=${query}`
      )
      assert.equal(found.status(), 200, term)
      assert.deepEqual([found.body().regions, found.body().schools], [[], []], term)
    }
  })

  test('only staff.view and staff.manage holders open and change Staf', async ({
    client,
    assert,
  }) => {
    const member = await createStaff(['admin'])
    for (const role of ['support', 'sales', 'engineer', 'finance', 'researcher'] as const) {
      const staff = await createStaff([role])
      const session = await signIn(client, 'admin', staff.email)
      assert.equal(await statusOf(client, session, '/staf'), 403, role)
      assert.equal(await statusOf(client, session, `/staf/${member.id}`), 403, role)
      const changed = await postForm(
        client,
        session,
        `/staf/${member.id}/nonaktifkan`,
        {},
        '/peran'
      )
      assert.equal(changed.response.status(), 403, role)
    }
    await member.refresh()
    assert.isNull(member.disabledAt)
  })

  test('the first owner comes from the command helper, once', async ({ assert }) => {
    const owner = await createFirstOwner({
      name: 'Pemilik Uji',
      email: 'pemilik@uji.test',
      password: 'kata-sandi-pemilik-1',
    })
    assert.deepEqual(await rolesFromDb(owner), ['owner'])
    const log = await lastLog('staff.owner_bootstrap')
    assert.isNull(log.staffUserId)
    await assert.rejects(
      () =>
        createFirstOwner({
          name: 'Pemilik Dua',
          email: 'dua@uji.test',
          password: 'kata-sandi-pemilik-2',
        }),
      /role_held/
    )
    // An existing staff account may become the first owner when no owner is active.
    await db.connection('owner').from('staff_role_assignments').where('role', 'owner').delete()
    const support = await createStaff(['support'])
    const promoted = await createFirstOwner({
      name: 'X',
      email: support.email,
      password: 'kata-sandi-baru-123',
    })
    assert.equal(promoted.id, support.id)
    assert.deepEqual(await rolesFromDb(support), ['owner', 'support'])
  })
})

test.group('Staff | Log aktivitas and Peran', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))

  test('the log lists changes newest first and filters by staff, action and day', async ({
    client,
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const engineer = await createStaff(['engineer'])
    const member = await createStaff(['content'])
    const session = await signIn(client, 'admin', owner.email)
    await postForm(client, session, `/staf/${member.id}/peran`, { role: 'support' }, '/staf')
    await postForm(client, session, `/staf/${member.id}/nonaktifkan`, {}, '/staf')
    await db
      .connection('owner')
      .table('staff_activity_logs')
      .insert({
        staff_user_id: engineer.id,
        action: 'setting.updated',
        subject_type: 'setting',
        subject_id: 'trial.default_days',
        changes: JSON.stringify({ from: 7, to: 14 }),
        created_at: new Date('2026-01-15T03:00:00Z'),
      })

    const { activity: all } = await propsOf(client, session, '/log-aktivitas')
    assert.equal(all.total, 3)
    assert.deepEqual(
      all.entries.map((entry: { action: string }) => entry.action),
      ['staff.disable', 'staff.role_grant', 'setting.updated']
    )
    assert.equal(all.entries[0].subjectName, member.name)
    assert.equal(all.entries[1].summary, 'Peran: Support')

    const { activity: byStaff } = await propsOf(
      client,
      session,
      `/log-aktivitas?staf=${engineer.id}`
    )
    assert.deepEqual(
      byStaff.entries.map((entry: { action: string }) => entry.action),
      ['setting.updated']
    )
    const { activity: byAction } = await propsOf(
      client,
      session,
      '/log-aktivitas?aksi=staff.disable'
    )
    assert.equal(byAction.total, 1)
    const { activity: byDay } = await propsOf(
      client,
      session,
      '/log-aktivitas?dari=2026-01-15&sampai=2026-01-15'
    )
    assert.deepEqual(
      byDay.entries.map((entry: { action: string }) => entry.action),
      ['setting.updated']
    )

    // Teknis reads the log too; Support does not.
    const asEngineer = await signIn(client, 'admin', engineer.email)
    assert.equal(await statusOf(client, asEngineer, '/log-aktivitas'), 200)
    const support = await createStaff(['support'])
    const asSupport = await signIn(client, 'admin', support.email)
    assert.equal(await statusOf(client, asSupport, '/log-aktivitas'), 403)
  })

  test('Peran shows the matrix to every staff member', async ({ client, assert }) => {
    const sales = await createStaff(['sales', 'marketing'])
    const session = await signIn(client, 'admin', sales.email)
    const props = await propsOf(client, session, '/peran')
    assert.lengthOf(props.roles, 12)
    assert.deepEqual(props.ownRoles.sort(), ['marketing', 'sales'])
    assert.deepEqual(props.can, { manage: false, owner: false })
    assert.isTrue(props.roles.every((column: { editable: boolean }) => !column.editable))
    const team = props.groups.find((row: { group: string }) => row.group === 'team')
    const manageHigh = team.abilities.find(
      (row: { ability: string }) => row.ability === 'staff.manage_high'
    )
    const holders = Object.entries(manageHigh.cells as Record<string, { granted: boolean }>)
      .filter(([, cell]) => cell.granted)
      .map(([role]) => role)
    assert.deepEqual(holders, ['owner'])

    // The menu follows the abilities.
    const home = await propsOf(client, session, '/')
    assert.include(home.staffAbilities, 'access.view')
    assert.notInclude(home.staffAbilities, 'staff.view')
  })
})

/** A fresh guest session on admin. */
async function anySession(client: Parameters<typeof visit>[0]) {
  const page = await visit(client, 'admin', '/masuk')
  return page.cookie(sessionCookieNames.admin)!.value as string
}
