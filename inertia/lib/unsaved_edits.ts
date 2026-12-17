import { useEffect, useRef } from 'react'

/**
 * Unsaved edits on the open page (admin-panel.md §5): an editor that
 * holds changes nobody has sent yet says so here while it is dirty, and
 * the context picker asks "Perubahan belum disimpan" before it reloads
 * the page in another context. A tiny registry outside React, so the
 * shell and any editor meet without a provider.
 *
 *   useUnsavedEdits(isDirty)
 */
const dirty = new Set<symbol>()

/** True while any editor on the page has unsaved changes. */
export function hasUnsavedEdits() {
  return dirty.size > 0
}

/** Marks this component's edits as unsaved while `isDirty` is true; cleared on unmount. */
export function useUnsavedEdits(isDirty: boolean) {
  const id = useRef<symbol | null>(null)
  id.current ??= Symbol('unsaved-edits')
  useEffect(() => {
    const own = id.current!
    if (isDirty) dirty.add(own)
    else dirty.delete(own)
    return () => {
      dirty.delete(own)
    }
  }, [isDirty])
}

/** The parts of an Inertia visit the guard reads. */
export type LeavingVisit = { url: URL; method: string; prefetch?: boolean }

/**
 * Whether leaving by this visit would drop unsaved edits: a page visit
 * (GET, not a prefetch) to another path. A visit to the same path keeps
 * the page (filters, `?konteks=` after the context picker's own
 * question, partial reloads), and a POST is the editor sending its draft.
 */
export function visitLeavesPage(visit: LeavingVisit, currentPath: string) {
  if (visit.prefetch) return false
  if (visit.method.toLowerCase() !== 'get') return false
  return visit.url.pathname !== currentPath
}
