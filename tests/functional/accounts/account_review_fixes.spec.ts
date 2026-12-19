import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import limiter from '@adonisjs/limiter/services/main'
import mail from '@adonisjs/mail/services/main'
import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'
import { sessionCookieNames } from '#config/session'
import { settings } from '#configuration/settings'
import type { ActionMail } from '#mails/action_mail'
import InvitationMail from '#mails/invitation_mail'
import PasswordResetNoticeMail from '#mails/password_reset_notice_mail'
import SchoolAccountConfirmationMail from '#mails/school_account_confirmation_mail'
import type School from '#models/school'
import SchoolMembership from '#models/school_membership'
import User from '#models/user'
import { PASSWORD, createSchool, login, visit } from '#tests/helpers'
import { createMember } from '#tests/tenancy'
import {
  allInvitations,
  createStaffWithRole,
  fakeMail,
  guest,
  inertiaPage,
  postForm,
  signIn,
  tokenOf,
  type Session,
} from '#tests/accounts'

/**
 * Fixes from the second RS-92 review (D-183, D-688): the reset notice
 * mail, the confirmation mail of an account a school made, the
 * invitation's typed name cleared on acceptance, joining by WhatsApp
 * link with a signed-in account, the creation methods on resend, and
 * one sign-in failure budget per account.
 */

type Client = Parameters<typeof signIn>[0]

const WHATSAPP = '0812-3456-7890'

async function setSchoolSetting(school: School, key: string, value: unknown) {
  await db.connection('owner').rawQuery(
    `INSERT INTO setting_values (key, level, school_id, value, created_at, updated_at)
     VALUES (?, 'school', ?, ?::jsonb, now(), now())
     ON CONFLICT ON CONSTRAINT setting_values_unique_scope DO UPDATE
       SET value = EXCLUDED.value, version = setting_values.version + 1, updated_at = now()`,
    [key, school.id, JSON.stringify(value)]
  )
  settings.clearCache()
}

async function operatorSchool(client: Client, name = 'SD Tinjauan Kedua') {
  const school = await createSchool(name)
  const { user } = await createMember(school, 'operator')
  const session = await signIn(client, 'app', user.email)
  return { school, operator: user, session }
}

function guru(client: Client, session: Session, path: string, data: Record<string, string>) {
  return postForm(client, session, path, data, '/guru')
}

async function usernameUser(username: string, email: string | null, confirmed: boolean) {
  return User.create({
    name: 'Rina Lestari',
    email,
    username,
    password: PASSWORD,
    nip: null,
    emailVerifiedAt: confirmed ? DateTime.now() : null,
  })
}

async function joinSchool(school: School, user: User, role: SchoolMembership['role'] = 'teacher') {
  return SchoolMembership.create(
    {
      schoolId: school.id,
      userId: user.id,
      role,
      status: 'active',
      startedOn: DateTime.fromISO('2026-07-01'),
    },
    { connection: 'owner' }
  )
}

/** Every text of a queued mail, for "never contains" checks. */
function textOf(queued: ActionMail) {
  return JSON.stringify(queued.content)
}

test.group('Accounts | a reset sends a notice to a confirmed email (D-688)', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))
  group.each.setup(() => fakeMail().restore)

  test('the operator’s reset: who and when, never the password; an unconfirmed email gets none', async ({
    client,
    assert,
  }) => {
    const { fake } = fakeMail()
    const { school, session } = await operatorSchool(client, 'SD Pemberitahuan')
    const confirmed = await usernameUser('guru.rina', 'rina@uji.test', true)
    const confirmedRow = await joinSchool(school, confirmed)
    const unconfirmed = await usernameUser('guru.budi', 'budi@uji.test', false)
    const unconfirmedRow = await joinSchool(school, unconfirmed)
    const noEmail = await usernameUser('guru.sari', null, false)
    const noEmailRow = await joinSchool(school, noEmail)

    await guru(client, session, `/guru/${confirmedRow.publicId}/atur-ulang-kata-sandi`, {
      method: 'initial_password',
    })
    const page = await inertiaPage(client, session, '/guru')
    const issued = page.inertiaProps.issuedPassword.password as string

    const queued = fake.mails.queued()
    assert.lengthOf(queued, 1)
    const notice = queued[0] as ActionMail
    assert.instanceOf(notice, PasswordResetNoticeMail)
    assert.equal(notice.recipient, 'rina@uji.test')
    assert.isUndefined(notice.content.action)
    assert.include(notice.content.paragraphs[0], 'operator SD Pemberitahuan')
    assert.match(notice.content.paragraphs[0], /\d{2}\/\d{2}\/\d{4} \d{2}\.\d{2} WIB/)
    assert.notInclude(textOf(notice), issued)
    assert.notInclude(textOf(notice), '/kata-sandi-baru/')

    await guru(client, session, `/guru/${unconfirmedRow.publicId}/atur-ulang-kata-sandi`, {
      method: 'initial_password',
    })
    await guru(client, session, `/guru/${noEmailRow.publicId}/atur-ulang-kata-sandi`, {
      method: 'whatsapp_link',
      whatsapp: WHATSAPP,
    })
    assert.lengthOf(fake.mails.queued(), 1)
  })

  test('a notice that cannot be queued is logged; the reset still shows its password', async ({
    client,
    assert,
  }) => {
    fakeMail()
    const { school, session } = await operatorSchool(client, 'SD Antrean Mati')
    const row = await joinSchool(school, await usernameUser('guru.rina', 'rina@uji.test', true))
    // An own property shadows the manager's method for this test only.
    Object.defineProperty(mail, 'sendLater', {
      value: async () => {
        throw new Error('queue down')
      },
      configurable: true,
    })
    try {
      const { response } = await guru(
        client,
        session,
        `/guru/${row.publicId}/atur-ulang-kata-sandi`,
        { method: 'initial_password' }
      )
      assert.equal(response.header('location'), '/guru')
    } finally {
      delete (mail as { sendLater?: unknown }).sendLater
    }
    const page = await inertiaPage(client, session, '/guru')
    assert.isString(page.inertiaProps.issuedPassword?.password)
    assert.match(page.body().flash?.success ?? '', /Rina Lestari/)
  })

  test('a console reset names Tim SIGRAK and leaves the link out', async ({ client, assert }) => {
    const { fake } = fakeMail()
    const school = await createSchool('SD Konsol Pemberitahuan')
    const user = await usernameUser('kepala.rina', 'kepala@uji.test', true)
    await joinSchool(school, user, 'principal')
    const staff = await createStaffWithRole('admin')
    const session = await signIn(client, 'admin', staff.email)

    await postForm(
      client,
      session,
      `/pengguna/${user.id}/atur-ulang-kata-sandi`,
      { method: 'whatsapp_link', whatsapp: WHATSAPP },
      '/pengguna'
    )
    const page = await inertiaPage(client, session, '/pengguna?q=kepala%40uji.test')
    const link = page.inertiaProps.whatsAppLink.url as string

    const [notice] = fake.mails.queued() as ActionMail[]
    assert.instanceOf(notice, PasswordResetNoticeMail)
    assert.equal(notice.recipient, 'kepala@uji.test')
    assert.include(notice.content.paragraphs[0], 'Tim SIGRAK')
    assert.notInclude(textOf(notice), link)
    assert.notInclude(textOf(notice), link.split('/').pop()!)
  })
})

test.group('Accounts | the confirmation mail of an account a school made (D-688)', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))
  group.each.setup(() => fakeMail().restore)

  test('names the school and who made it, and says to ignore it otherwise', async ({
    client,
    assert,
  }) => {
    const { fake } = fakeMail()
    const { session } = await operatorSchool(client, 'SD Buatan Operator')
    await guru(client, session, '/guru/akun', {
      name: 'Budi Santoso',
      username: 'budi.santoso',
      email: 'budi@uji.test',
    })
    const [byOperator] = fake.mails.queued() as ActionMail[]
    assert.instanceOf(byOperator, SchoolAccountConfirmationMail)
    assert.equal(byOperator.recipient, 'budi@uji.test')
    assert.include(byOperator.content.paragraphs[0], 'SD Buatan Operator')
    assert.include(byOperator.content.paragraphs[0], 'operator sekolah')
    assert.include(byOperator.content.action!.url, '/konfirmasi-email/')
    // The address is not confirmed yet, so the mail carries no name (UU PDP).
    assert.notInclude(textOf(byOperator), 'Budi')
    assert.isTrue(
      byOperator.content.footnotes.some((line) => line.includes('abaikan email ini')),
      'an ignore line'
    )

    const school = await createSchool('SD Buatan Konsol')
    const staff = await createStaffWithRole('admin')
    const console = await signIn(client, 'admin', staff.email)
    await postForm(
      client,
      console,
      `/sekolah/${school.id}/akun`,
      { name: 'Sari Dewi', username: 'sari.dewi', email: 'sari@uji.test', role: 'teacher' },
      `/sekolah/${school.id}`
    )
    const byStaff = fake.mails.queued()[1] as ActionMail
    assert.instanceOf(byStaff, SchoolAccountConfirmationMail)
    assert.include(byStaff.content.paragraphs[0], 'SD Buatan Konsol')
    assert.include(byStaff.content.paragraphs[0], 'Tim SIGRAK')
    assert.notInclude(textOf(byStaff), 'Sari')
  })
})

test.group('Accounts | WhatsApp links and a signed-in account (D-688)', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))
  group.each.setup(() => fakeMail().restore)

  async function inviteBudi(client: Client) {
    const setup = await operatorSchool(client, 'SD Tautan Masuk')
    await guru(client, setup.session, '/guru/undangan-whatsapp', {
      name: 'Budi Santoso',
      whatsapp: WHATSAPP,
    })
    const page = await inertiaPage(client, setup.session, '/guru')
    const link = page.inertiaProps.whatsAppLink
    return { ...setup, token: (link.url as string).split('/').pop()! }
  }

  test('the page names the signed-in account; a guest gets null', async ({ client, assert }) => {
    const { token, operator, session } = await inviteBudi(client)

    const asGuest = await inertiaPage(client, await guest(client), `/undangan/${token}`)
    assert.isNull(asGuest.inertiaProps.invitation.signedInAs)

    const asOperator = await inertiaPage(client, session, `/undangan/${token}`)
    assert.equal(asOperator.inertiaProps.invitation.mode, 'join')
    assert.equal(asOperator.inertiaProps.invitation.signedInAs, `Anggota Uji (${operator.email})`)

    await usernameUser('guru.rina', 'rina@uji.test', true)
    const named = await login(client, 'app', { login: 'guru.rina', password: PASSWORD })
    const asUsername = await inertiaPage(
      client,
      { area: 'app', sessionId: named.sessionId! },
      `/undangan/${token}`
    )
    assert.equal(asUsername.inertiaProps.invitation.signedInAs, 'Rina Lestari (guru.rina)')
  })

  test('the inviter and an active member may not join; another account may', async ({
    client,
    assert,
  }) => {
    const { school, token, session } = await inviteBudi(client)

    const forGuest = await inertiaPage(client, await guest(client), `/undangan/${token}`)
    assert.isTrue(forGuest.inertiaProps.invitation.mayJoin)
    const forInviter = await inertiaPage(client, session, `/undangan/${token}`)
    assert.isFalse(forInviter.inertiaProps.invitation.mayJoin)

    const byInviter = await postForm(client, session, `/undangan/${token}`, {})
    assert.equal(byInviter.response.header('location'), `/undangan/${token}`)
    const refused = await inertiaPage(client, byInviter.session, `/undangan/${token}`)
    assert.equal(
      refused.body().flash?.error,
      'Akun ini sudah tergabung di sekolah ini atau dipakai untuk membuat undangan ini. Tautan ini untuk orang lain, jadi kirimkan kepada orang yang diundang.'
    )

    const { user: member } = await createMember(school, 'teacher')
    const memberSession = await signIn(client, 'app', member.email)
    const forMember = await inertiaPage(client, memberSession, `/undangan/${token}`)
    assert.isFalse(forMember.inertiaProps.invitation.mayJoin)
    const byMember = await postForm(client, memberSession, `/undangan/${token}`, {})
    assert.equal(byMember.response.header('location'), `/undangan/${token}`)
    const [open] = await allInvitations()
    assert.isNull(open.acceptedAt)
    assert.equal(open.name, 'Budi Santoso')

    const { user: outsider } = await createMember(await createSchool('SD Lain'), 'teacher')
    const outsiderSession = await signIn(client, 'app', outsider.email)
    const forOutsider = await inertiaPage(client, outsiderSession, `/undangan/${token}`)
    assert.isTrue(forOutsider.inertiaProps.invitation.mayJoin)
    const joined = await postForm(client, outsiderSession, `/undangan/${token}`, {})
    assert.equal(joined.response.header('location'), '/')
    const membership = await SchoolMembership.query({ connection: 'owner' })
      .where('school_id', school.id)
      .where('user_id', outsider.id)
      .firstOrFail()
    assert.equal(membership.status, 'active')
  })

  test('accepting clears the typed name and the number', async ({ client, assert }) => {
    const { token } = await inviteBudi(client)
    const visitor = await guest(client)
    await postForm(client, visitor, `/undangan/${token}`, {
      name: 'Budi Santoso',
      username: 'budi.s',
      password: 'rahasia-guru-12',
      password_confirmation: 'rahasia-guru-12',
    })
    const [row] = await allInvitations()
    assert.isNotNull(row.acceptedAt)
    assert.isNull(row.name)
    assert.isNull(row.whatsapp)
    const user = await User.findByOrFail('username', 'budi.s')
    assert.equal(user.name, 'Budi Santoso')
  })
})

test.group('Accounts | sending again keeps to the creation methods (D-688)', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))
  group.each.setup(() => fakeMail().restore)

  test('the operator may not send a WhatsApp link again once that way is off', async ({
    client,
    assert,
  }) => {
    const { school, session } = await operatorSchool(client)
    await guru(client, session, '/guru/undangan-whatsapp', { name: 'Budi', whatsapp: WHATSAPP })
    const page = await inertiaPage(client, session, '/guru')
    const [before] = await allInvitations()
    await setSchoolSetting(school, 'accounts.creation_methods', ['email_invitation'])

    const publicId = page.inertiaProps.invitations[0].publicId
    const { response } = await guru(client, session, `/guru/undangan/${publicId}/kirim-ulang`, {})
    assert.equal(response.header('location'), '/guru')
    const after = await inertiaPage(client, session, '/guru')
    assert.isNull(after.inertiaProps.whatsAppLink)
    assert.equal(
      after.body().flash?.error,
      'Cara membuat akun ini tidak diizinkan di sekolah ini. Pilih cara lain.'
    )
    const [row] = await allInvitations()
    assert.equal(row.tokenHash, before.tokenHash)
    assert.equal(row.sendCount, before.sendCount)
  })

  test('the console may not mail an invitation again once email invitations are off', async ({
    client,
    assert,
  }) => {
    const { fake } = fakeMail()
    const school = await createSchool('SD Konsol Kirim Ulang')
    const staff = await createStaffWithRole('admin')
    const session = await signIn(client, 'admin', staff.email)
    await postForm(
      client,
      session,
      `/sekolah/${school.id}/undangan`,
      { email: 'guru@uji.test', role: 'teacher' },
      `/sekolah/${school.id}`
    )
    assert.lengthOf(fake.mails.queued(), 1)
    const [invitation] = await allInvitations()
    await setSchoolSetting(school, 'accounts.creation_methods', ['username_password'])

    const { response } = await postForm(
      client,
      session,
      `/sekolah/${school.id}/undangan/${invitation.publicId}/kirim-ulang`,
      {},
      `/sekolah/${school.id}`
    )
    assert.equal(response.header('location'), `/sekolah/${school.id}`)
    assert.lengthOf(fake.mails.queued(), 1)
    const [row] = await allInvitations()
    assert.equal(row.tokenHash, invitation.tokenHash)
  })
})

test.group('Accounts | one sign-in failure budget per account (D-183)', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))

  async function loginError(client: Client, sessionId: string) {
    const form = await visit(client, 'app', '/masuk', {
      name: sessionCookieNames.app,
      sessionId,
    }).withInertia()
    return form.inertiaProps.errors?.login as string | undefined
  }

  test('failures by email and by username share one count; unknown names keep their own', async ({
    client,
    assert,
  }) => {
    await joinSchool(
      await createSchool('SD Satu Hitungan'),
      await usernameUser('guru.rina', 'rina@uji.test', true)
    )
    for (let attempt = 0; attempt < 5; attempt++) {
      await login(client, 'app', {
        login: attempt < 3 ? 'rina@uji.test' : 'guru.rina',
        password: 'salah-sekali',
      })
    }
    const blocked = await login(client, 'app', { login: 'guru.rina', password: PASSWORD })
    assert.equal(blocked.response.header('location'), '/masuk')
    assert.match((await loginError(client, blocked.sessionId!)) ?? '', /Terlalu banyak percobaan/)

    const unknown = await login(client, 'app', { login: 'guru.tidakada', password: PASSWORD })
    assert.equal(unknown.response.header('location'), '/masuk')
    const neutral = await loginError(client, unknown.sessionId!)
    assert.notMatch(neutral ?? '', /Terlalu banyak percobaan/)
    assert.match(neutral ?? '', /salah/)
  })

  test('failures on /masuk and on the invitation page share the account’s count', async ({
    client,
    assert,
  }) => {
    const { fake, restore } = fakeMail()
    try {
      const rina = await usernameUser('guru.rina', 'rina@uji.test', true)
      const { session } = await operatorSchool(client, 'SD Hitungan Undangan')
      await guru(client, session, '/guru/undangan', { email: 'rina@uji.test' })
      const [invitation] = fake.mails.queued((queued) => queued instanceof InvitationMail)
      const token = tokenOf(invitation)
      await limiter.clear(['memory'])

      for (let attempt = 0; attempt < 3; attempt++) {
        await login(client, 'app', { login: 'guru.rina', password: 'salah-sekali' })
      }
      for (let attempt = 0; attempt < 2; attempt++) {
        await postForm(client, await guest(client), `/undangan/${token}`, {
          password: 'salah-sekali',
        })
      }
      const blocked = await postForm(client, await guest(client), `/undangan/${token}`, {
        password: PASSWORD,
      })
      assert.equal(blocked.response.header('location'), `/undangan/${token}`)
      const page = await inertiaPage(client, blocked.session, `/undangan/${token}`)
      assert.match(page.inertiaProps.errors?.password ?? '', /Terlalu banyak percobaan/)
      assert.lengthOf(
        await SchoolMembership.query({ connection: 'owner' }).where('user_id', rina.id),
        0
      )
    } finally {
      restore()
    }
  })
})
