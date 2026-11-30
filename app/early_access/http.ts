import type { HttpContext } from '@adonisjs/core/http'
import { publicHost } from '#config/hosts'
import { TURNSTILE_FIELD } from '#services/turnstile'
import { LEGAL_PATHS } from '#publishing/legal'
import env from '#start/env'

/**
 * Request helpers shared by the public early-access forms (RS-32).
 * The Turnstile check lives in app/services/turnstile.ts (also used by
 * the sign-in pages, D-502).
 */

/** The privacy policy on sigrak.com (D-435), linked next to the consent tick. */
export const privacyUrl = () => `${env.get('APP_SCHEME')}://${publicHost}${LEGAL_PATHS.privacy}`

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

/** The school fields an NPSN unknown to the directory needs (school and invitation forms). */
export function missingSchoolFields(
  ctx: HttpContext,
  data: { school_name?: string; level?: string; regency?: number }
) {
  const missing: Record<string, string> = {}
  if (!data.school_name) missing.school_name = ctx.i18n.t('early_access.apply.school_name_required')
  if (!data.level) missing.level = ctx.i18n.t('early_access.apply.level_required')
  if (!data.regency) missing.regency = ctx.i18n.t('early_access.apply.regency_required')
  return missing
}
