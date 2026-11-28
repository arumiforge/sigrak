import {
  Client,
  createStackParser,
  createTransport,
  dedupeIntegration,
  eventFromMessage,
  eventFromUnknownInput,
  linkedErrorsIntegration,
  type BaseTransportOptions,
  type ClientOptions,
  type Event,
  type EventHint,
  type ParameterizedString,
  type SeverityLevel,
  type StackFrame,
  type Transport,
} from '@sentry/core'

/**
 * A small Sentry-compatible client for Node built on @sentry/core only
 * (the full @sentry/node pulls in OpenTelemetry and native parsers the
 * app does not need: errors only, no tracing). GlitchTip accepts its
 * envelopes like any Sentry SDK's.
 */

export type FetchLike = (url: string, init: RequestInit) => Promise<Response>

/** Parses one V8 stack line: `at fn (file:///app/x.js:10:5)` or `at file:///app/x.js:10:5`. */
function parseNodeLine(line: string): StackFrame | undefined {
  const match = line.match(/^\s*at (?:async )?(?:(.+?) \((.+?):(\d+):(\d+)\)|(.+?):(\d+):(\d+))$/)
  if (!match) {
    return undefined
  }
  const filename = (match[2] ?? match[5]).replace(/^file:\/\//, '')
  return {
    function: match[1] ?? '?',
    filename,
    lineno: Number(match[3] ?? match[6]),
    colno: Number(match[4] ?? match[7]),
    in_app: !filename.startsWith('node:') && !filename.includes('/node_modules/'),
  }
}

export const nodeStackParser = createStackParser([90, parseNodeLine])

/** Sends envelopes with fetch, with a time limit so a slow GlitchTip never holds a request. */
export function makeFetchTransport(fetchFn: FetchLike, timeoutMs: number) {
  return (options: BaseTransportOptions): Transport =>
    createTransport(options, async (request) => {
      const response = await fetchFn(options.url, {
        method: 'POST',
        body: request.body as RequestInit['body'],
        headers: { 'Content-Type': 'application/x-sentry-envelope' },
        signal: AbortSignal.timeout(timeoutMs),
      })
      return {
        statusCode: response.status,
        headers: {
          'x-sentry-rate-limits': response.headers.get('x-sentry-rate-limits'),
          'retry-after': response.headers.get('retry-after'),
        },
      }
    })
}

export class ServerErrorClient extends Client<ClientOptions> {
  constructor(options: ClientOptions) {
    super({
      ...options,
      _metadata: { sdk: { name: 'sigrak.server', version: '1', packages: [] } },
    } as ClientOptions)
  }

  eventFromException(exception: unknown, hint?: EventHint): PromiseLike<Event> {
    const event = eventFromUnknownInput(this, this._options.stackParser, exception, hint)
    event.level = 'error'
    event.platform = 'node'
    return Promise.resolve(event)
  }

  eventFromMessage(
    message: ParameterizedString,
    level: SeverityLevel = 'info',
    hint?: EventHint
  ): PromiseLike<Event> {
    const event = eventFromMessage(
      this._options.stackParser,
      message,
      level,
      hint,
      this._options.attachStacktrace
    )
    event.platform = 'node'
    return Promise.resolve(event)
  }
}

export const defaultServerIntegrations = () => [linkedErrorsIntegration(), dedupeIntegration()]
