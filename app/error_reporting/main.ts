import { hostname } from 'node:os'
import {
  Scope,
  getEnvelopeEndpointWithUrlEncodedAuth,
  makeDsn,
  type DataCollection,
  type DsnComponents,
  type ErrorEvent,
} from '@sentry/core'
import { scrubEvent } from '#error_reporting/scrubber'
import {
  ServerErrorClient,
  defaultServerIntegrations,
  makeFetchTransport,
  nodeStackParser,
  type FetchLike,
} from '#error_reporting/server_client'

/**
 * Error reporting to the self-hosted GlitchTip (D-403). Off while
 * SENTRY_DSN is empty (development, CI, tests): every call is then a
 * no-op and nothing leaves the process. Every event goes through the
 * scrubber before it is sent.
 */

export type ErrorReportingConfig = {
  /** Server DSN; empty turns server reporting off. */
  dsn?: string
  /** DSN that browser events are forwarded with; empty turns the relay off. */
  browserDsn?: string
  /** `production` or `staging`. */
  environment: string
  /** CalVer release (D-420). */
  release?: string
  /** Path of the browser relay on every host. */
  relayPath: string
  /** Largest envelope the relay accepts, in bytes. */
  relayMaxBytes: number
  /** Time limit for one send to GlitchTip. */
  timeoutMs: number
}

export type ReportContext = {
  /** Pseudonymous id of the signed-in account; never a name or an email. */
  userId?: string | number
  /** Short searchable labels (area, queue, job name). Scrubbed like everything else. */
  tags?: Record<string, string | number | boolean | undefined>
  /** Extra technical details. Scrubbed like everything else. */
  extra?: Record<string, unknown>
}

/** Nothing personal is collected in the first place; the scrubber is the second wall. */
const NO_PERSONAL_DATA: DataCollection = {
  userInfo: false,
  cookies: false,
  httpHeaders: false,
  httpBodies: [],
  urlQueryParams: false,
  stackFrameVariables: false,
  databaseQueryData: false,
}

/** The container's host name: which replica of which role raised the error. */
const serverName = hostname()

type BrowserTarget = { dsn: DsnComponents; dsnString: string; endpoint: string }

class ErrorReporting {
  #config: ErrorReportingConfig | null = null
  #client: ServerErrorClient | null = null
  #browser: BrowserTarget | null = null
  #fetch: FetchLike = (url, init) => fetch(url, init)

  /**
   * (Re)configures reporting. Called once at boot by the provider; tests
   * call it with a fake fetch to see what would be sent.
   */
  configure(config: ErrorReportingConfig, options: { fetch?: FetchLike } = {}) {
    void this.#client?.close(0)
    this.#config = config
    this.#fetch = options.fetch ?? ((url, init) => fetch(url, init))
    this.#client = null
    this.#browser = null

    const dsn = config.dsn ? makeDsn(config.dsn) : undefined
    if (config.dsn && dsn) {
      this.#client = new ServerErrorClient({
        dsn: config.dsn,
        environment: config.environment,
        release: config.release,
        maxBreadcrumbs: 0,
        dataCollection: NO_PERSONAL_DATA,
        integrations: defaultServerIntegrations(),
        stackParser: nodeStackParser,
        transport: makeFetchTransport(this.#fetch, config.timeoutMs),
        beforeSend: (event: ErrorEvent) => scrubEvent({ ...event, server_name: serverName }),
      })
      this.#client.init()
    }

    const browserDsn = config.browserDsn ? makeDsn(config.browserDsn) : undefined
    if (config.browserDsn && browserDsn) {
      this.#browser = {
        dsn: browserDsn,
        dsnString: config.browserDsn,
        endpoint: getEnvelopeEndpointWithUrlEncodedAuth(browserDsn, undefined, {
          name: 'sigrak.relay',
          version: '1',
        }),
      }
    }
  }

  get enabled() {
    return this.#client !== null
  }

  get config() {
    return this.#config
  }

  /** Where browser events go, or null while the relay is off. */
  get browserTarget(): BrowserTarget | null {
    return this.#browser
  }

  get fetch(): FetchLike {
    return this.#fetch
  }

  /**
   * What the browser needs to start its SDK (release, environment), or
   * null while browser reporting is off. The DSN stays on the server:
   * the browser sends to the relay, which adds it.
   */
  browserSettings() {
    if (!this.#browser || !this.#config) {
      return null
    }
    return {
      relay: this.#config.relayPath,
      environment: this.#config.environment,
      release: this.#config.release ?? null,
    }
  }

  /** Reports one error; returns the event id, or undefined while reporting is off. */
  report(error: unknown, context: ReportContext = {}): string | undefined {
    if (!this.#client) {
      return undefined
    }
    const scope = new Scope()
    if (context.userId !== undefined) {
      scope.setUser({ id: context.userId })
    }
    for (const [key, value] of Object.entries(context.tags ?? {})) {
      if (value !== undefined) {
        scope.setTag(key, value)
      }
    }
    if (context.extra) {
      scope.setExtras(context.extra)
    }
    return this.#client.captureException(error, undefined, scope)
  }

  /** Waits until queued events are sent (at shutdown and in tests). */
  async flush(timeoutMs = 2000): Promise<boolean> {
    return this.#client ? await this.#client.flush(timeoutMs) : true
  }

  async close(timeoutMs = 2000) {
    const client = this.#client
    this.#client = null
    if (client) {
      await client.close(timeoutMs)
    }
  }
}

const errorReporting = new ErrorReporting()
export default errorReporting
