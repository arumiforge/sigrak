import type { HttpContext } from '@adonisjs/core/http'
import logger from '@adonisjs/core/services/logger'
import turnstileConfig from '#config/turnstile'
import { hosts } from '#config/hosts'
import { activeTurnstile } from '#integrations/turnstile'

/**
 * Server-side Turnstile check (docs/fondasi/settings.md "Turnstile"):
 * every submit of a protected form sends its token to Cloudflare; the
 * answer must be `success` for one of our hostnames. When Cloudflare
 * cannot be reached the form is refused (fail closed) and the event is
 * logged; the per-IP and per-account limits stay on as the second line.
 *
 * Protected (D-502, D-504): the early-access application and invitation
 * forms, the sign-in pages of app. and admin., and every instant
 * sign-up: /daftar while early access is off and the school invitation
 * link (/undangan/:token) when it makes or signs in an account. The switch and keys come from
 * env or Konsol › Integrasi (app/integrations/turnstile.ts); while off,
 * every submit passes. Tests swap the call to Cloudflare with `fake()`.
 */
export type TurnstileOutcome = 'passed' | 'failed' | 'unavailable'

/** The field the Turnstile widget posts its token in. */
export const TURNSTILE_FIELD = 'cf-turnstile-response'

type Verifier = (input: {
  token: string
  ip: string
  secretKey: string
}) => Promise<{ success: boolean; hostname?: string }>

const cloudflare: Verifier = async ({ token, ip, secretKey }) => {
  const body = new URLSearchParams({ secret: secretKey, response: token, remoteip: ip })
  const response = await fetch(turnstileConfig.verifyUrl, {
    method: 'POST',
    body,
    signal: AbortSignal.timeout(turnstileConfig.timeoutMs),
  })
  if (!response.ok) throw new Error(`Turnstile answered ${response.status}`)
  const json = (await response.json()) as { success?: boolean; hostname?: string }
  return { success: json.success === true, hostname: json.hostname }
}

let verifier: Verifier = cloudflare

/** The settings in force, or null when they cannot be read (logged). */
async function settingsOrNull() {
  try {
    return await activeTurnstile()
  } catch (error) {
    logger.error({ err: error }, 'turnstile: settings unreadable, forms refused')
    return null
  }
}

export const Turnstile = {
  /** Whether forms must carry a token, and the site key the page shows. */
  async widget(): Promise<{ siteKey: string } | null> {
    const current = await settingsOrNull()
    return current?.enabled ? { siteKey: current.siteKey } : null
  },

  async verify(token: unknown, ip: string, hostnames: string[]): Promise<TurnstileOutcome> {
    const current = await settingsOrNull()
    // Settings that cannot be read refuse the form (fail closed).
    if (!current) return 'unavailable'
    if (!current.enabled) return 'passed'
    if (typeof token !== 'string' || token.length === 0 || token.length > 2048) return 'failed'
    try {
      const answer = await verifier({ token, ip, secretKey: current.secretKey })
      if (!answer.success) return 'failed'
      if (answer.hostname && !hostnames.includes(answer.hostname.toLowerCase())) return 'failed'
      return 'passed'
    } catch (error) {
      logger.warn({ err: error }, 'turnstile: verification unavailable')
      return 'unavailable'
    }
  },

  /** Replaces the call to Cloudflare (tests); returns the restore function. */
  fake(fakeVerifier: Verifier) {
    verifier = fakeVerifier
    return () => {
      verifier = cloudflare
    }
  },
}

/**
 * Checks the Turnstile token of a form posted to `area`'s host. Returns
 * null when it passed, else the message for the form (ticked wrong, or
 * Cloudflare unreachable: the form is refused either way).
 */
export async function turnstileProblem(
  ctx: HttpContext,
  area: 'app' | 'admin' = 'app'
): Promise<string | null> {
  const outcome = await Turnstile.verify(ctx.request.input(TURNSTILE_FIELD), ctx.request.ip(), [
    hosts[area],
  ])
  if (outcome === 'passed') return null
  return ctx.i18n.t(
    outcome === 'unavailable' ? 'common.turnstile.unavailable' : 'common.turnstile.failed'
  )
}
