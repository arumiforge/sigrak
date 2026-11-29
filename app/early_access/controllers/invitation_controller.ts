import type { HttpContext } from '@adonisjs/core/http'
import { EmailTakenError } from '#accounts/errors'
import { Turnstile } from '#services/turnstile'
import { invitedSchoolValidator, invitedTeacherValidator } from '#validators/early_access'
import { lookupNpsn, npsnTaken } from '#early_access/applications'
import { acceptInvitation, findOpenInvitation } from '#early_access/invitations'
import {
  EarlyAccessInvitationUnavailableError,
  NpsnTakenError,
  UnknownRegionError,
} from '#early_access/errors'
import { backWithErrors, privacyUrl, turnstileProblem } from '#early_access/http'
import { regencyOptions } from '#early_access/regions'

/**
 * /daftar/undangan/:token (RS-32, D-498): a special early-access link.
 * The invitee fills in the school (school links) and their account,
 * and is signed in at once with the free month running. An unknown,
 * used, revoked or expired link shows one neutral page.
 */
export default class InvitationController {
  async show(ctx: HttpContext) {
    const invitation = await findOpenInvitation(ctx.params.token)
    if (!invitation) {
      return ctx.inertia.render('auth/early_access_invitation', { invitation: null })
    }
    return ctx.inertia.render('auth/early_access_invitation', {
      invitation: { kind: invitation.kind, expiresAt: invitation.expiresAt.toISO()! },
      regions: invitation.kind === 'school' ? await regencyOptions() : null,
      turnstile: Turnstile.widget(),
      privacyUrl: privacyUrl(),
    })
  }

  async store(ctx: HttpContext) {
    const token = ctx.params.token as string
    const path = `/daftar/undangan/${token}`
    const invitation = await findOpenInvitation(token)
    if (!invitation) return ctx.response.redirect().toPath(path)

    const problem = await turnstileProblem(ctx)
    if (problem) return backWithErrors(ctx, path, { turnstile: problem })
    let input: Parameters<typeof acceptInvitation>[1]
    if (invitation.kind === 'school') {
      const data = await ctx.request.validateUsing(invitedSchoolValidator)
      const found = await lookupNpsn(data.npsn)
      if (found?.taken || (await npsnTaken(data.npsn)))
        return backWithErrors(ctx, path, { npsn: ctx.i18n.t('early_access.apply.npsn_taken') })
      if (!found || found.regionId === null) {
        const missing: Record<string, string> = {}
        if (!data.school_name)
          missing.school_name = ctx.i18n.t('early_access.apply.school_name_required')
        if (!data.level) missing.level = ctx.i18n.t('early_access.apply.level_required')
        if (!data.regency) missing.regency = ctx.i18n.t('early_access.apply.regency_required')
        if (Object.keys(missing).length > 0) return backWithErrors(ctx, path, missing)
      }
      input = {
        name: data.name,
        email: data.email,
        password: data.password,
        school: {
          npsn: data.npsn,
          name: data.school_name ?? null,
          level: data.level ?? null,
          regionId: data.regency ?? null,
        },
      }
    } else {
      const data = await ctx.request.validateUsing(invitedTeacherValidator)
      input = { name: data.name, email: data.email, password: data.password }
    }

    try {
      const result = await acceptInvitation(token, input)
      await ctx.auth.use('web').login(result.user)
    } catch (error) {
      if (error instanceof EarlyAccessInvitationUnavailableError) {
        return ctx.response.redirect().toPath(path)
      }
      if (error instanceof EmailTakenError) {
        return backWithErrors(ctx, path, {
          email: ctx.i18n.t('early_access.apply.invited_email_taken'),
        })
      }
      if (error instanceof NpsnTakenError)
        return backWithErrors(ctx, path, { npsn: ctx.i18n.t('early_access.apply.npsn_taken') })
      if (error instanceof UnknownRegionError) {
        return backWithErrors(ctx, path, {
          regency: ctx.i18n.t('early_access.apply.regency_required'),
        })
      }
      throw error
    }
    ctx.session.flash('success', ctx.i18n.t('early_access.invitation.welcome'))
    return ctx.response.redirect().toPath('/akun')
  }
}
