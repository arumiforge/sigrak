import { useEffect, useRef } from 'react'
import { router, usePage } from '@inertiajs/react'
import { useQueryClient } from '@tanstack/react-query'
import { paletteKeys, recordRecent } from '~/components/command/palette_api'
import { buildRecentEntry } from '~/components/command/palette_logic'
import { isActive, type NavItem } from '~/lib/navigation'

/** Long enough for the page's `<Head title>` to land after the visit. */
const RECORD_DELAY = 800

/**
 * Records every page a person opens for "Terakhir dibuka" (D-505): on
 * the first page and after each Inertia visit, once the tab title is
 * set. Error pages, pages without a title and the same address twice in
 * a row are skipped. Fire and forget: a failed POST is silent and
 * never disturbs the page.
 */
export function useRecentTracker(items: NavItem[]) {
  const queryClient = useQueryClient()
  const { component, props } = usePage()
  const area = props.area === 'admin' ? 'admin' : 'app'
  const latest = useRef({ items, area, queryClient })

  useEffect(() => {
    latest.current = { items, area, queryClient }
  })

  useEffect(() => {
    if (typeof window === 'undefined') return
    let timer: ReturnType<typeof setTimeout> | undefined
    let previousHref: string | null = null

    const record = (pageComponent: string) => {
      try {
        const { items: menu, area: currentArea, queryClient: client } = latest.current
        const entry = buildRecentEntry(
          {
            pathname: window.location.pathname,
            search: window.location.search,
            documentTitle: document.title,
            component: pageComponent,
            previousHref,
          },
          menu,
          isActive
        )
        if (!entry) return
        previousHref = entry.href
        recordRecent(entry)
          .then(() => client.invalidateQueries({ queryKey: paletteKeys.recent(currentArea) }))
          .catch(() => {})
      } catch {
        // Recording is a convenience; it never breaks the page.
      }
    }

    const schedule = (pageComponent: string) => {
      clearTimeout(timer)
      timer = setTimeout(() => record(pageComponent), RECORD_DELAY)
    }

    schedule(component)
    const stop = router.on('navigate', (event) => schedule(event.detail.page.component))
    return () => {
      clearTimeout(timer)
      stop()
    }
    // Only once per mount: later visits arrive through the navigate event.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}
