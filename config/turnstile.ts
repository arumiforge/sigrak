import env from '#start/env'

/**
 * Cloudflare Turnstile on public forms that create data (docs/fondasi/
 * settings.md, web-baseline §1; D-459): the early-access application
 * and invitation forms (RS-32). On only when `TURNSTILE_ENABLED=true`
 * and both keys are set, so development and tests run without it
 * unless a test turns it on. The server checks every token
 * (app/services/turnstile.ts); CSP allows Cloudflare's script and frame
 * only while it is on (config/shield.ts).
 */
const siteKey = env.get('TURNSTILE_SITE_KEY') ?? ''
const secretKey = env.get('TURNSTILE_SECRET_KEY')?.release() ?? ''

const turnstileConfig = {
  enabled: env.get('TURNSTILE_ENABLED') === true && siteKey !== '' && secretKey !== '',
  siteKey,
  secretKey,
  origin: 'https://challenges.cloudflare.com',
  verifyUrl: 'https://challenges.cloudflare.com/turnstile/v0/siteverify',
  /** Milliseconds to wait for Cloudflare before refusing the form (fail closed). */
  timeoutMs: 5000,
}

export default turnstileConfig
