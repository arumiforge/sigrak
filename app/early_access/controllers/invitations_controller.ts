import type { HttpContext } from '@adonisjs/core/http'
import EarlyAccessInvitation from '#models/early_access_invitation'
import { currentStaff, StaffForbiddenException } from '#staff/access'
import { invitationValidator, regionSearchValidator } from '#validators/early_access'
import { backWithFieldError } from '#accounts/http'
import { applyInvitationScope, canUseEarlyAccess, earlyAccessRegions } from '#early_access/access'
import { createInvitation, revokeInvitation } from '#early_access/invitations'
import {
  EarlyAccessInvitationUnavailableError,
  QuotaFullError,
  RegionNotAllowedError,
  UnknownRegionError,
} from '#early_access/errors'
import { quotaUsage } from '#early_access/provisioning'
import { invitationValidDays, invitationsBypassQuota } from '#early_access/settings'
import { searchScopeRegions } from '#early_access/places'
import { regionsById } from '#publishing/views'
import { maskPhone } from '#accounts/phone'

const PAGE = '/akses-awal/undangan'

/**
 * Konsol › Akses awal › Undangan (RS-32, D-498, D-502): make a special
 * link (shown once, to copy), see the links and revoke an open one.
 * `early_access.invite`; staff whose scope is only a school list make
 * none (app/early_access/access.ts).
 *
 * A link is limited to a region (D-502): Owner and Admin pick one
 * region or every region and see every link; Penjualan and Koordinator
 * wilayah must pick a region inside their scope and see and revoke
 * only links inside it. While invitations may not bypass the quota, a
 * link of a full kind is refused with a plain message. The invitee's
 * WhatsApp number (D-504) is optional here and shown masked.
 */
export default class InvitationsController {
  async index(ctx: HttpContext) {
    const staff = await authorize(ctx)
    const query = EarlyAccessInvitation.query()
      .preload('createdBy')
      .orderBy('created_at', 'desc')
      .limit(200)
    applyInvitationScope(query, staff)
    const rows = await query
    const regions = await regionsById(
      rows.flatMap((row) => (row.regionId === null ? [] : [row.regionId]))
    )
    const scope = earlyAccessRegions(staff, 'early_access.invite')

    return ctx.inertia.render('console/early_access_invitations', {
      validDays: await invitationValidDays(),
      quota: await quotaUsage(),
      bypassQuota: await invitationsBypassQuota(),
      // Region-bound staff must pick a region; others may leave it empty (every region).
      regionRequired: scope !== null,
      // Shown once, right after the link was made; only its hash is stored.
      newLink: (ctx.session.flashMessages.get('earlyAccessLink') as string | undefined) ?? null,
      invitations: rows.map((row) => ({
        publicId: row.publicId,
        kind: row.kind,
        note: row.note,
        // Lists show the number masked only (D-504, web-baseline §3).
        whatsapp: maskPhone(row.whatsapp),
        state: row.state,
        region: row.regionId === null ? null : (regions.get(Number(row.regionId)) ?? null),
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
    let url: string
    try {
      ;({ url } = await createInvitation(staff, {
        kind: data.applicant_kind,
        note: data.note ?? null,
        regionId: data.region_id ?? null,
        whatsapp: data.whatsapp ?? null,
      }))
    } catch (error) {
      if (error instanceof QuotaFullError) {
        return backWithFieldError(
          ctx,
          PAGE,
          'applicant_kind',
          ctx.i18n.t(`early_access.invitations.quota_full_${data.applicant_kind}`, {
            used: error.used,
            quota: error.quota,
          })
        )
      }
      if (error instanceof RegionNotAllowedError || error instanceof UnknownRegionError) {
        return backWithFieldError(
          ctx,
          PAGE,
          'region_id',
          ctx.i18n.t(
            data.region_id
              ? 'early_access.invitations.region_outside'
              : 'early_access.invitations.region_required'
          )
        )
      }
      throw error
    }
    ctx.session.flash('earlyAccessLink', url)
    ctx.session.flash('success', ctx.i18n.t('early_access.invitations.created'))
    return ctx.response.redirect().toPath(PAGE)
  }

  async revoke(ctx: HttpContext) {
    const staff = await authorize(ctx)
    const query = EarlyAccessInvitation.query().where('public_id', ctx.params.invitation)
    applyInvitationScope(query, staff)
    const row = await query.firstOrFail()
    try {
      await revokeInvitation(staff, row)
    } catch (error) {
      if (!(error instanceof EarlyAccessInvitationUnavailableError)) throw error
      ctx.session.flash('error', ctx.i18n.t('early_access.invitations.not_open'))
      return ctx.response.redirect().toPath(PAGE)
    }
    ctx.session.flash('success', ctx.i18n.t('early_access.invitations.revoked'))
    return ctx.response.redirect().toPath(PAGE)
  }

  /** Regions for the link's region picker, inside the staff member's scope (JSON). */
  async regions(ctx: HttpContext) {
    const staff = await authorize(ctx)
    const { q } = await ctx.request.validateUsing(regionSearchValidator, {
      data: ctx.request.qs(),
    })
    const regions = await searchScopeRegions(q, earlyAccessRegions(staff, 'early_access.invite'))
    return ctx.response.json({ regions })
  }
}

async function authorize(ctx: HttpContext) {
  const staff = await currentStaff(ctx)
  if (!canUseEarlyAccess(staff, 'early_access.invite')) throw new StaffForbiddenException()
  return staff
}
