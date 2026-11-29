import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import { checkReadiness } from '#healthz/readiness'
import { appVersion } from '#healthz/version'
import { queueHealth } from '#services/queue/wait_metrics'

const paths = ['/healthz', '/healthz/live', '/healthz/queues']

/**
 * Health endpoints on any host (docs/fondasi/web-baseline.md §7): no auth, no
 * session, no data. Answered before routing, so no session cookie is
 * ever set. Every answer carries the release (D-420).
 *
 * - GET /healthz: readiness. 200 when PostgreSQL and Redis answer
 *   within a short time, else 503. Used by Docker, `up --wait` and the
 *   uptime monitors.
 * - GET /healthz/live: liveness. 200 while the process can answer at
 *   all, without touching PostgreSQL or Redis.
 * - GET /healthz/queues: queue wait per queue (D-467) for monitors inside
 *   the server network.
 *
 * Requests through Cloudflare carry `CF-Connecting-IP`, which a client
 * cannot remove: they get no queue numbers (they fall through to
 * routing, 404) and no per-service checks in a failed readiness answer.
 */
export default class HealthzMiddleware {
  async handle(ctx: HttpContext, next: NextFn) {
    const { request, response } = ctx
    const url = request.url()
    if (!paths.includes(url) || !['GET', 'HEAD'].includes(request.method())) {
      return next()
    }
    const outside = Boolean(request.header('cf-connecting-ip'))
    if (url === '/healthz/queues' && outside) {
      return next()
    }

    response.header('Cache-Control', 'no-store')
    response.header('X-Content-Type-Options', 'nosniff')
    if (url === '/healthz/queues') {
      try {
        return response.ok(await queueHealth())
      } catch {
        return response.serviceUnavailable({ status: 'error' })
      }
    }

    const release = appVersion()
    if (url === '/healthz/live') {
      return response.ok({ status: 'ok', ...release })
    }
    const readiness = await checkReadiness()
    if (readiness.ready) {
      return response.ok({ status: 'ok', ...release })
    }
    return response.serviceUnavailable({
      status: 'error',
      ...release,
      ...(outside ? {} : { checks: readiness.checks }),
    })
  }
}
