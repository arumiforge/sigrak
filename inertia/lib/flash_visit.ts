import type { PendingVisit } from '@inertiajs/core'

type VisitShape = Pick<PendingVisit, 'only' | 'except' | 'async' | 'prefetch'> & {
  reset?: string[]
  deferredProps?: boolean
}

export type FlashShape = { success?: string; error?: string }

/**
 * Whether a visit that is starting should close the flash toast. Only a
 * real page visit does: partial reloads (deferred props, `only`/`except`/
 * `reset`), async reloads (polling) and prefetches leave it alone, so a
 * success toast stays its full time (docs/fondasi/feedback.md) on pages
 * that load deferred props right after the redirect.
 */
export function visitClearsFlash(visit: VisitShape): boolean {
  if (visit.prefetch || visit.async || visit.deferredProps) return false
  const partial = [visit.only, visit.except, visit.reset].some((list) => (list?.length ?? 0) > 0)
  return !partial
}

/**
 * Decides when FlashToasts shows the page's flash. A flash belongs to the
 * visit that brought it, so it is shown once per real visit:
 *
 * - Inertia copies the flash into every deferred props response (a new
 *   object with the same text). Without this, each deferred group showed
 *   the toast again: a toast the user had closed, or one that had timed
 *   out, came back when the slow deferred data arrived.
 * - A real visit starting (see visitClearsFlash) closes the toast and
 *   forgets it, so the same message after a second save shows again.
 */
export function createFlashTracker() {
  let shown: string | null = null

  return {
    /** A visit is starting. True when the flash toast should close. */
    visitStarted(visit: VisitShape): boolean {
      if (!visitClearsFlash(visit)) return false
      shown = null
      return true
    },

    /** The page's flash changed. Returns the flash to show, or null. */
    take(flash: FlashShape): FlashShape | null {
      if (!flash.success && !flash.error) return null
      const key = JSON.stringify([flash.error ?? null, flash.success ?? null])
      if (key === shown) return null
      shown = key
      return flash
    },
  }
}
