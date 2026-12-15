import type { HttpContext } from '@adonisjs/core/http'
import type StaffUser from '#models/staff_user'
import { DEFAULT_TRIAL_DAYS_KEY, SIGN_IN_LIMITS, TRIAL_EXTEND_MAX_KEY } from '#accounts/settings'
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
import { earlyAccessSetByServer, EARLY_ACCESS_KEYS, QUOTA_KEYS } from '#early_access/settings'
import { quotaUsage } from '#early_access/provisioning'
import { settings } from '#configuration/settings'
import { featureEvaluationsAt } from '#configuration/features/console'
import {
  consoleContextOf,
  featureSourceView,
  settingContextOf,
  settingSourceView,
  subjectOf,
  type SourceView,
} from '#configuration/shared/console_context'
import { staffReadTransaction } from '#tenancy/tenant_transaction'

/**
 * The setting key of each value on the page, by the prop that shows it:
 * the palette opens `/pengaturan?cari=<key>` and the page scrolls to
 * that field (RS-77 part b).
 */
export const SETTINGS_PAGE_KEYS = {
  defaultTrialDays: DEFAULT_TRIAL_DAYS_KEY,
  trialExtendMaxDays: TRIAL_EXTEND_MAX_KEY,
  signInPerIp: SIGN_IN_LIMITS.sign_in_per_ip.key,
  examSignInPerSession: SIGN_IN_LIMITS.exam_sign_in_per_session.key,
  earlyAccessEnabled: EARLY_ACCESS_KEYS.enabled,
  earlyAccessQuotaSchool: QUOTA_KEYS.school,
  earlyAccessQuotaTeacher: QUOTA_KEYS.teacher,
  invitationsBypassQuota: EARLY_ACCESS_KEYS.bypass,
} as const

/**
 * The field `?cari` names, when it is one of this page's keys; null for
 * anything else (a wrong shape is ignored, never a validation redirect).
 */
function searchedKey(raw: unknown): string | null {
  const keys: readonly string[] = Object.values(SETTINGS_PAGE_KEYS)
  return typeof raw === 'string' && keys.includes(raw.trim()) ? raw.trim() : null
}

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
  /**
   * The page for the context of the top bar (RS-77 part b, D-588): each
   * value in force there with its source (`sources`, by setting key).
   * Values change only at Nasional (`contextEditable`); a Wilayah or
   * Sekolah shows what applies there. `?cari=<key>` (the palette) is echoed as `search`
   * when it names a field of this page.
   */
  async show(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'settings.view')
    const context = await consoleContextOf(ctx)
    const t = (key: string, data?: Record<string, unknown>) =>
      ctx.i18n.t(key, data as Record<string, any>)
    const keys = Object.values(SETTINGS_PAGE_KEYS).filter(
      (key) => key !== EARLY_ACCESS_KEYS.enabled
    )
    const resolved = await staffReadTransaction((client) =>
      settings.resolveMany(keys, { ...settingContextOf(context), client })
    )
    const valueOf = (key: string) => resolved[key].value as number
    const evaluations = await featureEvaluationsAt(subjectOf(context))
    const earlyAccess = evaluations.get(EARLY_ACCESS_KEYS.enabled)!
    const sources: Record<string, SourceView> = {}
    for (const key of keys) sources[key] = settingSourceView(context, t, resolved[key])
    sources[EARLY_ACCESS_KEYS.enabled] = featureSourceView(context, t, earlyAccess)
    return ctx.inertia.render('console/settings', {
      defaultTrialDays: valueOf(DEFAULT_TRIAL_DAYS_KEY),
      trialExtendMaxDays: valueOf(TRIAL_EXTEND_MAX_KEY),
      signInLimits: {
        signInPerIp: {
          value: valueOf(SIGN_IN_LIMITS.sign_in_per_ip.key),
          starting: SIGN_IN_LIMITS.sign_in_per_ip.fallback,
        },
        examSignInPerSession: {
          value: valueOf(SIGN_IN_LIMITS.exam_sign_in_per_session.key),
          starting: SIGN_IN_LIMITS.exam_sign_in_per_session.fallback,
        },
      },
      earlyAccess: {
        enabled: earlyAccess.enabled,
        setByServer: await earlyAccessSetByServer(),
        quotas: {
          school: valueOf(QUOTA_KEYS.school),
          teacher: valueOf(QUOTA_KEYS.teacher),
        },
        usage: await quotaUsage(),
        invitationsBypassQuota: resolved[EARLY_ACCESS_KEYS.bypass].value as boolean,
      },
      sources,
      contextEditable: context.parsed.kind === 'global',
      search: searchedKey(ctx.request.qs().cari),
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
