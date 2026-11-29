import type { PendingVisit } from '@inertiajs/core'

type VisitShape = Pick<PendingVisit, 'only' | 'except' | 'async' | 'prefetch'> & {
  deferredProps?: boolean
}

/**
 * Whether a visit that is starting should close the flash toast. Only a
 * real page visit does: partial reloads (deferred props, `only`/`except`),
 * async reloads (polling) and prefetches leave it alone, so a success
 * toast stays its full time (docs/fondasi/feedback.md) on pages that load
 * deferred props right after the redirect.
 */
export function visitClearsFlash(visit: VisitShape): boolean {
  if (visit.prefetch || visit.async || visit.deferredProps) return false
  if ((visit.only?.length ?? 0) > 0 || (visit.except?.length ?? 0) > 0) return false
  return true
}
