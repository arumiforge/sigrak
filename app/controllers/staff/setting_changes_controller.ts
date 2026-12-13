import type { HttpContext } from '@adonisjs/core/http'
import vine from '@vinejs/vine'
import type StaffUser from '#models/staff_user'
import {
  ChangeRefusedException,
  consoleRequests,
  decideAsOwner,
  labelOf,
  propose,
  summarize,
  withdraw,
  type ChangeInput,
  type Summary,
} from '#configuration/changes'
import { registry } from '#configuration/registry'
import { authorizeStaff, hasRole, staffCan } from '#staff/access'
import { twoFactorEnabled } from '#staff/two_factor'

/**
 * Konsol: Ringkasan perubahan and Persetujuan (RS-73 part b,
 * docs/drafts/configuration-model.md §7, §8). A settings form does not
 * write: it keeps the change as a draft in the session and opens the
 * Ringkasan; Pemilik applies it there with a fresh 2FA code, other
 * staff send it to Pemilik. Persetujuan lists what waits: Pemilik
 * approves several with one code or rejects with a note; the proposer
 * may withdraw their own.
 */

const DRAFT_KEY = 'configuration.draft'
const SUMMARY_PATH = '/pengaturan/ringkasan'
const APPROVALS_PATH = '/persetujuan'

interface Draft {
  inputs: ChangeInput[]
  returnTo: string
}

const confirmValidator = vine.compile(
  vine.object({
    reason: vine.string().trim().maxLength(500).optional(),
    code: vine.string().trim().maxLength(12).optional(),
  })
)

const approveValidator = vine.compile(
  vine.object({
    ids: vine.array(vine.number().withoutDecimals().min(1)).minLength(1).maxLength(100),
    code: vine.string().trim().maxLength(12),
  })
)

const rejectValidator = vine.compile(
  vine.object({
    ids: vine.array(vine.number().withoutDecimals().min(1)).minLength(1).maxLength(100),
    note: vine.string().trim().maxLength(500).optional(),
  })
)

/** The page text of a refusal (`configuration.refused.*`). */
export function refusalMessage(ctx: HttpContext, error: ChangeRefusedException) {
  return ctx.i18n.t(`configuration.refused.${error.reason}`, {
    minutes: error.minutes ?? 15,
  })
}

/**
 * Starts a console change: checks it (a refusal is flashed and the
 * form shown again), keeps it as the draft and opens the Ringkasan.
 */
export async function draftChange(
  ctx: HttpContext,
  staff: StaffUser,
  inputs: ChangeInput[],
  returnTo: string
) {
  try {
    await summarize({ kind: 'staff', staff }, inputs)
  } catch (error) {
    if (!(error instanceof ChangeRefusedException)) throw error
    ctx.session.flash('error', refusalMessage(ctx, error))
    return ctx.response.redirect().toPath(returnTo)
  }
  ctx.session.put(DRAFT_KEY, { inputs, returnTo } satisfies Draft)
  return ctx.response.redirect().toPath(SUMMARY_PATH)
}

function draftOf(ctx: HttpContext): Draft | null {
  const draft = ctx.session.get(DRAFT_KEY) as Draft | undefined
  return draft && Array.isArray(draft.inputs) ? draft : null
}

function itemsOf(summary: Summary) {
  return summary.items.map((item) => ({
    key: item.key,
    label: labelOf(item.key, item.target),
    type: registry.get(item.key).type.kind,
    target: item.target,
    current: item.current,
    next: item.next,
    source: item.source,
    clears: item.clears,
    locked: item.locked,
    envWins: item.envWins,
    schools: item.schools,
  }))
}

export default class SettingChangesController {
  async summary(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'settings.view')
    const draft = draftOf(ctx)
    if (!draft) return ctx.response.redirect().toPath('/pengaturan')
    let summary: Summary
    try {
      summary = await summarize({ kind: 'staff', staff }, draft.inputs)
    } catch (error) {
      if (!(error instanceof ChangeRefusedException)) throw error
      ctx.session.forget(DRAFT_KEY)
      ctx.session.flash('error', refusalMessage(ctx, error))
      return ctx.response.redirect().toPath(draft.returnTo)
    }
    return ctx.inertia.render('console/setting_change_summary', {
      items: itemsOf(summary),
      route: summary.route,
      twoFactorEnabled: twoFactorEnabled(staff),
      returnTo: draft.returnTo,
    })
  }

  async confirm(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'settings.view')
    const draft = draftOf(ctx)
    if (!draft) return ctx.response.redirect().toPath('/pengaturan')
    const { reason, code } = await ctx.request.validateUsing(confirmValidator)
    try {
      const result = await propose({ kind: 'staff', staff }, draft.inputs, { reason, code })
      ctx.session.forget(DRAFT_KEY)
      if (result.status === 'applied') {
        ctx.session.flash('success', ctx.i18n.t('configuration.flash.applied'))
        return ctx.response.redirect().toPath(draft.returnTo)
      }
      if (result.status === 'stale' || result.status === 'failed') {
        ctx.session.flash('error', ctx.i18n.t('configuration.flash.stale', { count: 1 }))
        return ctx.response.redirect().toPath(draft.returnTo)
      }
      ctx.session.flash('success', ctx.i18n.t('configuration.flash.sent'))
      return ctx.response.redirect().toPath(APPROVALS_PATH)
    } catch (error) {
      if (!(error instanceof ChangeRefusedException)) throw error
      ctx.session.flash('error', refusalMessage(ctx, error))
      // A wrong code may be typed again; any other refusal ends the draft.
      if (['code_wrong', 'code_missing', 'code_blocked'].includes(error.reason)) {
        return ctx.response.redirect().toPath(SUMMARY_PATH)
      }
      ctx.session.forget(DRAFT_KEY)
      return ctx.response.redirect().toPath(draft.returnTo)
    }
  }

  async cancel(ctx: HttpContext) {
    await authorizeStaff(ctx, 'settings.view')
    const draft = draftOf(ctx)
    ctx.session.forget(DRAFT_KEY)
    return ctx.response.redirect().toPath(draft?.returnTo ?? '/pengaturan')
  }

  async approvals(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'settings.view')
    const requests = await consoleRequests(staff)
    const owner = hasRole(staff, 'owner')
    return ctx.inertia.render('console/approvals', {
      waiting: requests.waiting,
      decided: requests.decided,
      can: {
        decide: owner,
        propose: owner || staffCan(staff, 'settings.manage'),
      },
      staffId: staff.id,
      twoFactorEnabled: twoFactorEnabled(staff),
    })
  }

  async approve(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'settings.view')
    const { ids, code } = await ctx.request.validateUsing(approveValidator)
    try {
      const results = await decideAsOwner(staff, ids, { approve: true, code })
      const applied = results.filter((result) => result.status === 'applied').length
      const stale = results.filter((result) => ['stale', 'failed'].includes(result.status)).length
      if (applied > 0) {
        ctx.session.flash('success', ctx.i18n.t('configuration.flash.approved', { count: applied }))
      }
      if (stale > 0) {
        ctx.session.flash('error', ctx.i18n.t('configuration.flash.stale', { count: stale }))
      } else if (applied === 0) {
        ctx.session.flash('error', ctx.i18n.t('configuration.flash.not_pending'))
      }
    } catch (error) {
      if (!(error instanceof ChangeRefusedException)) throw error
      ctx.session.flash('error', refusalMessage(ctx, error))
    }
    return ctx.response.redirect().toPath(APPROVALS_PATH)
  }

  async reject(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'settings.view')
    const { ids, note } = await ctx.request.validateUsing(rejectValidator)
    try {
      const results = await decideAsOwner(staff, ids, { approve: false, note })
      const rejected = results.filter((result) => result.status === 'rejected').length
      ctx.session.flash('success', ctx.i18n.t('configuration.flash.rejected', { count: rejected }))
    } catch (error) {
      if (!(error instanceof ChangeRefusedException)) throw error
      ctx.session.flash('error', refusalMessage(ctx, error))
    }
    return ctx.response.redirect().toPath(APPROVALS_PATH)
  }

  async withdraw(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'settings.view')
    try {
      await withdraw({ kind: 'staff', staff }, Number(ctx.params.request))
      ctx.session.flash('success', ctx.i18n.t('configuration.flash.withdrawn'))
    } catch (error) {
      if (!(error instanceof ChangeRefusedException)) throw error
      ctx.session.flash('error', refusalMessage(ctx, error))
    }
    return ctx.response.redirect().toPath(APPROVALS_PATH)
  }
}
