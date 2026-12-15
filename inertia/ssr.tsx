import { renderToString } from 'react-dom/server'
import { createInertiaApp, type ResolvedComponent } from '@inertiajs/react'
import type { Page } from '@inertiajs/core'
import { guestLayoutFor } from '~/layouts/guest_layouts'
import { MotionRoot } from '~/components/motion_root'
import { pageTitle } from '~/lib/page_title'
import { consolePropsOf } from '~/lib/console_props'

/**
 * Server-side rendering of the public site, the sign-in pages and the
 * error pages (D-503, config/inertia.ts `SSR_PAGE_FOLDERS`). Only these
 * folders are bundled, so the signed-in app, maps, charts and 3D never
 * reach the SSR bundle (design-system.md "Client-only blocks").
 *
 * Rules for code that runs here:
 * - one render per request, nothing kept between requests: no module
 *   state is written while rendering (the *Animasi* store is only set
 *   in the browser, inertia/app.tsx), so one visitor's data can never
 *   show up in another visitor's page;
 * - no `window` or `document` during render; browser work goes in
 *   effects, heavy blocks in `ClientOnly`.
 */
const pages = import.meta.glob<{ default: ResolvedComponent }>(
  ['./pages/public/**/*.tsx', './pages/auth/**/*.tsx', './pages/errors/**/*.tsx'],
  { eager: true }
)

/**
 * The page as a client-rendered shell, the same markup the Edge
 * `@inertia` tag writes without SSR: used when server rendering fails,
 * so the visitor still gets a working page (the browser renders it).
 */
export function clientOnlyBody(page: Page) {
  const json = JSON.stringify(page).replace(/\//g, '\\/').replace(/</g, '\\u003c')
  return `<script data-page="app" type="application/json">${json}</script><div id="app"></div>`
}

export default async function render(page: Page) {
  try {
    return await createInertiaApp({
      page,
      render: renderToString,
      // The environment of this request's page, never module state (D-567).
      title: (title) => pageTitle(title, consolePropsOf(page.props).environment),
      resolve: (name) => {
        const module = pages[`./pages/${name}.tsx`]
        if (!module) throw new Error(`Page ${name} is not server-rendered`)
        return module.default
      },
      layout: (name) => guestLayoutFor(name),
      setup: ({ App, props }) => (
        <MotionRoot>
          <App {...props} />
        </MotionRoot>
      ),
    })
  } catch (error) {
    console.error('SSR failed, sending the client-rendered page', page.component, error)
    return { head: [], body: clientOnlyBody(page) }
  }
}
