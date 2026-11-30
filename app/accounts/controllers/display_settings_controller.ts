import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'
import StaffUser from '#models/staff_user'
import { updateDisplaySettings } from '#accounts/display_settings'
import { displaySettingsValidator, sidebarSettingValidator } from '#validators/accounts'

/**
 * Akun > Tampilan (D-503): the *Animasi* switch, saved for the
 * signed-in person on app. (school users) and admin. (staff). The next
 * page carries the new choice in the shared `display` prop, which sets
 * `html[data-motion]` and Motion's `MotionConfig`.
 */
export default class DisplaySettingsController {
  async update(ctx: HttpContext) {
    const owner = ctx.auth.user
    if (!(owner instanceof User) && !(owner instanceof StaffUser)) {
      return ctx.response.unauthorized()
    }
    const { motion } = await ctx.request.validateUsing(displaySettingsValidator)
    await updateDisplaySettings(owner, { motion })
    ctx.session.flash('success', ctx.i18n.t('common.display.saved'))
    return ctx.response.redirect().toPath('/akun')
  }

  /**
   * The sidebar collapse button and `Mod+B` (UX-03, D-505): stored for
   * the person on app. and admin., then back to the page they were on,
   * without a toast. Only this switch is written.
   */
  async sidebar(ctx: HttpContext) {
    const owner = ctx.auth.user
    if (!(owner instanceof User) && !(owner instanceof StaffUser)) {
      return ctx.response.unauthorized()
    }
    const { collapsed } = await ctx.request.validateUsing(sidebarSettingValidator)
    await updateDisplaySettings(owner, { sidebarCollapsed: collapsed })
    return ctx.response.redirect().back()
  }
}
