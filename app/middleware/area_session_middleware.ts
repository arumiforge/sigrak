import { configProvider } from '@adonisjs/core'
import app from '@adonisjs/core/services/app'
import emitter from '@adonisjs/core/services/emitter'
import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import SessionMiddleware from '@adonisjs/session/session_middleware'
import type { ResolvedSessionConfig, SessionStoreFactory } from '@adonisjs/session/types'
import { areaSessions, SESSION_MINUTES_KEYS, sessionConfigFor } from '#config/session'
import { settings } from '#configuration/settings'
import { areaForHost, type Area } from '#config/hosts'

type Stores = Record<string, SessionStoreFactory>
type AreaMiddleware = SessionMiddleware<Stores>

/**
 * Session middleware that picks the session config (cookie name,
 * lifetime, SameSite) from the request's hostname, so app., admin. and
 * ujian. never share a session. Requests on any other host get no
 * session (no route matches them anyway).
 *
 * Each area's lifetime is read once, on the first request
 * (`security.session_minutes.*`, `appliesOn: 'restart'`): a change
 * applies after the server restarts.
 */
export default class AreaSessionMiddleware {
  static #instances: Promise<Record<Area, AreaMiddleware>> | undefined

  static #resolve() {
    if (!this.#instances) {
      this.#instances = (async () => {
        const areas = Object.keys(areaSessions) as Area[]
        const minutes = await settings.getMany(areas.map((area) => SESSION_MINUTES_KEYS[area]))
        const entries = await Promise.all(
          areas.map(async (area) => {
            const config = await configProvider.resolve<ResolvedSessionConfig>(
              app,
              sessionConfigFor(area, minutes[SESSION_MINUTES_KEYS[area]] as number)
            )
            if (!config) {
              throw new Error(`Invalid session config for area "${area}"`)
            }
            return [area, new SessionMiddleware<Stores>(config, emitter)] as const
          })
        )
        return Object.fromEntries(entries) as Record<Area, AreaMiddleware>
      })()
    }
    return this.#instances
  }

  async handle(ctx: HttpContext, next: NextFn) {
    const area = areaForHost(ctx.request.hostname())
    if (!area) {
      return next()
    }

    const instances = await AreaSessionMiddleware.#resolve()
    return instances[area].handle(ctx, next)
  }
}
