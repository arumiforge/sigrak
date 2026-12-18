import type { HttpContext } from '@adonisjs/core/http'
import { EmailTakenError } from '#accounts/errors'
import { Turnstile, turnstileProblem } from '#services/turnstile'
import { invitedValidator } from '#validators/early_access'
import { lookupNpsn, npsnTaken } from '#early_access/applications'
import { acceptInvitation, findOpenInvitation } from '#early_access/invitations'
import {
  EarlyAccessInvitationUnavailableError,
  NpsnTakenError,
  OutsideInvitationRegionError,
  QuotaFullError,
  LevelNotOfferedError,
  UnknownRegionError,
} from '#early_access/errors'
import { backWithErrors, missingSchoolFields, privacyUrl } from '#early_access/http'
import { regencyOptions } from '#early_access/regions'
import { regionView } from '#early_access/places'
import { offeredLevels } from '#levels/level_service'
import { signInUser } from '#accounts/user_sessions'

/**
 * /daftar/undangan/:token (RS-32, D-498, D-502): a special early-access
 * link. The invitee names the school (the school being registered, or
 * the school a teacher teaches at) and their account, and is signed in
 * at once with the free month running. The school must lie inside the
 * link's region; the kind's quota must have room unless the console
 * lets invitations bypass it. An unknown, used, revoked or expired
 * link shows one neutral page.
 */
export default class InvitationController {
  async show(ctx: HttpContext) {
    const invitation = await findOpenInvitation(ctx.params.token)
    if (!invitation) {
      return ctx.inertia.render('auth/early_access_invitation', { invitation: null })
    }
    const region = await regionView(invitation.regionId)
    return ctx.inertia.render('auth/early_access_invitation', {
      invitation: {
        kind: invitation.kind,
        expiresAt: invitation.expiresAt.toISO()!,
        region,
      },
      regions: await regencyOptions(),
      // Levels a new school can choose (offered levels, D-618).
      levelOptions: offeredLevels(),
      turnstile: await Turnstile.widget(),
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

    const data = await ctx.request.validateUsing(invitedValidator)
    const found = await lookupNpsn(data.npsn)
    if (invitation.kind === 'school' && (found?.taken || (await npsnTaken(data.npsn)))) {
      return backWithErrors(ctx, path, { npsn: ctx.i18n.t('early_access.apply.npsn_taken') })
    }
    // SMP/MTs and any other level not offered yet are refused (D-520, D-618).
    if (found && !found.offered) {
      return backWithErrors(ctx, path, { npsn: ctx.i18n.t('early_access.apply.level_not_offered') })
    }
    if (!found || found.regionId === null) {
      const missing = missingSchoolFields(ctx, data)
      if (Object.keys(missing).length > 0) return backWithErrors(ctx, path, missing)
    }

    try {
      const result = await acceptInvitation(token, {
        name: data.name,
        email: data.email,
        password: data.password,
        whatsapp: data.whatsapp,
        school: {
          npsn: data.npsn,
          name: data.school_name ?? null,
          level: data.level ?? null,
          regionId: data.regency ?? null,
        },
      })
      await signInUser(ctx, result.user)
    } catch (error) {
      if (error instanceof EarlyAccessInvitationUnavailableError) {
        return ctx.response.redirect().toPath(path)
      }
      if (error instanceof EmailTakenError) {
        return backWithErrors(ctx, path, {
          email: ctx.i18n.t('early_access.apply.invited_email_taken'),
        })
      }
      if (error instanceof NpsnTakenError) {
        return backWithErrors(ctx, path, { npsn: ctx.i18n.t('early_access.apply.npsn_taken') })
      }
      if (error instanceof LevelNotOfferedError) {
        return backWithErrors(ctx, path, {
          npsn: ctx.i18n.t('early_access.apply.level_not_offered'),
        })
      }
      if (error instanceof UnknownRegionError) {
        return backWithErrors(ctx, path, {
          regency: ctx.i18n.t('early_access.apply.regency_required'),
        })
      }
      if (error instanceof OutsideInvitationRegionError) {
        return backWithErrors(ctx, path, {
          npsn: ctx.i18n.t('early_access.invitation.outside_region'),
        })
      }
      if (error instanceof QuotaFullError) {
        // The link stays open: it works again once there is room.
        return backWithErrors(ctx, path, {
          quota: ctx.i18n.t(`early_access.invitation.quota_full_${invitation.kind}`),
        })
      }
      throw error
    }
    ctx.session.flash('success', ctx.i18n.t('early_access.invitation.welcome'))
    return ctx.response.redirect().toPath('/akun')
  }
}
