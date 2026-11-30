import { router } from '@inertiajs/react'
import type { RequestPayload } from '@inertiajs/core'
import { BulkRefusedError } from './bulk'

/**
 * An Inertia POST as a promise, for bulk actions and undo (UX-05): it
 * resolves when the server answered with the new page, and rejects
 * with the server's first error message (a refusal comes back as a
 * field error) or with no message when the request did not finish
 * (network). The page keeps its scroll and its state.
 */
export function postAsPromise(url: string, data: RequestPayload = {}): Promise<void> {
  return new Promise((resolve, reject) => {
    let settled = false
    router.post(url, data, {
      preserveScroll: true,
      preserveState: true,
      onSuccess: (page) => {
        const errors = (page.props.errors ?? {}) as Record<string, string | string[]>
        const first = Object.values(errors)[0]
        settled = true
        if (first) reject(new BulkRefusedError(Array.isArray(first) ? first[0] : first))
        else resolve()
      },
      onError: (errors) => {
        settled = true
        reject(new BulkRefusedError(Object.values(errors)[0] ?? ''))
      },
      onFinish: () => {
        if (!settled) reject(new BulkRefusedError(''))
      },
    })
  })
}
