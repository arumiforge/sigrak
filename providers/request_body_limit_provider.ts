import type { ApplicationService } from '@adonisjs/core/types'

/** The setting of the largest multipart request (R14, `appliesOn: 'restart'`). */
export const REQUEST_MAX_MB_KEY = 'uploads.request_max_mb'

/** The body parser's multipart limit for a value in MB. */
export function multipartLimit(megabytes: number) {
  return `${megabytes}mb`
}

/**
 * Sets the multipart body limit of config/bodyparser.ts from
 * `uploads.request_max_mb` once, when the web server starts and before
 * the body parser is built for the first request: a changed value
 * applies after a restart ("Berlaku setelah server dimulai ulang").
 * The settings service falls back to the default when the database
 * cannot be read, so the server still starts. nginx must allow at least
 * as much (docs/server).
 */
export default class RequestBodyLimitProvider {
  constructor(protected app: ApplicationService) {}

  async start() {
    const { settings } = await import('#configuration/settings')
    const megabytes = await settings.get<number>(REQUEST_MAX_MB_KEY)
    this.app.config.set('bodyparser.multipart.limit', multipartLimit(megabytes))
  }
}
