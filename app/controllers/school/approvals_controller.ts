import type { HttpContext } from '@adonisjs/core/http'
import vine from '@vinejs/vine'
import { RoleRequiredException, requireRole } from '#accounts/http'
import { ChangeRefusedException, decideAsPrincipal, schoolRequests } from '#configuration/changes'
import { refusalMessage } from '#controllers/staff/setting_changes_controller'
import { settingTypeOf } from '#controllers/school/school_settings_controller'
import { schoolLog } from '#configuration/history'
import { labelKey } from '#configuration/types'
import { defaultTextOf } from '#configuration/texts'

/**
 * Sekolah: Persetujuan (RS-73 part b, configuration-model §7.1). The
 * principal sees the operators' changes of settings marked "needs the
 * principal" and approves or rejects each; nothing applies before.
 * Principal only. An approved change with a start time waits as
 * "Terjadwal" (part d).
 *
 * Log pengaturan (part d, §11.2): the school's operator and principal
 * see what changed in their school's settings, including Global and
 * Wilayah changes that reach it and the changes the principal rejected.
 * Tim SIGRAK shows by role, never by name (D-568).
 */

const PATH = '/persetujuan'

const rejectValidator = vine.compile(
  vine.object({ note: vine.string().trim().maxLength(500).optional() })
)

export default class ApprovalsController {
  async index(ctx: HttpContext) {
    const membership = requireRole(ctx, 'principal')
    const requests = await schoolRequests(membership.schoolId, membership.userId)
    // Each setting item carries its registry type, so values read by type (D-593).
    const typed = (views: typeof requests.waiting) =>
      views.map((view) => ({
        ...view,
        items: view.items.map((item) => ({ ...item, type: settingTypeOf(item) })),
      }))
    return ctx.inertia.render('school/approvals', {
      waiting: typed(requests.waiting),
      scheduled: typed(requests.scheduled),
      decided: typed(requests.decided),
    })
  }

  async log(ctx: HttpContext) {
    const membership = ctx.membership
    if (!membership || !['principal', 'operator'].includes(membership.role)) {
      throw new RoleRequiredException()
    }
    const entries = await schoolLog(membership.schoolId, membership.userId)
    return ctx.inertia.render('school/setting_log', {
      entries: entries.map((entry) => ({
        ...entry,
        // A setting entry's registry type, so values read by type; null for terms and templates.
        type: settingTypeOf(entry),
        // A term reads by its standard wording ("Istilah “Wali kelas”"), D-581.
        // A letterhead or signers entry reads by its template name (D-586).
        label:
          entry.subject === 'text'
            ? ctx.i18n.t('configuration.texts.term_label', {
                term: defaultTextOf(entry.key) ?? entry.key,
              })
            : entry.subject === 'template' && entry.templateName
              ? ctx.i18n.t(entry.templateName)
              : ctx.i18n.t(labelKey({ key: entry.key })),
        actorText:
          entry.actor.kind === 'staff'
            ? entry.actor.role
              ? ctx.i18n.t('configuration.log.staff_role', {
                  role: ctx.i18n.t(`staff.roles.${entry.actor.role}`),
                })
              : ctx.i18n.t('configuration.log.staff')
            : (entry.actor.name ?? ctx.i18n.t('configuration.log.former_user')),
      })),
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
      result.status === 'scheduled'
        ? 'configuration.flash.scheduled_approved'
        : result.status === 'applied'
          ? 'configuration.flash.approved'
          : result.status === 'rejected'
            ? 'configuration.flash.rejected'
            : result.status === 'skipped'
              ? 'configuration.flash.not_pending'
              : 'configuration.flash.stale'
    ctx.session.flash(
      ['applied', 'scheduled', 'rejected'].includes(result.status) ? 'success' : 'error',
      ctx.i18n.t(key, { count: 1 })
    )
  } catch (error) {
    if (!(error instanceof ChangeRefusedException)) throw error
    ctx.session.flash('error', refusalMessage(ctx, error))
  }
  return ctx.response.redirect().toPath(PATH)
}
