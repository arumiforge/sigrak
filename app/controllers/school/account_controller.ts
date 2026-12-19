import type { HttpContext } from '@adonisjs/core/http'
import hash from '@adonisjs/core/services/hash'
import { activeMembershipsOf } from '#accounts/memberships'
import { trialOf } from '#accounts/trial'
import { backWithFieldError, schoolUser, propsForUpdatedPage } from '#accounts/http'
import { keepSignedIn } from '#accounts/user_sessions'
import { changePasswordValidator, profileValidator } from '#validators/accounts'
import { communityLinksFor } from '#publishing/community_links'

/**
 * Akun: the signed-in person's name, NIP, password, roles, trial and
 * the SIGRAK community links for their role and region (D-502).
 * The email is read-only; changing it goes through Tim SIGRAK for now
 * (D-183).
 */
export default class AccountController {
  async show(ctx: HttpContext) {
    const user = schoolUser(ctx)
    const [memberships, trial, communityLinks] = await Promise.all([
      activeMembershipsOf(user.id),
      trialOf(user),
      communityLinksFor(user.id),
    ])

    return ctx.inertia.render(
      'accounts/account',
      propsForUpdatedPage({
        profile: {
          name: user.name,
          // Either may be null: an account has an email, a username or both (D-681).
          email: user.email,
          username: user.username,
          nip: user.nip,
          emailVerified: user.emailVerifiedAt !== null,
        },
        memberships: memberships.map((membership) => ({
          ...membership,
          active: membership.publicId === ctx.membership?.publicId,
        })),
        trial: {
          // A school-wide extension (D-469) also counts as a started trial.
          started: trial.endsAt !== null,
          active: trial.active,
          days: trial.days,
          daysLeft: trial.daysLeft,
          endsAt: trial.endsAt?.toISO() ?? null,
          // The free beta month (RS-32, D-498); the trial starts when it ends.
          inBeta: trial.inBeta,
          betaEndsAt: trial.betaEndsAt?.toISO() ?? null,
        },
        // "Komunitas SIGRAK" (D-502): links for the person's role and region.
        communityLinks,
      })
    )
  }

  async updateProfile(ctx: HttpContext) {
    const user = schoolUser(ctx)
    const { name, nip } = await ctx.request.validateUsing(profileValidator)
    user.merge({ name, nip: nip ?? null })
    await user.save()
    ctx.session.flash('success', ctx.i18n.t('accounts.account.profile_saved'))
    return ctx.response.redirect().toPath('/akun')
  }

  async updatePassword(ctx: HttpContext) {
    const user = schoolUser(ctx)
    const { current_password: current, password } =
      await ctx.request.validateUsing(changePasswordValidator)
    if (!(await hash.verify(user.password, current))) {
      return backWithFieldError(
        ctx,
        '/akun',
        'current_password',
        ctx.i18n.t('accounts.account.wrong_password')
      )
    }
    user.password = password
    await user.save()
    // This session stays; the account's other sessions end (user_sessions.ts).
    keepSignedIn(ctx, user)
    ctx.session.flash('success', ctx.i18n.t('accounts.account.password_saved'))
    return ctx.response.redirect().toPath('/akun')
  }
}
