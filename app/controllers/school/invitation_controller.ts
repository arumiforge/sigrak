import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'
import {
  acceptInvitation,
  findOpenInvitation,
  normalizeEmail,
  type AcceptedInvitation,
  type OpenInvitation,
} from '#accounts/invitations'
import {
  EmailTakenError,
  InvitationEmailMismatchError,
  InvitationUnavailableError,
  PrincipalTakenError,
  UsernameTakenError,
} from '#accounts/errors'
import { backWithFieldError } from '#accounts/http'
import { attemptLogin } from '#services/login_attempts'
import { Turnstile, turnstileProblem } from '#services/turnstile'
import { backWithErrors } from '#early_access/http'
import { ACTIVE_MEMBERSHIP_SESSION_KEY } from '#tenancy/active_membership'
import {
  acceptExistingAccountValidator,
  acceptNewAccountValidator,
  acceptWhatsAppAccountValidator,
} from '#validators/accounts'
import { suggestUsername } from '#accounts/usernames'
import { usernameAnswer } from '#accounts/username_endpoint'
import { signInUser, signOutIfEnded } from '#accounts/user_sessions'
import { FIRST_PASSWORD_PATH } from '#accounts/first_password'
import { tenantTransaction } from '#tenancy/tenant_transaction'

type Mode = 'new_account' | 'sign_in' | 'join' | 'other_account' | 'new_username'

/**
 * /undangan/{token} (D-182, D-459). Works with or without a session:
 *
 * - no account for the invited email: name and password make one;
 * - an account exists (a teacher who signed up alone): its password, or
 *   the open session of that account, joins it to the school, keeping
 *   everything it owns;
 * - signed in as someone else: the page asks to sign out first;
 * - a WhatsApp link (D-688): the person picks a username (suggested
 *   from the name the operator typed) and a password, or the account
 *   signed in on this device joins; the number is cleared on acceptance.
 *
 * An open session gets the auth middleware's checks first: a session
 * that has ended (password changed elsewhere, past
 * `security.session_max_days.app`) is signed out and the link opens
 * again without it; an account that still has its initial password
 * changes it on /akun/kata-sandi-awal before it can join (D-611, D-612).
 *
 * An unknown, used or expired link shows one neutral page.
 *
 * The two forms without a session (a new account signs up at once, an
 * existing one signs in) are guarded by the same Turnstile check as
 * /masuk and /daftar (D-504), checked before the password.
 */
export default class InvitationController {
  async show(ctx: HttpContext) {
    const open = await findOpenInvitation(ctx.params.token)
    if (!open || (open.invitation.channel === 'email' && open.invitation.email === null)) {
      return ctx.inertia.render('auth/invitation', { invitation: null })
    }
    if (await this.#redirectedSession(ctx, `/undangan/${ctx.params.token}`)) return
    const { invitation } = open
    const mode = await this.#modeFor(ctx, open)
    // A WhatsApp link the signed-in account may not spend (store refuses it too): the page says so.
    const mayJoin =
      mode !== 'join' ||
      open.invitation.channel !== 'whatsapp' ||
      !(await mayNotJoin(open, ctx.auth.use('web').user as User))
    return ctx.inertia.render('auth/invitation', {
      invitation: {
        channel: invitation.channel as 'email' | 'whatsapp',
        mode,
        email: invitation.email,
        schoolName: open.school.name,
        role: invitation.role,
        // A WhatsApp link (D-688): the name the operator typed and a username to start from.
        name: invitation.name,
        suggestedUsername:
          mode === 'new_username' ? await suggestUsername(invitation.name ?? '') : null,
        // The account on this device, so the person sees who joins or must sign out first.
        signedInAs: signedInLabel(ctx),
        mayJoin,
      },
      turnstile: needsTurnstile(mode) ? await Turnstile.widget() : null,
    })
  }

  /**
   * `GET /undangan/{token}/nama-pengguna` (JSON): username suggestion and
   * availability for an open WhatsApp link only (D-688), limited per
   * link and per IP apart from accepting (app/accounts/throttles.ts);
   * anything else is a 404.
   */
  async usernames(ctx: HttpContext) {
    const open = await findOpenInvitation(ctx.params.token)
    if (!open || open.invitation.channel !== 'whatsapp') {
      return ctx.response.notFound({ error: 'not_found' })
    }
    return ctx.response.json(await usernameAnswer(ctx))
  }

  async store(ctx: HttpContext) {
    const token = ctx.params.token as string
    const back = `/undangan/${token}`
    const open = await findOpenInvitation(token)
    if (!open || (open.invitation.channel === 'email' && open.invitation.email === null)) {
      ctx.session.flash('error', ctx.i18n.t('accounts.invitation.unavailable'))
      return ctx.response.redirect().toPath(back)
    }
    if (await this.#redirectedSession(ctx, back)) return
    const email = open.invitation.email ?? ''

    const mode = await this.#modeFor(ctx, open)
    if (needsTurnstile(mode)) {
      const problem = await turnstileProblem(ctx)
      if (problem) return backWithErrors(ctx, back, { turnstile: problem })
    }
    let accepted: AcceptedInvitation
    try {
      if (mode === 'other_account') {
        throw new InvitationEmailMismatchError()
      } else if (mode === 'join') {
        const user = ctx.auth.use('web').user as User
        if (open.invitation.channel === 'whatsapp' && (await mayNotJoin(open, user))) {
          ctx.session.flash('error', ctx.i18n.t('accounts.invitation.already_member'))
          return ctx.response.redirect().toPath(back)
        }
        accepted = await acceptInvitation(token, { user })
      } else if (mode === 'sign_in') {
        const { password } = await ctx.request.validateUsing(acceptExistingAccountValidator)
        // Counted per account like /masuk (D-183, D-479): failures here and there share one budget.
        const known = await User.findForAuth(['email', 'username'], email)
        const result = await attemptLogin(
          ctx,
          'app',
          email,
          'password',
          ctx.i18n.t('accounts.invitation.wrong_password'),
          () => User.verifyCredentials(email, password).catch(() => null),
          known?.id ?? null
        )
        if (!result.ok) return backWithFieldError(ctx, back, result.field, result.message)
        accepted = await acceptInvitation(token, { user: result.account })
      } else if (mode === 'new_username') {
        const { name, username, password } = await ctx.request.validateUsing(
          acceptWhatsAppAccountValidator
        )
        accepted = await acceptInvitation(token, { name, username, password })
      } else {
        const data = await ctx.request.validateUsing(acceptNewAccountValidator)
        accepted = await acceptInvitation(token, data)
      }
    } catch (error) {
      if (error instanceof UsernameTakenError) {
        return backWithFieldError(
          ctx,
          back,
          'username',
          ctx.i18n.t('accounts.errors.username_taken')
        )
      }
      const message = this.#messageFor(ctx, error)
      if (!message) throw error
      ctx.session.flash('error', message)
      return ctx.response.redirect().toPath(back)
    }

    await signInUser(ctx, accepted.user)
    ctx.session.put(ACTIVE_MEMBERSHIP_SESSION_KEY, accepted.membership.publicId)
    ctx.session.flash(
      'success',
      ctx.i18n.t('accounts.invitation.joined', { school: accepted.school.name })
    )
    return ctx.response.redirect().toPath('/')
  }

  /**
   * The auth middleware's checks on an open session (this route has no
   * auth middleware): an ended session is signed out and sent back to
   * the link; an account with its initial password goes to the change
   * page first. True when it redirected.
   */
  async #redirectedSession(ctx: HttpContext, back: string): Promise<boolean> {
    if (!(await ctx.auth.use('web').check())) return false
    const user = ctx.auth.use('web').user as User
    if (await signOutIfEnded(ctx, user)) {
      ctx.response.redirect().toPath(back)
      return true
    }
    if (user.passwordChangeRequired) {
      ctx.response.redirect().toPath(FIRST_PASSWORD_PATH)
      return true
    }
    return false
  }

  /**
   * An email link: join with the invited email's open session, else sign
   * in or make the account. A WhatsApp link (D-688) has no address: the
   * signed-in account joins, else a new account picks a username.
   */
  async #modeFor(ctx: HttpContext, open: OpenInvitation): Promise<Mode> {
    const signedIn = await ctx.auth.use('web').check()
    if (open.invitation.channel === 'whatsapp') return signedIn ? 'join' : 'new_username'
    const invitedEmail = open.invitation.email
    if (signedIn) {
      const user = ctx.auth.use('web').user as User
      return user.email !== null && normalizeEmail(user.email) === invitedEmail
        ? 'join'
        : 'other_account'
    }
    return open.existingUser !== null ? 'sign_in' : 'new_account'
  }

  #messageFor(ctx: HttpContext, error: unknown): string | null {
    if (error instanceof InvitationUnavailableError) {
      return ctx.i18n.t('accounts.invitation.unavailable')
    }
    if (error instanceof InvitationEmailMismatchError) {
      return ctx.i18n.t('accounts.invitation.other_account')
    }
    if (error instanceof EmailTakenError) {
      return ctx.i18n.t('accounts.invitation.account_exists')
    }
    if (error instanceof PrincipalTakenError) {
      return ctx.i18n.t('accounts.errors.principal_taken')
    }
    return null
  }
}

/**
 * The signed-in account as the invitation page names it: "Nama
 * (nama.pengguna)", or with the email when it has no username; null
 * without a session.
 */
function signedInLabel(ctx: HttpContext): string | null {
  const user = ctx.auth.use('web').user as User | undefined
  if (!user) return null
  const handle = user.username ?? user.email
  return handle ? `${user.name} (${handle})` : user.name
}

/**
 * A WhatsApp link carries no address, so whoever is signed in on the
 * device would join (D-688). Refused for the account that made the
 * invitation (the operator opening the link to check it) and for an
 * account already active in the school, so a link meant for someone
 * else is not spent by mistake.
 */
async function mayNotJoin(open: OpenInvitation, user: User): Promise<boolean> {
  if (open.invitation.invitedBy !== null && open.invitation.invitedBy === user.id) return true
  const active = await tenantTransaction(
    (trx) =>
      trx
        .from('school_memberships')
        .where('school_id', open.invitation.schoolId)
        .where('user_id', user.id)
        .where('status', 'active')
        .first(),
    { schoolId: open.invitation.schoolId, userId: user.id }
  )
  return Boolean(active)
}

/** The forms without a session are guarded by Turnstile (D-504). */
function needsTurnstile(mode: Mode) {
  return mode === 'new_account' || mode === 'sign_in' || mode === 'new_username'
}
