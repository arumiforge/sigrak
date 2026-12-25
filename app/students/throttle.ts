import limiter from '@adonisjs/limiter/services/main'

/** Draft writes (save, remove, *Tetapkan*, return) an account may send in an hour. */
export const MOVEMENT_WRITES_PER_HOUR = 600

/**
 * The POSTs about pupil drafts (RS-91 part c1), per account (D-479).
 * Loose on purpose: at the start of a year a principal may set several
 * hundred drafts in one sitting.
 */
export const movementThrottle = limiter.define('student_movements', (ctx) => {
  const user = ctx.auth.user as { id: number } | undefined
  const who = user ? `${ctx.auth.authenticatedViaGuard}_${user.id}` : `ip_${ctx.request.ip()}`
  return limiter
    .allowRequests(MOVEMENT_WRITES_PER_HOUR)
    .every('1 hour')
    .usingKey(`student_movements_${who}`)
    .limitExceeded((error) => {
      error.setMessage(ctx.i18n.t('students.movements.throttle'))
    })
})
