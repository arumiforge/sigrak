import type { HttpContext } from '@adonisjs/core/http'
import type StaffUser from '#models/staff_user'
import {
  DEFAULT_TRIAL_DAYS_KEY,
  defaultTrialDays,
  SIGN_IN_LIMITS,
  signInLimit,
  TRIAL_EXTEND_MAX_KEY,
  trialExtendMaxDays,
} from '#accounts/settings'
import { draftChange } from '#controllers/staff/setting_changes_controller'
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
  EARLY_ACCESS_KEYS,
  invitationsBypassQuota,
  QUOTA_KEYS,
} from '#early_access/settings'
import { quotaUsage } from '#early_access/provisioning'

/**
 * Konsol: settings. The default trial length (D-459), the most days
 * one "Tambah hari" by `trials.extend` may add (D-481) and the two
 * sign-in limits for schools behind one IP (D-479, D-482), and early
 * access with its two quotas and whether invitations may bypass them
 * (RS-32, D-498, D-502). A change goes through the change flow
 * (Ringkasan, then Pemilik's code or approval; RS-73 part b). Abilities:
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
          starting: SIGN_IN_LIMITS.sign_in_per_ip.fallback,
        },
        examSignInPerSession: {
          value: await signInLimit('exam_sign_in_per_session'),
          starting: SIGN_IN_LIMITS.exam_sign_in_per_session.fallback,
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
      return ctx.response.redirect().toPath(BACK)
    }
    // A feature switch since RS-74 (D-576): its Global target, checked against `features.manage`.
    return draftChange(
      ctx,
      staff,
      [
        {
          subject: 'feature',
          key: EARLY_ACCESS_KEYS.enabled,
          target: { kind: 'global' },
          state: enabled === 'on',
        },
      ],
      BACK
    )
  }

  /** May invitations go over the quota (D-502); off by default. */
  async updateInvitationsBypass(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'settings.manage')
    const { bypass } = await ctx.request.validateUsing(invitationsBypassValidator)
    return change(ctx, staff, EARLY_ACCESS_KEYS.bypass, bypass === 'on')
  }

  async updateEarlyAccessQuota(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'settings.manage')
    const { applicant_kind: kind, quota } = await ctx.request.validateUsing(quotaValidator)
    return change(ctx, staff, QUOTA_KEYS[kind], quota)
  }

  async update(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'settings.manage')
    const { days } = await ctx.request.validateUsing(defaultTrialValidator)
    return change(ctx, staff, DEFAULT_TRIAL_DAYS_KEY, days)
  }

  async updateSignInLimit(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'settings.manage')
    const { limit, value } = await ctx.request.validateUsing(signInLimitValidator)
    return change(ctx, staff, SIGN_IN_LIMITS[limit].key, value)
  }

  async updateExtendLimit(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'settings.manage')
    const { days } = await ctx.request.validateUsing(trialExtendMaxValidator)
    return change(ctx, staff, TRIAL_EXTEND_MAX_KEY, days)
  }
}

const BACK = '/pengaturan'

/** One global value through the change flow: the Ringkasan opens next. */
function change(ctx: HttpContext, staff: StaffUser, key: string, value: number | boolean) {
  return draftChange(ctx, staff, [{ key, target: { level: 'global' }, value }], BACK)
}
