import { test } from '@japa/runner'
import ace from '@adonisjs/core/services/ace'
import testUtils from '@adonisjs/core/services/test_utils'
import type { BaseCommand } from '@adonisjs/core/ace'
import { DateTime } from 'luxon'
import StaffActivityLog from '#models/staff_activity_log'
import StaffPasswordToken from '#models/staff_password_token'
import StaffInvitationMail from '#mails/staff_invitation_mail'
import { mailSeams } from '#integrations/mail'
import { findStaffForLink, resendPasswordLink } from '#staff/staff_accounts'
import { fakeMail, tokenOf } from '#tests/accounts'
import { createStaff } from '#tests/helpers'

/**
 * `staff:reset-password` (D-677): a new set-password link from the
 * server, mailed now or printed once when mail is off or fails; refuses
 * unknown and disabled accounts; logged without a staff member and
 * without the link.
 */

/** The link token the command printed, from its raw output. */
function printedToken(command: BaseCommand) {
  const line = command.logger
    .getLogs()
    .map((log) => log.message)
    .find((message) => message.includes('/kata-sandi-baru/'))
  return line?.split('/kata-sandi-baru/').pop()?.trim()
}

/** The id of the staff member a link token opens, or undefined. */
async function linkOwner(token: string) {
  const staff = await findStaffForLink(token)
  return staff?.id
}

async function serverLogs(staffId: number) {
  return StaffActivityLog.query()
    .where('action', 'staff.link_server')
    .where('subject_id', String(staffId))
    .orderBy('id', 'asc')
}

test.group('Staff | staff:reset-password', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => fakeMail().restore)
  group.each.setup(() => () => mailSeams.restore())
  group.each.setup(() => {
    ace.ui.switchMode('raw')
    return () => ace.ui.switchMode('normal')
  })

  test('mails a new link; the old one stops working; logged without the link', async ({
    assert,
  }) => {
    const { fake } = fakeMail()
    mailSeams.envMailer('smtp')
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['owner'])
    await resendPasswordLink(admin, owner)
    const old = tokenOf(fake.mails.queued((mail) => mail instanceof StaffInvitationMail)[0])
    assert.equal(await linkOwner(old), owner.id)

    const command = await ace.exec('staff:reset-password', ['--email', owner.email.toUpperCase()])
    command.assertSucceeded()
    command.assertLogMatches(/New set-password link mailed to .+; earlier links no longer work/)
    assert.isUndefined(printedToken(command), 'the link is not printed when mailed')

    const sent = fake.mails.sent((mail) => mail instanceof StaffInvitationMail)
    assert.lengthOf(sent, 1)
    const token = tokenOf(sent[0])
    assert.equal(await linkOwner(token), owner.id)
    assert.isNull(await findStaffForLink(old), 'the earlier link no longer works')

    const logs = await serverLogs(owner.id)
    const entry = logs.at(-1)!
    assert.isNull(entry.staffUserId)
    assert.deepEqual(entry.changes, { from: 'server', delivered: 'mail' })
    assert.notInclude(JSON.stringify(entry.serialize()), token)
  })

  test('prints the link once with its expiry when mail fails', async ({ assert }) => {
    const { fake } = fakeMail()
    mailSeams.envMailer('smtp')
    const send = fake.send.bind(fake)
    fake.send = async () => {
      throw new Error(
        'Invalid login: 535\u001b[2J Username\nand\u009b31m Password\u202e not\u200b accepted\u0085\u2028try\u2029again'
      )
    }
    const owner = await createStaff(['owner'])
    try {
      const command = await ace.exec('staff:reset-password', ['--email', owner.email])
      command.assertSucceeded()
      command.assertLogMatches(
        /could not be mailed: Invalid login: 535 \[2J Username and 31m Password {2}not {2}accepted {2}try again/
      )
      const failure = command.logger
        .getLogs()
        .map((log) => log.message)
        .find((message) => message.includes('could not be mailed'))!
      assert.notInclude(failure, '\u001b', 'no terminal escapes from the mail server')
      assert.notInclude(failure, '\n', 'no line breaks from the mail server')
      // C1 controls (CSI, NEL), format characters (bidi, zero width) and
      // line and paragraph separators (U+2028, U+2029) too.
      assert.notMatch(failure, /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u)
      command.assertLogMatches(/shown only this once and works until \d{4}-\d\d-\d\d \d\d:\d\d WIB/)
      const token = printedToken(command)!
      assert.equal(await linkOwner(token), owner.id)
      const row = await StaffPasswordToken.query().where('staff_user_id', owner.id).firstOrFail()
      assert.isTrue(row.expiresAt > DateTime.now().plus({ days: 6 }))

      const logs = await serverLogs(owner.id)
      const entry = logs.at(-1)!
      assert.isNull(entry.staffUserId)
      assert.deepEqual(entry.changes, { from: 'server', delivered: 'printed' })
      assert.notInclude(JSON.stringify(entry.serialize()), token)
    } finally {
      fake.send = send
    }
  })

  test('prints the link when mail is not set up on the server; the old one stops working', async ({
    assert,
  }) => {
    const { fake } = fakeMail()
    mailSeams.envMailer('json')
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['owner'])
    await resendPasswordLink(admin, owner)
    const old = tokenOf(fake.mails.queued((mail) => mail instanceof StaffInvitationMail)[0])
    assert.equal(await linkOwner(old), owner.id)

    const command = await ace.exec('staff:reset-password', ['--email', owner.email])
    command.assertSucceeded()
    command.assertLogMatches(/Mail is not set up on this server/)
    const token = printedToken(command)!
    assert.equal(await linkOwner(token), owner.id)
    assert.isNull(await findStaffForLink(old), 'the earlier link no longer works')
    assert.lengthOf(fake.mails.sent(), 0)

    const logs = await serverLogs(owner.id)
    assert.lengthOf(logs, 1)
    const entry = logs[0]
    assert.isNull(entry.staffUserId)
    assert.deepEqual(entry.changes, { from: 'server', delivered: 'printed' })
    const saved = JSON.stringify(entry.serialize())
    assert.notInclude(saved, token)
    assert.notInclude(saved, '/kata-sandi-baru/')
  })

  test('refuses an unknown email and changes nothing', async ({ assert }) => {
    const { fake } = fakeMail()
    mailSeams.envMailer('smtp')
    const command = await ace.exec('staff:reset-password', ['--email', 'tidak-ada@uji.test'])
    assert.equal(command.exitCode, 1)
    command.assertLogMatches(/No staff account with that email/)
    assert.lengthOf(fake.mails.sent(), 0)
    assert.lengthOf(await StaffPasswordToken.all(), 0)
    assert.lengthOf(await StaffActivityLog.all(), 0)
  })

  test('refuses a disabled account and changes nothing', async ({ assert }) => {
    const { fake } = fakeMail()
    mailSeams.envMailer('smtp')
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['owner'])
    await resendPasswordLink(admin, owner)
    const old = await StaffPasswordToken.query().where('staff_user_id', owner.id).firstOrFail()
    owner.disabledAt = DateTime.now()
    await owner.save()
    const logsBefore = await StaffActivityLog.all()

    const command = await ace.exec('staff:reset-password', ['--email', owner.email])
    assert.equal(command.exitCode, 1)
    command.assertLogMatches(/This account is disabled/)
    assert.lengthOf(fake.mails.sent(), 0)
    const tokens = await StaffPasswordToken.query().where('staff_user_id', owner.id)
    assert.deepEqual(
      tokens.map((row) => row.tokenHash),
      [old.tokenHash]
    )
    assert.lengthOf(await StaffActivityLog.all(), logsBefore.length)
  })
})
