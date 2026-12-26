import type { HttpContext } from '@adonisjs/core/http'
import { RoleRequiredException } from '#accounts/http'
import { mayEncryptHistory } from '#accounts/once_shown'
import type { StudentRuleError } from './errors.js'
import { pupilScopeOf } from './scope.js'

/** What the pupil pages' controllers share (RS-91, D-694, D-695). */

/** `?halaman=`: a whole number from 1; anything else is the first page. */
export function pageOf(ctx: HttpContext) {
  const { halaman } = ctx.request.qs() as Record<string, unknown>
  return typeof halaman === 'string' && /^[1-9]\d{0,5}$/.test(halaman) ? Number(halaman) : 1
}

/**
 * The browser keeps a page's props in `window.history.state`. Encrypted,
 * they are unreadable once signing out clears the key, so Back shows no
 * pupil data (D-694).
 */
export function encryptPupilHistory(ctx: HttpContext) {
  if (mayEncryptHistory(ctx)) ctx.inertia.encryptHistory()
}

/**
 * The operator or the principal, by the active role: the two who read
 * drafts (D-695). 403 for everybody else, a Wali kelas included.
 */
export async function requireDraftReader(ctx: HttpContext) {
  const { membership } = ctx
  const scope = await pupilScopeOf(ctx)
  if (!membership || scope.kind !== 'school') throw new RoleRequiredException()
  return membership
}

/**
 * Back to `path` with the rule's text: under its field when that page
 * has the form (`fields`), else as a page error. Only the message is
 * flashed, never what was typed. The page's own query is not carried along.
 */
export function refuseRule(
  ctx: HttpContext,
  error: StudentRuleError,
  path: string,
  fields: readonly string[] = []
) {
  const message = ctx.i18n.t(error.key, error.params)
  if (error.field && fields.includes(error.field)) {
    ctx.session.flash('inputErrorsBag', { [error.field]: [message] })
  } else {
    ctx.session.flash('error', message)
  }
  return ctx.response.redirect().withQs(false).toPath(path)
}
