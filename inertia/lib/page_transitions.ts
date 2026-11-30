import { router } from '@inertiajs/react'

/**
 * Page changes (D-389, D-501; docs/final/design-system.md, Motion):
 * Inertia visits run inside the View Transitions API and only
 * `[data-page-content]` moves (app.css). The direction sits on
 * `<html data-nav-direction>` for the length of the transition:
 * `forward` for a new page, `back` for the browser's back button and
 * for links marked with `markBackVisit()` (the "Kembali" link of a page
 * header), so the content slides the other way. Under reduced motion
 * the CSS turns the slide into a short cross-fade.
 */
export type NavDirection = 'forward' | 'back'

let nextDirection: NavDirection | null = null

/** The next visit goes back up (a "Kembali" link): slide the other way. */
export function markBackVisit() {
  nextDirection = 'back'
}

function runWithDirection(transition: ViewTransition, direction: NavDirection) {
  const root = document.documentElement
  root.dataset.navDirection = direction
  void transition.finished
    .catch(() => undefined)
    .finally(() => {
      if (root.dataset.navDirection === direction) delete root.dataset.navDirection
    })
}

/**
 * The `viewTransition` option of a page visit: sets the direction once
 * the browser has started the transition.
 */
export function pageTransition(transition: ViewTransition) {
  const direction = nextDirection ?? 'forward'
  nextDirection = null
  runWithDirection(transition, direction)
}

/** History entry index, where the Navigation API is available. */
function historyIndex(): number | null {
  const navigation = (window as { navigation?: { currentEntry?: { index: number } | null } })
    .navigation
  return navigation?.currentEntry?.index ?? null
}

const replayed = new WeakSet<Event>()

/**
 * Back and forward buttons. Inertia restores those pages without a view
 * transition, so the popstate event is held back here, the transition
 * is started (the browser captures the old page), and the event is
 * handed to Inertia inside it; the transition ends when Inertia has
 * shown the restored page.
 */
export function installHistoryTransitions() {
  if (typeof document.startViewTransition !== 'function') return
  let lastIndex = historyIndex()

  router.on('navigate', () => {
    lastIndex = historyIndex()
  })

  window.addEventListener(
    'popstate',
    (event) => {
      if (replayed.has(event) || event.state === null || document.visibilityState === 'hidden') {
        return
      }
      event.stopImmediatePropagation()
      const index = historyIndex()
      const direction: NavDirection =
        index !== null && lastIndex !== null && index > lastIndex ? 'forward' : 'back'

      const transition = document.startViewTransition(
        () =>
          new Promise<void>((resolve) => {
            const stop = router.on('navigate', () => {
              stop()
              resolve()
            })
            // Never hold the page frozen if Inertia does not answer.
            window.setTimeout(() => {
              stop()
              resolve()
            }, 1500)
            const replay = new PopStateEvent('popstate', { state: event.state })
            replayed.add(replay)
            window.dispatchEvent(replay)
          })
      )
      runWithDirection(transition, direction)
    },
    { capture: true }
  )
}
