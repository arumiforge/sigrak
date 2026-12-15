import type { HttpContext } from '@adonisjs/core/http'
import { schoolUser } from '#accounts/http'
import { currentStaff } from '#staff/access'
import { consoleContextOf } from '#configuration/shared/console_context'
import { searchApp } from '../app_search.js'
import { searchConsole } from '../console_search.js'
import { normalizeTerm, searchable } from '../search_term.js'
import type { SearchResponse, SearchResult } from '../types.js'

/**
 * GET /cari?q= on app. and admin. (UX-04, D-506): the palette's server
 * search as JSON, never an Inertia page, and never cached (the results
 * depend on the person and their rights). A term that is too short or
 * too long answers with no results rather than an error, since the
 * palette asks while the person types.
 */
export default class SearchController {
  async app(ctx: HttpContext) {
    const user = schoolUser(ctx)
    return respond(ctx, (term) => searchApp(ctx, user, term))
  }

  async admin(ctx: HttpContext) {
    const staff = await currentStaff(ctx)
    const t = (key: string, data?: Record<string, unknown>) =>
      ctx.i18n.t(key, data as Record<string, any>)
    return respond(ctx, async (term) => {
      // Setting rows open in the page's context and name its source there (RS-77 part b).
      const context = await consoleContextOf(ctx).catch(() => null)
      return searchConsole(staff, term, { t, context })
    })
  }
}

async function respond(ctx: HttpContext, search: (term: string) => Promise<SearchResult[]>) {
  const query = normalizeTerm(ctx.request.qs().q)
  const body: SearchResponse = { query, results: searchable(query) ? await search(query) : [] }
  ctx.response.header('Cache-Control', 'no-store')
  return ctx.response.json(body)
}
