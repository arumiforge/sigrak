import type { HttpContext } from '@adonisjs/core/http'
import app from '@adonisjs/core/services/app'
import type { IssuedPassword } from '#accounts/school_accounts'
import type { WhatsAppLink } from '#accounts/invitations'

/**
 * What a page shows once after making or resetting an account (D-688):
 * the initial password, or the WhatsApp link with its message. They
 * travel in the session flash to the next page view only (never in the
 * database or a log) and reach the page as props, so a reload no
 * longer shows them.
 *
 * Where they still sit for a short while:
 *
 * - the session store (Redis) holds the flash from the redirect until
 *   the next page view reads it, normally well under a second, and at
 *   most until the session expires when that view never comes;
 * - the browser keeps a page's props in `window.history.state`, so a
 *   page that carries one is sent with Inertia history encryption on
 *   (`ctx.inertia.encryptHistory()`): the entry is encrypted with a key
 *   held in the tab's sessionStorage, and signing out clears the
 *   history (`ctx.inertia.clearHistory()`), which drops that key. The
 *   page also replaces its history entry with these props nulled once
 *   shown.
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

/**
 * The props `issuedPassword` and `whatsAppLink` (null when nothing was
 * just made). A response that carries one is history-encrypted.
 */
export function onceShownProps(ctx: HttpContext) {
  const props = {
    issuedPassword: (ctx.session.flashMessages.get(ISSUED_KEY) ?? null) as OnceShownPassword | null,
    whatsAppLink: (ctx.session.flashMessages.get(LINK_KEY) ?? null) as OnceShownLink | null,
  }
  if ((props.issuedPassword !== null || props.whatsAppLink !== null) && mayEncryptHistory(ctx)) {
    ctx.inertia.encryptHistory()
  }
  return props
}

const LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]', '::1'])

/**
 * Inertia encrypts history with the browser's Web Crypto (`crypto.subtle`),
 * which exists only in a secure context: https, or localhost (also
 * `*.localhost`) and the loopback address on plain http. On a plain-http
 * development host (a LAN address, a `*.test` name) the page would fail
 * to store its history entry and the once-shown panel would be lost, so
 * encryption is asked for only where the browser can do it. Production is
 * always https and always encrypts, whatever the request looks like behind
 * the proxy.
 */
export function mayEncryptHistory(ctx: HttpContext) {
  if (app.inProduction || ctx.request.secure()) return true
  const host = ctx.request.hostname()?.toLowerCase() ?? null
  return host !== null && (LOOPBACK_HOSTS.has(host) || host.endsWith('.localhost'))
}
