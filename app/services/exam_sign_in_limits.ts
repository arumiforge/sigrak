import limiter from '@adonisjs/limiter/services/main'
import { errors } from '@adonisjs/limiter'
import type { HttpContext } from '@adonisjs/core/http'
import ExamParticipant from '#models/exam_participant'
import { signInLimit } from '#accounts/settings'
import { settings } from '#configuration/settings'

/**
 * Flood brakes on ujian. sign-in, keyed on the exam session and not on
 * the IP (D-479): a lab of up to 300 pupils signs in through one school
 * IP within the first minute of an exam. Failed attempts per card and
 * IP stay in app/services/login_attempts.ts, so guessing one card's
 * password is still stopped after five tries.
 */

/*
 * Sign-in attempts per open exam session per minute: an admin setting on
 * /pengaturan (D-482), starting at 900 (300 pupils, each may try three
 * times, D-479).
 */

/*
 * Attempts with a card that belongs to no open session have no session
 * to key on; they are braked per IP, loosely, since pupils mistype
 * (`limits.exam_unknown_card_per_ip`, 300 per minute by default).
 */

/**
 * The open exam session a card name belongs to (the lowest id when the
 * same name is used in several), or null.
 */
async function openSessionOf(username: string): Promise<number | null> {
  // No school is known yet: the SECURITY DEFINER lookup lists the open
  // sessions with this card, oldest first (R3-12).
  const [first] = await ExamParticipant.openSessionsOf(username)
  return first?.examSessionId ?? null
}

/**
 * Counts one sign-in attempt. Returns null when it may go on, or the
 * message to show when the brake is on.
 */
export async function brakeExamSignIn(ctx: HttpContext, username: string) {
  const sessionId = await openSessionOf(username)
  const [key, requests] =
    sessionId === null
      ? [
          `exam_unknown_card_${ctx.request.ip()}`,
          await settings.get<number>('limits.exam_unknown_card_per_ip'),
        ]
      : [`exam_session_${sessionId}`, await signInLimit('exam_sign_in_per_session')]
  try {
    await limiter.use({ requests, duration: '1 minute' }).consume(key)
    return null
  } catch (error) {
    if (error instanceof errors.E_TOO_MANY_REQUESTS) {
      const minutes = Math.max(1, Math.ceil(error.response.availableIn / 60))
      return ctx.i18n.t('auth.throttle', { minutes })
    }
    throw error
  }
}
