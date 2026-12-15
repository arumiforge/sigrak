import type { HttpContext } from '@adonisjs/core/http'
import EarlyAccessApplication, { type ApplicationStatus } from '#models/early_access_application'
import type Region from '#models/region'
import type StaffUser from '#models/staff_user'
import { currentStaff, StaffForbiddenException } from '#staff/access'
import { applicationFilterValidator, declineValidator } from '#validators/early_access'
import { approveApplication, declineApplication } from '#early_access/applications'
import {
  applyApplicationScope,
  canUseEarlyAccess,
  type EarlyAccessAbility,
} from '#early_access/access'
import {
  ApplicationDecidedError,
  QuotaFullError,
  SchoolLevelMissingError,
} from '#early_access/errors'
import { quotaUsage } from '#early_access/provisioning'
import { formatPhone, maskPhone, whatsAppUrl } from '#accounts/phone'
import { messageTemplates } from '#configuration/templates/resolver'

const STATUSES: ApplicationStatus[] = ['pending', 'approved', 'declined']

/**
 * Konsol › Akses awal (RS-32, D-498): the waiting list, one
 * application, approve and decline. `early_access.view` lists and
 * shows, `early_access.decide` approves and declines; both limited to
 * the staff member's region scope (app/early_access/access.ts). Since
 * D-502 a teacher's application carries the region of their school.
 * The WhatsApp number is masked in the list and shown in full on the
 * detail page only to staff who may decide the application.
 */
export default class ApplicationsController {
  async index(ctx: HttpContext) {
    const staff = await authorize(ctx, 'early_access.view')
    const filters = await ctx.request.validateUsing(applicationFilterValidator, {
      data: ctx.request.qs(),
    })
    const status = filters.status ?? 'pending'

    const query = EarlyAccessApplication.query()
      .where('status', status)
      .preload('region')
      .orderBy('created_at', status === 'pending' ? 'asc' : 'desc')
      .limit(200)
    applyApplicationScope(query, staff, 'early_access.view')
    if (filters.jenis) query.where('kind', filters.jenis)
    if (filters.q) {
      const q = filters.q
      query.where((where) => {
        where
          .whereILike('applicant_name', `%${q}%`)
          .orWhereILike('email', `%${q}%`)
          .orWhereILike('school_name', `%${q}%`)
          .orWhere('npsn', q)
      })
    }
    const rows = await query

    const countsQuery = EarlyAccessApplication.query()
      .select('status')
      .count('* as total')
      .groupBy('status')
    applyApplicationScope(countsQuery, staff, 'early_access.view')
    const counts = Object.fromEntries(STATUSES.map((name) => [name, 0])) as Record<
      ApplicationStatus,
      number
    >
    for (const row of await countsQuery) {
      counts[row.status as ApplicationStatus] = Number(row.$extras.total)
    }

    return ctx.inertia.render('console/early_access', {
      filters: { status, kind: filters.jenis ?? null, q: filters.q ?? '' },
      counts,
      quota: await quotaUsage(),
      applications: rows.map((row) => ({
        publicId: row.publicId,
        kind: row.kind,
        status: row.status,
        name: row.applicantName,
        email: row.email,
        // Lists mask the number (web-baseline §3); the detail page shows it to deciders.
        whatsapp: maskPhone(row.whatsapp),
        schoolName: row.schoolName,
        npsn: row.npsn,
        region: regionLabel(ctx, row.region),
        createdAt: row.createdAt.toISO()!,
        decidedAt: row.decidedAt?.toISO() ?? null,
      })),
      can: {
        decide: canUseEarlyAccess(staff, 'early_access.decide'),
        invite: canUseEarlyAccess(staff, 'early_access.invite'),
      },
    })
  }

  async show(ctx: HttpContext) {
    const staff = await authorize(ctx, 'early_access.view')
    const row = await findInScope(staff, ctx.params.application, 'early_access.view')
    await row.load('region')
    await row.load('district')
    await row.load('decidedBy')
    const canDecide = (await scoped(staff, row.publicId, 'early_access.decide').first()) !== null

    return ctx.inertia.render('console/early_access_application', {
      application: {
        publicId: row.publicId,
        kind: row.kind,
        status: row.status,
        name: row.applicantName,
        email: row.email,
        // In full only for staff who may decide here (they contact the applicant).
        whatsapp: canDecide ? formatPhone(row.whatsapp) : maskPhone(row.whatsapp),
        whatsappUrl: canDecide
          ? whatsAppUrl(
              row.whatsapp,
              await messageTemplates.whatsAppText('whatsapp.early_access_reply', {
                nama: row.applicantName,
              })
            )
          : null,
        schoolName: row.schoolName,
        npsn: row.npsn,
        level: row.level,
        fromDirectory: row.fromDirectory,
        region: regionLabel(ctx, row.region),
        district: row.district ? row.district.name : null,
        message: row.message,
        createdAt: row.createdAt.toISO()!,
        decidedAt: row.decidedAt?.toISO() ?? null,
        decidedBy: row.decidedBy?.name ?? null,
        declineReason: row.declineReason,
        schoolId: row.createdSchoolId,
        anonymised: row.anonymisedAt !== null,
      },
      quota: await quotaUsage(),
      can: { decide: canDecide && row.status === 'pending' },
    })
  }

  async approve(ctx: HttpContext) {
    const staff = await authorize(ctx, 'early_access.decide')
    const row = await findInScope(staff, ctx.params.application, 'early_access.decide')
    const back = `/akses-awal/${row.publicId}`
    try {
      await approveApplication(staff, row)
    } catch (error) {
      if (error instanceof QuotaFullError) {
        ctx.session.flash(
          'error',
          ctx.i18n.t(`early_access.console.quota_full_${row.kind}`, {
            used: error.used,
            quota: error.quota,
          })
        )
        return ctx.response.redirect().toPath(back)
      }
      if (error instanceof ApplicationDecidedError) {
        ctx.session.flash('error', ctx.i18n.t('early_access.console.already_decided'))
        return ctx.response.redirect().toPath(back)
      }
      if (error instanceof SchoolLevelMissingError) {
        ctx.session.flash('error', ctx.i18n.t('early_access.console.level_missing'))
        return ctx.response.redirect().toPath(back)
      }
      throw error
    }
    ctx.session.flash('success', ctx.i18n.t('early_access.console.approved'))
    return ctx.response.redirect().toPath(back)
  }

  async decline(ctx: HttpContext) {
    const staff = await authorize(ctx, 'early_access.decide')
    const row = await findInScope(staff, ctx.params.application, 'early_access.decide')
    const { reason } = await ctx.request.validateUsing(declineValidator)
    const back = `/akses-awal/${row.publicId}`
    try {
      await declineApplication(staff, row, reason ?? null)
    } catch (error) {
      if (!(error instanceof ApplicationDecidedError)) throw error
      ctx.session.flash('error', ctx.i18n.t('early_access.console.already_decided'))
      return ctx.response.redirect().toPath(back)
    }
    ctx.session.flash('success', ctx.i18n.t('early_access.console.declined'))
    return ctx.response.redirect().toPath(back)
  }
}

/** The signed-in staff member when the ability reaches at least one region; a 403 otherwise. */
async function authorize(ctx: HttpContext, ability: EarlyAccessAbility) {
  const staff = await currentStaff(ctx)
  if (!canUseEarlyAccess(staff, ability)) throw new StaffForbiddenException()
  return staff
}

/** One application inside the ability's scope; a 404 outside it (no hint that it exists). */
function scoped(staff: StaffUser, publicId: string, ability: EarlyAccessAbility) {
  const query = EarlyAccessApplication.query().where('public_id', publicId)
  return applyApplicationScope(query, staff, ability)
}

async function findInScope(staff: StaffUser, publicId: string, ability: EarlyAccessAbility) {
  return scoped(staff, publicId, ability).firstOrFail()
}

function regionLabel(ctx: HttpContext, region: Region | null) {
  return region ? ctx.i18n.t(`regions.kinds.${region.kind}`, { name: region.name }) : null
}
