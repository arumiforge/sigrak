import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'
import StaffUser from '#models/staff_user'
import { updateDisplaySettings } from '#accounts/display_settings'
import { displaySettingsValidator, sidebarSettingValidator } from '#validators/accounts'

/**
 * Akun > Tampilan (D-503): the *Animasi* switch and the *Pintasan
 * keyboard* switch (UX-04), saved for the signed-in person on app.
 * (school users) and admin. (staff); each form sends only its own
 * field. The next page carries the new choice in the shared `display`
 * prop, which sets `html[data-motion]`, Motion's `MotionConfig` and
 * whether single-key shortcuts run.
 */
export default class DisplaySettingsController {
  async update(ctx: HttpContext) {
    const owner = ctx.auth.user
    if (!(owner instanceof User) && !(owner instanceof StaffUser)) {
      return ctx.response.unauthorized()
    }
    const input = await ctx.request.validateUsing(displaySettingsValidator)
    await updateDisplaySettings(owner, {
      ...(input.motion !== undefined ? { motion: input.motion } : {}),
      ...(input.keyboard_shortcuts !== undefined
        ? { keyboardShortcuts: input.keyboard_shortcuts }
        : {}),
    })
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
