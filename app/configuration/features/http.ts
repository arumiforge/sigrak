import type { HttpContext } from '@adonisjs/core/http'
import { Exception } from '@adonisjs/core/exceptions'
import { features } from './service.js'

/**
 * A page or action behind a feature switch (RS-74 part a): a switch
 * that is off answers 404, as if the page did not exist, for the
 * request's school or person (`features.of`).
 */
export async function requireFeature(ctx: HttpContext, key: string) {
  if (await features.enabled(key, features.of(ctx))) return
  throw new Exception('Not found', { status: 404, code: 'E_FEATURE_OFF' })
}
