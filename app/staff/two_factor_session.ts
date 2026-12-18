import type { HttpContext } from '@adonisjs/core/http'
import vine from '@vinejs/vine'
import { settings } from '#configuration/settings'

/**
 * The step between the password and the code at sign-in (R2-02): a
 * staff member whose password was right but who has not typed a code
 * yet is only remembered in the session, for five minutes by default
 * (`security.two_factor_pending_minutes`), and is not signed in. Nothing is remembered beyond the session (no "trust this
 * device").
 */
const PENDING_KEY = 'staff_two_factor_pending'

export const TWO_FACTOR_CHALLENGE_PATH = '/masuk/kode'
export const TWO_FACTOR_ENROL_PATH = '/akun/verifikasi-dua-langkah'

type Pending = { id: number; at: number }

/**
 * `at` is when the sign-in began, taken before the password check, so
 * the code step can drop a sign-in that read the old password before a
 * cut-off (D-678).
 */
export function rememberPending(ctx: HttpContext, staffId: number, at = Date.now()) {
  ctx.session.regenerate()
  ctx.session.put(PENDING_KEY, { id: staffId, at } satisfies Pending)
}

/**
 * The sign-in waiting for a code (the staff id and when its password
 * step began, before the password check), or null when there is none or
 * the code step expired, counted from that start.
 */
export async function pendingSignIn(ctx: HttpContext): Promise<Pending | null> {
  const pending = ctx.session.get(PENDING_KEY) as Pending | undefined
  if (!pending || typeof pending.id !== 'number' || typeof pending.at !== 'number') return null
  const minutes = await settings.get<number>('security.two_factor_pending_minutes')
  if (Date.now() - pending.at > minutes * 60_000) {
    forgetPending(ctx)
    return null
  }
  return { id: pending.id, at: pending.at }
}

export function forgetPending(ctx: HttpContext) {
  ctx.session.forget(PENDING_KEY)
}

/**
 * A code as typed: digits, maybe with spaces ("482 913"). The format is
 * checked with the code itself, so a typo gets the same plain message
 * as a wrong code.
 */
export const codeValidator = vine.create({
  code: vine.string().trim().maxLength(20),
})
