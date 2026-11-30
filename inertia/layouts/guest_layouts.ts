import type { ComponentType, ReactNode } from 'react'
import AuthLayout from '~/layouts/auth_layout'
import ErrorLayout from '~/layouts/error_layout'
import PublicLayout from '~/layouts/public_layout'

type Layout = ComponentType<{ children: ReactNode }>

/**
 * Layouts of the pages that render on the server (config/inertia.ts,
 * D-503): the public site, the sign-in pages and the error pages. Kept
 * apart from the app shells so the SSR bundle (inertia/ssr.tsx) never
 * pulls in the signed-in layouts.
 */
const guestLayouts: [prefix: string, layout: Layout][] = [
  ['public/', PublicLayout],
  ['auth/', AuthLayout],
  ['errors/', ErrorLayout],
]

export function guestLayoutFor(page: string): Layout | undefined {
  return guestLayouts.find(([prefix]) => page.startsWith(prefix))?.[1]
}
