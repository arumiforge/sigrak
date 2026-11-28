import type { ApplicationService } from '@adonisjs/core/types'
import type { ErrorReportingConfig } from '#error_reporting/main'

/**
 * Starts error reporting to GlitchTip (D-403) in every process role
 * (web, exam, workers, scheduler) from config/error_reporting.ts. With
 * an empty SENTRY_DSN nothing is started and nothing is sent.
 */
export default class ErrorReportingProvider {
  constructor(protected app: ApplicationService) {}

  async boot() {
    const config = this.app.config.get<ErrorReportingConfig>('error_reporting')
    const { default: errorReporting } = await import('#error_reporting/main')
    errorReporting.configure(config)

    /**
     * The page layout reads this to start the browser SDK; null keeps
     * the SDK out of the page entirely.
     */
    const { default: edge } = await import('edge.js')
    edge.global('errorReporting', () => errorReporting.browserSettings())
  }

  /** Sends what is still queued before the process exits. */
  async shutdown() {
    const { default: errorReporting } = await import('#error_reporting/main')
    await errorReporting.close(2000)
  }
}
