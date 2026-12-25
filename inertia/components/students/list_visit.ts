import { useEffect, useRef, useState } from 'react'
import { router } from '@inertiajs/react'
import { duration } from '~/lib/motion'

/** The table turns into a skeleton only when a visit takes longer than this (ms). */
const SKELETON_AFTER = duration.base * 1000

/**
 * Visits of a pupil or draft list (filters, tabs, pages) that keep the
 * page mounted: a skeleton when the answer takes a moment, and a retry
 * in place when the connection drops.
 */
export function useListVisit() {
  const [loading, setLoading] = useState(false)
  const [failedHref, setFailedHref] = useState<string | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const latest = useRef(0)

  useEffect(() => () => clearTimeout(timer.current), [])

  const visit = (href: string, keepScroll = true) => {
    const turn = ++latest.current
    router.get(
      href,
      {},
      {
        preserveState: true,
        preserveScroll: keepScroll,
        onStart: () => {
          clearTimeout(timer.current)
          timer.current = setTimeout(() => setLoading(true), SKELETON_AFTER)
        },
        onSuccess: () => setFailedHref(null),
        onNetworkError: () => {
          setFailedHref(href)
          return false
        },
        onFinish: () => {
          // A newer visit cancelled this one: its own skeleton timer runs.
          if (turn !== latest.current) return
          clearTimeout(timer.current)
          setLoading(false)
        },
      }
    )
  }

  return {
    loading,
    failed: failedHref !== null,
    visit,
    retry: () => failedHref && visit(failedHref),
  }
}
