import env from '#start/env'
import app from '@adonisjs/core/services/app'
import { defineConfig, stores } from '@adonisjs/session'
import type { Area } from '#config/hosts'

/**
 * Per-area session settings. Every area has its own cookie name; the
 * cookies carry no Domain attribute, so each one stays on its own
 * hostname. Staff sessions use SameSite=Strict (docs/fondasi/web-baseline.md §1).
 *
 * Lifetimes are the Pemilik-only settings `security.session_minutes.*`
 * (app 480 per D-612, admin 60, exam 180 minutes by default), read once at server
 * start: AreaSessionMiddleware reads them on its first request and
 * builds each area's config with `sessionConfigFor(area, minutes)`. The
 * values below are those defaults, for the package's own uses (Japa).
 */
const areaOptions: Record<Area, { cookieName: string; sameSite: 'lax' | 'strict' }> = {
  app: { cookieName: 'sigrak_app_session', sameSite: 'lax' },
  admin: { cookieName: 'sigrak_admin_session', sameSite: 'strict' },
  exam: { cookieName: 'sigrak_exam_session', sameSite: 'lax' },
}

/** The setting holding each area's session lifetime in minutes. */
export const SESSION_MINUTES_KEYS: Record<Area, string> = {
  app: 'security.session_minutes.app',
  admin: 'security.session_minutes.admin',
  exam: 'security.session_minutes.exam',
}

const DEFAULT_MINUTES: Record<Area, number> = { app: 480, admin: 60, exam: 180 }

export function sessionConfigFor(area: Area, minutes: number = DEFAULT_MINUTES[area]) {
  const options = areaOptions[area]

  return defineConfig({
    enabled: true,
    cookieName: options.cookieName,
    clearWithBrowser: false,
    age: `${minutes}m`,

    cookie: {
      path: '/',
      httpOnly: true,
      secure: app.inProduction,
      sameSite: options.sameSite,
    },

    store: env.get('SESSION_DRIVER'),

    stores: {
      cookie: stores.cookie(),
      redis: stores.redis({ connection: 'main' }),
    },
  })
}

/**
 * Resolved by AreaSessionMiddleware, one config per area.
 */
export const areaSessions: Record<Area, ReturnType<typeof sessionConfigFor>> = {
  app: sessionConfigFor('app'),
  admin: sessionConfigFor('admin'),
  exam: sessionConfigFor('exam'),
}

export const sessionCookieNames: Record<Area, string> = {
  app: areaOptions.app.cookieName,
  admin: areaOptions.admin.cookieName,
  exam: areaOptions.exam.cookieName,
}

/**
 * The package's own default (used by its Japa plugins and the session
 * collection) is the app area.
 */
export default areaSessions.app
