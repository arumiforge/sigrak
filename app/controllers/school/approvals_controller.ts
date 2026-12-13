import type { HttpContext } from '@adonisjs/core/http'
import vine from '@vinejs/vine'
import { requireRole } from '#accounts/http'
import { ChangeRefusedException, decideAsPrincipal, schoolRequests } from '#configuration/changes'
import { refusalMessage } from '#controllers/staff/setting_changes_controller'

/**
 * Sekolah: Persetujuan (RS-73 part b, configuration-model §7.1). The
 * principal sees the operators' changes of settings marked "needs the
 * principal" and approves or rejects each; nothing applies before.
 * Principal only.
 */

const PATH = '/persetujuan'

const rejectValidator = vine.compile(
  vine.object({ note: vine.string().trim().maxLength(500).optional() })
)

export default class ApprovalsController {
  async index(ctx: HttpContext) {
    const membership = requireRole(ctx, 'principal')
    const requests = await schoolRequests(membership.schoolId, membership.userId)
    return ctx.inertia.render('school/approvals', {
      waiting: requests.waiting,
      decided: requests.decided,
    })
  }

  async approve(ctx: HttpContext) {
    return decide(ctx, true)
  }

  async reject(ctx: HttpContext) {
    return decide(ctx, false)
  }
}

async function decide(ctx: HttpContext, approve: boolean) {
  const membership = requireRole(ctx, 'principal')
  const { note } = approve ? { note: undefined } : await ctx.request.validateUsing(rejectValidator)
  try {
    const result = await decideAsPrincipal(membership, Number(ctx.params.request), {
      approve,
      note,
    })
    const key =
      result.status === 'applied'
        ? 'configuration.flash.approved'
        : result.status === 'rejected'
          ? 'configuration.flash.rejected'
          : result.status === 'skipped'
            ? 'configuration.flash.not_pending'
            : 'configuration.flash.stale'
    ctx.session.flash(
      ['applied', 'rejected'].includes(result.status) ? 'success' : 'error',
      ctx.i18n.t(key, { count: 1 })
    )
  } catch (error) {
    if (!(error instanceof ChangeRefusedException)) throw error
    ctx.session.flash('error', refusalMessage(ctx, error))
  }
  return ctx.response.redirect().toPath(PATH)
}
