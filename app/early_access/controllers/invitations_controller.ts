import type { HttpContext } from '@adonisjs/core/http'
import EarlyAccessInvitation from '#models/early_access_invitation'
import { currentStaff, StaffForbiddenException } from '#staff/access'
import { invitationValidator } from '#validators/early_access'
import { canUseEarlyAccess } from '#early_access/access'
import { createInvitation, revokeInvitation } from '#early_access/invitations'
import { EarlyAccessInvitationUnavailableError } from '#early_access/errors'
import { quotaUsage } from '#early_access/provisioning'
import { INVITATION_VALID_DAYS } from '#early_access/settings'

/**
 * Konsol › Akses awal › Undangan (RS-32, D-498): make a special link
 * (shown once, to copy), see the links and revoke an open one.
 * `early_access.invite`; staff whose scope is only a school list make
 * none (app/early_access/access.ts). Every staff member who may invite
 * sees every link: a link names no school or region yet.
 */
export default class InvitationsController {
  async index(ctx: HttpContext) {
    await authorize(ctx)
    const rows = await EarlyAccessInvitation.query()
      .preload('createdBy')
      .orderBy('created_at', 'desc')
      .limit(200)

    return ctx.inertia.render('console/early_access_invitations', {
      validDays: INVITATION_VALID_DAYS,
      quota: await quotaUsage(),
      // Shown once, right after the link was made; only its hash is stored.
      newLink: (ctx.session.flashMessages.get('earlyAccessLink') as string | undefined) ?? null,
      invitations: rows.map((row) => ({
        publicId: row.publicId,
        kind: row.kind,
        note: row.note,
        state: row.state,
        createdBy: row.createdBy?.name ?? null,
        createdAt: row.createdAt.toISO()!,
        expiresAt: row.expiresAt.toISO()!,
        acceptedAt: row.acceptedAt?.toISO() ?? null,
        revokedAt: row.revokedAt?.toISO() ?? null,
        schoolId: row.createdSchoolId,
      })),
    })
  }

  async store(ctx: HttpContext) {
    const staff = await authorize(ctx)
    const data = await ctx.request.validateUsing(invitationValidator)
    const { url } = await createInvitation(staff, {
      kind: data.applicant_kind,
      note: data.note ?? null,
    })
    ctx.session.flash('earlyAccessLink', url)
    ctx.session.flash('success', ctx.i18n.t('early_access.invitations.created'))
    return ctx.response.redirect().toPath('/akses-awal/undangan')
  }

  async revoke(ctx: HttpContext) {
    const staff = await authorize(ctx)
    const row = await EarlyAccessInvitation.query()
      .where('public_id', ctx.params.invitation)
      .firstOrFail()
    try {
      await revokeInvitation(staff, row)
    } catch (error) {
      if (!(error instanceof EarlyAccessInvitationUnavailableError)) throw error
      ctx.session.flash('error', ctx.i18n.t('early_access.invitations.not_open'))
      return ctx.response.redirect().toPath('/akses-awal/undangan')
    }
    ctx.session.flash('success', ctx.i18n.t('early_access.invitations.revoked'))
    return ctx.response.redirect().toPath('/akses-awal/undangan')
  }
}

async function authorize(ctx: HttpContext) {
  const staff = await currentStaff(ctx)
  if (!canUseEarlyAccess(staff, 'early_access.invite')) throw new StaffForbiddenException()
  return staff
}
