import './css/app.css'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { resolvePageComponent } from '@adonisjs/inertia/helpers'
import { createInertiaApp, router, type ResolvedComponent } from '@inertiajs/react'
import { layoutFor } from '~/layouts/resolve_layout'
import { MotionRoot } from '~/components/motion_root'
import { setMotionMode } from '~/lib/motion_preference'
import { setPreferences } from '~/lib/preferences'
import { installHistoryTransitions, pageTransition } from '~/lib/page_transitions'
import { pageTitle } from '~/lib/page_title'
import { consolePropsOf } from '~/lib/console_props'
import { CONTEXT_PARAM, carriedContext } from '~/lib/console_context'

/**
 * Browser error reporting (D-403) is loaded only when the server turned
 * it on (meta tag in inertia_layout.edge), so the SDK stays out of the
 * bundle otherwise.
 */
const errorReporting = document.querySelector<HTMLMetaElement>(
  'meta[name="sigrak-error-reporting"]'
)
if (errorReporting) {
  void import('~/lib/error_reporting').then(({ startErrorReporting }) =>
    startErrorReporting(errorReporting.content)
  )
}

/**
 * Staging tabs start with "[Staging]" (D-567, D-569). The environment
 * never changes between visits, so the first page decides; `setup` sets
 * it before the first title is written. This file runs only in the
 * browser, so the value never reaches the shared SSR process.
 */
let environment = 'production'

/**
 * Console links keep the context (RS-77, admin-panel.md §5): on a page
 * opened with `?konteks=`, every Inertia GET visit (links, forms, the
 * palette) that names no context carries the same one, so the back
 * button and a copied link show the same context. A page without the
 * parameter is on the remembered context and its links stay clean.
 */
function withConsoleContext<T extends { method?: string; data?: unknown }>(
  href: string,
  options: T
): T {
  if ((options.method ?? 'get').toLowerCase() !== 'get') return options
  const param = carriedContext(href, window.location.search)
  if (!param) return options
  const data = options.data
  if (data instanceof FormData) return options
  if (data !== undefined && (typeof data !== 'object' || data === null)) return options
  if (data && CONTEXT_PARAM in data) return options
  return {
    ...options,
    data: { ...(data as Record<string, unknown> | undefined), [CONTEXT_PARAM]: param },
  }
}

createInertiaApp({
  title: (title) => pageTitle(title, environment),
  resolve: async (name) => {
    const page = await resolvePageComponent(
      `./pages/${name}.tsx`,
      import.meta.glob<{ default: ResolvedComponent }>('./pages/**/*.tsx')
    )
    return page.default
  },
  // Persistent layout per area, by page folder (layouts/resolve_layout.ts).
  layout: (name) => layoutFor(name),
  setup({ el, App, props }) {
    environment = consolePropsOf(props.initialPage.props).environment
    /**
     * The *Animasi* switch (D-503): the server already set
     * `html[data-motion]`; keep it and MotionConfig in step with the
     * shared `display` prop after every visit (a changed choice arrives
     * with the redirect after saving it).
     */
    setMotionMode(props.initialPage.props.display?.motion)
    router.on('navigate', (event) => setMotionMode(event.detail.page.props.display?.motion))
    /**
     * Theme, table density, the `G` gap and toast times (shared
     * `preferences` prop): the theme class on `<html>`, and the values
     * that toasts and the shortcut listener read outside React.
     */
    setPreferences(props.initialPage.props.preferences)
    router.on('navigate', (event) => setPreferences(event.detail.page.props.preferences))
    installHistoryTransitions()

    const app = (
      <MotionRoot>
        <App {...props} />
      </MotionRoot>
    )
    /**
     * Public, sign-in and error pages arrive rendered by the server
     * (inertia/ssr.tsx, D-503) and are hydrated; every other page, and a
     * page whose server render fell back, is rendered here.
     */
    if (el.hasAttribute('data-server-rendered')) {
      hydrateRoot(el, app)
    } else {
      createRoot(el).render(app)
    }
  },
  defaults: {
    prefetch: { cacheFor: '30s', hoverDelay: 75 },
    /**
     * Page changes run in a view transition (D-389, D-501): only full
     * page visits, never partial reloads or form posts. The content
     * slides in the visit's direction (lib/page_transitions.ts); under
     * reduced motion the CSS makes it a short cross-fade instead.
     */
    visitOptions: (href, options) => {
      const pageChange = options.method === 'get' && !options.only?.length && !options.preserveState
      const withTransition = pageChange ? { ...options, viewTransition: pageTransition } : options
      return withConsoleContext(href, withTransition)
    },
  },
  // Thin primary-coloured bar for visits slower than 250 ms.
  progress: {
    color: 'var(--primary)',
    delay: 250,
    showSpinner: false,
  },
})
