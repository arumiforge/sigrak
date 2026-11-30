/**
 * Bulk actions of the shared data table (UX-05, interaction-patterns.md
 * "Bulk actions"): a reversible action hides or changes the chosen rows
 * at once and asks the server afterwards; when the server refuses, the
 * rows come back and the reason is shown (sigrak-feedback: a rollback
 * says why, one toast per action, never one per row).
 *
 * Pure (no React, no `~/` imports) so tests/unit/data_table.spec.ts can
 * drive it against a refusing server.
 */

export type BulkOutcome = { ok: true } | { ok: false; message: string }

/** An error whose message is meant for people (from the server's answer). */
export class BulkRefusedError extends Error {}

export function refusalMessage(error: unknown, fallback: string) {
  if (error instanceof BulkRefusedError && error.message.trim() !== '') return error.message
  return fallback
}

/**
 * Runs `request` for `ids` optimistically: `apply` first (hide the
 * rows), `revert` when the request fails. Never throws; the outcome
 * carries the reason for the toast.
 */
export async function runOptimistic({
  ids,
  apply,
  revert,
  request,
  fallbackMessage,
}: {
  ids: string[]
  apply: (ids: string[]) => void
  revert: (ids: string[]) => void
  request: () => Promise<void>
  fallbackMessage: string
}): Promise<BulkOutcome> {
  apply(ids)
  try {
    await request()
    return { ok: true }
  } catch (error) {
    revert(ids)
    return { ok: false, message: refusalMessage(error, fallbackMessage) }
  }
}
