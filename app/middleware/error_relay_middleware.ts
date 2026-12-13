import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import logger from '@adonisjs/core/services/logger'
import limiter from '@adonisjs/limiter/services/main'
import errorReporting from '#error_reporting/main'
import { forwardBrowserEnvelope } from '#error_reporting/browser_relay'
import { settings as appSettings } from '#configuration/settings'

/**
 * POST /galat on any host: the browser SDK's tunnel to GlitchTip
 * (app/error_reporting/browser_relay.ts). Answered before routing, so
 * no session, cookie or CSRF token is involved, and the body is read
 * here with a size cap instead of by the body parser. While browser
 * reporting is off the request falls through to routing (404).
 *
 * Schools share one public IP (D-479), so the limit per IP is a loose
 * flood brake; events over it are dropped, never queued.
 */
export default class ErrorRelayMiddleware {
  async handle(ctx: HttpContext, next: NextFn) {
    const settings = errorReporting.browserSettings()
    const { request, response } = ctx
    if (!settings || request.method() !== 'POST' || request.url() !== settings.relay) {
      return next()
    }
    response.header('Cache-Control', 'no-store')

    const config = errorReporting.config!
    const declared = Number(request.header('content-length') ?? 0)
    if (declared > config.relayMaxBytes) {
      return response.status(413).send('')
    }

    const allowed = await limiter
      .use({
        requests: await appSettings.get<number>('limits.error_relay_per_ip'),
        duration: '1 minute',
      })
      .attempt(`error_relay_${request.ip()}`, () => true)
    if (!allowed) {
      return response.status(429).send('')
    }

    const body = await readBody(request.request, config.relayMaxBytes)
    if (body === null) {
      return response.status(413).send('')
    }
    const outcome = await forwardBrowserEnvelope(body)
    if (outcome === 'invalid') {
      return response.badRequest('')
    }
    if (outcome === 'failed') {
      logger.warn('Browser error report could not be forwarded to GlitchTip')
    }
    // The SDK retries on errors; a dropped or failed report is not worth a retry storm.
    return response.ok('')
  }
}

/** Reads the raw body up to `maxBytes`; null when it is larger. */
async function readBody(stream: AsyncIterable<Buffer | string>, maxBytes: number) {
  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of stream) {
    const buffer = typeof chunk === 'string' ? Buffer.from(chunk) : chunk
    size += buffer.length
    if (size > maxBytes) {
      return null
    }
    chunks.push(buffer)
  }
  return Buffer.concat(chunks).toString('utf8')
}
