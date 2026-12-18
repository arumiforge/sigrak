import { BaseCommand, flags } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'

/**
 * Mail server text fit for a terminal: every control, format and
 * line or paragraph separator character (C0, DEL, C1 such as CSI, bidi
 * and zero-width marks, U+2028, U+2029) becomes a space, so no escape
 * sequence, reordering or line break reaches the screen; at most 200
 * code points, so no surrogate pair is split.
 */
function printable(text = '') {
  return Array.from(text.replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu, ' '))
    .slice(0, 200)
    .join('')
}

/**
 * Sends a staff member a new set-password link from the server (D-677),
 * for when nobody can do it in the console: the only Pemilik forgot the
 * password. In every other case an owner or admin uses "Kirim tautan
 * kata sandi" on the Staf page. Earlier links stop working. When mail
 * is not set up or fails, the link is printed here once, with its
 * expiry. Setting a password with it ends every open session of the
 * account (D-678). Logged without a staff member; the link is never
 * logged.
 */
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
