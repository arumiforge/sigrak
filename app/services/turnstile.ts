import logger from '@adonisjs/core/services/logger'
import app from '@adonisjs/core/services/app'

/**
 * Server-side Turnstile check (docs/fondasi/settings.md "Turnstile"):
 * every submit of a protected public form sends its token to Cloudflare;
 * the answer must be `success` for one of our hostnames. When Cloudflare
 * cannot be reached the form is refused (fail closed) and the event is
 * logged; the per-IP limits stay on as the second line.
 *
 * Off while config `turnstile.enabled` is false (development, tests),
 * then every submit passes. Tests swap the verifier with `fake()`.
 */
export type TurnstileOutcome = 'passed' | 'failed' | 'unavailable'

type TurnstileSettings = {
  enabled: boolean
  siteKey: string
  secretKey: string
  verifyUrl: string
  timeoutMs: number
}

type Verifier = (input: {
  token: string
  ip: string
  settings: TurnstileSettings
}) => Promise<{ success: boolean; hostname?: string }>

const cloudflare: Verifier = async ({ token, ip, settings }) => {
  const body = new URLSearchParams({ secret: settings.secretKey, response: token, remoteip: ip })
  const response = await fetch(settings.verifyUrl, {
    method: 'POST',
    body,
    signal: AbortSignal.timeout(settings.timeoutMs),
  })
  if (!response.ok) throw new Error(`Turnstile answered ${response.status}`)
  const json = (await response.json()) as { success?: boolean; hostname?: string }
  return { success: json.success === true, hostname: json.hostname }
}

let verifier: Verifier = cloudflare

function currentSettings(): TurnstileSettings {
  return app.config.get<TurnstileSettings>('turnstile')
}

export const Turnstile = {
  /** Whether forms must carry a token, and the site key the page shows. */
  widget(): { siteKey: string } | null {
    const current = currentSettings()
    return current.enabled ? { siteKey: current.siteKey } : null
  },

  async verify(token: unknown, ip: string, hostnames: string[]): Promise<TurnstileOutcome> {
    const current = currentSettings()
    if (!current.enabled) return 'passed'
    if (typeof token !== 'string' || token.length === 0 || token.length > 2048) return 'failed'
    try {
      const answer = await verifier({ token, ip, settings: current })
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
