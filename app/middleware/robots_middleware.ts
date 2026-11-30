import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import { hostIndexable, robotsTxt } from '#publishing/search_engines'

/**
 * GET /robots.txt on every host (D-507), answered before routing so no
 * session or cookie is involved: sigrak.com in production allows
 * crawling and names the sitemap; app., admin., ujian. and every
 * staging or local server say `Disallow: /`
 * (app/publishing/search_engines.ts). Replaces the static
 * public/robots.txt that blocked every host.
 */
export default class RobotsMiddleware {
  async handle(ctx: HttpContext, next: NextFn) {
    const { request, response } = ctx
    if (request.url() !== '/robots.txt' || !['GET', 'HEAD'].includes(request.method())) {
      return next()
    }
    const hostname = request.hostname()
    response.header('Content-Type', 'text/plain; charset=utf-8')
    response.header('Cache-Control', 'public, max-age=3600')
    response.header('X-Content-Type-Options', 'nosniff')
    if (!hostIndexable(hostname)) response.header('X-Robots-Tag', 'noindex, nofollow')
    return response.send(robotsTxt(hostname))
  }
}
