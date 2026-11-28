import app from '@adonisjs/core/services/app'
import errorReporting, { type ErrorReportingConfig } from '#error_reporting/main'
import type { FetchLike } from '#error_reporting/server_client'

/**
 * Test helpers for error reporting (D-403): a fake GlitchTip that keeps
 * every request it would have received, and a way back to the app's own
 * settings (off, because the test env has no SENTRY_DSN).
 */

export const SERVER_DSN = 'http://serverkey@glitchtip.test:8000/1'
export const BROWSER_DSN = 'http://browserkey@glitchtip.test:8000/2'

export type CapturedRequest = { url: string; body: string }

export function fakeGlitchTip(status = 200) {
  const requests: CapturedRequest[] = []
  const fetchFn: FetchLike = async (url, init) => {
    const body = init.body
    requests.push({
      url,
      body: typeof body === 'string' ? body : Buffer.from(body as Uint8Array).toString('utf8'),
    })
    return new Response('{}', { status })
  }
  return { requests, fetch: fetchFn }
}

export function reportingConfig(overrides: Partial<ErrorReportingConfig> = {}) {
  return { ...app.config.get<ErrorReportingConfig>('error_reporting'), ...overrides }
}

/** Puts the app's own settings back (reporting off in tests). */
export function restoreReporting() {
  errorReporting.configure(reportingConfig())
}
