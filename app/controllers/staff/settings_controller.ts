import type { HttpContext } from '@adonisjs/core/http'
import {
  defaultTrialDays,
  setDefaultTrialDays,
  setSignInLimit,
  setTrialExtendMaxDays,
  SIGN_IN_LIMITS,
  signInLimit,
  trialExtendMaxDays,
} from '#accounts/settings'
import { authorizeStaff, staffCan } from '#staff/access'
import {
  defaultTrialValidator,
  signInLimitValidator,
  trialExtendMaxValidator,
} from '#validators/accounts'

/**
 * Konsol: settings. The default trial length (D-459), the most days
 * one "Tambah hari" by `trials.extend` may add (D-481) and the two
 * sign-in limits for schools behind one IP (D-479, D-482); every change
 * is logged. Abilities: `settings.view`, `settings.manage` (owner,
 * admin).
 */
export default class SettingsController {
  async show(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'settings.view')
    return ctx.inertia.render('console/settings', {
      defaultTrialDays: await defaultTrialDays(),
      trialExtendMaxDays: await trialExtendMaxDays(),
      signInLimits: {
        signInPerIp: {
          value: await signInLimit('sign_in_per_ip'),
          ...rangeOf('sign_in_per_ip'),
        },
        examSignInPerSession: {
          value: await signInLimit('exam_sign_in_per_session'),
          ...rangeOf('exam_sign_in_per_session'),
        },
      },
      can: { manageTrials: staffCan(staff, 'settings.manage') },
    })
  }

  async update(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'settings.manage')
    const { days } = await ctx.request.validateUsing(defaultTrialValidator)
    await setDefaultTrialDays(staff, days)
    ctx.session.flash('success', ctx.i18n.t('console.settings.saved'))
    return ctx.response.redirect().toPath('/pengaturan')
  }

  async updateSignInLimit(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'settings.manage')
    const { limit, value } = await ctx.request.validateUsing(signInLimitValidator)
    const rule = SIGN_IN_LIMITS[limit]
    if (value < rule.min || value > rule.max) {
      ctx.session.flash('error', ctx.i18n.t('console.settings.limit_range', rule))
      return ctx.response.redirect().toPath('/pengaturan')
    }
    await setSignInLimit(staff, limit, value)
    ctx.session.flash('success', ctx.i18n.t('console.settings.saved'))
    return ctx.response.redirect().toPath('/pengaturan')
  }

  async updateExtendLimit(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'settings.manage')
    const { days } = await ctx.request.validateUsing(trialExtendMaxValidator)
    await setTrialExtendMaxDays(staff, days)
    ctx.session.flash('success', ctx.i18n.t('console.settings.saved'))
    return ctx.response.redirect().toPath('/pengaturan')
  }
}

function rangeOf(name: keyof typeof SIGN_IN_LIMITS) {
  const { min, max, fallback } = SIGN_IN_LIMITS[name]
  return { min, max, starting: fallback }
}
