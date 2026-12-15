import type { HttpContext } from '@adonisjs/core/http'
import StaffUser from '#models/staff_user'
import { saveConsoleFavorites } from '#configuration/shared/console_favorites'
import { consoleFavoritesValidator } from '#validators/accounts'

/**
 * Favorit in the console sidebar (D-565, D-569, admin-panel.md §3): the
 * "Semua layanan" star, "Naikkan", "Turunkan" and "Lepas dari favorit"
 * send the whole ordered list, saved for the signed-in staff member
 * only. The page saves optimistically, so the answer is an empty 204;
 * the next page carries the cleaned list in `consoleFavorites`.
 */
export default class ConsoleFavoritesController {
  async update(ctx: HttpContext) {
    const staff = ctx.auth.user
    if (!(staff instanceof StaffUser)) return ctx.response.unauthorized()
    const { keys } = await ctx.request.validateUsing(consoleFavoritesValidator)
    await saveConsoleFavorites(staff, keys)
    return ctx.response.noContent()
  }
}
