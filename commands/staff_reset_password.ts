import { BaseCommand, flags } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'

/**
 * Sends a staff member a new set-password link from the server (D-677),
 * for when nobody can do it in the console: the only Pemilik forgot the
 * password. In every other case an owner or admin uses "Kirim tautan
 * kata sandi" on the Staf page. Earlier links stop working. When mail
 * is not set up or fails, the link is printed here once, with its
 * expiry. Logged without a staff member; the link is never logged.
 */
/** Mail server text without control characters (no terminal escapes), at most 200 characters. */
function printable(text = '') {
  // eslint-disable-next-line no-control-regex
  return text.replace(/[\x00-\x1f\x7f]/g, ' ').slice(0, 200)
}

export default class StaffResetPassword extends BaseCommand {
  static commandName = 'staff:reset-password'
  static description = 'Send a staff member a new link to set their password'

  static options: CommandOptions = {
    startApp: true,
  }

  @flags.string({ description: 'Email address of the staff account' })
  declare email?: string

  async run() {
    const { default: StaffUser } = await import('#models/staff_user')
    const { byEmail } = await import('#models/email_lookup')
    const { resetPasswordFromServer } = await import('#staff/staff_accounts')

    const email = (this.email || (await this.prompt.ask('Email of the staff account')) || '')
      .trim()
      .toLowerCase()
    const staff = email ? await byEmail(StaffUser, email).first() : null
    if (!staff) {
      this.logger.error('No staff account with that email')
      this.exitCode = 1
      return
    }
    const result = await resetPasswordFromServer(staff.id)
    if (!result) {
      this.logger.error('This account is disabled; enable it in the console first')
      this.exitCode = 1
      return
    }
    if (result.delivered === 'mail') {
      this.logger.success(
        `New set-password link mailed to ${staff.email}; earlier links no longer work`
      )
      return
    }
    this.logger.warning(
      result.reason === 'mail_off'
        ? 'Mail is not set up on this server, so the link was not mailed'
        : `The link could not be mailed: ${printable(result.error)}`
    )
    this.logger.info(
      `Give this link to ${staff.email} yourself. It is shown only this once and works until ${result.expiresAt.setZone('Asia/Jakarta').toFormat('yyyy-MM-dd HH:mm')} WIB:`
    )
    this.logger.log(result.url)
  }
}
