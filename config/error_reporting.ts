import env from '#start/env'
import type { ErrorReportingConfig } from '#error_reporting/main'

/**
 * Error reporting to the self-hosted GlitchTip in sigrak-ops (D-403,
 * deploy/ops). Off while SENTRY_DSN is empty; browser reporting is off
 * while SENTRY_BROWSER_DSN is empty. Personal data is scrubbed before
 * anything is sent (app/error_reporting/scrubber.ts).
 */
const errorReportingConfig: ErrorReportingConfig = {
  dsn: env.get('SENTRY_DSN') || undefined,
  browserDsn: env.get('SENTRY_BROWSER_DSN') || undefined,
  environment: env.get('SENTRY_ENVIRONMENT') || env.get('NODE_ENV'),
  release: env.get('APP_VERSION') || undefined,
  relayPath: '/galat',
  relayMaxBytes: 256 * 1024,
  timeoutMs: 3000,
}

export default errorReportingConfig
