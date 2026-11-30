import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'
import StaffUser from '#models/staff_user'
import { currentStaff } from '#staff/access'
import {
  clearRecentItems,
  recentItemsOf,
  rememberRecentItem,
  type RecentOwner,
} from '../recent_items.js'
import { ignoredPath, recentItemValidator } from '../validators.js'

/**
 * Terakhir dibuka on app. and admin. (UX-04, D-505), JSON only: the
 * palette reads the list, and the layout reports every page and record
 * the person opens with fetch (CSRF through the `X-XSRF-TOKEN` header,
 * as Inertia's own requests). Paths that are never kept answer 204 too,
 * so the browser does not need to know the list.
 */
export default class RecentItemsController {
  async index(ctx: HttpContext) {
    const items = await recentItemsOf(await ownerOf(ctx))
    ctx.response.header('Cache-Control', 'no-store')
    return ctx.response.json({ items })
  }

  async store(ctx: HttpContext) {
    const owner = await ownerOf(ctx)
    const input = await ctx.request.validateUsing(recentItemValidator)
    if (!ignoredPath(input.href)) {
      await rememberRecentItem(owner, {
        href: input.href,
        title: input.title,
        icon: input.icon ?? 'file',
        kind: input.kind,
      })
    }
    return ctx.response.noContent()
  }

  async clear(ctx: HttpContext) {
    await clearRecentItems(await ownerOf(ctx))
    return ctx.response.noContent()
  }
}

/** The signed-in person; on app. with the school the request runs as (none without one). */
async function ownerOf(ctx: HttpContext): Promise<RecentOwner> {
  const user = ctx.auth.user
  if (user instanceof StaffUser) return { kind: 'staff', staff: await currentStaff(ctx) }
  if (user instanceof User) {
    return { kind: 'user', user, schoolId: ctx.membership?.schoolId ?? null }
  }
  throw new Error('Expected a signed-in school user or staff member')
}
