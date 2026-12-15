import type { HttpContext } from '@adonisjs/core/http'
import StaffUser from '#models/staff_user'
import {
  rememberConsoleContext,
  searchConsoleContexts,
} from '#configuration/shared/console_context'
import { consoleContextValidator } from '#validators/accounts'

/**
 * The console's context picker (D-565, D-588, admin-panel.md §5): the
 * search over Wilayah and Sekolah in the staff member's scope, and the
 * pick remembered for the next visit. Both act for the signed-in staff
 * member only; the pages read the context from `?konteks` and check
 * the scope again on every request.
 */
export default class ConsoleContextController {
  /** GET /konteks/cari?q= → `{ results: ContextOption[] }`, never cached. */
  async search(ctx: HttpContext) {
    const staff = ctx.auth.user
    if (!(staff instanceof StaffUser)) return ctx.response.unauthorized()
    const results = await searchConsoleContexts(staff, ctx.request.qs().q, (key, data) =>
      ctx.i18n.t(key, data as Record<string, any>)
    )
    ctx.response.header('Cache-Control', 'no-store')
    return ctx.response.json({ results })
  }

  /** PUT /akun/konteks-konsol `{ konteks }` → 204; 422 `{ errors }` for a bad or out-of-scope context. */
  async update(ctx: HttpContext) {
    const staff = ctx.auth.user
    if (!(staff instanceof StaffUser)) return ctx.response.unauthorized()
    const { konteks } = await ctx.request.validateUsing(consoleContextValidator)
    const result = await rememberConsoleContext(staff, konteks)
    if (!result.ok) {
      return ctx.response.unprocessableEntity({
        errors: [
          {
            field: 'konteks',
            rule: result.reason,
            message: ctx.i18n.t(`console_context.errors.${result.reason}`),
          },
        ],
      })
    }
    return ctx.response.noContent()
  }
}
