import env from '#start/env'

/**
 * Cloudflare Turnstile on public forms that create data or try
 * passwords (docs/fondasi/settings.md, web-baseline §1; D-459, D-502):
 * the early-access application and invitation forms and the sign-in
 * pages of app. and admin.
 *
 * Where the keys come from (app/integrations/turnstile.ts, Fondasi
 * settings precedence): when any `TURNSTILE_*` variable is set, env
 * decides and the console shows the values read-only ("Diatur oleh
 * server"); otherwise Konsol › Pengaturan › Integrasi holds the switch
 * and both keys (the secret encrypted). Without either, Turnstile is
 * off, as in development and tests unless a test turns it on.
 *
 * CSP (config/shield.ts) always allows Cloudflare's script and frame
 * origin, because the switch can change in the console without a
 * restart.
 */
const turnstileConfig = {
  env: {
    enabled: env.get('TURNSTILE_ENABLED'),
    siteKey: env.get('TURNSTILE_SITE_KEY') ?? '',
    secretKey: env.get('TURNSTILE_SECRET_KEY')?.release() ?? '',
  },
  origin: 'https://challenges.cloudflare.com',
  verifyUrl: 'https://challenges.cloudflare.com/turnstile/v0/siteverify',
  /** Milliseconds to wait for Cloudflare before refusing the form (fail closed). */
  timeoutMs: 5000,
}

export default turnstileConfig
