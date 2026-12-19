import type { HttpContext } from '@adonisjs/core/http'
import type { IssuedPassword } from '#accounts/school_accounts'
import type { WhatsAppLink } from '#accounts/invitations'

/**
 * What a page shows once after making or resetting an account (D-681):
 * the initial password, or the WhatsApp link with its message. They
 * travel in the session flash to the next page view only (never in the
 * database or a log) and reach the page as props, so a reload no
 * longer shows them.
 */
const ISSUED_KEY = 'accounts_issued_password'
const LINK_KEY = 'accounts_whatsapp_link'

export type OnceShownLink = WhatsAppLink & {
  /** `invitation`: a new or renewed invitation; `password`: a set-password link after a reset. */
  purpose: 'invitation' | 'password'
  /** The person's name, for the panel's heading. */
  name: string
}

export type OnceShownPassword = IssuedPassword & {
  /** `created`: a new account; `reset`: a new initial password for an existing one. */
  purpose: 'created' | 'reset'
}

export function flashIssuedPassword(ctx: HttpContext, value: OnceShownPassword) {
  ctx.session.flash(ISSUED_KEY, value)
}

export function flashWhatsAppLink(ctx: HttpContext, value: OnceShownLink) {
  ctx.session.flash(LINK_KEY, value)
}

/** The props `issuedPassword` and `whatsAppLink` (null when nothing was just made). */
export function onceShownProps(ctx: HttpContext) {
  return {
    issuedPassword: (ctx.session.flashMessages.get(ISSUED_KEY) ?? null) as OnceShownPassword | null,
    whatsAppLink: (ctx.session.flashMessages.get(LINK_KEY) ?? null) as OnceShownLink | null,
  }
}
