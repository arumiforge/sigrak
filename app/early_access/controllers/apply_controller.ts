import type { HttpContext } from '@adonisjs/core/http'
import { EmailTakenError } from '#accounts/errors'
import { Turnstile } from '#services/turnstile'
import { applicationValidator } from '#validators/early_access'
import { apply, lookupNpsn, npsnTaken } from '#early_access/applications'
import { NpsnTakenError, UnknownRegionError } from '#early_access/errors'
import { backWithErrors, privacyUrl, turnstileProblem } from '#early_access/http'
import { regencyOptions } from '#early_access/regions'

/**
 * The public beta application (RS-32, D-498). While early access is
 * on, /daftar shows this instead of the instant sign-up (the sign-up
 * controller hands over), so the "Coba gratis" links stay valid; the
 * result page is /daftar/terkirim.
 */
export default class ApplyController {
  async create({ inertia }: HttpContext) {
    return inertia.render('auth/early_access_apply', {
      regions: await regencyOptions(),
      turnstile: Turnstile.widget(),
      privacyUrl: privacyUrl(),
    })
  }

  async store(ctx: HttpContext) {
    const problem = await turnstileProblem(ctx)
    if (problem) return backWithErrors(ctx, '/daftar', { turnstile: problem })

    const data = await ctx.request.validateUsing(applicationValidator)
    const kind = data.applicant_kind

    // A school the directory does not know needs its name, level and kabupaten/kota typed in.
    if (kind === 'school') {
      const found = await lookupNpsn(data.npsn!)
      if (found?.taken || (await npsnTaken(data.npsn!)))
        return backWithErrors(ctx, '/daftar', { npsn: ctx.i18n.t('early_access.apply.npsn_taken') })
      if (!found || found.regionId === null) {
        const missing: Record<string, string> = {}
        if (!data.school_name)
          missing.school_name = ctx.i18n.t('early_access.apply.school_name_required')
        if (!data.level) missing.level = ctx.i18n.t('early_access.apply.level_required')
        if (!data.regency) missing.regency = ctx.i18n.t('early_access.apply.regency_required')
        if (Object.keys(missing).length > 0) return backWithErrors(ctx, '/daftar', missing)
      }
    } else if (!data.regency) {
      return backWithErrors(ctx, '/daftar', {
        regency: ctx.i18n.t('early_access.apply.regency_required'),
      })
    }

    let quotaFull: boolean
    try {
      ;({ quotaFull } = await apply({
        kind,
        name: data.name,
        email: data.email,
        schoolName: data.school_name ?? null,
        npsn: kind === 'school' ? (data.npsn ?? null) : null,
        level: data.level ?? null,
        regionId: data.regency ?? null,
        message: data.message ?? null,
      }))
    } catch (error) {
      if (error instanceof EmailTakenError) {
        return backWithErrors(ctx, '/daftar', {
          email: ctx.i18n.t('early_access.apply.email_taken'),
        })
      }
      if (error instanceof NpsnTakenError) {
        return backWithErrors(ctx, '/daftar', { npsn: ctx.i18n.t('early_access.apply.npsn_taken') })
      }
      if (error instanceof UnknownRegionError) {
        return backWithErrors(ctx, '/daftar', {
          regency: ctx.i18n.t('early_access.apply.regency_required'),
        })
      }
      throw error
    }

    ctx.session.flash('earlyAccess', { kind, quotaFull })
    return ctx.response.redirect().toPath('/daftar/terkirim')
  }

  /** The result page: what happens next, in plain words. */
  async sent({ inertia, session }: HttpContext) {
    const flashed = session.flashMessages.get('earlyAccess') as
      { kind: 'school' | 'teacher'; quotaFull: boolean } | undefined
    return inertia.render('auth/early_access_sent', {
      kind: flashed?.kind ?? null,
      quotaFull: flashed?.quotaFull ?? false,
    })
  }

  /** NPSN lookup for the form: directory data only (public reference data). */
  async npsn({ params, response }: HttpContext) {
    const found = /^\d{8}$/.test(params.npsn) ? await lookupNpsn(params.npsn) : null
    if (!found) return response.json({ found: false })
    return response.json({
      found: true,
      name: found.name,
      level: found.level,
      regionId: found.regionId,
      regionName: found.regionName,
      districtName: found.districtName,
      taken: found.taken,
    })
  }
}
