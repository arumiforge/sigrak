import type { HttpContext } from '@adonisjs/core/http'
import { hosts, publicHost } from '#config/hosts'
import { Turnstile } from '#services/turnstile'
import { LEGAL_PATHS } from '#publishing/legal'
import env from '#start/env'

/**
 * Request helpers shared by the public early-access forms (RS-32).
 */

/** The privacy policy on sigrak.com (D-435), linked next to the consent tick. */
export const privacyUrl = () => `${env.get('APP_SCHEME')}://${publicHost}${LEGAL_PATHS.privacy}`

/** The field the Turnstile widget posts its token in. */
export const TURNSTILE_FIELD = 'cf-turnstile-response'

/**
 * Checks the Turnstile token of a public form. Returns null when it
 * passed, else the message for the form (ticked wrong, or Cloudflare
 * unreachable: the form is refused either way, docs/fondasi/settings.md).
 */
export async function turnstileProblem(ctx: HttpContext): Promise<string | null> {
  const outcome = await Turnstile.verify(ctx.request.input(TURNSTILE_FIELD), ctx.request.ip(), [
    hosts.app,
  ])
  if (outcome === 'passed') return null
  return ctx.i18n.t(
    outcome === 'unavailable'
      ? 'early_access.turnstile.unavailable'
      : 'early_access.turnstile.failed'
  )
}

/**
 * Back to a form with errors on several fields, keeping what was typed
 * except passwords (like backWithFieldError).
 */
export function backWithErrors(ctx: HttpContext, path: string, errors: Record<string, string>) {
  ctx.session.flashExcept(['password', 'password_confirmation', '_csrf', TURNSTILE_FIELD])
  ctx.session.flash(
    'inputErrorsBag',
    Object.fromEntries(Object.entries(errors).map(([field, message]) => [field, [message]]))
  )
  return ctx.response.redirect().toPath(path)
}
