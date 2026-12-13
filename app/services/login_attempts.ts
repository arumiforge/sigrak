import limiter from '@adonisjs/limiter/services/main'
import type { HttpContext } from '@adonisjs/core/http'
import type { Area } from '#config/hosts'
import { settings } from '#configuration/settings'

/**
 * Failed sign-ins per area, account and IP (docs/fondasi/web-baseline.md §1):
 * five failures in a minute block that account from that IP for five
 * minutes by default (`limits.sign_in_failures`, a Pemilik-only
 * safeguard). Successful sign-ins are not counted.
 */
async function failedLogins() {
  const { failures, window, block } = await settings.get<{
    failures: number
    window: number
    block: number
  }>('limits.sign_in_failures')
  return limiter.use({
    requests: failures,
    duration: `${window} minutes`,
    blockDuration: `${block} minutes`,
  })
}

export type LoginResult<T> =
  { ok: true; account: T } | { ok: false; field: string; message: string }

export async function attemptLogin<T>(
  ctx: HttpContext,
  area: Area,
  identifier: string,
  field: string,
  failedMessage: string,
  verify: () => Promise<T | null>
): Promise<LoginResult<T>> {
  const key = `login_${area}_${ctx.request.ip()}_${identifier.toLowerCase()}`

  const failures = await failedLogins()
  const [blocked, account] = await failures
    .penalize(key, async () => {
      const found = await verify()
      if (!found) {
        throw new Error('E_LOGIN_FAILED')
      }
      return found
    })
    .catch((error: unknown) => {
      if (error instanceof Error && error.message === 'E_LOGIN_FAILED') {
        return [null, null] as const
      }
      throw error
    })

  if (blocked) {
    const minutes = Math.max(1, Math.ceil(blocked.response.availableIn / 60))
    return { ok: false, field, message: ctx.i18n.t('auth.throttle', { minutes }) }
  }
  if (!account) {
    return { ok: false, field, message: failedMessage }
  }
  return { ok: true, account }
}

/**
 * Sends the visitor back to the login form with one error on a field,
 * keeping what they typed except the password.
 */
export function backWithError(ctx: HttpContext, field: string, message: string) {
  ctx.session.flashExcept(['password', '_csrf'])
  ctx.session.flash('inputErrorsBag', { [field]: [message] })
  return ctx.response.redirect().toPath('/masuk')
}
