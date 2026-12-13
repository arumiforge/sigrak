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
import {
  earlyAccessSwitchValidator,
  invitationsBypassValidator,
  quotaValidator,
} from '#validators/early_access'
import {
  earlyAccessEnabled,
  earlyAccessSetByServer,
  earlyAccessQuota,
  invitationsBypassQuota,
  QUOTA_RANGE,
  setEarlyAccessEnabled,
  setEarlyAccessQuota,
  setInvitationsBypassQuota,
} from '#early_access/settings'
import { quotaUsage } from '#early_access/provisioning'

/**
 * Konsol: settings. The default trial length (D-459), the most days
 * one "Tambah hari" by `trials.extend` may add (D-481) and the two
 * sign-in limits for schools behind one IP (D-479, D-482), and early
 * access with its two quotas and whether invitations may bypass them
 * (RS-32, D-498, D-502); every change is logged. Abilities:
 * `settings.view`, `settings.manage` (owner, admin).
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
      earlyAccess: {
        enabled: await earlyAccessEnabled(),
        setByServer: await earlyAccessSetByServer(),
        quotas: {
          school: await earlyAccessQuota('school'),
          teacher: await earlyAccessQuota('teacher'),
        },
        usage: await quotaUsage(),
        range: QUOTA_RANGE,
        invitationsBypassQuota: await invitationsBypassQuota(),
      },
      can: { manageTrials: staffCan(staff, 'settings.manage') },
    })
  }

  async updateEarlyAccess(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'settings.manage')
    const { enabled } = await ctx.request.validateUsing(earlyAccessSwitchValidator)
    if (await earlyAccessSetByServer()) {
      ctx.session.flash('error', ctx.i18n.t('early_access.settings.set_by_server'))
      return ctx.response.redirect().toPath('/pengaturan')
    }
    await setEarlyAccessEnabled(staff, enabled === 'on')
    ctx.session.flash('success', ctx.i18n.t('console.settings.saved'))
    return ctx.response.redirect().toPath('/pengaturan')
  }

  /** May invitations go over the quota (D-502); off by default. */
  async updateInvitationsBypass(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'settings.manage')
    const { bypass } = await ctx.request.validateUsing(invitationsBypassValidator)
    await setInvitationsBypassQuota(staff, bypass === 'on')
    ctx.session.flash('success', ctx.i18n.t('console.settings.saved'))
    return ctx.response.redirect().toPath('/pengaturan')
  }

  async updateEarlyAccessQuota(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'settings.manage')
    const { applicant_kind: kind, quota } = await ctx.request.validateUsing(quotaValidator)
    await setEarlyAccessQuota(staff, kind, quota)
    ctx.session.flash('success', ctx.i18n.t('console.settings.saved'))
    return ctx.response.redirect().toPath('/pengaturan')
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
