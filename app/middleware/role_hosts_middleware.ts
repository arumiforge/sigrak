import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import { areaForHost } from '#config/hosts'
import env from '#start/env'

export type HttpRole = 'web' | 'exam' | undefined

/**
 * Whether a process of this role serves the host (D-388): `exam` only
 * ujian., `web` every other host (app., admin. and the public site);
 * without a role (development, tests) every host.
 */
export function roleServesHost(role: HttpRole, hostname: string | null | undefined) {
  if (role === undefined) return true
  const isExamHost = areaForHost(hostname) === 'exam'
  return role === 'exam' ? isExamHost : !isExamHost
}

/**
 * nginx sends each host to its own service; this keeps a stray request
 * (a wrong upstream, a direct call on the Compose network) from being
 * answered by the wrong role. Runs after HealthzMiddleware, so
 * `/healthz` still answers on every host.
 */
export default class RoleHostsMiddleware {
  async handle({ request, response }: HttpContext, next: NextFn) {
    const role = env.get('APP_ROLE')
    const httpRole: HttpRole = role === 'web' || role === 'exam' ? role : undefined
    if (!roleServesHost(httpRole, request.hostname())) {
      return response.notFound('Not found')
    }
    return next()
  }
}
