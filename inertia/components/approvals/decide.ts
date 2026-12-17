import { router } from '@inertiajs/react'
import type { RequestPayload } from '@inertiajs/core'
import { resultsOf, type ApprovalResult } from '~/lib/console_approvals'

/**
 * One decision POST of Persetujuan (`/persetujuan/setujui`, `/tolak`,
 * `/:id/tarik`), D-592. The server answers with the inbox, its toast and
 * `results` per row; a refusal without results (a wrong code, a lost
 * connection) or a field error comes back as `refused`, so the form
 * stays open with the reason next to it.
 */
export type DecisionOutcome =
  | { kind: 'answered'; results: ApprovalResult[] }
  | { kind: 'refused'; message: string | null; errors: Record<string, string> }

function firstErrors(raw: unknown): Record<string, string> {
  const out: Record<string, string> = {}
  if (!raw || typeof raw !== 'object') return out
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    const text = Array.isArray(value) ? value[0] : value
    if (typeof text === 'string' && text !== '') out[key] = text
  }
  return out
}

export function postDecision(
  path: string,
  data: RequestPayload,
  handlers: {
    onStart?: () => void
    onFinish?: () => void
    onOutcome: (outcome: DecisionOutcome) => void
  }
) {
  let settled = false
  const settle = (outcome: DecisionOutcome) => {
    if (settled) return
    settled = true
    handlers.onOutcome(outcome)
  }
  router.post(path, data, {
    preserveScroll: true,
    preserveState: true,
    onStart: () => handlers.onStart?.(),
    onSuccess: (page) => {
      const errors = firstErrors(page.props.errors)
      const results = resultsOf((page.props as { results?: unknown }).results)
      const flashError = (page.flash as { error?: unknown } | undefined)?.error
      if (Object.keys(errors).length > 0) {
        settle({ kind: 'refused', message: null, errors })
      } else if ((!results || results.length === 0) && typeof flashError === 'string') {
        settle({ kind: 'refused', message: flashError, errors: {} })
      } else {
        settle({ kind: 'answered', results: results ?? [] })
      }
    },
    onError: (errors) => settle({ kind: 'refused', message: null, errors: firstErrors(errors) }),
    onFinish: () => {
      settle({ kind: 'refused', message: null, errors: {} })
      handlers.onFinish?.()
    },
  })
}
