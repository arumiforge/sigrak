import type { HttpContext } from '@adonisjs/core/http'
import limiter from '@adonisjs/limiter/services/main'
import type StaffUser from '#models/staff_user'
import { backWithFieldError } from '#accounts/http'
import { PostStateException, setPostsArchived } from './posts.js'
import { postIdsValidator } from './validators.js'

/**
 * Bulk actions on the console lists of Kabar, Acara and Cerita Sekolah
 * (UX-05, D-510). The table posts the chosen ids as an Inertia visit;
 * a refusal comes back as an error on `ids`, which the table shows as
 * one toast while the hidden rows return.
 */

/** Bulk requests per staff member per minute (undo included). */
const BULK_PER_MINUTE = 30

/**
 * The per-account budget for bulk actions. Checked in the action (not
 * as route middleware) so a refusal reaches the table as an error on
 * `ids` instead of a flash the table would read as success.
 */
export async function withinBulkLimit(staff: StaffUser) {
  const allowed = await limiter
    .use({ requests: BULK_PER_MINUTE, duration: '1 minute' })
    .attempt(`console_bulk_staff_${staff.id}`, () => true)
  return allowed === true
}

/**
 * Where to go after a bulk action: back to the page the person came
 * from (the list or its Arsip with the table's URL state, or one
 * post's editor for its "Pulihkan" banner), never anywhere else.
 */
export function listPath(ctx: HttpContext, base: string) {
  const referrer = ctx.request.header('referer')
  if (!referrer) return base
  try {
    const url = new URL(referrer)
    const rest = url.pathname.startsWith(`${base}/`) ? url.pathname.slice(base.length + 1) : null
    if (url.pathname === base || rest === 'arsip' || (rest !== null && /^\d+$/.test(rest))) {
      return `${url.pathname}${url.search}`
    }
  } catch {
    // An unreadable referrer goes to the list.
  }
  return base
}

/**
 * "Arsipkan" (archived = true) or "Pulihkan" on the chosen Acara or
 * Cerita Sekolah. No flash on success: the table shows its own toast
 * with "Urungkan" (one toast per action).
 */
export async function archiveFromList(
  ctx: HttpContext,
  staff: StaffUser,
  type: 'event' | 'story',
  base: '/acara' | '/cerita-sekolah',
  archived: boolean
) {
  const back = listPath(ctx, base)
  const refuse = (message: string) => backWithFieldError(ctx, back, 'ids', message)
  if (!(await withinBulkLimit(staff))) return refuse(ctx.i18n.t('errors.too_many_requests'))
  const { ids } = await ctx.request.validateUsing(postIdsValidator)
  try {
    await setPostsArchived(staff, type, ids, archived)
  } catch (error) {
    if (!(error instanceof PostStateException)) throw error
    return refuse(ctx.i18n.t(`publishing.archive.errors.${archived ? 'archive' : 'restore'}`))
  }
  return ctx.response.redirect().toPath(back)
}
